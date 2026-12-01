import { executeDatabricksStatement } from './databricks'
import { readOriginalItemizedRelease, originalItemizedFactSql } from './originalItemizedSource'
import type { DescriptiveRelease } from './descriptiveSource'

/**
 * Gold v2 Business Taxonomy Analytics (Decisions 064–065) and Routine Forecast by Business Category (Decision 066).
 *
 * Governance boundaries (docs/DECISIONS.md decisions 002, 004, 005, 006, 017, 064, 065, 066):
 * - Reads directly from verified Databricks Unity Catalog tables:
 *     - workspace.medshield_warehouse.mart_business_category_monthly_v1 (reconciled to pinned Gold v2 by year)
 *     - workspace.medshield_warehouse.forecast_business_category_v1 (Decision 066, mean_6 reference on routine sales)
 * - Fails closed on Databricks unavailability, empty tables, or any cent-level reconciliation mismatch.
 * - Zero-denominator margins and shares return null rather than inventing rates.
 * - Candidate planning figures only: forecast_approved and procurement_approved remain false.
 */

type Row = Record<string, string | null>

export const BUSINESS_CATEGORY_MART_TABLE = 'workspace.medshield_warehouse.mart_business_category_monthly_v1'
export const CATEGORY_FORECAST_TABLE = 'workspace.medshield_warehouse.forecast_business_category_v1'

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const reqNum = (v: string | null | undefined, label: string): number => {
  const n = Number(v)
  if (v === null || v === undefined || v === '' || !Number.isFinite(n)) {
    throw new Error(`Invalid numeric value for ${label}`)
  }
  return n
}

const optNum = (v: string | null | undefined): number | null => {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

const cents = (v: number) => Math.round(v * 100)
const round2 = (v: number) => Math.round(v * 100) / 100
const round1 = (v: number) => Math.round(v * 10) / 10

export const businessCategoryMartSql = `SELECT
    CAST(YEAR(calendar_month) AS STRING) AS year,
    CAST(MONTH(calendar_month) AS STRING) AS month,
    analysis_scope,
    business_category,
    business_subcategory,
    CAST(SUM(lines) AS STRING) AS lines,
    CAST(SUM(net_sales) AS STRING) AS net_sales,
    CAST(SUM(gross_margin) AS STRING) AS gross_margin,
    CAST(SUM(margin_eligible_net_sales) AS STRING) AS margin_eligible_net_sales,
    CAST(SUM(routine_net_sales) AS STRING) AS routine_net_sales,
    CAST(SUM(large_order_net_sales) AS STRING) AS large_order_net_sales
  FROM ${BUSINESS_CATEGORY_MART_TABLE}
  GROUP BY 1, 2, 3, 4, 5`

export const factYearTotalsSql = (release: DescriptiveRelease) =>
  `SELECT CAST(calendar_year AS STRING) AS year, CAST(SUM(net_sales) AS STRING) AS net_php
   FROM ${originalItemizedFactSql(release, 'itemized')}
   WHERE is_net_sales_eligible
   GROUP BY 1`

export const categoryForecastSql = `SELECT
    series,
    CAST(routine_last_12m_php AS STRING) AS routine_last_12m_php,
    CAST(large_orders_last_12m_php AS STRING) AS large_orders_last_12m_php,
    CAST(test_wape_pct AS STRING) AS test_wape_pct,
    CAST(test_bias_pct AS STRING) AS test_bias_pct,
    CAST(test_months AS STRING) AS test_months,
    CAST(range_inside_pct AS STRING) AS range_inside_pct,
    status,
    CAST(forecast_next_month_php AS STRING) AS forecast_next_month_php,
    CAST(range_low_php AS STRING) AS range_low_php,
    CAST(range_high_php AS STRING) AS range_high_php,
    CAST(forecast_quarter_php AS STRING) AS forecast_quarter_php,
    latest_month,
    next_month,
    rules_sha256
  FROM ${CATEGORY_FORECAST_TABLE}`

interface ParsedMartRow {
  year: number
  month: number
  ym: string
  analysis_scope: string
  business_category: string
  business_subcategory: string
  lines: number
  net_sales: number
  gross_margin: number
  margin_eligible_net_sales: number
  routine_net_sales: number
  large_order_net_sales: number
}

export interface CategorySummaryRow {
  category: string
  analysis_scope: string
  net_sales_php: number
  share_pct: number
  gross_margin_php: number
  margin_eligible_net_php: number
  gross_margin_pct: number | null
  routine_net_php: number
  large_order_net_php: number
  large_order_share_pct: number | null
  lines: number
  subcategories: Array<{
    subcategory: string
    net_sales_php: number
    share_of_category_pct: number
    lines: number
  }>
}

export interface ScopeSummaryRow {
  analysis_scope: string
  net_sales_php: number
  share_pct: number
  gross_margin_pct: number | null
  routine_net_php: number
  large_order_net_php: number
  large_order_share_pct: number | null
  lines: number
}

export interface DiagnosticCategoryDriver {
  category: string
  analysis_scope: string
  current_php: number
  prior_php: number
  delta_php: number
  contribution_pct: number | null
  routine_delta_php: number
  large_order_delta_php: number
  current_margin_pct: number | null
  prior_margin_pct: number | null
  margin_delta_pts: number | null
}

export type CategoryPostureCode =
  | 'routine_range'
  | 'tender_reserve'
  | 'order_on_demand'
  | 'separate_non_medical'

export interface PrescriptiveCategoryPosture {
  category: string
  analysis_scope: string
  net_last_12m_php: number
  routine_last_12m_php: number
  large_order_last_12m_php: number
  large_order_share_pct: number | null
  gross_margin_pct: number | null
  posture_code: CategoryPostureCode
  posture_label: string
  planning_guidance: string
}

function summarizeByCategory(rows: ParsedMartRow[], totalNet: number): CategorySummaryRow[] {
  const byCat = new Map<
    string,
    {
      scope: string
      net: number
      margin: number
      marginDenom: number
      routine: number
      large: number
      lines: number
      subs: Map<string, { net: number; lines: number }>
    }
  >()

  for (const r of rows) {
    const entry = byCat.get(r.business_category) ?? {
      scope: r.analysis_scope,
      net: 0,
      margin: 0,
      marginDenom: 0,
      routine: 0,
      large: 0,
      lines: 0,
      subs: new Map<string, { net: number; lines: number }>(),
    }
    entry.net += r.net_sales
    entry.margin += r.gross_margin
    entry.marginDenom += r.margin_eligible_net_sales
    entry.routine += r.routine_net_sales
    entry.large += r.large_order_net_sales
    entry.lines += r.lines
    const sub = entry.subs.get(r.business_subcategory) ?? { net: 0, lines: 0 }
    sub.net += r.net_sales
    sub.lines += r.lines
    entry.subs.set(r.business_subcategory, sub)
    byCat.set(r.business_category, entry)
  }

  return [...byCat.entries()]
    .map(([category, e]) => ({
      category,
      analysis_scope: e.scope,
      net_sales_php: round2(e.net),
      share_pct: totalNet !== 0 ? round2((100 * e.net) / totalNet) : 0,
      gross_margin_php: round2(e.margin),
      margin_eligible_net_php: round2(e.marginDenom),
      gross_margin_pct: e.marginDenom > 0 ? round1((100 * e.margin) / e.marginDenom) : null,
      routine_net_php: round2(e.routine),
      large_order_net_php: round2(e.large),
      large_order_share_pct: e.net > 0 ? round1((100 * e.large) / e.net) : null,
      lines: e.lines,
      subcategories: [...e.subs.entries()]
        .map(([subcategory, s]) => ({
          subcategory,
          net_sales_php: round2(s.net),
          share_of_category_pct: e.net !== 0 ? round2((100 * s.net) / e.net) : 0,
          lines: s.lines,
        }))
        .sort((a, b) => b.net_sales_php - a.net_sales_php),
    }))
    .sort((a, b) => b.net_sales_php - a.net_sales_php)
}

function summarizeByScope(rows: ParsedMartRow[], totalNet: number): ScopeSummaryRow[] {
  const byScope = new Map<
    string,
    { net: number; margin: number; marginDenom: number; routine: number; large: number; lines: number }
  >()

  for (const r of rows) {
    const e = byScope.get(r.analysis_scope) ?? {
      net: 0,
      margin: 0,
      marginDenom: 0,
      routine: 0,
      large: 0,
      lines: 0,
    }
    e.net += r.net_sales
    e.margin += r.gross_margin
    e.marginDenom += r.margin_eligible_net_sales
    e.routine += r.routine_net_sales
    e.large += r.large_order_net_sales
    e.lines += r.lines
    byScope.set(r.analysis_scope, e)
  }

  return [...byScope.entries()]
    .map(([analysis_scope, e]) => ({
      analysis_scope,
      net_sales_php: round2(e.net),
      share_pct: totalNet !== 0 ? round2((100 * e.net) / totalNet) : 0,
      gross_margin_pct: e.marginDenom > 0 ? round1((100 * e.margin) / e.marginDenom) : null,
      routine_net_php: round2(e.routine),
      large_order_net_php: round2(e.large),
      large_order_share_pct: e.net > 0 ? round1((100 * e.large) / e.net) : null,
      lines: e.lines,
    }))
    .sort((a, b) => b.net_sales_php - a.net_sales_php)
}

function formatMatchedPeriodLabel(currentYear: number, priorYear: number, months: number[]): string {
  if (!months.length) return `${currentYear} vs ${priorYear}`
  const first = MONTH_SHORT[months[0] - 1] ?? `M${months[0]}`
  const last = MONTH_SHORT[months[months.length - 1] - 1] ?? `M${months[months.length - 1]}`
  const span = months.length === 1 ? first : `${first}–${last}`
  return `${span} ${currentYear} vs ${span} ${priorYear}`
}

function classifyPosture(
  analysisScope: string,
  routineLast12m: number,
  largeOrderSharePct: number | null,
): { code: CategoryPostureCode; label: string; guidance: string } {
  if (analysisScope !== 'medical' && analysisScope !== 'unclassified') {
    return {
      code: 'separate_non_medical',
      label: 'Keep separate (non-medical)',
      guidance: 'Real revenue, but keep outside pharmaceutical safety-stock and clinical buffers.',
    }
  }
  if (largeOrderSharePct !== null && largeOrderSharePct >= 50) {
    return {
      code: 'tender_reserve',
      label: 'Tender / large-order reserve',
      guidance: 'Half or more of recent value arrived in ≥₱500k receipts; size a separate reserve rather than inflating routine stock.',
    }
  }
  if (routineLast12m >= 1_000_000) {
    return {
      code: 'routine_range',
      label: 'Routine core — plan by range',
      guidance: 'Sustained routine volume; plan with range-based replenishment and A-class stock policy.',
    }
  }
  return {
    code: 'order_on_demand',
    label: 'Intermittent — order on demand',
    guidance: 'Lower or irregular routine volume; avoid holding standing buffer stock without confirmed orders.',
  }
}

export function buildBusinessCategoryAnalytics(release: DescriptiveRelease, factRows: Row[], martRows: Row[]) {
  const factYear = new Map<number, number>()
  for (const r of factRows) {
    factYear.set(reqNum(r.year, 'fact.year'), reqNum(r.net_php, 'fact.net_php'))
  }
  const years = [...factYear.keys()].sort((a, b) => a - b)
  if (!years.length || !martRows.length) {
    throw new Error('Business category mart unavailable')
  }

  const parsed: ParsedMartRow[] = martRows.map((r, idx) => {
    const year = reqNum(r.year, `mart[${idx}].year`)
    const month = reqNum(r.month, `mart[${idx}].month`)
    if (month < 1 || month > 12) throw new Error(`Invalid month ${month}`)
    const net = reqNum(r.net_sales, `mart[${idx}].net_sales`)
    const routine = reqNum(r.routine_net_sales, `mart[${idx}].routine_net_sales`)
    const large = reqNum(r.large_order_net_sales, `mart[${idx}].large_order_net_sales`)
    if (cents(routine + large) !== cents(net)) {
      throw new Error(`Routine + large order mismatch for ${r.business_category} ${year}-${month}`)
    }
    return {
      year,
      month,
      ym: `${year}-${String(month).padStart(2, '0')}`,
      analysis_scope: String(r.analysis_scope ?? 'unclassified'),
      business_category: String(r.business_category ?? 'Unclassified'),
      business_subcategory: String(r.business_subcategory || 'Not subdivided'),
      lines: reqNum(r.lines, `mart[${idx}].lines`),
      net_sales: net,
      gross_margin: reqNum(r.gross_margin, `mart[${idx}].gross_margin`),
      margin_eligible_net_sales: reqNum(r.margin_eligible_net_sales, `mart[${idx}].margin_eligible_net_sales`),
      routine_net_sales: routine,
      large_order_net_sales: large,
    }
  })

  // Fail-closed reconciliation: every year in mart must match pinned Gold v2 to the cent.
  for (const r of parsed) {
    if (!factYear.has(r.year)) {
      throw new Error(`Business category mart includes year ${r.year} outside pinned Gold`)
    }
  }
  for (const y of years) {
    const martYearSum = parsed.filter((r) => r.year === y).reduce((acc, r) => acc + r.net_sales, 0)
    if (cents(martYearSum) !== cents(factYear.get(y)!)) {
      throw new Error(`Business category mart does not reconcile to Gold for ${y}`)
    }
  }

  const totalNet = round2([...factYear.values()].reduce((acc, v) => acc + v, 0))
  const distinctMonths = [...new Set(parsed.map((r) => r.ym))].sort()
  const latestMonth = distinctMonths[distinctMonths.length - 1]

  // Diagnostic matched-period YoY driver decomposition (latest year vs prior year on shared calendar months).
  const latestYear = years[years.length - 1]
  const priorYear = years.includes(latestYear - 1) ? latestYear - 1 : years.length >= 2 ? years[years.length - 2] : null

  let diagnosticYoy: {
    current_year: number
    prior_year: number
    matched_months: number[]
    period_label: string
    current_total_php: number
    prior_total_php: number
    total_delta_php: number
    total_delta_pct: number | null
    reconciliation_diff_php: number
    by_category: DiagnosticCategoryDriver[]
  } | null = null

  if (priorYear !== null) {
    const currentMonthSet = new Set(parsed.filter((r) => r.year === latestYear).map((r) => r.month))
    const priorMonthSet = new Set(parsed.filter((r) => r.year === priorYear).map((r) => r.month))
    const matchedMonths = [...currentMonthSet].filter((m) => priorMonthSet.has(m)).sort((a, b) => a - b)

    if (matchedMonths.length > 0) {
      const matchedSet = new Set(matchedMonths)
      const currRows = parsed.filter((r) => r.year === latestYear && matchedSet.has(r.month))
      const prevRows = parsed.filter((r) => r.year === priorYear && matchedSet.has(r.month))

      const agg = (list: ParsedMartRow[]) => {
        const m = new Map<
          string,
          { scope: string; net: number; routine: number; large: number; margin: number; marginDenom: number }
        >()
        for (const r of list) {
          const e = m.get(r.business_category) ?? {
            scope: r.analysis_scope,
            net: 0,
            routine: 0,
            large: 0,
            margin: 0,
            marginDenom: 0,
          }
          e.net += r.net_sales
          e.routine += r.routine_net_sales
          e.large += r.large_order_net_sales
          e.margin += r.gross_margin
          e.marginDenom += r.margin_eligible_net_sales
          m.set(r.business_category, e)
        }
        return m
      }

      const currMap = agg(currRows)
      const prevMap = agg(prevRows)
      const allCats = [...new Set([...currMap.keys(), ...prevMap.keys()])]

      const currTotal = round2(currRows.reduce((a, r) => a + r.net_sales, 0))
      const prevTotal = round2(prevRows.reduce((a, r) => a + r.net_sales, 0))
      const totalDelta = round2(currTotal - prevTotal)

      const drivers: DiagnosticCategoryDriver[] = allCats
        .map((category) => {
          const c = currMap.get(category)
          const p = prevMap.get(category)
          const currPhp = round2(c?.net ?? 0)
          const prevPhp = round2(p?.net ?? 0)
          const deltaPhp = round2(currPhp - prevPhp)
          const currMarginPct = c && c.marginDenom > 0 ? round1((100 * c.margin) / c.marginDenom) : null
          const priorMarginPct = p && p.marginDenom > 0 ? round1((100 * p.margin) / p.marginDenom) : null
          return {
            category,
            analysis_scope: c?.scope ?? p?.scope ?? 'unclassified',
            current_php: currPhp,
            prior_php: prevPhp,
            delta_php: deltaPhp,
            contribution_pct: totalDelta !== 0 ? round1((100 * deltaPhp) / totalDelta) : null,
            routine_delta_php: round2((c?.routine ?? 0) - (p?.routine ?? 0)),
            large_order_delta_php: round2((c?.large ?? 0) - (p?.large ?? 0)),
            current_margin_pct: currMarginPct,
            prior_margin_pct: priorMarginPct,
            margin_delta_pts:
              currMarginPct !== null && priorMarginPct !== null ? round1(currMarginPct - priorMarginPct) : null,
          }
        })
        .sort((a, b) => Math.abs(b.delta_php) - Math.abs(a.delta_php))

      const sumDrivers = round2(drivers.reduce((a, d) => a + d.delta_php, 0))
      diagnosticYoy = {
        current_year: latestYear,
        prior_year: priorYear,
        matched_months: matchedMonths,
        period_label: formatMatchedPeriodLabel(latestYear, priorYear, matchedMonths),
        current_total_php: currTotal,
        prior_total_php: prevTotal,
        total_delta_php: totalDelta,
        total_delta_pct: prevTotal !== 0 ? round1((100 * totalDelta) / prevTotal) : null,
        reconciliation_diff_php: round2(sumDrivers - totalDelta),
        by_category: drivers,
      }
    }
  }

  // Prescriptive category posture based on observed last 12 months.
  const last12Months = new Set(distinctMonths.slice(-12))
  const last12Rows = parsed.filter((r) => last12Months.has(r.ym))
  const last12Total = last12Rows.reduce((a, r) => a + r.net_sales, 0)
  const last12Cats = summarizeByCategory(last12Rows, last12Total)

  const prescriptivePosture: PrescriptiveCategoryPosture[] = last12Cats.map((c) => {
    const p = classifyPosture(c.analysis_scope, c.routine_net_php, c.large_order_share_pct)
    return {
      category: c.category,
      analysis_scope: c.analysis_scope,
      net_last_12m_php: c.net_sales_php,
      routine_last_12m_php: c.routine_net_php,
      large_order_last_12m_php: c.large_order_net_php,
      large_order_share_pct: c.large_order_share_pct,
      gross_margin_pct: c.gross_margin_pct,
      posture_code: p.code,
      posture_label: p.label,
      planning_guidance: p.guidance,
    }
  })

  return {
    status: 'business_category_analytics_v2',
    decisions: ['064', '065'],
    source: {
      dataset_id: release.dataset_id,
      fact_version: release.fact_delta_version,
      mart_table: BUSINESS_CATEGORY_MART_TABLE,
      total_php: totalNet,
      latest_month: latestMonth,
      years_covered: `${years[0]}–${years[years.length - 1]}`,
    },
    scope_summary: summarizeByScope(parsed, totalNet),
    all_years: summarizeByCategory(parsed, totalNet),
    years: years.map((y) => {
      const yRows = parsed.filter((r) => r.year === y)
      const yTotal = round2(factYear.get(y)!)
      return {
        year: y,
        total_php: yTotal,
        scope_summary: summarizeByScope(yRows, yTotal),
        categories: summarizeByCategory(yRows, yTotal),
      }
    }),
    diagnostic_yoy: diagnosticYoy,
    prescriptive_posture: {
      window_months: [...last12Months].sort(),
      total_last_12m_php: round2(last12Total),
      categories: prescriptivePosture,
      guardrail: 'Category planning posture is descriptive guidance from observed routine vs ≥₱500k order mix. It does not authorize stock targets or purchases.',
    },
    forecast_approved: false,
    procurement_approved: false,
  }
}

export async function readBusinessCategoryAnalytics(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [fact, mart] = await Promise.all([
    execute(factYearTotalsSql(release), { rowLimit: 50 }),
    execute(businessCategoryMartSql, { rowLimit: 10000 }),
  ])
  return buildBusinessCategoryAnalytics(release, fact.rows, mart.rows)
}

export interface CategoryForecastRow {
  series: string
  routine_last_12m_php: number
  large_orders_last_12m_php: number
  test_wape_pct: number | null
  test_bias_pct: number | null
  test_months: number
  range_inside_pct: number
  status: 'peso forecast' | 'too irregular for a peso forecast'
  forecast_next_month_php: number | null
  range_low_php: number | null
  range_high_php: number | null
  forecast_quarter_php: number | null
  /** Average monthly miss in pesos over the backtest months; null when it could not be recomputed or did not reproduce test_wape_pct. */
  avg_monthly_miss_php?: number | null
  worst_month_miss_php?: number | null
  avg_monthly_routine_php?: number | null
}

export const categoryRoutineMonthlySql = `SELECT DATE_FORMAT(calendar_month, 'yyyy-MM') AS period, analysis_scope, business_category,
    CAST(SUM(routine_net_sales) AS STRING) AS routine_php
  FROM ${BUSINESS_CATEGORY_MART_TABLE}
  GROUP BY 1, 2, 3`

const shiftMonth = (mo: string, k: number) => { const [y, m] = mo.split('-').map(Number); const i = y * 12 + m - 1 + k; return `${Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}` }

/**
 * Peso miss per series, recomputed with the decision-066 rules (mean_6 one month ahead, targets 2024-01 .. latest month;
 * months without records count as zero, as in outputs/category_forecast_20261130/run.py). Series: Company total,
 * All medical, All non-medical and each medical category. A series is returned only when its recomputed WAPE matches the
 * stored test_wape_pct within 0.1 point; otherwise its peso miss stays unavailable.
 */
export function buildCategoryPesoMiss(rows: Row[], latestMonth: string, storedWape: Map<string, number | null>) {
  const series = new Map<string, Map<string, number>>()
  const add = (k: string, p: string, v: number) => { const s = series.get(k) ?? new Map<string, number>(); s.set(p, (s.get(p) ?? 0) + v); series.set(k, s) }
  for (const r of rows) {
    const p = String(r.period ?? ''); if (!/^\d{4}-\d{2}$/.test(p)) throw new Error('Invalid category month')
    const v = reqNum(r.routine_php, 'routine_php')
    add('Company total', p, v)
    if (r.analysis_scope === 'medical') { add('All medical', p, v); add(String(r.business_category ?? ''), p, v) }
    else if (r.analysis_scope === 'non_medical') add('All non-medical', p, v)
  }
  const out = new Map<string, {avg_monthly_miss_php: number; worst_month_miss_php: number; avg_monthly_routine_php: number}>()
  for (const [name, s] of series) {
    const errs: number[] = []; let den = 0
    for (let o = '2023-12'; o < latestMonth; o = shiftMonth(o, 1)) {
      let f = 0; for (let k = -5; k <= 0; k++) f += s.get(shiftMonth(o, k)) ?? 0
      const a = s.get(shiftMonth(o, 1)) ?? 0
      errs.push(Math.abs(f / 6 - a)); den += Math.abs(a)
    }
    const stored = storedWape.get(name)
    if (!errs.length || den === 0 || stored === undefined || stored === null) continue
    const wape = 100 * errs.reduce((x, y) => x + y, 0) / den
    if (Math.abs(wape - stored) > 0.1) continue
    out.set(name, {avg_monthly_miss_php: errs.reduce((x, y) => x + y, 0) / errs.length, worst_month_miss_php: Math.max(...errs), avg_monthly_routine_php: den / errs.length})
  }
  return out
}

export function buildCategoryForecasts(rows: Row[]) {
  if (!rows.length) {
    throw new Error('Category forecasts table is empty')
  }

  const latestMonth = String(rows[0].latest_month ?? '').trim()
  const nextMonth = String(rows[0].next_month ?? '').trim()
  const rulesSha = String(rows[0].rules_sha256 ?? '').trim()
  if (!latestMonth || !nextMonth || !rulesSha) {
    throw new Error('Category forecasts metadata incomplete')
  }

  const parsed: CategoryForecastRow[] = rows.map((r, idx) => {
    if (
      String(r.latest_month ?? '').trim() !== latestMonth ||
      String(r.next_month ?? '').trim() !== nextMonth ||
      String(r.rules_sha256 ?? '').trim() !== rulesSha
    ) {
      throw new Error(`Category forecast metadata mismatch at row ${idx}`)
    }
    const rawStatus = String(r.status ?? '').trim()
    if (rawStatus !== 'peso forecast' && rawStatus !== 'too irregular for a peso forecast') {
      throw new Error(`Unexpected category forecast status: ${rawStatus}`)
    }
    const nextPhp = optNum(r.forecast_next_month_php)
    const lowPhp = optNum(r.range_low_php)
    const highPhp = optNum(r.range_high_php)
    const quarterPhp = optNum(r.forecast_quarter_php)

    if (rawStatus === 'peso forecast') {
      if (nextPhp === null || lowPhp === null || highPhp === null || quarterPhp === null) {
        throw new Error(`Missing peso forecast values for ${r.series}`)
      }
    } else if (nextPhp !== null || quarterPhp !== null) {
      throw new Error(`Irregular series ${r.series} must not publish peso forecast values`)
    }

    return {
      series: String(r.series ?? ''),
      routine_last_12m_php: reqNum(r.routine_last_12m_php, `forecast[${idx}].routine_last_12m_php`),
      large_orders_last_12m_php: reqNum(r.large_orders_last_12m_php, `forecast[${idx}].large_orders_last_12m_php`),
      test_wape_pct: optNum(r.test_wape_pct),
      test_bias_pct: optNum(r.test_bias_pct),
      test_months: reqNum(r.test_months, `forecast[${idx}].test_months`),
      range_inside_pct: reqNum(r.range_inside_pct, `forecast[${idx}].range_inside_pct`),
      status: rawStatus,
      forecast_next_month_php: nextPhp,
      range_low_php: lowPhp,
      range_high_php: highPhp,
      forecast_quarter_php: quarterPhp,
    }
  })

  const withPeso = parsed.filter((r) => r.status === 'peso forecast')
  const irregular = parsed.filter((r) => r.status === 'too irregular for a peso forecast')

  return {
    status: 'category_forecasts_candidate',
    decision: '066',
    method: 'mean_6_routine_under_500k',
    source: {
      table: CATEGORY_FORECAST_TABLE,
      latest_month: latestMonth,
      next_month: nextMonth,
      rules_sha256: rulesSha,
    },
    counts: {
      total_series: parsed.length,
      with_peso_forecast: withPeso.length,
      too_irregular: irregular.length,
    },
    with_peso_forecast: withPeso,
    irregular_series: irregular,
    bias_note:
      'mean_6 under-forecasts by 11–20% during growth; read the point estimate as a conservative floor and use the 80% range for planning.',
    guardrail:
      'Candidate planning figures on Gold v2 routine sales (<₱500k receipts). Not an approved forecast or purchase quantity; disease and weather remain planning context only (Decision 017).',
    forecast_approved: false,
    procurement_approved: false,
  }
}

export async function readCategoryForecasts(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [forecast, controls] = await Promise.all([
    execute(categoryForecastSql, { rowLimit: 100 }),
    execute(`SELECT DATE_FORMAT(MAX(month_start), 'yyyy-MM') AS latest_month
      FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible`, { rowLimit: 1 }),
  ])
  const result = buildCategoryForecasts(forecast.rows)
  if (controls.rows.length !== 1 || controls.rows[0].latest_month !== result.source.latest_month) {
    throw new Error('Category forecasts do not match the active sales cutoff')
  }
  // Peso miss is an added column: if its query fails or a series does not reproduce, that cell is unavailable (null);
  // the forecasts themselves are unaffected and no substitute value is shown.
  let miss = new Map<string, {avg_monthly_miss_php: number; worst_month_miss_php: number; avg_monthly_routine_php: number}>()
  try {
    const monthly = await execute(categoryRoutineMonthlySql, { rowLimit: 5000 })
    const stored = new Map([...result.with_peso_forecast, ...result.irregular_series].map(r => [r.series, r.test_wape_pct]))
    miss = buildCategoryPesoMiss(monthly.rows, result.source.latest_month, stored)
  } catch { /* column shows unavailable */ }
  const withMiss = (r: CategoryForecastRow): CategoryForecastRow => ({...r, avg_monthly_miss_php: miss.get(r.series)?.avg_monthly_miss_php ?? null,
    worst_month_miss_php: miss.get(r.series)?.worst_month_miss_php ?? null, avg_monthly_routine_php: miss.get(r.series)?.avg_monthly_routine_php ?? null})
  return {...result, with_peso_forecast: result.with_peso_forecast.map(withMiss), irregular_series: result.irregular_series.map(withMiss),
    peso_miss_note: 'Average monthly miss in pesos over the same backtest months as the % miss (Jan 2024 onward). A large % miss on a small category can cost little; rank by pesos to see where forecast error costs money.'}
}
