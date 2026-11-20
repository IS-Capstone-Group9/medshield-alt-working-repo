import assert from 'node:assert/strict'
import test from 'node:test'
import { createPlanningReceipt, parsePlanningDecision, planningDecisionListPath, PlanningDecisionInputError } from '../src/planningDecisions'

const release = { dataset_id: 'a'.repeat(64), fact_delta_version: 0 }
const shortlist = 'b'.repeat(64)
const key = 'synthetic test secret for the planning receipt'
const scenario = { status: 'scenario_allocation', spent: 50 }
const assumptions = { budget: 100, acknowledged: true }

test('signed decision binds the authenticated actor, exact assumptions, result and shortlist', () => {
  const receipt = createPlanningReceipt(1, shortlist, release, scenario, assumptions, key, 0)!
  const saved = parsePlanningDecision({ receipt: receipt.token, decision: 'deferred', note: ' Need stock data ' }, 1, key, 1)
  assert.equal(saved.note, 'Need stock data')
  assert.equal(saved.decision, 'deferred')
  assert.equal(saved.scenario_checksum, receipt.scenario_checksum)
  assert.equal(saved.shortlist_checksum, shortlist)
  assert.equal(saved.release_id, release.dataset_id + '@0')
  assert.equal(parsePlanningDecision({ receipt: receipt.token, decision: 'deferred' }, 1, key, 1).id, saved.id)
  for (const [result, input] of [
    [{ ...scenario, spent: 51 }, assumptions],
    [scenario, { ...assumptions, budget: 101 }],
  ]) {
    assert.notEqual(createPlanningReceipt(1, shortlist, release, result, input, key)!.scenario_checksum, saved.scenario_checksum)
  }
  assert.equal(createPlanningReceipt(1, 'unverified', release, scenario, assumptions, key), null)
})

test('rejects missing, altered, other-user and expired receipts and injected decision fields', () => {
  const receipt = createPlanningReceipt(1, shortlist, release, scenario, assumptions, key, 0)!
  const first = receipt.token[0] === 'a' ? 'b' : 'a'
  const body = { receipt: receipt.token, decision: 'adopted' }
  assert.throws(() => parsePlanningDecision({ decision: 'adopted' }, 1, key, 1), PlanningDecisionInputError)
  assert.throws(() => parsePlanningDecision({ ...body, receipt: first + receipt.token.slice(1) }, 1, key, 1), PlanningDecisionInputError)
  assert.throws(() => parsePlanningDecision(body, 2, key, 1), PlanningDecisionInputError)
  assert.throws(() => parsePlanningDecision(body, 1, key, 3600000), PlanningDecisionInputError)
  assert.throws(() => parsePlanningDecision({ ...body, actor_id: 2 }, 1, key, 1), PlanningDecisionInputError)
  assert.throws(() => parsePlanningDecision({ ...body, note: 'bad\u0000note' }, 1, key, 1), PlanningDecisionInputError)
})

test('decision listing scopes analysts to their own account and bounds manager history', () => {
  const filters = (role: string) => new URL(planningDecisionListPath(role, 8), 'https://fixture.invalid').searchParams
  assert.equal(filters('analyst').get('actor_id'), 'eq.8')
  assert.equal(filters('manager').has('actor_id'), false)
  assert.equal(filters('admin').get('limit'), '50')
})
