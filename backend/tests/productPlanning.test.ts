import test from 'node:test'
import assert from 'node:assert/strict'
import {buildProductPlanning} from '../src/productPlanning'

const summary = {rules_sha256: 'abc', latest_month: '2026-09', target_month: '2026-10',
  reduce: {consolidate: {labels: 1}, slow_mover: {labels: 1}, non_core: {labels: 0}, dormant: {labels: 2}, keep: {labels: 1}},
  predict: {families: 2, validated_test: {auc_candidate: 0.87, passed: true}},
  forecast: {ingredients: 1, total_point_php: 100, backtest: {test_wape_pct: 40}}}
const rows = () => ({
  summary: [{rules_sha256: 'abc', summary_json: JSON.stringify(summary)}],
  counts: [{review_flag: 'consolidate', labels: '1', net_php: '50'}, {review_flag: 'slow_mover', labels: '1', net_php: '5'},
    {review_flag: 'dormant', labels: '2', net_php: '0'}, {review_flag: 'keep', labels: '1', net_php: '900'}],
  review: [{product_label: 'B', business_category: 'Medicines (Rx & OTC)', generic_inn: 'x', abc_24m: 'C', months_sold_24m: '2', net_php_24m: '5', last_sold: '2026-01', review_flag: 'slow_mover', reason: 'r'},
    {product_label: 'A', business_category: 'Medicines (Rx & OTC)', generic_inn: 'x', abc_24m: 'B', months_sold_24m: '9', net_php_24m: '50', last_sold: '2026-09', review_flag: 'consolidate', reason: 'Same as Z'}],
  predict: [{family: 'F2', business_category: 'M', months_sold_last_6: '2', probability_sells_2026_10: '0.3333', outlook: 'unlikely', net_php_12m: '10'},
    {family: 'F1', business_category: 'M', months_sold_last_6: '6', probability_sells_2026_10: '0.98', outlook: 'likely', net_php_12m: '20'}],
  forecast: [{ingredient: 'co-amoxiclav', atc_level1: 'J', routine_forecast_php_2026_10: '100', range_low_php: '0', range_high_php: '180'}],
})

test('product planning orders lists and keeps approvals false', () => {
  const r = rows(), p = buildProductPlanning(r.summary, r.counts, r.review, r.predict, r.forecast)
  assert.deepEqual(p.predict.families.map(f => f.family), ['F1', 'F2'])
  assert.deepEqual(p.reduce.items.map(i => i.flag), ['consolidate', 'slow_mover'])
  assert.equal(p.reduce.counts.find(c => c.flag === 'non_core')!.labels, 0)
  assert.equal(p.forecast.ingredients[0].high_php, 180)
  assert.equal(p.delisting_approved, false); assert.equal(p.procurement_approved, false)
})

test('product planning fails when tables and summary disagree', () => {
  const r = rows()
  assert.throws(() => buildProductPlanning(r.summary, r.counts.slice(1), r.review, r.predict, r.forecast), /Review flags/)
  assert.throws(() => buildProductPlanning(r.summary, r.counts, r.review, r.predict.slice(1), r.forecast), /do not match/)
  assert.throws(() => buildProductPlanning([], r.counts, r.review, r.predict, r.forecast), /unavailable/)
})
