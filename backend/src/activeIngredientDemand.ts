import {executeDatabricksStatement} from './databricks'

/**
 * Demand by active ingredient (decision 022, catalog v2): eligible itemized net sales grouped by the standardized generic
 * (INN) in workspace.medshield_warehouse.vw_itemized_generic_v2. Labels whose generic is unresolved, and non-drug items, are
 * left out of the ranking; their share is reported, never guessed. The view total is reconciled to pinned Gold v0 per year.
 * Generic names are researched candidates, not client-confirmed. Description only; units are not shown (billed units are
 * estimated from price and not verified).
 */
type Row = Record<string, string | null>
export const ACTIVE_INGREDIENT = {view: 'workspace.medshield_warehouse.vw_itemized_generic_v2', decision: '022'} as const
const GOLD = 'workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0'
const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const cents = (v: number) => Math.round(v * 100)

export const activeIngredientSql = {
  cells: `SELECT CAST(calendar_year AS STRING) AS year, generic_inn, MAX(atc_level1) AS atc_level1, CAST(SUM(net_sales) AS STRING) AS net_php
    FROM ${ACTIVE_INGREDIENT.view} WHERE is_net_sales_technically_eligible GROUP BY 1, 2`,
  gold: `SELECT CAST(YEAR(date_delivered) AS STRING) AS year, CAST(SUM(net_sales) AS STRING) AS net_php FROM ${GOLD} WHERE is_net_sales_technically_eligible GROUP BY 1`,
}

export function buildActiveIngredientDemand(cells: Row[], gold: Row[], top = 15) {
  const goldYear = new Map(gold.map(r => [Number(r.year), num(r.net_php)]))
  const yearSum = new Map<number, number>(); for (const r of cells) yearSum.set(Number(r.year), (yearSum.get(Number(r.year)) ?? 0) + num(r.net_php))
  for (const [y, v] of goldYear) if (cents(yearSum.get(y) ?? 0) !== cents(v)) throw new Error('Active ingredient view does not reconcile')
  const years = [...goldYear.keys()].sort((a, b) => a - b), latest = years.at(-1)!
  const total = [...goldYear.values()].reduce((a, b) => a + b, 0)
  const resolved = cells.filter(r => r.generic_inn)
  const agg = new Map<string, {inn: string; atc: string | null; all: number; byYear: Record<number, number>}>()
  for (const r of resolved) {
    const k = String(r.generic_inn), a = agg.get(k) ?? {inn: k, atc: r.atc_level1 || null, all: 0, byYear: {}}
    a.all += num(r.net_php); a.byYear[Number(r.year)] = (a.byYear[Number(r.year)] ?? 0) + num(r.net_php); a.atc = a.atc ?? (r.atc_level1 || null); agg.set(k, a)
  }
  const resolvedTotal = resolved.reduce((n, r) => n + num(r.net_php), 0)
  const latestTotal = goldYear.get(latest)!, latestResolved = resolved.filter(r => Number(r.year) === latest).reduce((n, r) => n + num(r.net_php), 0)
  const ingredients = [...agg.values()].sort((a, b) => b.all - a.all).slice(0, top).map(a => ({generic_inn: a.inn, atc_group: a.atc,
    net_php_all_years: a.all, share_of_resolved_pct: 100 * a.all / resolvedTotal, net_php_latest_year: a.byYear[latest] ?? 0, by_year: a.byYear}))
  return {status: 'active_ingredient_demand', source: {view: ACTIVE_INGREDIENT.view, decision: ACTIVE_INGREDIENT.decision, total_php: total},
    years, latest_year: latest, distinct_ingredients: agg.size, ingredients,
    resolved_pct_all_years: 100 * resolvedTotal / total, resolved_pct_latest_year: 100 * latestResolved / latestTotal,
    notes: {basis: 'Generic names standardized to INN from the catalog review v2 (registry matches plus researched candidates; not client-confirmed).',
      excluded: 'Products with an unresolved generic and non-drug items are not ranked; their share is shown as excluded.'},
    forecast_approved: false}
}

export async function readActiveIngredientDemand(execute = executeDatabricksStatement) {
  const [cells, gold] = await Promise.all([execute(activeIngredientSql.cells, {rowLimit: 10000}), execute(activeIngredientSql.gold, {rowLimit: 50})])
  return buildActiveIngredientDemand(cells.rows, gold.rows)
}
