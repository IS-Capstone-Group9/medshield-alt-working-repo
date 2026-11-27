import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease, originalItemizedFactSql} from './originalItemizedSource'
import type {DescriptiveRelease} from './descriptiveSource'

/**
 * Margin drivers and order regularity, served live from Gold. Descriptive only: recorded counts, ratios and an exact
 * mix/rate split of each year's gross-margin change. Margin uses only margin-eligible rows; contracts are excluded by
 * the net-sales eligibility rule; missing months are never zero; the latest year may be partial.
 *
 * Split for consecutive years 0 → 1 over segments i, with s = segment share of margin-eligible net sales and m = margin:
 *   mix  = Σ (s1 − s0) · m0    (sales moved between segments)
 *   rate = Σ s1 · (m1 − m0)    (margin changed inside segments)
 * mix + rate = M1 − M0 exactly. A segment absent in one year takes the other year's margin, so it lands wholly in mix.
 */
type Row = Record<string, string | null>
const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const median = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null }
const cents = (v: number) => Math.round(v * 100)
export const MARGIN_RULES = {buyerLabels: 6, products: 15, lowMarginGapPts: 10, lowMarginTopN: 50, regularityMonths: 24, regularityMinSharePct: 1} as const

export function marginDriverSql(release: DescriptiveRelease) {
  const f = `(SELECT * FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible)`
  const gm = 'is_gross_margin_eligible AND gross_margin_amount IS NOT NULL'
  const area = "COALESCE(NULLIF(UPPER(TRIM(normalized_area)), ''), 'UNLABELLED')"
  return {
    yearly: `SELECT CAST(calendar_year AS STRING) AS year, CAST(COUNT(DISTINCT DATE_FORMAT(month_start,'yyyy-MM')) AS STRING) AS months,
      CAST(SUM(net_sales) AS STRING) AS net_php, CAST(SUM(CASE WHEN ${gm} THEN net_sales END) AS STRING) AS gm_net_php,
      CAST(SUM(CASE WHEN ${gm} THEN gross_margin_amount END) AS STRING) AS gm_php,
      CAST(COUNT(*) AS STRING) AS rows, CAST(SUM(CASE WHEN ${gm} THEN 1 ELSE 0 END) AS STRING) AS gm_rows,
      CAST(COALESCE(SUM(CASE WHEN NOT (${gm}) AND net_sales > 0 THEN net_sales END), 0) AS STRING) AS missing_pos_php,
      CAST(COALESCE(SUM(CASE WHEN NOT (${gm}) AND net_sales < 0 THEN net_sales END), 0) AS STRING) AS missing_neg_php FROM ${f} GROUP BY 1`,
    cells: `SELECT CAST(calendar_year AS STRING) AS year, ${area} AS buyer, COALESCE(NULLIF(product_category, ''), 'unclassified') AS category,
      CAST(SUM(net_sales) AS STRING) AS gm_net_php, CAST(SUM(gross_margin_amount) AS STRING) AS gm_php FROM ${f} WHERE ${gm} GROUP BY 1, 2, 3`,
    products: `SELECT CAST(calendar_year AS STRING) AS year, normalized_product, CAST(SUM(net_sales) AS STRING) AS net_php,
      CAST(SUM(CASE WHEN ${gm} THEN net_sales END) AS STRING) AS gm_net_php, CAST(SUM(CASE WHEN ${gm} THEN gross_margin_amount END) AS STRING) AS gm_php
      FROM ${f} WHERE calendar_year >= (SELECT MAX(calendar_year) - 1 FROM ${f}) GROUP BY 1, 2`,
    orders: `SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, ${area} AS buyer, CAST(COUNT(DISTINCT dr_number) AS STRING) AS orders,
      CAST(SUM(net_sales) AS STRING) AS net_php FROM ${f} GROUP BY 1, 2`,
  }
}

type Seg = {gm_net: number; gm: number}
type Contribution = {segment: string; share_before_pct: number; share_after_pct: number; margin_before_pct: number | null; margin_after_pct: number | null; mix_pts: number; rate_pts: number}
export function splitMarginChange(before: Map<string, Seg>, after: Map<string, Seg>) {
  const t0 = [...before.values()].reduce((n, s) => n + s.gm_net, 0), t1 = [...after.values()].reduce((n, s) => n + s.gm_net, 0)
  if (!(t0 > 0) || !(t1 > 0)) return null
  const rows: Contribution[] = []
  for (const k of new Set([...before.keys(), ...after.keys()])) {
    const a = before.get(k), b = after.get(k), s0 = (a?.gm_net ?? 0) / t0, s1 = (b?.gm_net ?? 0) / t1
    const m0r = a && a.gm_net !== 0 ? a.gm / a.gm_net : null, m1r = b && b.gm_net !== 0 ? b.gm / b.gm_net : null
    const m0 = m0r ?? m1r ?? 0, m1 = m1r ?? m0
    rows.push({segment: k, share_before_pct: 100 * s0, share_after_pct: 100 * s1, margin_before_pct: m0r === null ? null : 100 * m0r, margin_after_pct: m1r === null ? null : 100 * m1r,
      mix_pts: 100 * (s1 - s0) * m0, rate_pts: 100 * s1 * (m1 - m0)})
  }
  rows.sort((x, y) => Math.abs(y.mix_pts + y.rate_pts) - Math.abs(x.mix_pts + x.rate_pts))
  return {mix_pts: rows.reduce((n, r) => n + r.mix_pts, 0), rate_pts: rows.reduce((n, r) => n + r.rate_pts, 0), segments: rows}
}

/**
 * G08 cost-coverage sensitivity. Value coverage (share of net sales with usable cost) and row coverage (share of lines)
 * are named separately; sales without usable cost are split by sign. Unknown costs are never imputed. A year-on-year
 * value-coverage change above COVERAGE_SHIFT_PTS flags that a margin change may partly reflect which records have costs.
 */
export const COVERAGE_SHIFT_PTS = 5
const optNum = (v: string | null | undefined) => v === undefined || v === null || v === '' ? null : num(v)
function costCoverage(r: Row, net: number, gmNet: number) {
  const rows = optNum(r.rows), gmRows = optNum(r.gm_rows)
  return {value_coverage_pct: net > 0 ? 100 * gmNet / net : null, row_coverage_pct: rows && gmRows !== null ? 100 * gmRows / rows : null,
    rows, cost_rows: gmRows, missing_cost_positive_php: optNum(r.missing_pos_php), missing_cost_negative_php: optNum(r.missing_neg_php)}
}

const yearOf = (r: Row) => { const y = Number(r.year); if (!Number.isInteger(y) || y < 2000) throw new Error('Invalid year'); return y }

export function buildMarginDrivers(release: DescriptiveRelease, q: Record<keyof ReturnType<typeof marginDriverSql>, Row[]>) {
  const yearly = new Map(q.yearly.map(r => [yearOf(r), r])), years = [...yearly.keys()].sort()
  if (!years.length) throw new Error('No eligible sales')
  // The cells must describe exactly the margin-eligible population of the yearly query.
  const cellSum = new Map<number, Seg>()
  for (const r of q.cells) { const y = yearOf(r), s = cellSum.get(y) ?? {gm_net: 0, gm: 0}; s.gm_net += num(r.gm_net_php); s.gm += num(r.gm_php); cellSum.set(y, s) }
  for (const y of years) { const r = yearly.get(y)!, c = cellSum.get(y) ?? {gm_net: 0, gm: 0}
    if (cents(c.gm_net) !== cents(r.gm_net_php === null ? 0 : num(r.gm_net_php)) || cents(c.gm) !== cents(r.gm_php === null ? 0 : num(r.gm_php))) throw new Error('Margin queries do not reconcile') }
  const netOf = new Map<number, number>(years.map(y => [y, num(yearly.get(y)!.net_php)]))
  if (cents(q.orders.reduce((n, r) => n + num(r.net_php), 0)) !== cents([...netOf.values()].reduce((a, b) => a + b, 0))) throw new Error('Order query does not reconcile')

  // Buyer labels: the largest by margin-eligible sales over the whole period; the rest are grouped.
  const buyerTotal = new Map<string, number>(); for (const r of q.cells) buyerTotal.set(String(r.buyer), (buyerTotal.get(String(r.buyer)) ?? 0) + num(r.gm_net_php))
  const topBuyers = new Set([...buyerTotal].sort((a, b) => b[1] - a[1]).slice(0, MARGIN_RULES.buyerLabels).map(([k]) => k))
  const segments = (y: number, key: 'buyer' | 'category') => {
    const m = new Map<string, Seg>()
    for (const r of q.cells) if (yearOf(r) === y) { const k = key === 'buyer' ? (topBuyers.has(String(r.buyer)) ? String(r.buyer) : 'OTHER LABELS') : String(r.category)
      const s = m.get(k) ?? {gm_net: 0, gm: 0}; s.gm_net += num(r.gm_net_php); s.gm += num(r.gm_php); m.set(k, s) }
    return m
  }
  const marginOf = (y: number) => { const c = cellSum.get(y); return c && c.gm_net !== 0 ? 100 * c.gm / c.gm_net : null }
  const outYears = years.map((y, i) => {
    const r = yearly.get(y)!, net = netOf.get(y)!, gmNet = cellSum.get(y)?.gm_net ?? 0
    const prev = i ? years[i - 1] : null, m = marginOf(y), m0 = prev === null ? null : marginOf(prev)
    const change = prev === null || m === null || m0 === null ? null : {from_year: prev, change_pts: m - m0,
      by_buyer: splitMarginChange(segments(prev, 'buyer'), segments(y, 'buyer')), by_category: splitMarginChange(segments(prev, 'category'), segments(y, 'category'))}
    const coverage = costCoverage(r, net, gmNet)
    return {year: y, months: num(r.months), net_php: net, gross_margin_php: cellSum.get(y)?.gm ?? 0, margin_pct: m, margin_coverage_pct: net > 0 ? 100 * gmNet / net : null, coverage, change}
  }).map((row, i, all) => {
    const prev = i ? all[i - 1].coverage.value_coverage_pct : null, cur = row.coverage.value_coverage_pct
    const shift = prev === null || cur === null ? null : cur - prev
    return {...row, coverage: {...row.coverage, value_coverage_change_pts: shift, cohort_shift_flag: shift !== null && Math.abs(shift) > COVERAGE_SHIFT_PTS}}
  })

  // Products for the latest year: top by sales, plus high-sales labels well below the company margin.
  const latest = years.at(-1)!, prior = years.length > 1 ? years.at(-2)! : null, companyMargin = marginOf(latest)
  const prodRows = (y: number) => q.products.filter(r => yearOf(r) === y).map(r => {
    const gmNet = r.gm_net_php === null ? null : num(r.gm_net_php), gm = r.gm_php === null ? null : num(r.gm_php)
    return {product: String(r.normalized_product), net_php: num(r.net_php), margin_pct: gmNet !== null && gm !== null && gmNet !== 0 ? 100 * gm / gmNet : null}
  }).filter(p => p.net_php > 0).sort((a, b) => b.net_php - a.net_php)
  const now = prodRows(latest), before = new Map(prior === null ? [] : prodRows(prior).map(p => [p.product, p]))
  const withPrior = (p: ReturnType<typeof prodRows>[number]) => ({...p, prior_net_php: before.get(p.product)?.net_php ?? null, prior_margin_pct: before.get(p.product)?.margin_pct ?? null})
  const lowMargin = companyMargin === null ? [] : now.slice(0, MARGIN_RULES.lowMarginTopN).filter(p => p.margin_pct !== null && p.margin_pct < companyMargin - MARGIN_RULES.lowMarginGapPts)

  // Order regularity: the last N recorded months, buyer labels holding at least the minimum share of sales there.
  const periods = [...new Set(q.orders.map(r => String(r.period)))].sort().slice(-MARGIN_RULES.regularityMonths)
  const window = q.orders.filter(r => periods.includes(String(r.period))), windowNet = window.reduce((n, r) => n + num(r.net_php), 0)
  const byBuyer = new Map<string, Row[]>(); for (const r of window) byBuyer.set(String(r.buyer), [...(byBuyer.get(String(r.buyer)) ?? []), r])
  const regularity = [...byBuyer].map(([buyer, rows]) => {
    const net = rows.reduce((n, r) => n + num(r.net_php), 0), orders = rows.map(r => num(r.orders)), active = rows.filter(r => num(r.orders) > 0).length
    const monthly = periods.map(p => rows.filter(r => r.period === p).reduce((n, r) => n + num(r.net_php), 0)), mean = monthly.reduce((a, b) => a + b, 0) / periods.length
    const sd = Math.sqrt(monthly.reduce((n, v) => n + (v - mean) ** 2, 0) / periods.length)
    return {buyer, share_pct: windowNet > 0 ? 100 * net / windowNet : 0, active_months: active, months: periods.length, total_orders: orders.reduce((a, b) => a + b, 0),
      median_orders_per_active_month: median(orders.filter(v => v > 0)), monthly_sales_cv: mean > 0 ? sd / mean : null}
  }).filter(r => r.share_pct >= MARGIN_RULES.regularityMinSharePct).sort((a, b) => b.share_pct - a.share_pct)
    .map(r => ({...r, pattern: r.active_months < r.months / 2 ? 'Occasional' : r.monthly_sales_cv !== null && r.monthly_sales_cv > 1 ? 'Lumpy' : 'Regular'}))

  return {status: 'margin_drivers', source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version},
    rules: MARGIN_RULES, latest_year: latest, latest_year_months: num(yearly.get(latest)!.months), years: outYears,
    products: {year: latest, compared_with: prior, company_margin_pct: companyMargin, top: now.slice(0, MARGIN_RULES.products).map(withPrior), low_margin: lowMargin.map(withPrior)},
    regularity: {from: periods[0] ?? null, to: periods.at(-1) ?? null, buyers: regularity},
    notes: {margin: 'Gross margin before operating expenses, using only rows whose cost and sales pass quality checks; coverage shows the share of net sales included.',
      split: 'Mix: margin change from sales moving between buyer labels or product types. Rate: margin change inside each label or type. The two add up to the full change.',
      labels: 'Buyer labels follow source-workbook conventions that changed between years; product names are source labels, not verified SKUs.',
      coverage: `Value coverage is the share of net sales whose cost passes checks; row coverage is the share of lines. Sales without a usable cost are shown by sign and their margin is unknown, not zero. A coverage change above ${COVERAGE_SHIFT_PTS} points between years is flagged because part of the margin change may come from which records have costs.`,
      regularity: 'Occasional: orders in fewer than half the months. Lumpy: monthly sales vary more than their average (CV above 1). Regular: otherwise.'},
    interpretation: 'recorded_counts_and_ratios_only', forecast_approved: false, procurement_approved: false}
}

export async function readMarginDrivers(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute), sql = marginDriverSql(release)
  const [yearly, cells, products, orders] = await Promise.all([
    execute(sql.yearly, {rowLimit: 50}), execute(sql.cells, {rowLimit: 5000}), execute(sql.products, {rowLimit: 20000}), execute(sql.orders, {rowLimit: 20000}),
  ])
  return buildMarginDrivers(release, {yearly: yearly.rows, cells: cells.rows, products: products.rows, orders: orders.rows})
}
