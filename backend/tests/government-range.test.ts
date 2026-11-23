import test from 'node:test'
import assert from 'node:assert/strict'
import {governmentAmountRange} from '../src/diagnosticBreakdowns'

const months = Array.from({length: 60}, (_, k) => `${2019 + Math.floor(k / 12)}-${String(k % 12 + 1).padStart(2, '0')}`)

test('Government range uses only Government documents, zero months and linear percentiles', () => {
  const docs = months.flatMap((p, k) => [
    ...(k % 3 ? [{period: p, net_php: String(1_000_000 * (k % 5 + 1)), area: 'government '}] : []),
    {period: p, net_php: '99000000', area: 'HOSPITAL'},
  ])
  const r = governmentAmountRange(months, docs)
  assert.equal(r.next_month, '2024-01')
  const last24 = months.slice(-24).map((p, i) => { const k = 36 + i; return k % 3 ? 1_000_000 * (k % 5 + 1) : 0 }).sort((a, b) => a - b)
  const lin = (q: number) => { const pos = q * 23, lo = Math.floor(pos); return last24[lo] + (last24[Math.min(lo + 1, 23)] - last24[lo]) * (pos - lo) }
  assert.equal(r.next_month_low_php, lin(.1)); assert.equal(r.next_month_high_php, lin(.9))
  assert.ok(r.next_month_high_php < 99_000_000)
  assert.equal(r.test_coverage_pct, null)
  assert.equal(r.usable, false)
})
