import path from 'node:path'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {buildPrescriptivePolicy} from '../src/prescriptivePolicy'
import {classifyBaseline, baselinePlanEnabled, BASELINE_PLAN} from '../src/baselinePlan'
import {parseUnitCostReference} from '../src/unitCostReference'
const UNIT_COST_REFERENCE = parseUnitCostReference(readFileSync(path.resolve(__dirname, '../../outputs/prescriptive_unit_cost_reference_20261117/family_unit_cost_reference.json'), 'utf8'))

const mapping = {families: {S1: 'STEADY', W1: 'WILD', T1: 'TINY'}, status: 'candidate', definition: 'brand_line', validation: {}}
function rows() {
  const out: Array<Record<string, string>> = []
  for (let i = 0; i < 48; i++) {
    const period = `${2020 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`
    out.push({normalized_product: 'S1', period, net_php: String(1000 + (i % 3) * 50)})
    out.push({normalized_product: 'W1', period, net_php: String(i % 4 === 0 ? 4000 : 100)})
    out.push({normalized_product: 'T1', period, net_php: '5'})
  }
  return out
}

test('baseline plan classifies every family from the policy at 7/14/30 days, with no manual input', () => {
  const byLead = Object.fromEntries(BASELINE_PLAN.leadDays.map(l => [l, buildPrescriptivePolicy(mapping as never, rows(), l, UNIT_COST_REFERENCE)]))
  const plan = classifyBaseline(byLead as never)
  assert.equal(plan.summary.families, plan.families.length); assert.ok(plan.families.length > 0)
  assert.equal(plan.summary.robust + plan.summary.lead_time_sensitive + plan.summary.large_order_driven, plan.families.length)
  for (const f of plan.families) {
    assert.ok(f.order_up_to_php_7d! <= f.order_up_to_php_14d && f.order_up_to_php_14d <= f.order_up_to_php_30d!, f.family)
    if (f.xyz_class === 'Z') assert.equal(f.classification, 'large_order_driven')
    else assert.equal(f.classification, f.lead_time_spread_pct! > BASELINE_PLAN.sensitivityPct ? 'lead_time_sensitive' : 'robust')
  }
  assert.equal(plan.procurement_approved, false); assert.equal(plan.operational_inputs_verified, false)
  assert.ok(plan.validation_crosswalk.transferable_claims.length === 0)
})

test('baseline plan is disabled unless explicitly enabled after approval', () => {
  assert.equal(baselinePlanEnabled({}), false); assert.equal(baselinePlanEnabled({MEDSHIELD_BASELINE_PLAN_ENABLED: 'true'}), false)
  assert.equal(baselinePlanEnabled({MEDSHIELD_BASELINE_PLAN_ENABLED: '1'}), true)
})
