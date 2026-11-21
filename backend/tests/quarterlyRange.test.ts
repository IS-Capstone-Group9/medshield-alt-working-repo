import test from 'node:test'
import assert from 'node:assert/strict'
import {buildQuarterlyRange, percentile} from '../src/quarterlyRange'

test('percentile matches numpy linear interpolation', () => {
  assert.equal(percentile([1, 2, 3, 4], 10), 1.3); assert.equal(percentile([5, 1, 3], 90), 4.6)
})

test('a backtest that does not reproduce the registered result fails with no substitute', () => {
  const rows = []
  for (let y = 2020; y <= 2026; y++) for (let m = 1; m <= (y === 2026 ? 9 : 12); m++)
    rows.push({period: `${y}-${String(m).padStart(2, '0')}`, lines: '100', total_php: '1000000', routine_php: '800000'})
  assert.throws(() => buildQuarterlyRange(rows), /does not reproduce/)
  assert.throws(() => buildQuarterlyRange([]), /No monthly sales/)
})
