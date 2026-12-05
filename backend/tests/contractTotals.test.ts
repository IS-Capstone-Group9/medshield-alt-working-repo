import test from 'node:test'
import assert from 'node:assert/strict'
import {buildContractTotals, readContractTotals, contractTotalsSql} from '../src/contractTotals'

const months = [
  {period: '2020-06', contract_rows: '3', contract_net_sales: '10513752.000000', rows_dated_dec_31: '0'},
  {period: '2024-12', contract_rows: '124', contract_net_sales: '21790618.160000', rows_dated_dec_31: '20'},
  {period: '2025-07', contract_rows: '223', contract_net_sales: '85356863.040000', rows_dated_dec_31: '22'},
  {period: '2026-02', contract_rows: '2', contract_net_sales: '669016.750000', rows_dated_dec_31: '0'},
]
const stated = [{workbook_year: '2024', stated_net_sales: '58731059.630000'}]

test('contract totals reconcile to the pinned Gold receipt and aggregate by year', () => {
  const out = buildContractTotals(months, stated)
  assert.equal(out.totals.rows, 352)
  assert.equal(out.totals.rows_dated_dec_31, 42)
  assert.deepEqual(out.years.map(y => y.year), ['2020', '2024', '2025', '2026'])
  assert.equal(out.years.find(y => y.year === '2025')!.net, 85356863.04)
  assert.equal(out.stated[0].stated_net, 58731059.63)
  assert.equal(out.forecast_eligible, false)
  assert.equal(out.product_breakdown, 'unavailable')
})

test('contract totals fail closed when they do not reconcile', () => {
  assert.throws(() => buildContractTotals(months.slice(1), stated), /reconcile/)
  assert.throws(() => buildContractTotals([...months, {...months[0]}], stated), /period/)
  assert.throws(() => buildContractTotals([{...months[0], contract_net_sales: 'x'}, ...months.slice(1)], stated))
})

test('contract totals read only the labelled warehouse objects, never itemized detail', async () => {
  const calls: string[] = []
  const execute = async (sql: string) => { calls.push(sql); return {rows: sql.includes('ref_workbook') ? stated : months} }
  const out = await readContractTotals(execute as never)
  assert.equal(out.months.length, 4)
  assert.deepEqual(calls, [contractTotalsSql.months, contractTotalsSql.stated])
  assert.ok(calls.every(sql => sql.includes('medshield_warehouse.') && !sql.includes('_contract_candidates') && !sql.includes('itemized')))
})
