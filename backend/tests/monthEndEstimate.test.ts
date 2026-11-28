import test from 'node:test'
import assert from 'node:assert/strict'
import {buildMonthEndEstimate, manilaToday, monthEndSql, MONTH_END} from '../src/monthEndEstimate'

const months = (from: string, to: string) => { const out: string[] = []; let [y, m] = from.split('-').map(Number)
  while (`${y}-${String(m).padStart(2, '0')}` <= to) { out.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m === 13) { y++; m = 1 } } return out }
// Invented series: every month 100 with 60 by day 20, so pace = 100, mean_6 = 100 and every estimate is exact.
const flat = (to = '2026-09') => months('2020-01', to).map(p => ({period: p, net_php: '100.00', mtd_php: '60.00', last_delivery: `${p}-28`}))

test('fails closed when the registered evaluation does not reproduce', () => {
  assert.throws(() => buildMonthEndEstimate(flat(), '2026-11-21'), /does not reproduce/)
})

test('fails closed on a missing month, a missing window start or a bad number', () => {
  const gap = flat().filter(r => r.period !== '2023-05')
  assert.throws(() => buildMonthEndEstimate(gap, '2026-11-21'), /Gap/)
  assert.throws(() => buildMonthEndEstimate(flat().slice(1), '2026-11-21'), /Window start/)
  const bad = flat(); bad[40] = {...bad[40], net_php: ''}
  assert.throws(() => buildMonthEndEstimate(bad, '2026-11-21'), /Invalid number/)
  assert.throws(() => buildMonthEndEstimate(flat(), '21/11/2026'), /Invalid date/)
})

test('ignores months before 2020-01 (earlier Gold months have gaps)', () => {
  const rows = [{period: '2017-03', net_php: '5', mtd_php: '1', last_delivery: '2017-03-01'}, ...flat()]
  assert.throws(() => buildMonthEndEstimate(rows, '2026-11-21'), /does not reproduce/) // reached the reproduction step, not the gap check
})

test('uses a 2020-01 window and fixed method constants', () => {
  assert.equal(MONTH_END.start, '2020-01'); assert.equal(MONTH_END.day, 20); assert.equal(MONTH_END.weight, 0.75)
  assert.match(monthEndSql, /DAY\(date_delivered\) <= 20/); assert.match(monthEndSql, /VERSION AS OF 0/); assert.match(monthEndSql, /is_net_sales_technically_eligible/)
})

test('Manila date is used for the current month', () => {
  assert.equal(manilaToday(new Date('2026-11-20T17:00:00Z')), '2026-11-21')
  assert.equal(manilaToday(new Date('2026-11-20T15:00:00Z')), '2026-11-20')
})

const ZERO = {...MONTH_END.evaluation, estimate_wape_pct: 0, estimate_bias_pct: 0, mean6_wape_pct: 0, mean6_bias_pct: 0}

test('after the final client month the estimate is a backtest demonstration, not live', () => {
  const d = buildMonthEndEstimate(flat(), '2026-11-21', ZERO)
  assert.equal(d.forecast_approved, false); assert.equal(d.current.state, 'after_final_data'); assert.equal(d.current.estimate, null); assert.match(d.current.note!, /backtest demonstration/); assert.equal(d.source.latest_month, '2026-09')
  assert.equal(d.recent.length, 12); assert.equal(d.recent.at(-1)!.month, '2026-09'); assert.equal(d.recent.at(-1)!.estimate_php, 100)
  assert.equal(d.evaluation.reproduces_registered, true); assert.equal(d.evaluation.months, 33)
  assert.equal(d.recent_summary!.months, 12); assert.equal(d.recent_summary!.estimate.wape_pct, 0)
})

test('says it is too early before day 20 and estimates from day 20', () => {
  const rows = flat('2026-11'); rows[rows.length - 1] = {...rows.at(-1)!, net_php: '90.00', mtd_php: '90.00'}
  const early = buildMonthEndEstimate(rows, '2026-11-19', ZERO)
  assert.equal(early.current.state, 'before_day'); assert.equal(early.current.estimate, null)
  assert.ok(early.recent.every(r => r.month < '2026-11'))
  const live = buildMonthEndEstimate(rows, '2026-11-20', ZERO)
  assert.equal(live.current.state, 'estimate')
  const e = live.current.estimate!
  assert.equal(e.month_to_date_php, 90); assert.equal(e.median_share_by_day_pct, 60); assert.equal(e.pace_php, 150); assert.equal(e.mean6_php, 100)
  assert.equal(e.estimate_php, 0.75 * 150 + 0.25 * 100)
})
