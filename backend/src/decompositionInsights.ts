import {executeDatabricksStatement} from './databricks'

/**
 * Applied decompositions (outputs/decomposition_20261120): why margin fell (mix vs rate by standard product, imputed costs)
 * and where sales change came from (volume, price, new, lost by buyer type; estimated units, decision 023).
 * Served only when the stored payload's SHA-256 matches the bound hash and each price-volume pair's total change reconciles
 * to pinned Gold v0 (same cell rule: label x year x month x buyer groups with positive net; 2026 pairs January-September).
 * Descriptive identities under stated assumptions; not causal; no substitute values.
 */
type Row = Record<string, string | null>
export const DECOMPOSITION_BINDING = {table: 'workspace.medshield_warehouse.reference_decomposition_v1', sha256: '4be02ca639fdb12c6771136e2ef4acea3a1c8cea88bfe01ba59cd501b4f53d4e'} as const
const GOLD = 'workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0'
const AREA = 'workspace.medshield_warehouse.reference_area_classification_v2'
type Components = Record<string, number>
type PriceVolume = {pair: string; by_buyer_php_m: Record<string, Components>; top_products_php_m: Record<string, [string, number][]>}
type Margin = {pair: string; margin_from_pct: number; margin_to_pct: number; mix_pts: number; rate_pts: number; top_negative_mix: [string, number][]; top_negative_rate: [string, number][]}
type Payload = {margin_mix_rate: Margin[]; price_volume: PriceVolume[]}

export const decompositionGoldSql = `WITH g AS (
    SELECT f.normalized_product, YEAR(f.date_delivered) y, MONTH(f.date_delivered) m, COALESCE(c.buyer_type, 'unresolved') b, SUM(f.net_sales) n
    FROM ${GOLD} f LEFT JOIN ${AREA} c ON c.area_label = f.area WHERE f.is_net_sales_technically_eligible GROUP BY 1, 2, 3, 4)
  SELECT CAST(y AS STRING) year, CAST(SUM(n) AS STRING) full_year, CAST(SUM(CASE WHEN m <= 9 THEN n ELSE 0 END) AS STRING) jan_sep
  FROM g WHERE n > 0 AND y IN (2024, 2025, 2026) GROUP BY y`

const requireValue = (ok: unknown) => { if (!ok) throw new Error('Decomposition evidence invalid or does not reconcile') }

export function buildDecomposition(stored: Row[], gold: Row[]) {
  requireValue(stored.length === 1 && stored[0].payload_sha256 === DECOMPOSITION_BINDING.sha256)
  const p = JSON.parse(String(stored[0].payload_json)) as Payload
  requireValue(Array.isArray(p.margin_mix_rate) && Array.isArray(p.price_volume) && p.price_volume.length === 2)
  const g = new Map(gold.map(r => [Number(r.year), {full: Number(r.full_year), js: Number(r.jan_sep)}]))
  const change = (pair: string) => {
    const [a, b] = pair.split('->').map(Number), js = b === 2026
    const v = (y: number) => { const x = g.get(y); requireValue(x && Number.isFinite(x.full)); return js ? x!.js : x!.full }
    return (v(b) - v(a)) / 1e6
  }
  const priceVolume = p.price_volume.map(pv => {
    const total = Object.values(pv.by_buyer_php_m).reduce((n, c) => n + Object.values(c).reduce((s, x) => s + x, 0), 0)
    requireValue(Math.abs(total - change(pv.pair)) <= 0.1)
    return {...pv, total_change_php_m: total}
  })
  return {status: 'decomposition', margin: p.margin_mix_rate, price_volume: priceVolume,
    notes: {units: 'Pieces are price-based estimates (decision 023) or imputed from the same product\'s price per piece; products whose price per piece jumps more than 1.5x are shown as unit-inconsistent.',
      costs: 'Missing costs are imputed from the same product\'s cost ratio in the nearest year.',
      reading: 'Exact breakdowns of recorded changes under these assumptions; they describe, they do not prove cause. The mix/rate split depends on how products are grouped.'},
    binding: {table: DECOMPOSITION_BINDING.table, payload_sha256: DECOMPOSITION_BINDING.sha256, gold_reconciled: true}, forecast_approved: false}
}

export async function readDecomposition(execute = executeDatabricksStatement) {
  const [stored, gold] = await Promise.all([
    execute(`SELECT payload_sha256, payload_json FROM ${DECOMPOSITION_BINDING.table}`, {rowLimit: 2, timeoutMs: 60_000}),
    execute(decompositionGoldSql, {rowLimit: 10, timeoutMs: 90_000})])
  return buildDecomposition(stored.rows, gold.rows)
}
