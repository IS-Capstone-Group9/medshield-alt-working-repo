import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {parseHistoricalReview, validateHistoricalReview} from '../src/historicalModelReview'
import {validateResearchGold} from '../src/researchOutcomes'

const raw = readFileSync(path.resolve(__dirname, '../../outputs/historical_model_closeout_20261119_7a5ab6d6/payload.json'), 'utf8')
const p = parseHistoricalReview(raw)
test('nine matched methods retain original source metrics and development selection, without activation', () => {
  assert.equal(p.methods.length, 9)
  assert.equal(p.overall_development_choice, 'recent_weighted_6')
  assert.equal(p.methods.find(m => m.id === 'local_ridge_100')!.guard!.passes, false)
  assert.equal(p.availability.october_2026, 'unavailable_user_report')
  assert.throws(() => parseHistoricalReview(raw + ' '))
})
test('semantic validation rejects changed target, metrics, chronology, decision or acceptance', () => {
  for (const change of [
    (q: typeof p) => {q.methods[4].points[0].actual += 1},
    (q: typeof p) => {q.methods[4].wape_pct -= 1},
    (q: typeof p) => {q.methods[4].points[0].origin_period = '2024-01'},
    (q: typeof p) => {q.overall_development_choice = 'local_ridge_100'},
    (q: typeof p) => {q.availability.new_accepted_months = 1},
    (q: typeof p) => {q.methods[4].guard!.passes = true},
  ]) {const q = structuredClone(p); change(q); assert.throws(() => validateHistoricalReview(q))}
})
test('five miss rankings and signed buyer/product offsets must reconcile to full reference errors', () => {
  assert.equal(p.diagnosis.misses.length, 5)
  assert.ok(p.diagnosis.misses.some(m => m.buyer_contributions.some(c => c.contribution_php < 0)))
  const changed = structuredClone(p); changed.diagnosis.misses[0].buyer_contributions[0].contribution_php += .01
  assert.throws(() => validateHistoricalReview(changed))
  const omitted = structuredClone(p); omitted.diagnosis.misses.pop()
  assert.throws(() => validateHistoricalReview(omitted))
})
test('Gold identity, monthly coverage and cents are checked with no local substitute', () => {
  const release = {dataset_id: p.source.dataset_id, fact_delta_version: 0}
  const rows = p.source.gold_controls.map(r => ({period: r.period, eligible: String(r.eligible), net_php: r.net_php}))
  validateResearchGold(p, release, rows)
  assert.throws(() => validateResearchGold(p, {...release, fact_delta_version: 1}, rows))
  assert.throws(() => validateResearchGold(p, release, rows.slice(1)))
  const changed = structuredClone(rows); changed[0].net_php = String(Number(changed[0].net_php) + .01)
  assert.throws(() => validateResearchGold(p, release, changed))
})
