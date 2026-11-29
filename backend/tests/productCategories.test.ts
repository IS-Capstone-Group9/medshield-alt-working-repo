import test from 'node:test'
import assert from 'node:assert/strict'
import {buildProductCategories, NOT_IN_CATALOG} from '../src/productCategories'

const release = {dataset_id: 'd', fact_delta_version: 0} as never
const fact = [{year: '2025', net_php: '100.00'}, {year: '2026', net_php: '50.00'}]
const rows = [
  {year: '2025', category: 'Medicines (Rx & OTC)', subcategory: 'Anti-infectives', net_php: '60.00', labels: '3'},
  {year: '2025', category: 'Medicines (Rx & OTC)', subcategory: 'Cardiovascular & antithrombotic', net_php: '20.00', labels: '2'},
  {year: '2025', category: 'Hospital & surgical supplies', subcategory: 'Gloves', net_php: '15.00', labels: '1'},
  {year: '2025', category: NOT_IN_CATALOG, subcategory: '', net_php: '5.00', labels: '1'},
  {year: '2026', category: 'Medicines (Rx & OTC)', subcategory: 'Anti-infectives', net_php: '50.00', labels: '2'},
]

test('product categories reconcile per year and keep labels outside the catalog visible', () => {
  const r = buildProductCategories(release, fact, rows)
  assert.equal(r.source.total_php, 150)
  assert.deepEqual(r.all_years.map(c => c.category), ['Medicines (Rx & OTC)', 'Hospital & surgical supplies', NOT_IN_CATALOG])
  const y = r.years.find(y => y.year === 2025)!
  assert.equal(y.categories[0].share_pct, 80)
  assert.equal(y.categories[0].subcategories[0].subcategory, 'Anti-infectives')
  assert.equal(y.categories[0].subcategories[0].share_of_category_pct, 75)
  assert.equal(y.categories.find(c => c.category === NOT_IN_CATALOG)!.subcategories[0].subcategory, 'Not subdivided')
  assert.equal(r.forecast_approved, false)
})

test('product categories fail instead of showing unreconciled values', () => {
  assert.throws(() => buildProductCategories(release, fact, rows.slice(1)), /do not reconcile/)
  assert.throws(() => buildProductCategories(release, fact, [...rows, {year: '2019', category: 'X', subcategory: '', net_php: '1', labels: '1'}]), /outside the pinned fact/)
  assert.throws(() => buildProductCategories(release, fact, []), /unavailable/)
})
