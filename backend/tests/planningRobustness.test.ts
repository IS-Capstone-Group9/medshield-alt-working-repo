import test from 'node:test'
import assert from 'node:assert/strict'
import {planningRobustness, robustnessCsv, ROBUSTNESS_GRID} from '../src/planningRobustness'
import {solvePlanningScenario} from '../src/planningScenario'

const shortlist = {source: {checksum: 'c'}, scope: {sector: 'All', territory: 'all'}, products: [{product: 'A'}, {product: 'B'}]}
const base = {acknowledged: true, checksum: 'c', horizon: 3, budget: 12, minimum_pct: 0,
  items: ['A', 'B'].map(product => ({product, demand: 10, stock: 0, reserve: 0, pack: 1, pack_cost: 1, max_packs: 10}))}

test('G09: base row reproduces the solver and budget sweep finds where the decision changes', () => {
  const r = planningRobustness(base, shortlist)
  assert.equal(r.status, 'planning_robustness')
  const solved = solvePlanningScenario(base, shortlist)
  assert.ok(solved.status === 'scenario_allocation')
  assert.equal(r.rows[0].spend_php, solved.spent); assert.equal(r.rows[0].decision_changed, false)
  assert.deepEqual(r.rows.filter(x => x.dimension === 'budget').map(x => x.value), [...ROBUSTNESS_GRID.budget_multipliers])
  // Budget 12 buys 12 of 20 units; 6 buys fewer, 18 more, 15 more: every budget move changes the purchase decision here.
  const t = r.thresholds.find(x => x.dimension === 'budget')!
  assert.equal(t.robust_across_tested_range, false); assert.deepEqual(t.changes_at, [0.5, 0.75, 1.25, 1.5])
  // No lead-time/shelf sweeps without EOQ/ROP inputs: they would not affect the solver.
  assert.equal(r.rows.some(x => x.dimension === 'lead_days'), false)
  assert.equal(r.company_benefit_claimed, false); assert.equal(r.procurement_execution_approved, false)
})

test('G09: an ample budget is robust; infeasible variations are reported, not dropped', () => {
  const ample = planningRobustness({...base, budget: 1000}, shortlist)
  assert.equal(ample.thresholds.find(x => x.dimension === 'budget')!.robust_across_tested_range, true)
  const tight = planningRobustness({...base, budget: 20, minimum_pct: 100}, shortlist)
  const half = tight.rows.find(x => x.dimension === 'budget' && x.value === 0.5)!
  assert.equal(half.status, 'infeasible'); assert.ok(half.conflicts.length > 0)
  assert.equal(planningRobustness({...base, budget: 1, minimum_pct: 100}, shortlist).status, 'base_not_solved')
})

test('G09: lead-time and shelf-life sweeps apply to products with EOQ/ROP inputs, and CSV is formula-safe', () => {
  const eoq = {annual_demand: 120, order_cost: 100, holding_cost: 1, lead_days: 14, on_order: 0, backorders: 0}
  const body = {...base, budget: 1000, items: base.items.map((x, i) => i ? x : {...x, ...eoq})}
  const r = planningRobustness(body, shortlist)
  assert.deepEqual(r.rows.filter(x => x.dimension === 'lead_days').map(x => x.value), [...ROBUSTNESS_GRID.lead_days])
  assert.deepEqual(r.rows.filter(x => x.dimension === 'shelf_life_days').map(x => x.value), [...ROBUSTNESS_GRID.shelf_life_days])
  const csv = robustnessCsv(r)
  assert.equal(csv.split('\n').length, r.rows.length + 1)
  assert.match(csv.split('\n')[0], /^dimension,value,label/)
})
