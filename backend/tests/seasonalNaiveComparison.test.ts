import test from 'node:test'
import assert from 'node:assert/strict'
import {buildSeasonalNaiveComparison, readSeasonalNaiveComparison} from '../src/seasonalNaiveComparison'
import {routineSalesMonthlySql} from '../src/routineSalesHistory'
import {sarimaMonthlySql} from '../src/sarimaComparison'

const release = {dataset_id: 'a'.repeat(64), fact_delta_version: 0} as never
function rows() {
  return Array.from({length: 117}, (_, i) => ({period: `${2017 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`, lines: '50', routine_php: String(i + 1)}))
}
test('calendar lag, six-recorded-month reference and matched hand-worked errors', () => {
  const result = buildSeasonalNaiveComparison(release, rows()), first = result.points[0]
  assert.equal(first.period, '2022-01'); assert.equal(first.origin_period, '2021-12'); assert.equal(first.lag_period, '2021-01')
  assert.equal(first.actual, 61); assert.equal(first.seasonal_naive, 49); assert.equal(first.mean_6, 57.5)
  assert.equal(result.summaries.development.seasonal_naive.mae, 12)
  assert.equal(result.summaries.development.mean_6_common.mae, 3.5)
  assert.equal(result.summaries.retrospective.common_cases, 33)
  assert.equal(result.forecast_approved, false); assert.equal(result.activation_allowed, false)
})
test('missing calendar lag stays unavailable rather than using compressed observations or mean_6', () => {
  const out = buildSeasonalNaiveComparison(release, rows().filter(r => r.period !== '2023-01'))
  const point = out.points.find(r => r.period === '2024-01')!
  assert.equal(point.seasonal_naive, null); assert.notEqual(point.mean_6, null)
  assert.equal(point.common_case, false); assert.match(point.missing_reason!, /last year not recorded/)
  assert.equal(out.summaries.retrospective.common_cases, 32)
  assert.equal(out.summaries.retrospective.mean_6_all.n, 33)
})
test('observed routine zero is a prediction, but a thin target is unavailable and preserved', () => {
  const input = rows(); input.find(r => r.period === '2023-01')!.routine_php = '0'
  input.find(r => r.period === '2024-02')!.lines = '49'
  const out = buildSeasonalNaiveComparison(release, input)
  assert.equal(out.points.find(r => r.period === '2024-01')!.seasonal_naive, 0)
  assert.equal(out.points.find(r => r.period === '2024-01')!.common_case, true)
  assert.equal(out.points.find(r => r.period === '2024-02')!.actual, null)
  assert.equal(out.summaries.retrospective.expected_cases, 33)
  // A thin February 2024 also removes February 2025's seasonal lag.
  assert.equal(out.points.find(r => r.period === '2025-02')!.seasonal_naive, null)
  assert.equal(out.summaries.retrospective.common_cases, 31)
})
test('future changes cannot affect earlier predictions or references', () => {
  const input = rows(), before = buildSeasonalNaiveComparison(release, input)
  input.filter(r => r.period >= '2024-01').forEach(r => {r.routine_php = '999999'})
  const after = buildSeasonalNaiveComparison(release, input)
  const a = before.points.find(r => r.period === '2024-01')!, b = after.points.find(r => r.period === '2024-01')!
  assert.equal(a.seasonal_naive, b.seasonal_naive); assert.equal(a.mean_6, b.mean_6)
  assert.notEqual(a.actual, b.actual)
})
test('zero denominators leave percentage errors unavailable, absolute errors remain usable', () => {
  const out = buildSeasonalNaiveComparison(release, rows().map(r => ({...r, routine_php: '0'})))
  assert.equal(out.summaries.retrospective.seasonal_naive.wape, null)
  assert.equal(out.summaries.retrospective.seasonal_naive.normalized_bias, null)
  assert.equal(out.summaries.retrospective.seasonal_naive.mae, 0)
})
test('malformed, duplicate, null-valued and empty source data fail closed', () => {
  assert.throws(() => buildSeasonalNaiveComparison(release, []))
  assert.throws(() => buildSeasonalNaiveComparison(release, [...rows(), rows()[0]]))
  for (const bad of [{period: '2024-13', lines: '50', routine_php: '1'}, {period: '2024-01', lines: '-1', routine_php: '1'}, {period: '2024-01', lines: '50', routine_php: ''}, {period: '2024-01', lines: '50', routine_php: null}]) {
    assert.throws(() => buildSeasonalNaiveComparison(release, [bad]))
  }
})
test('reader never substitutes a local source after warehouse failure', async () => {
  await assert.rejects(readSeasonalNaiveComparison((async () => {throw new Error('synthetic source failure')}) as never), /source failure/)
})
test('routine query contract is shared unchanged with SARIMA', () => {
  assert.equal(sarimaMonthlySql, routineSalesMonthlySql)
})
