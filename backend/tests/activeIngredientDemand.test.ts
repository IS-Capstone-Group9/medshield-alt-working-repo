import test from 'node:test'
import assert from 'node:assert/strict'
import {buildActiveIngredientDemand} from '../src/activeIngredientDemand'

const cells = [{year: '2025', generic_inn: 'ceftriaxone', atc_level1: 'J Antiinfectives', net_php: '50'},
  {year: '2025', generic_inn: 'omeprazole', atc_level1: 'A Alimentary', net_php: '30'},
  {year: '2025', generic_inn: null, atc_level1: null, net_php: '20'}]
const gold = [{year: '2025', net_php: '100'}]

test('unresolved generics are excluded from the ranking and reported as a share', () => {
  const out = buildActiveIngredientDemand(cells, gold)
  assert.deepEqual(out.ingredients.map(i => i.generic_inn), ['ceftriaxone', 'omeprazole'])
  assert.equal(out.resolved_pct_all_years, 80); assert.equal(out.ingredients[0].share_of_resolved_pct, 62.5); assert.equal(out.forecast_approved, false)
})

test('a total that does not reconcile to Gold fails with no substitute', () => {
  assert.throws(() => buildActiveIngredientDemand(cells.slice(1), gold), /does not reconcile/)
})
