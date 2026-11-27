import {solvePlanningScenario} from './planningScenario'

/**
 * G09 assumption-robustness pack. Re-runs the existing scenario solver on the planner's own inputs while one assumption
 * moves at a time across the fixed ranges of config/planning_assumptions.json (A3 lead time, A6 shelf life) plus a budget
 * band. The base row is the unchanged solver result. Each row reports feasibility, spend, fulfilment, unmet units, the
 * gross shelf-life screen and whether the purchase decision (packs per product) differs from the base. All inputs stay
 * entered assumptions: no row is an observed outcome, a company benefit or a purchase approval.
 */
export const ROBUSTNESS_GRID = {
  version: 'planning_robustness_oat_v1',
  budget_multipliers: [0.5, 0.75, 1.25, 1.5],
  lead_days: [7, 10, 14, 21, 30],            // A3 sensitivity values
  shelf_life_days: [180, 365, 540, 730, 1095], // A6 sensitivity values
} as const

type Shortlist = Parameters<typeof solvePlanningScenario>[1]
type Body = Record<string, unknown>
type Variation = {dimension: 'base' | 'budget' | 'lead_days' | 'shelf_life_days'; value: number | null; label: string; body: Body}

const items = (b: Body) => (Array.isArray(b.items) ? b.items : []) as Record<string, unknown>[]
const hasPolicyInputs = (row: Record<string, unknown>) => row.lead_days !== undefined && row.lead_days !== ''

function variations(base: Body): Variation[] {
  const out: Variation[] = [{dimension: 'base', value: null, label: 'Entered scenario', body: base}]
  const budget = Number(base.budget)
  if (Number.isFinite(budget)) for (const m of ROBUSTNESS_GRID.budget_multipliers)
    out.push({dimension: 'budget', value: m, label: `Budget × ${m}`, body: {...base, budget: Math.round(budget * m * 100) / 100}})
  // Lead time and shelf life feed only products with entered EOQ/ROP inputs; otherwise those sweeps would change nothing.
  if (items(base).some(hasPolicyInputs)) {
    for (const d of ROBUSTNESS_GRID.lead_days)
      out.push({dimension: 'lead_days', value: d, label: `Lead time ${d} days`, body: {...base, items: items(base).map(r => hasPolicyInputs(r) ? {...r, lead_days: d} : r)}})
    for (const d of ROBUSTNESS_GRID.shelf_life_days)
      out.push({dimension: 'shelf_life_days', value: d, label: `Shelf life ${d} days`, body: {...base, items: items(base).map(r => hasPolicyInputs(r) ? {...r, shelf_life_days: d} : r)}})
  }
  return out
}

type Solved = ReturnType<typeof solvePlanningScenario>
const decisionOf = (r: Solved) => r.status === 'scenario_allocation' ? Object.fromEntries(r.rows.map(x => [x.product, x.purchase_packs])) : null

export function planningRobustness(body: Body, shortlist: Shortlist) {
  const runs = variations(body).map(v => ({v, r: solvePlanningScenario(v.body, shortlist)}))
  const base = runs[0].r
  if (base.status !== 'scenario_allocation') return {status: 'base_not_solved', base_status: base.status, conflicts: 'conflicts' in base ? base.conflicts : [], rows: []}
  const baseDecision = JSON.stringify(decisionOf(base))
  const rows = runs.map(({v, r}) => {
    const ok = r.status === 'scenario_allocation'
    return {dimension: v.dimension, value: v.value, label: v.label, status: r.status,
      spend_php: ok ? r.spent : null, mean_fulfillment_pct: ok ? r.mean_fulfillment_pct : null,
      unmet_units: ok ? r.rows.reduce((n, x) => n + x.unmet, 0) : null,
      products_exceeding_shelf_screen: ok ? r.rows.filter(x => x.expiry_screen.status === 'exceeds_gross_capacity').length : null,
      reorder_triggers: ok ? r.rows.filter(x => x.inventory_policy?.reorder_triggered).length : null,
      purchase_packs: decisionOf(r), decision_changed: JSON.stringify(decisionOf(r)) !== baseDecision,
      conflicts: 'conflicts' in r ? r.conflicts : []}
  })
  // Threshold = first value in each sweep, in grid order, whose purchase decision or feasibility differs from the base.
  const thresholds = (['budget', 'lead_days', 'shelf_life_days'] as const).map(dim => {
    const sweep = rows.filter(r => r.dimension === dim)
    const changed = sweep.filter(r => r.decision_changed || r.status !== 'scenario_allocation' || r.products_exceeding_shelf_screen !== rows[0].products_exceeding_shelf_screen)
    return {dimension: dim, tested: sweep.map(r => r.value), changes_at: changed.map(r => r.value), robust_across_tested_range: sweep.length > 0 && changed.length === 0}
  }).filter(t => t.tested.length)
  return {status: 'planning_robustness', grid_version: ROBUSTNESS_GRID.version, rows, thresholds,
    base_reproduces_solver: true, assumptions_source: 'config/planning_assumptions.json (A3, A6) and entered budget',
    evidence_label: 'Scenario – assumed inputs', operational_inputs_verified: false, procurement_execution_approved: false, company_benefit_claimed: false,
    note: 'One assumption moves at a time around the entered scenario. Rows compare scenario outcomes under assumed inputs; none is an observed result, a measured saving or a purchase approval.'}
}

export function robustnessCsv(result: ReturnType<typeof planningRobustness>) {
  const head = ['dimension', 'value', 'label', 'status', 'spend_php', 'mean_fulfillment_pct', 'unmet_units', 'products_exceeding_shelf_screen', 'reorder_triggers', 'decision_changed', 'purchase_packs']
  const cell = (v: unknown) => { const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); const t = /^[=+\-@]/.test(s) && typeof v === 'string' ? `'${s}` : s; return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t }
  return [head.join(','), ...result.rows.map(r => head.map(h => cell((r as Record<string, unknown>)[h])).join(','))].join('\n')
}
