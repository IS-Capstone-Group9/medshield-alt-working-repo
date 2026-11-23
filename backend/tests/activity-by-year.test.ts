import test from 'node:test'
import assert from 'node:assert/strict'
import {activityByYear} from '../src/diagnosticBreakdowns'

const byMonth = new Map([['2019-12', 5], ['2020-01', 600], ['2020-02', 400]])
const row = {year: '2020', months: '2', pesos: '1000', receipts: '4', receipt_net: '900', receipt_lines: '10', products: '3'}

test('activity by year: from 2020, order size, large share, reconciles to months', () => {
  const docs = [{period: '2020-01', net_php: '550000'}, {period: '2019-12', net_php: '900000'}]
  const [a, ...rest] = activityByYear([{...row, year: '2019', pesos: '5'}, row], docs, byMonth)
  assert.equal(rest.length, 0)
  assert.equal(a.year, 2020); assert.equal(a.pesos_per_receipt_php, 225); assert.equal(a.lines_per_receipt, 2.5)
  assert.equal(a.large_orders, 1); assert.equal(a.large_share_pct, 55000)
})

test('activity by year refuses rows that do not reconcile', () => {
  assert.throws(() => activityByYear([{...row, pesos: '999'}], [], byMonth), /reconcile/)
})
