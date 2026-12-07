import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {SO4_EOQ_SENSITIVITY_BINDING, parseSo4EoqSensitivity, validateSo4EoqSource} from '../src/so4EoqSensitivity'

const REPO_ROOT = path.resolve(__dirname, '../..')

function buildPinnedEoqRaw() {
  const eoqRaw = readFileSync(path.join(REPO_ROOT, 'outputs/eoq_client_inputs_20261202/results.json'), 'utf8')
  const ropRaw = readFileSync(path.join(REPO_ROOT, 'outputs/eoq_client_inputs_20261202/rop_results.json'), 'utf8')
  const eoqData = JSON.parse(eoqRaw)
  const ropData = JSON.parse(ropRaw)
  return JSON.stringify({
    schema_version: 'so4_eoq_rop_sensitivity_v1',
    status: 'scenario_sensitivity_candidate',
    study_date: '2026-12-06',
    post_hoc: true,
    scenario_only: true,
    procurement_approved: false,
    source_identity: {
      dataset_id: 'e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10',
      fact_version: 0,
      eoq_results_sha256: createHash('sha256').update(eoqRaw).digest('hex'),
      evidence_folder: 'outputs/eoq_client_inputs_20261202',
      rop_results_sha256: createHash('sha256').update(ropRaw).digest('hex'),
    },
    population: {
      ingredients_with_demand: eoqData.ingredients_with_demand,
      annual_demand_at_cost_php: eoqData.annual_demand_at_cost_php,
      demand_window: 'Oct 2025–Sep 2026',
      cost_share_of_sales_pct: 41,
      holding_rates: [0.12, 0.15],
      order_costs_php: [500, 1000, 2000, 5000],
      default_holding_rate: 0.12,
      researcher_order_cost_estimate_php: 1000,
      avg_daily_demand_at_cost_php: ropData.avg_daily_demand_at_cost_php,
      days_per_year: ropData.days_per_year,
      lead_days: [7, 14, 30],
      default_lead_days: ropData.default_lead_days,
    },
    assumptions: {
      holding_rate_basis: 'Client storage ₱600k/yr (2.3–4.9% of simulated average stock) + 10% assumed cost of money -> 12% and 15% holding rates.',
      order_cost_basis: 'Ordering cost per PO was not supplied by the client, so it is swept across ₱500–₱5,000. Researcher estimate (approved by Adrian, 2 Dec 2026): ₱1,000/order (~4–5 staff hours at ₱100–₱150/hr plus calls/printing; supplier-paid delivery excluded; ~1–2% of a typical PO at cost).',
      shelf_life_compatibility: 'Median 1.2–1.4 orders/year per ingredient fits safely within the client 2–3 year shelf life.',
      contract_boundary: 'Under contract-driven buying (Decision 068), contract quantities are fixed by contracts; EOQ is a cadence guide for non-contract routine top-up stock only.',
      rop_formula: 'ROP = average daily demand (D / 365) × lead time (L) + empirical safety stock (SS).',
      safety_stock_basis: ropData.safety_stock_method,
    },
    cells: eoqData.cells,
    limitations: [
      'Post-hoc scenario sensitivity on 192 medicine ingredients with routine demand (Oct 2025–Sep 2026); authorizes no purchase orders.',
      'Ordering cost per purchase order is the single missing client input; one verified client number selects the operating row.',
      'Holding rates combine client verbal storage cost (₱50k/month) with an assumed 10% cost of money; no audited average stock value exists.',
      'Applies to non-contract routine top-up replenishment only; contract quantities are set by client contracts.',
      'Reorder point (ROP = average daily demand × lead time + safety stock) uses client verbal lead times (7–30 days, Decision 068) and empirical forecast-error quantiles scaled by sqrt(L / 30); physical on-hand stock and open purchase orders are required before triggering any live reorder.',
    ],
    rop_by_lead_days: ropData.rop_by_lead_days,
    top_ingredients: ropData.top_ingredients,
  })
}

test('SO4 EOQ + ROP sensitivity payload verifies pinned SHA-256, researcher ₱1,000 estimate, and exact ROP sums', () => {
  const raw = buildPinnedEoqRaw()
  assert.equal(createHash('sha256').update(raw, 'utf8').digest('hex'), SO4_EOQ_SENSITIVITY_BINDING.payloadSha256)
  const parsed = parseSo4EoqSensitivity(raw)
  assert.equal(parsed.scenario_only, true)
  assert.equal(parsed.procurement_approved, false)
  assert.equal(parsed.population.ingredients_with_demand, 192)
  assert.equal(parsed.population.avg_daily_demand_at_cost_php, 57668)
  assert.equal(parsed.cells.length, 8)
  const baseCell = parsed.cells.find(c => c.holding_rate === 0.12 && c.order_cost_php === 1000)!
  assert.equal(baseCell.median_orders_per_year, 1.2)
  assert.equal(baseCell.total_orders_per_year, 340)
  assert.equal(baseCell.avg_cycle_stock_php, 2833825)
  assert.equal(baseCell.annual_order_plus_holding_php, 680118)

  assert.equal(parsed.rop_by_lead_days.length, 3)
  const rop14 = parsed.rop_by_lead_days.find(r => r.lead_days === 14)!
  assert.equal(rop14.lead_time_demand_php, 807354)
  assert.equal(rop14.safety_stock_php, 1472731)
  assert.equal(rop14.reorder_point_php, 2280085)
  assert.equal(parsed.top_ingredients.length, 15)
  assert.equal(parsed.top_ingredients[0].ingredient, 'rabies vaccine')
  assert.equal(parsed.top_ingredients[0].rop_by_lead_days['14'].reorder_point_php, 431473)
})

test('SO4 EOQ + ROP sensitivity fails closed on checksum or release drift', () => {
  const raw = buildPinnedEoqRaw()
  assert.throws(() => parseSo4EoqSensitivity(raw.replace('2280085', '2280086')), /unavailable or inconsistent/)
  const parsed = parseSo4EoqSensitivity(raw)
  const release = {dataset_id: parsed.source_identity.dataset_id, fact_delta_version: 0} as any
  assert.doesNotThrow(() => validateSo4EoqSource(parsed, release))
  assert.throws(() => validateSo4EoqSource(parsed, {...release, fact_delta_version: 1}), /unavailable or inconsistent/)
})
