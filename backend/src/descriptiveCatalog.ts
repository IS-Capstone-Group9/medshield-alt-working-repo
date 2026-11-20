import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease, originalItemizedFactSql} from './originalItemizedSource'
import type {DescriptiveRelease} from './descriptiveSource'
import {PRODUCT_EVIDENCE_POLICY} from './productEvidencePolicy'

/**
 * Catalog review 2017–2026 and products by area, read from the candidate views in
 * workspace.medshield_descriptive_20261117 (outputs/descriptive_databricks_20261117). Each response is reconciled
 * to the pinned itemized fact in the same request; any mismatch fails with no substitute values.
 */
export const DESCRIPTIVE_SCHEMA = 'workspace.medshield_descriptive_20261117'
export const AREA_PRODUCT_RULES = {topPerArea: 10, minAreaSharePct: 1} as const
type Row = Record<string, string | null>
const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const opt = (v: string | null | undefined) => v === null || v === undefined || v === '' ? null : num(v)
const cents = (v: number) => Math.round(v * 100)
const r2 = (v: number | null) => v === null ? null : Math.round(v * 100) / 100, r1 = (v: number | null) => v === null ? null : Math.round(v * 10) / 10
const factYearSql = (release: DescriptiveRelease) =>
  `SELECT CAST(calendar_year AS STRING) AS year, CAST(SUM(net_sales) AS STRING) AS net_php FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible GROUP BY 1`
const factByYear = (rows: Row[]) => new Map(rows.map(r => [Number(r.year), num(r.net_php)]))
const YEARS = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026] as const

export const catalogSql = `SELECT normalized_product, family, product_category, therapeutic_category, CAST(first_sold AS STRING) AS first_sold,
  CAST(last_sold AS STRING) AS last_sold, CAST(years_active AS STRING) AS years_active, CAST(lines AS STRING) AS lines, CAST(areas AS STRING) AS areas, main_area,
  CAST(net_sales_2017_2026 AS STRING) AS net_php, CAST(margin_pct AS STRING) AS margin_pct, ${YEARS.map(y => `CAST(net_${y} AS STRING) AS net_${y}`).join(', ')},
  activity_status, mapping_status FROM ${DESCRIPTIVE_SCHEMA}.vw_product_catalog_review_candidate`

export const CATALOG_COLUMNS = ['product', 'family', 'category', 'therapeutic_category', 'first_sold', 'last_sold', 'years_active', 'lines', 'areas', 'main_area',
  'net_php', 'margin_pct', 'by_year', 'activity', 'mapping'] as const

export function buildCatalogReview(release: DescriptiveRelease, fact: Row[], rows: Row[]) {
  const total = [...factByYear(fact).values()].reduce((a, b) => a + b, 0)
  const products = rows.map(r => ({product: String(r.normalized_product), family: r.family, category: r.product_category, therapeutic_category: r.therapeutic_category,
    first_sold: r.first_sold, last_sold: r.last_sold, years_active: num(r.years_active), lines: num(r.lines), areas: num(r.areas), main_area: r.main_area,
    net_php: num(r.net_php), margin_pct: r1(opt(r.margin_pct)), by_year: YEARS.map(y => r2(opt(r[`net_${y}`]))), activity: String(r.activity_status), mapping: String(r.mapping_status)}))
    .sort((a, b) => b.net_php - a.net_php)
  if (cents(products.reduce((n, p) => n + p.net_php, 0)) !== cents(total)) throw new Error('Catalog review does not reconcile')
  for (const p of products) p.net_php = r2(p.net_php)!
  const count = (key: 'activity' | 'mapping') => products.reduce<Record<string, {labels: number; net_php: number}>>((m, p) => {
    const k = p[key].startsWith('NOT_SOLD_SINCE_') && key === 'activity' ? 'NOT_SOLD_SINCE_2024_OR_EARLIER' : p[key]
    m[k] = {labels: (m[k]?.labels ?? 0) + 1, net_php: (m[k]?.net_php ?? 0) + p.net_php}; return m }, {})
  return {status: 'catalog_review_candidate', source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version, view: `${DESCRIPTIVE_SCHEMA}.vw_product_catalog_review_candidate`, total_php: total},
    product_evidence_policy: PRODUCT_EVIDENCE_POLICY,
    years: [...YEARS], summary: {labels: products.length, by_activity: count('activity'), by_mapping: count('mapping')},
    // Compact table: 5,600+ labels would otherwise repeat every key per row.
    columns: CATALOG_COLUMNS, rows: products.map(p => CATALOG_COLUMNS.map(c => p[c])),
    notes: {labels: 'Product names are source labels; one product can appear under several labels until the product master is approved.',
      category: 'Therapeutic category is a candidate mapping covering the top 200 product families only.',
      pricelist: 'Sales-only products remain included. The standard pricelist is a dated reference, not an exhaustive product master; first recorded sale does not establish a product launch date.'},
    interpretation: 'recorded_counts_and_ratios_only', forecast_approved: false, procurement_approved: false}
}

export const areaProductSql = {
  totals: `SELECT CAST(calendar_year AS STRING) AS year, area, CAST(SUM(net_sales) AS STRING) AS net_php FROM ${DESCRIPTIVE_SCHEMA}.vw_area_product_yearly_candidate GROUP BY 1, 2`,
  top: `SELECT CAST(calendar_year AS STRING) AS year, area, normalized_product, therapeutic_category, CAST(rank_in_area AS STRING) AS rank, CAST(net_sales AS STRING) AS net_php,
    CAST(share_of_area_pct AS STRING) AS share_pct, CAST(margin_pct AS STRING) AS margin_pct FROM ${DESCRIPTIVE_SCHEMA}.vw_area_product_yearly_candidate WHERE rank_in_area <= ${AREA_PRODUCT_RULES.topPerArea}`,
}

export function buildAreaProducts(release: DescriptiveRelease, fact: Row[], totals: Row[], top: Row[]) {
  const factYear = factByYear(fact), areaYear = new Map<number, Map<string, number>>()
  for (const r of totals) { const y = Number(r.year), m = areaYear.get(y) ?? new Map<string, number>(); m.set(String(r.area), num(r.net_php)); areaYear.set(y, m) }
  for (const [y, v] of factYear) if (cents([...(areaYear.get(y)?.values() ?? [])].reduce((a, b) => a + b, 0)) !== cents(v)) throw new Error('Area products do not reconcile')
  const years = [...factYear.keys()].sort((a, b) => a - b)
  return {status: 'area_products_candidate', source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version, view: `${DESCRIPTIVE_SCHEMA}.vw_area_product_yearly_candidate`},
    rules: AREA_PRODUCT_RULES, years: years.map(y => {
      const areas = [...(areaYear.get(y) ?? new Map<string, number>())].map(([area, net]) => ({area, net_php: net, share_pct: 100 * net / factYear.get(y)!}))
        .filter(a => a.share_pct >= AREA_PRODUCT_RULES.minAreaSharePct).sort((a, b) => b.net_php - a.net_php)
      return {year: y, areas: areas.map(a => ({...a, products: top.filter(r => Number(r.year) === y && r.area === a.area)
        .map(r => ({rank: num(r.rank), product: String(r.normalized_product), therapeutic_category: r.therapeutic_category, net_php: num(r.net_php), share_pct: opt(r.share_pct), margin_pct: opt(r.margin_pct)}))
        .sort((p, q) => p.rank - q.rank || q.net_php - p.net_php)}))}
    }),
    notes: {areas: 'Area labels follow source-workbook conventions that changed between years; they are channels or delivery areas, not verified buyers. Areas under 1% of a year are omitted.'},
    interpretation: 'recorded_counts_and_ratios_only', forecast_approved: false, procurement_approved: false}
}

export async function readCatalogReview(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [fact, rows] = await Promise.all([execute(factYearSql(release), {rowLimit: 50}), execute(catalogSql, {rowLimit: 20000})])
  return buildCatalogReview(release, fact.rows, rows.rows)
}

export async function readAreaProducts(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [fact, totals, top] = await Promise.all([execute(factYearSql(release), {rowLimit: 50}), execute(areaProductSql.totals, {rowLimit: 2000}), execute(areaProductSql.top, {rowLimit: 20000})])
  return buildAreaProducts(release, fact.rows, totals.rows, top.rows)
}
