import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {parseSarimaPayload, sarimaScore, validateSarimaSource} from '../src/sarimaComparison'

const raw = readFileSync(path.resolve(__dirname, '../../outputs/sarima_comparison_20261118/payload.json'), 'utf8')
const payload = parseSarimaPayload(raw)
const release = {dataset_id: payload.identity.input_manifest.dataset_id, fact_delta_version: 0} as never
const rows = () => payload.history.map(h => ({period: h.period, lines: h.recorded ? '100' : '0', routine_php: String(h.actual ?? 0)}))

test('retained payload metrics and approval boundaries validate', () => {
  assert.equal(payload.points.length, 57)
  assert.equal(payload.activation_allowed, false)
  assert.equal(payload.summaries.retrospective.passed, false)
  assert.throws(() => parseSarimaPayload(raw + ' '), /unavailable or inconsistent/)
  validateSarimaSource(payload, release, rows())
})
test('hand-computable signed metrics distinguish zero actual and unavailable fits', () => {
  const input = [{actual: 10, sarima: 8, mean_6: 15}, {actual: 0, sarima: 2, mean_6: 0}, {actual: 10, sarima: null, mean_6: 8}] as never
  const result = sarimaScore(input, 'sarima')
  assert.equal(result.n, 2); assert.equal(result.expected, 3)
  assert.equal(result.wape_pct, 40); assert.equal(result.mae_php, 2); assert.equal(result.bias_pct, 0)
  assert.equal(sarimaScore([{actual: 0, sarima: 1}] as never, 'sarima').wape_pct, null)
})
test('source mismatch, duplicate months, changed amounts and new months fail closed', () => {
  assert.throws(() => validateSarimaSource(payload, {...release as object, dataset_id: 'wrong'} as never, rows()))
  assert.throws(() => validateSarimaSource(payload, release, [...rows(), rows()[0]]))
  const changed = rows(); changed.at(-1)!.routine_php = '1'
  assert.throws(() => validateSarimaSource(payload, release, changed))
  assert.throws(() => validateSarimaSource(payload, release, [...rows(), {period: '2026-10', lines: '100', routine_php: '1'}]))
})
test('missing and recorded zero months cannot substitute for each other', () => {
  const changed = rows(); const missing = changed.find(r => r.period === '2017-05')!; missing.lines = '100'
  assert.throws(() => validateSarimaSource(payload, release, changed))
  const missingAmount = rows(); missingAmount.at(-1)!.routine_php = ''
  assert.throws(() => validateSarimaSource(payload, release, missingAmount))
})
