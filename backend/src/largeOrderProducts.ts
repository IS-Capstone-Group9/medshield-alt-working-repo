import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease, originalItemizedFactSql} from './originalItemizedSource'
import {LARGE_DOCUMENT_PHP} from './salesStreams'
import type {DescriptiveRelease} from './descriptiveSource'

/**
 * Which products historically arrive in large orders (Phase 4 of the disease-preparedness plan). Descriptive only.
 * Large order = one delivery receipt (month + DR number) whose eligible net sales total at least ₱500,000, the same rule as
 * the registered routine/large split and readiness ranges. Window January 2020 to the latest month. For each product:
 * value inside large orders, its share of the product's own sales, how many large orders and months it appeared in, and
 * the buyer label that carried most of that value. The large-order total must equal the sum of large receipts, otherwise
 * the route fails with no substitute. A list for pre-positioning review, not a forecast or purchase quantity.
 */
type Row = Record<string, string | null>
export const LARGE_ORDER_PRODUCTS = {start: '2020-01', largePhp: LARGE_DOCUMENT_PHP, top: 25, minLargeOrders: 2} as const
const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const cents = (v: number) => Math.round(v * 100)

export function largeOrderProductSql(release: DescriptiveRelease) {
  return `SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, dr_number, normalized_product AS product,
      COALESCE(NULLIF(product_category, ''), 'unclassified') AS category, COALESCE(NULLIF(UPPER(TRIM(normalized_area)), ''), 'UNLABELLED') AS buyer,
      CAST(SUM(net_sales) AS STRING) AS net_php
    FROM ${originalItemizedFactSql(release, 'itemized')}
    WHERE is_net_sales_eligible AND dr_number IS NOT NULL AND month_start >= DATE'${LARGE_ORDER_PRODUCTS.start}-01'
    GROUP BY 1, 2, 3, 4, 5`
}

export function buildLargeOrderProducts(release: Pick<DescriptiveRelease, 'dataset_id' | 'fact_delta_version'>, rows: Row[]) {
  if (!rows.length) throw new Error('No eligible receipts')
  const docTotal = new Map<string, number>()
  for (const r of rows) { const k = `${r.period}|${r.dr_number}`; docTotal.set(k, (docTotal.get(k) ?? 0) + num(r.net_php)) }
  const large = new Set([...docTotal].filter(([, v]) => v >= LARGE_ORDER_PRODUCTS.largePhp).map(([k]) => k))
  type Agg = {product: string; category: string; total: number; large: number; docs: Set<string>; months: Set<string>; buyers: Map<string, number>; last: string}
  const by = new Map<string, Agg>()
  for (const r of rows) {
    const p = String(r.product), a = by.get(p) ?? {product: p, category: String(r.category), total: 0, large: 0, docs: new Set(), months: new Set(), buyers: new Map(), last: ''}
    const v = num(r.net_php), k = `${r.period}|${r.dr_number}`; a.total += v
    if (large.has(k)) { a.large += v; a.docs.add(k); a.months.add(String(r.period)); a.buyers.set(String(r.buyer), (a.buyers.get(String(r.buyer)) ?? 0) + v); if (String(r.period) > a.last) a.last = String(r.period) }
    by.set(p, a)
  }
  const largeTotal = [...large].reduce((n, k) => n + docTotal.get(k)!, 0)
  if (cents([...by.values()].reduce((n, a) => n + a.large, 0)) !== cents(largeTotal)) throw new Error('Large-order products do not reconcile')
  const periods = [...new Set(rows.map(r => String(r.period)))].sort()
  const products = [...by.values()].filter(a => a.docs.size >= LARGE_ORDER_PRODUCTS.minLargeOrders && a.large > 0)
    .sort((x, y) => y.large - x.large || x.product.localeCompare(y.product)).slice(0, LARGE_ORDER_PRODUCTS.top)
    .map(a => { const top = [...a.buyers].sort((x, y) => y[1] - x[1])[0]
      return {product: a.product, category: a.category, large_order_php: a.large, share_of_product_sales_pct: a.total > 0 ? 100 * a.large / a.total : null,
        share_of_all_large_order_value_pct: 100 * a.large / largeTotal, large_orders: a.docs.size, months_with_large_order: a.months.size,
        main_buyer_label: top[0], main_buyer_share_pct: 100 * top[1] / a.large, last_large_order_month: a.last,
        reading: a.total > 0 && a.large / a.total >= 0.5 ? 'mostly_large_orders' : 'partly_large_orders'} })
  return {status: 'large_order_products', source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version},
    window: {from: periods[0], to: periods.at(-1)}, rule: LARGE_ORDER_PRODUCTS,
    totals: {large_orders: large.size, large_order_php: largeTotal, months_with_large_order: new Set([...large].map(k => k.split('|')[0])).size, months: periods.length,
      top_products_share_pct: 100 * products.reduce((n, p) => n + p.large_order_php, 0) / largeTotal},
    products,
    notes: {use: 'Pre-position review: products that repeatedly arrived inside large orders. Hold readiness (cash, credit or supplier confirmation) rather than stock unless a tender or order is confirmed.',
      limits: 'Historical recorded receipts; product names are source labels, not verified SKUs; buyer labels are not customers. Large-order timing follows no calendar (p = 0.134).'},
    interpretation: 'descriptive_history_not_forecast', forecast_approved: false, procurement_approved: false}
}

export async function readLargeOrderProducts(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const r = await execute(largeOrderProductSql(release), {rowLimit: 100000, timeoutMs: 90_000})
  return buildLargeOrderProducts(release, r.rows)
}
