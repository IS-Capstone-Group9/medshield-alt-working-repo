import test from 'node:test'
import assert from 'node:assert/strict'
import {buildDecomposition, DECOMPOSITION_BINDING} from '../src/decompositionInsights'

const payload = {margin_mix_rate: [{pair: '2019->2025', margin_from_pct: 73, margin_to_pct: 49, mix_pts: -12, rate_pts: -12, top_negative_mix: [], top_negative_rate: []}],
  price_volume: [{pair: '2024->2025', by_buyer_php_m: {hospital: {volume: 6, price: -1}, government: {new: 5}}, top_products_php_m: {}},
    {pair: '2025->2026', by_buyer_php_m: {government: {volume: 2}}, top_products_php_m: {}}]}
const stored = [{payload_sha256: DECOMPOSITION_BINDING.sha256, payload_json: JSON.stringify(payload)}]
const gold = [{year: '2024', full_year: '10000000', jan_sep: '7000000'}, {year: '2025', full_year: '20000000', jan_sep: '15000000'}, {year: '2026', full_year: '17000000', jan_sep: '17000000'}]

test('decomposition is served only when the hash matches and totals reconcile to Gold', () => {
  const out = buildDecomposition(stored, gold)
  assert.equal(out.price_volume[0].total_change_php_m, 10); assert.equal(out.binding.gold_reconciled, true); assert.equal(out.forecast_approved, false)
})

test('a wrong hash or a total that does not reconcile fails with no substitute', () => {
  assert.throws(() => buildDecomposition([{...stored[0], payload_sha256: 'x'}], gold), /invalid or does not reconcile/)
  assert.throws(() => buildDecomposition(stored, [{...gold[0], full_year: '1'}, gold[1], gold[2]]), /invalid or does not reconcile/)
})
