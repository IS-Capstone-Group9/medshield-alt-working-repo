import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import {buildReceiptForecast, readReceiptForecast, receiptForecastSql} from '../src/receiptForecast'

const rows = readFileSync(path.join(__dirname, '..', '..', 'outputs', 'count_target_20261123', 'monthly_counts.csv'), 'utf8')
  .trim().split('\n').slice(1).map(l => { const [period, , receipts] = l.split(','); return {period, receipts} })
const results = JSON.parse(readFileSync(path.join(__dirname, '..', '..', 'outputs', 'receipt_forecast_20261123', 'results.json'), 'utf8'))

test('reproduces the pre-registered receipt forecast and ranges', () => {
  const d = buildReceiptForecast(rows)
  const A = results.A_receipts_next_month, B = results.B_receipts_next_quarter
  assert.equal(d.month.next.period, '2026-10'); assert.equal(d.quarter.next.period, '2026Q4')
  assert.ok(Math.abs(d.month.next.forecast - A.forecast) < 1e-9 && Math.abs(d.month.next.low - A.low) < 1e-6 && Math.abs(d.month.next.high - A.high) < 1e-6)
  assert.ok(Math.abs(d.quarter.next.forecast - B.forecast) < 1e-9 && Math.abs(d.quarter.next.low - B.low) < 1e-6 && Math.abs(d.quarter.next.high - B.high) < 1e-6)
  assert.ok(Math.abs(d.month.backtest.wape_pct - A.backtest.wape_pct) < 1e-9 && Math.abs(d.quarter.backtest.bias_pct - B.backtest.bias_pct) < 1e-9)
  assert.equal(d.month.backtest.scored, 33); assert.equal(d.quarter.backtest.scored, 11)
  assert.equal(d.forecast_approved, false)
})

test('fails closed when data does not reproduce or is incomplete', () => {
  assert.throws(() => buildReceiptForecast(rows.map(r => r.period === '2025-03' ? {...r, receipts: String(Number(r.receipts) * 3)} : r)), /reproduce/)
  assert.throws(() => buildReceiptForecast(rows.filter(r => r.period !== '2023-05')), /Missing months/)
  assert.throws(() => buildReceiptForecast(rows.map(r => r.period === '2024-01' ? {...r, receipts: ''} : r)), /Invalid/)
  assert.throws(() => buildReceiptForecast([]), /No monthly/)
})

test('reads the verified warehouse view only', async () => {
  let sql = ''
  const d = await readReceiptForecast((async (s: string) => { sql = s; return {rows} }) as never)
  assert.match(sql, /medshield_warehouse\.sales_routine_activity_v1/); assert.equal(sql, receiptForecastSql())
  assert.equal(d.status, 'receipt_forecast')
})

test('G10: calendar-year reliability windows reconcile to the registered backtest and keep every miss', () => {
  const d = buildReceiptForecast(rows)
  for (const s of [d.month, d.quarter]) {
    const w = s.reliability.windows
    assert.deepEqual(w.map(x => x.window), ['2024', '2025', '2026'])
    assert.equal(w.reduce((n, x) => n + x.scored, 0), s.backtest.scored)
    assert.equal(w.reduce((n, x) => n + x.covered, 0), s.backtest.covered)
    const actualTotal = s.test.reduce((n, p) => n + p.actual, 0)
    const pooled = w.reduce((n, x) => n + x.wape_pct * s.test.filter(p => p.period.startsWith(x.window)).reduce((m, p) => m + p.actual, 0), 0) / actualTotal
    assert.ok(Math.abs(pooled - s.backtest.wape_pct) < 1e-9)
  }
  assert.deepEqual(d.quarter.reliability.windows.map(x => x.low_count), [false, false, true])   // 2026 has 3 quarters
  assert.ok(d.month.reliability.windows.every(x => !x.low_count))
})

test('new post-cutoff months (Oct-Nov 2026) roll next forecast forward while preserving registered backtest verification', () => {
  const extended = [...rows, {period: '2026-10', receipts: '120'}, {period: '2026-11', receipts: '115'}]
  const d = buildReceiptForecast(extended)
  assert.equal(d.latest_period, '2026-11')
  assert.equal(d.month.next.period, '2026-12')
  assert.equal(d.quarter.next.period, '2026Q4')
  assert.equal(d.month.backtest.scored, 33)
  assert.equal(d.quarter.backtest.scored, 11)
  assert.equal(d.reproduces_registered, true)

  const withDec = [...extended, {period: '2026-12', receipts: '130'}]
  const dDec = buildReceiptForecast(withDec)
  assert.equal(dDec.latest_period, '2026-12')
  assert.equal(dDec.month.next.period, '2027-01')
  assert.equal(dDec.quarter.next.period, '2027Q1')
  assert.equal(dDec.quarter.backtest.scored, 11)
})
