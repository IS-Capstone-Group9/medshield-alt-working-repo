import {executeDatabricksStatement} from './databricks'

/**
 * Where sales are delivered, by year, province and buyer type (decision 021): reads
 * workspace.medshield_warehouse.vw_itemized_area_classified_v2 (decisions 021 and 022) and reconciles it in the same request to pinned itemized
 * Gold v0 (eligible net per year). Unresolved labels stay unresolved. Description only.
 */
type Row = Record<string, string | null>
export const AREA_CLASSIFICATION = {view: 'workspace.medshield_warehouse.vw_itemized_area_classified_v2', reference: 'workspace.medshield_warehouse.reference_area_classification_v2', decision: '022'} as const
const GOLD = 'workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0'
const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const cents = (v: number) => Math.round(v * 100)

export const areaClassificationSql = {
  cells: `SELECT CAST(calendar_year AS STRING) AS year, COALESCE(province, 'Unresolved') AS province, buyer_type, geography_status,
      CAST(SUM(net_sales) AS STRING) AS net_php FROM ${AREA_CLASSIFICATION.view} WHERE is_net_sales_technically_eligible GROUP BY 1, 2, 3, 4`,
  unmapped: `SELECT CAST(COUNT(*) AS STRING) AS n FROM ${AREA_CLASSIFICATION.view} WHERE standard_label IS NULL`,
  gold: `SELECT CAST(YEAR(date_delivered) AS STRING) AS year, CAST(SUM(net_sales) AS STRING) AS net_php FROM ${GOLD} WHERE is_net_sales_technically_eligible GROUP BY 1`,
}

export function buildAreaClassification(cells: Row[], unmapped: Row[], gold: Row[]) {
  if (num(unmapped[0]?.n) !== 0) throw new Error('Unclassified area labels')
  const goldYear = new Map(gold.map(r => [Number(r.year), num(r.net_php)]))
  const byYear = new Map<number, Row[]>(); for (const r of cells) byYear.set(Number(r.year), [...(byYear.get(Number(r.year)) ?? []), r])
  for (const [y, v] of goldYear) if (cents((byYear.get(y) ?? []).reduce((n, r) => n + num(r.net_php), 0)) !== cents(v)) throw new Error('Area classification does not reconcile')
  const years = [...goldYear.keys()].sort((a, b) => a - b).map(y => {
    const rs = byYear.get(y) ?? [], total = goldYear.get(y)!, share = (f: (r: Row) => boolean) => 100 * rs.filter(f).reduce((n, r) => n + num(r.net_php), 0) / total
    const provinces: Record<string, number> = {}; for (const r of rs) provinces[String(r.province)] = (provinces[String(r.province)] ?? 0) + num(r.net_php)
    const buyers: Record<string, number> = {}; for (const r of rs) buyers[String(r.buyer_type)] = (buyers[String(r.buyer_type)] ?? 0) + num(r.net_php)
    return {year: y, net_php: total, province_known_pct: share(r => r.province !== 'Unresolved'), quezon_pct: share(r => r.province === 'Quezon'),
      government_hospital_pct: share(r => r.buyer_type === 'government' || r.buyer_type === 'hospital'), unresolved_pct: share(r => r.province === 'Unresolved'),
      provinces, buyers}
  })
  const total = years.reduce((n, y) => n + y.net_php, 0), all: Record<string, number> = {}
  for (const y of years) for (const [p, v] of Object.entries(y.provinces)) all[p] = (all[p] ?? 0) + v
  return {status: 'area_classification', source: {view: AREA_CLASSIFICATION.view, decision: AREA_CLASSIFICATION.decision, total_php: total},
    years, provinces_all_years: Object.entries(all).map(([province, net_php]) => ({province, net_php, share_pct: 100 * net_php / total})).sort((a, b) => b.net_php - a.net_php),
    province_known_pct: 100 * (total - (all.Unresolved ?? 0)) / total,
    notes: {basis: 'GOVERNMENT and HOSPITAL are Quezon Province for all years (client confirmation, decision 021). Other province labels name their province. PHARMA (hospital pharmacy channel) is also Quezon (decision 047). Admin, Equipment, Supplies and a few minor labels have no stated place and stay unresolved.',
      scope: 'Itemized sales only; contract summaries (no area) are excluded.'},
    interpretation: 'recorded_delivery_geography', forecast_approved: false}
}

export async function readAreaClassification(execute = executeDatabricksStatement) {
  const [cells, unmapped, gold] = await Promise.all([execute(areaClassificationSql.cells, {rowLimit: 2000}), execute(areaClassificationSql.unmapped, {rowLimit: 1}), execute(areaClassificationSql.gold, {rowLimit: 50})])
  return buildAreaClassification(cells.rows, unmapped.rows, gold.rows)
}
