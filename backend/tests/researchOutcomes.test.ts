import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {parseResearchOutcomes, validateResearchGold, RESEARCH_METHOD_NAMES} from '../src/researchOutcomes'
import {modelRegister} from '../src/modelRegister'

const raw = readFileSync(path.resolve(__dirname, '../../outputs/research_outcomes_20261118/payload.json'), 'utf8')
const payload = parseResearchOutcomes(raw)
const release = {dataset_id: payload.source.dataset_id, fact_delta_version: 0}
const rows = () => payload.source.gold_controls.map(r => ({period: r.period, eligible: String(r.eligible), net_php: r.net_php}))
test('all ten historical methods preserve failed and activation labels and mapped navigation', () => {
  assert.equal(payload.methods.length, 10); assert.equal(payload.new_models_fitted, 0)
  assert.equal(payload.activation_allowed, false)
  for (const m of payload.methods) {
    assert.equal(m.name, RESEARCH_METHOD_NAMES[m.id]); assert.equal(m.status, 'failed_historical_test')
    assert.equal(modelRegister().models.find(x => x.name === m.name)?.research_method_id, m.id)
  }
  assert.throws(() => parseResearchOutcomes(raw + ' '))
})
test('current Gold controls match exactly; changed cents, counts, periods and identity fail closed', () => {
  validateResearchGold(payload, release, rows())
  const changed = rows(); changed[0].net_php = String(Number(changed[0].net_php) + 0.01)
  assert.throws(() => validateResearchGold(payload, release, changed))
  const count = rows(); count[0].eligible = String(Number(count[0].eligible) + 1)
  assert.throws(() => validateResearchGold(payload, release, count))
  assert.throws(() => validateResearchGold(payload, release, [...rows().slice(1), rows()[1]]))
  assert.throws(() => validateResearchGold(payload, {...release, dataset_id: 'wrong'}, rows()))
})
test('raw statistical passes are preserved separately from operational usability', () => {
  const alert = payload.methods.find(m => m.id === 'surge_alerts')!
  const row = alert.detail.rows.find(r => r[0] === 'Diarrhoeal')!
  assert.equal(row[4], true); assert.equal(row[5], false)
  const day15 = payload.methods.find(m => m.id === 'day15')!
  assert.equal(day15.detail.rows[1].at(-1), false)
  assert.equal(day15.detail.rows[2].at(-1), true)
  assert.equal(day15.activation_allowed, false)
})
