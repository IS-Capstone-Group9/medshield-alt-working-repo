import test from 'node:test'
import assert from 'node:assert/strict'
import {buildMarginDrivers, splitMarginChange} from '../src/marginDrivers'

const release = {dataset_id: 'e87cae21', fact_delta_version: 0} as never
const seg = (o: Record<string, [number, number]>) => new Map(Object.entries(o).map(([k, [gm_net, gm]]) => [k, {gm_net, gm}]))

test('mix and rate add up to the full margin change, including new and lost segments', () => {
  const before = seg({GOV: [600, 450], HOSP: [300, 180], OLD: [100, 60]})   // 69.0%
  const after = seg({GOV: [700, 385], HOSP: [200, 110], NEW: [100, 30]})     // 52.5%
  const s = splitMarginChange(before, after)!
  assert.ok(Math.abs(s.mix_pts + s.rate_pts - (52.5 - 69)) < 1e-9)
  const gov = s.segments.find(r => r.segment === 'GOV')!
  assert.ok(Math.abs(gov.rate_pts - 100 * 0.7 * (0.55 - 0.75)) < 1e-9)
  assert.equal(s.segments.find(r => r.segment === 'NEW')!.rate_pts, 0)
  assert.equal(s.segments.find(r => r.segment === 'OLD')!.margin_after_pct, null)
  assert.equal(splitMarginChange(new Map(), after), null)
})

test('margin drivers reconcile with yearly totals and classify order regularity', () => {
  const q = {
    yearly: [{year: '2024', months: '12', net_php: '1000', gm_net_php: '900', gm_php: '540'}, {year: '2025', months: '3', net_php: '2000', gm_net_php: '2000', gm_php: '1000'}],
    cells: [{year: '2024', buyer: 'GOVERNMENT', category: 'medicine', gm_net_php: '600', gm_php: '420'}, {year: '2024', buyer: 'QUEZON', category: 'medicine', gm_net_php: '300', gm_php: '120'},
      {year: '2025', buyer: 'GOVERNMENT', category: 'medicine', gm_net_php: '1500', gm_php: '700'}, {year: '2025', buyer: 'QUEZON', category: 'non_medical', gm_net_php: '500', gm_php: '300'}],
    products: [{year: '2025', normalized_product: 'A', net_php: '1500', gm_net_php: '1500', gm_php: '300'}, {year: '2025', normalized_product: 'B', net_php: '500', gm_net_php: '500', gm_php: '400'},
      {year: '2024', normalized_product: 'A', net_php: '700', gm_net_php: null, gm_php: null}],
    orders: [{period: '2024-12', buyer: 'GOVERNMENT', orders: '2', net_php: '1000'}, {period: '2025-01', buyer: 'GOVERNMENT', orders: '1', net_php: '1900'},
      {period: '2025-03', buyer: 'QUEZON', orders: '4', net_php: '100'}],
  }
  const out = buildMarginDrivers(release, q)
  const [a, b] = out.years
  assert.equal(a.margin_pct, 60); assert.equal(a.margin_coverage_pct, 90); assert.equal(b.margin_pct, 50)
  const c = b.change!; assert.ok(Math.abs(c.by_buyer!.mix_pts + c.by_buyer!.rate_pts + 10) < 1e-9)
  assert.ok(Math.abs(c.by_category!.mix_pts + c.by_category!.rate_pts + 10) < 1e-9)
  assert.deepEqual(out.products.low_margin.map(p => p.product), ['A'])          // 20% vs company 50%
  assert.equal(out.products.top[0].prior_net_php, 700); assert.equal(out.products.top[0].prior_margin_pct, null)
  const gov = out.regularity.buyers.find(r => r.buyer === 'GOVERNMENT')!
  assert.equal(gov.active_months, 2); assert.equal(out.regularity.buyers.find(r => r.buyer === 'QUEZON')!.pattern, 'Occasional')
  assert.equal(out.forecast_approved, false); assert.equal(out.procurement_approved, false)
  assert.throws(() => buildMarginDrivers(release, {...q, cells: q.cells.slice(1)}), /do not reconcile/)
  assert.throws(() => buildMarginDrivers(release, {...q, orders: q.orders.slice(1)}), /Order query does not reconcile/)
})

test('G08: cost coverage separates value and row shares, splits missing-cost sales by sign and flags cohort shifts', () => {
  const q = {
    yearly: [{year: '2024', months: '12', net_php: '1000', gm_net_php: '900', gm_php: '540', rows: '10', gm_rows: '8', missing_pos_php: '120', missing_neg_php: '-20'},
      {year: '2025', months: '12', net_php: '1000', gm_net_php: '600', gm_php: '300', rows: '10', gm_rows: '9', missing_pos_php: '400', missing_neg_php: '0'}],
    cells: [{year: '2024', buyer: 'G', category: 'medicine', gm_net_php: '900', gm_php: '540'}, {year: '2025', buyer: 'G', category: 'medicine', gm_net_php: '600', gm_php: '300'}],
    products: [], orders: [{period: '2024-01', buyer: 'G', orders: '1', net_php: '1000'}, {period: '2025-01', buyer: 'G', orders: '1', net_php: '1000'}],
  }
  const [a, b] = buildMarginDrivers(release, q).years
  assert.equal(a.coverage.value_coverage_pct, 90); assert.equal(a.coverage.row_coverage_pct, 80)
  assert.equal(a.coverage.missing_cost_positive_php, 120); assert.equal(a.coverage.missing_cost_negative_php, -20)
  // Missing-cost sales by sign reconcile to the uncovered value.
  assert.equal(a.coverage.missing_cost_positive_php! + a.coverage.missing_cost_negative_php!, 1000 - 900)
  assert.equal(a.coverage.cohort_shift_flag, false); assert.equal(a.coverage.value_coverage_change_pts, null)
  // Rows rise (80% → 90%) while value falls (90% → 60%): the two shares are distinct and the shift is flagged.
  assert.equal(b.coverage.row_coverage_pct, 90); assert.equal(b.coverage.value_coverage_pct, 60)
  assert.equal(b.coverage.value_coverage_change_pts, -30); assert.equal(b.coverage.cohort_shift_flag, true)
})

test('G08: older payloads without row counts keep coverage fields null rather than zero', () => {
  const q = {yearly: [{year: '2024', months: '12', net_php: '100', gm_net_php: '100', gm_php: '50'}], cells: [{year: '2024', buyer: 'G', category: 'm', gm_net_php: '100', gm_php: '50'}],
    products: [], orders: [{period: '2024-01', buyer: 'G', orders: '1', net_php: '100'}]}
  const [a] = buildMarginDrivers(release, q).years
  assert.equal(a.coverage.row_coverage_pct, null); assert.equal(a.coverage.missing_cost_positive_php, null); assert.equal(a.coverage.value_coverage_pct, 100)
})
