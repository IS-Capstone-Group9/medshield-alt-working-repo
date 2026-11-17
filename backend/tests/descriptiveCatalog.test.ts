import test from 'node:test'
import assert from 'node:assert/strict'
import {buildCatalogReview, buildAreaProducts} from '../src/descriptiveCatalog'

const release = {dataset_id: 'e87cae21', fact_delta_version: 0} as never
const fact = [{year: '2025', net_php: '300'}, {year: '2026', net_php: '700'}]
const label = (p: string, net: string, activity: string, extra: Record<string, string | null> = {}) => ({normalized_product: p, family: p, product_category: 'medicine',
  therapeutic_category: 'NOT_CLASSIFIED', first_sold: '2025-01-02', last_sold: '2026-03-01', years_active: '2', lines: '3', areas: '1', main_area: 'GOVERNMENT',
  net_php: net, margin_pct: null, net_2017: null, net_2018: null, net_2019: null, net_2020: null, net_2021: null, net_2022: null, net_2023: null, net_2024: null,
  net_2025: null, net_2026: net, activity_status: activity, mapping_status: 'FAMILY_ONLY', ...extra})

test('catalog review reconciles to the fact, sorts by sales and groups old activity', () => {
  const rows = [label('A', '200', 'NOT_SOLD_SINCE_2019'), label('B', '800', 'ACTIVE_2026', {margin_pct: '45.5'})]
  const out = buildCatalogReview(release, fact, rows)
  const col = (c: string) => out.columns.indexOf(c as never)
  assert.deepEqual(out.rows.map(r => r[col('product')]), ['B', 'A'])
  assert.equal(out.rows[0][col('margin_pct')], 45.5); assert.equal(out.rows[1][col('margin_pct')], null)
  assert.equal((out.rows[0][col('by_year')] as unknown[]).length, 10)
  assert.equal(out.summary.by_activity.NOT_SOLD_SINCE_2024_OR_EARLIER.labels, 1)
  assert.equal(out.forecast_approved, false)
  assert.throws(() => buildCatalogReview(release, fact, rows.slice(1)), /does not reconcile/)
})

test('area products reconcile per year, drop tiny areas and keep rank order', () => {
  const totals = [{year: '2025', area: 'GOVERNMENT', net_php: '300'}, {year: '2026', area: 'GOVERNMENT', net_php: '695'}, {year: '2026', area: 'LOSSES', net_php: '5'}]
  const top = [{year: '2026', area: 'GOVERNMENT', normalized_product: 'Y', therapeutic_category: null, rank: '2', net_php: '95', share_pct: '13.7', margin_pct: null},
    {year: '2026', area: 'GOVERNMENT', normalized_product: 'X', therapeutic_category: 'VACCINE_IMMUNE_SERUM', rank: '1', net_php: '600', share_pct: '86.3', margin_pct: '50'}]
  const out = buildAreaProducts(release, fact, totals, top)
  const y26 = out.years.find(y => y.year === 2026)!
  assert.deepEqual(y26.areas.map(a => a.area), ['GOVERNMENT'])  // LOSSES is 0.7% of the year
  assert.deepEqual(y26.areas[0].products.map(p => p.product), ['X', 'Y'])
  assert.throws(() => buildAreaProducts(release, fact, totals.slice(1), top), /do not reconcile/)
})
