import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease, originalItemizedFactSql} from './originalItemizedSource'
import type {DescriptiveRelease} from './descriptiveSource'

/**
 * Business categories for a pharmaceutical distributor (decision 045): eligible itemized net sales by year, business
 * category and subcategory, read from workspace.medshield_warehouse.vw_itemized_generic_v2 (catalog v2 joined to pinned
 * Gold v0). Each year is reconciled to the pinned itemized fact in the same request; any mismatch fails with no
 * substitute values. Labels missing from the catalog are shown as their own bucket, never redistributed.
 */
export const PRODUCT_CATEGORIES = {view: 'workspace.medshield_warehouse.vw_itemized_generic_v2', decision: '045'} as const
export const NOT_IN_CATALOG = 'Not in catalog'
type Row = Record<string, string | null>
const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const cents = (v: number) => Math.round(v * 100)

export const productCategorySql = `SELECT CAST(calendar_year AS STRING) AS year, COALESCE(business_category, '${NOT_IN_CATALOG}') AS category,
    COALESCE(business_subcategory, '') AS subcategory, CAST(SUM(net_sales) AS STRING) AS net_php, CAST(COUNT(DISTINCT normalized_product) AS STRING) AS labels
  FROM ${PRODUCT_CATEGORIES.view} WHERE is_net_sales_technically_eligible GROUP BY 1, 2, 3`
const factYearSql = (release: DescriptiveRelease) =>
  `SELECT CAST(calendar_year AS STRING) AS year, CAST(SUM(net_sales) AS STRING) AS net_php FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible GROUP BY 1`

type Sub = {subcategory: string; net_php: number; labels: number}
type Cat = {category: string; net_php: number; share_pct: number; subcategories: (Sub & {share_of_category_pct: number})[]}

function summarize(rows: Row[], total: number): Cat[] {
  const by = new Map<string, Map<string, Sub>>()
  for (const r of rows) {
    const cat = String(r.category), sub = String(r.subcategory || 'Not subdivided')
    const m = by.get(cat) ?? new Map<string, Sub>(), s = m.get(sub) ?? {subcategory: sub, net_php: 0, labels: 0}
    s.net_php += num(r.net_php); s.labels += num(r.labels); m.set(sub, s); by.set(cat, m)
  }
  return [...by].map(([category, subs]) => {
    const net = [...subs.values()].reduce((a, s) => a + s.net_php, 0)
    return {category, net_php: net, share_pct: total ? 100 * net / total : 0,
      subcategories: [...subs.values()].sort((a, b) => b.net_php - a.net_php).map(s => ({...s, share_of_category_pct: net ? 100 * s.net_php / net : 0}))}
  }).sort((a, b) => b.net_php - a.net_php)
}

export function buildProductCategories(release: DescriptiveRelease, fact: Row[], rows: Row[]) {
  const factYear = new Map(fact.map(r => [Number(r.year), num(r.net_php)]))
  const years = [...factYear.keys()].sort((a, b) => a - b)
  if (!years.length || !rows.length) throw new Error('Product categories unavailable')
  for (const r of rows) if (!factYear.has(Number(r.year))) throw new Error('Product categories include a year outside the pinned fact')
  for (const y of years) {
    const got = rows.filter(r => Number(r.year) === y).reduce((a, r) => a + num(r.net_php), 0)
    if (cents(got) !== cents(factYear.get(y)!)) throw new Error('Product categories do not reconcile')
  }
  const total = [...factYear.values()].reduce((a, b) => a + b, 0)
  return {status: 'product_categories_candidate',
    source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version, view: PRODUCT_CATEGORIES.view, decision: PRODUCT_CATEGORIES.decision, total_php: total},
    all_years: summarize(rows, total),
    years: years.map(y => ({year: y, total_php: factYear.get(y)!, categories: summarize(rows.filter(r => Number(r.year) === y), factYear.get(y)!)})),
    notes: {classification: 'Business categories come from catalog v2 (decisions 043–046), verified by Adrian on the client side on 29 November 2026 (decision 052).',
      not_in_catalog: `${NOT_IN_CATALOG} is shown as recorded; its value is never redistributed.`},
    interpretation: 'recorded_counts_and_ratios_only', forecast_approved: false, procurement_approved: false}
}

export async function readProductCategories(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [fact, rows] = await Promise.all([execute(factYearSql(release), {rowLimit: 50}), execute(productCategorySql, {rowLimit: 5000})])
  return buildProductCategories(release, fact.rows, rows.rows)
}
