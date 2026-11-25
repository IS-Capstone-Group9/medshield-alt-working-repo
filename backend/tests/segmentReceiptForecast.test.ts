import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import {buildSegmentReceiptForecast, readSegmentReceiptForecast, segmentReceiptSql} from '../src/segmentReceiptForecast'

const dir = path.join(__dirname, '..', '..', 'outputs', 'activity_breakdown_20261123')
const csv = (f: string) => readFileSync(path.join(dir, f), 'utf8').trim().split('\n').slice(1).map(l => l.split(','))
const rows = [
  ...csv('buyer_monthly.csv').filter(c => c[1] === 'private_accounts').map(c => ({period: c[0], segment: 'private_accounts', receipts: c[2]})),
  ...csv('area_monthly.csv').filter(c => c[1] === 'QUEZON').map(c => ({period: c[0], segment: 'quezon', receipts: c[2]})),
  ...csv('area_monthly.csv').filter(c => c[1] === 'BATANGAS').map(c => ({period: c[0], segment: 'batangas', receipts: c[2]})),
]

test('reproduces the registered segment backtests and gives a Q4 2026 range', () => {
  const d = buildSegmentReceiptForecast(rows)
  assert.deepEqual(d.segments.map(s => s.id), ['private_accounts', 'quezon', 'batangas'])
  for (const s of d.segments) { assert.equal(s.backtest.scored, 11); assert.equal(s.next.period, '2026Q4'); assert.ok(s.backtest.wape_pct < 20 && s.next.low < s.next.forecast && s.next.forecast < s.next.high) }
  const p = d.segments[0]
  assert.equal(p.next.forecast, 135.5); assert.ok(Math.abs(p.next.low - 108.7407) < 1e-3 && Math.abs(p.next.high - 157.6172) < 1e-3)
  assert.deepEqual(d.segments.map(s => s.study_rule_passed), [true, false, false])
  assert.equal(d.forecast_approved, false)
})

test('fails closed on changed, invalid or empty data', () => {
  assert.throws(() => buildSegmentReceiptForecast(rows.map(r => r.segment === 'quezon' && r.period === '2025-02' ? {...r, receipts: String(Number(r.receipts) * 4)} : r)), /reproduce|approval/)
  assert.throws(() => buildSegmentReceiptForecast(rows.map(r => r.period === '2024-01' ? {...r, receipts: ''} : r)), /Invalid/)
  assert.throws(() => buildSegmentReceiptForecast([]), /No segment/)
})

test('reads the approved sales view only', async () => {
  let sql = ''
  const d = await readSegmentReceiptForecast((async (s: string) => { sql = s; return {rows} }) as never)
  assert.match(sql, /medshield_warehouse\.sales_area_v1/); assert.equal(sql, segmentReceiptSql())
  assert.equal(d.status, 'segment_receipt_forecast')
})
