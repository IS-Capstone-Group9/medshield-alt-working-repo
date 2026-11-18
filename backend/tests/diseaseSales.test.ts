import test from 'node:test'
import assert from 'node:assert/strict'
import {buildDiseaseSales, pearson} from '../src/diseaseSales'

const row = (period: string, cases: string, cat: string, net: string | null) => ({period, disease_group: 'Dengue', cases, therapeutic_category: cat, recorded: net === null ? 'false' : 'true', net_php: net})

test('pearson handles perfect, inverse and flat series', () => {
  assert.equal(pearson([1, 2, 3], [2, 4, 6]), 1)
  assert.equal(pearson([1, 2, 3], [3, 2, 1]), -1)
  assert.equal(pearson([1, 2, 3], [5, 5, 5]), null)
})

test('disease sales sum categories per month, keep unrecorded months null and reconcile to the base view', () => {
  const rows = [row('2021-01', '10', 'A', '100'), row('2021-01', '10', 'B', '50'), row('2021-02', '20', 'A', '200'), row('2021-02', '20', 'B', '100'),
    row('2021-03', '30', 'A', '300'), row('2021-03', '30', 'B', '150'), row('2021-04', '40', 'A', null), row('2021-04', '40', 'B', null)]
  const base = [{period: '2021-01', therapeutic_category: 'A', net_php: '100'}, {period: '2021-01', therapeutic_category: 'B', net_php: '50'},
    {period: '2021-02', therapeutic_category: 'A', net_php: '200'}, {period: '2021-02', therapeutic_category: 'B', net_php: '100'},
    {period: '2021-03', therapeutic_category: 'A', net_php: '300'}, {period: '2021-03', therapeutic_category: 'B', net_php: '150'}]
  const g = buildDiseaseSales(rows, base).groups[0]
  assert.deepEqual(g.categories, ['A', 'B'])
  assert.equal(g.months[0].sales_php, 150); assert.equal(g.months[3].sales_php, null)
  assert.equal(g.months_compared, 3); assert.equal(g.correlation, 1); assert.equal(g.peak_case_month, 3)
  assert.throws(() => buildDiseaseSales(rows, base.slice(1)), /do not reconcile/)
})
