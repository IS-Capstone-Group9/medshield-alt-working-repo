import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {parseFullModelReview, MODEL_REVIEW_NAMES} from '../src/fullModelReview'
import {validateResearchGold} from '../src/researchOutcomes'
import {modelRegister} from '../src/modelRegister'

const raw = readFileSync(path.resolve(__dirname, '../../outputs/all_models_20261118/payload.json'), 'utf8')
const value = parseFullModelReview(raw)
test('all 36 register entries map exactly to source-bound review with original statuses and false approvals', () => {
  assert.equal(value.methods.length, 36)
  assert.equal(value.new_model_specifications, 0)
  assert.equal(value.activation_allowed, false)
  // The 18 Nov review covers 36 methods; register entries added after it carry no research_method_id and are not part of it.
  const mapped = modelRegister().models.filter(m => m.research_method_id !== undefined)
  assert.equal(new Set(mapped.map(m => m.research_method_id)).size, 36)
  for (const m of mapped) {
    const review = value.methods.find(x => x.id === m.research_method_id)!
    assert.equal(review.name, m.name)
    assert.equal(review.status, m.status + '_historical_test')
    assert.equal(MODEL_REVIEW_NAMES[review.id], review.name)
  }
  assert.throws(() => parseFullModelReview(raw + ' '))
})
test('full review reconciles Gold and rejects changed observations or source version', () => {
  const release = {dataset_id: value.source.dataset_id, fact_delta_version: 0}
  const rows = value.source.gold_controls.map(r => ({period: r.period, eligible: String(r.eligible), net_php: r.net_php}))
  validateResearchGold(value, release, rows)
  assert.throws(() => validateResearchGold(value, {...release, fact_delta_version: 1}, rows))
  assert.throws(() => validateResearchGold(value, release, [...rows, {period: '2026-10', eligible: '1', net_php: '1'}]))
  const changed = rows.map((r, i) => i ? r : {...r, net_php: String(Number(r.net_php) + .01)})
  assert.throws(() => validateResearchGold(value, release, changed))
})
test('missing raw evidence and pending tests remain explicit; original O4 failure stays visible', () => {
  const data = JSON.parse(raw)
  assert.equal(data.methods.find((m: {id: string}) => m.id === 'signals').reproduction.status, 'raw_reconstruction_unavailable')
  const queue = data.methods.find((m: {id: string}) => m.id === 'registered_ets_blend_growth')
  assert.equal(queue.views.length, 0)
  assert.equal(queue.reproduction.status, 'pending_new_months')
  const policy = data.methods.find((m: {id: string}) => m.id === 'order_up_to')
  assert.ok(policy.detail.rows.some((r: unknown[]) => String(r[0]).endsWith('/T2_value_vs_months_of_cover/passes') && r[1] === false))
})
