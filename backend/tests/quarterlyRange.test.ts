import test from 'node:test'
import assert from 'node:assert/strict'
import {buildQuarterlyRange, percentile, quarterlyForecastWindow} from '../src/quarterlyRange'

test('percentile matches numpy linear interpolation', () => {
  assert.equal(percentile([1, 2, 3, 4], 10), 1.3); assert.equal(percentile([5, 1, 3], 90), 4.6)
})

test('a partial quarter never contributes to its own pre-quarter forecast', () => {
  const months = Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, '0')}`)
  const before = quarterlyForecastWindow(months.slice(0, 9), '2026-09')
  assert.deepEqual(before, { nextQuarter: '2026Q4', forecastHistory: months.slice(3, 9) })
  assert.deepEqual(quarterlyForecastWindow(months.slice(0, 11), '2026-11'), before)
  assert.deepEqual(quarterlyForecastWindow(months, '2026-12'), { nextQuarter: '2027Q1', forecastHistory: months.slice(6) })
})

test('a backtest that does not reproduce the registered result fails with no substitute', () => {
  const rows = []
  for (let y = 2020; y <= 2026; y++) for (let m = 1; m <= (y === 2026 ? 9 : 12); m++)
    rows.push({period: `${y}-${String(m).padStart(2, '0')}`, lines: '100', total_php: '1000000', routine_php: '800000'})
  assert.throws(() => buildQuarterlyRange(rows), /does not reproduce/)
  assert.throws(() => buildQuarterlyRange([]), /No monthly sales/)
})

test('last-quarter comparison uses the previous quarter actual, scores the same test quarters and stays research only', async () => {
  const {lastQuarterComparison} = await import('../src/quarterlyRange')
  const q = [{quarter: '2023Q4', actual: 100}, {quarter: '2024Q1', actual: 120}, {quarter: '2024Q2', actual: 90}]
  const c = lastQuarterComparison(q, ['2024Q1', '2024Q2'], '2024Q3')
  assert.equal(c.scored, 2); assert.equal(c.next.point_php, 90)
  assert.ok(Math.abs(c.wape_pct - 100 * (20 + 30) / 210) < 1e-9); assert.ok(Math.abs(c.bias_pct - 100 * (-20 + 30) / 210) < 1e-9)
  assert.equal(c.status, 'research_only_not_adopted')
})

test('QUARTERLY_RANGE pins its registered backtest cutoff to 2026Q3 so future quarters can roll forward', async () => {
  const {QUARTERLY_RANGE} = await import('../src/quarterlyRange')
  assert.equal(QUARTERLY_RANGE.registered_cutoff, '2026Q3')
})
