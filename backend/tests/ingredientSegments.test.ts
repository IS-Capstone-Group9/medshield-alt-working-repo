import test from 'node:test'
import assert from 'node:assert/strict'
import {buildIngredientSegments, planningReading, readIngredientSegments, ingredientSegmentSql} from '../src/ingredientSegments'

const SHA = 'a'.repeat(64)
const seg = (ingredient: string, pattern: string, large: boolean, net: string, abc = 'A') => ({ingredient, atc_level1: 'J Antiinfectives', abc_w2: abc,
  pattern_w2: pattern, routine_months_w2: '20', large_order_led_w2: String(large), abc_w1: 'A', pattern_w1: pattern, net_php_w2: net,
  window_w1: '2022-10..2024-09', window_w2: '2024-10..2026-09', rules_sha256: SHA, catalog_version: 'catalog v2'})
const segments = [seg('ceftriaxone', 'lumpy', true, '60.00'), seg('omeprazole', 'smooth', false, '25.00'), seg('cefuroxime', 'erratic', false, '10.00', 'B'),
  seg('losartan', 'intermittent', false, '5.00', 'C'), seg('rarecillin', 'rare', false, '0.00', 'C')]
const chk = (check_id: string, ingredient_value: string | null, label_value: string | null, outcome: string) =>
  ({check_id, description: check_id, ingredient_value, label_value, rule: 'r', outcome, rules_sha256: SHA})
const checks = [chk('C1', '55.7', '13.0', 'fail'), chk('C2', '79.1', '58.6', 'pass'), chk('C3', null, null, 'fail'),
  chk('C3_smooth', '50.4', null, 'reported'), chk('C3_erratic', '88.5', null, 'reported'), chk('C3_intermittent', '119.0', null, 'reported'),
  chk('C3_lumpy', '114.2', null, 'reported')]
const live = [{scope_net: '100.00', all_net: '125.00'}]

test('planning reading: large orders override the pattern; sparse ingredients are not classified', () => {
  assert.equal(planningReading('smooth', true), 'readiness')
  assert.equal(planningReading('smooth', false), 'forecast')
  assert.equal(planningReading('erratic', false), 'buffer')
  assert.equal(planningReading('lumpy', false), 'on_demand')
  assert.equal(planningReading('intermittent', false), 'on_demand')
  assert.equal(planningReading('rare', false), 'too_few')
  assert.equal(planningReading('none', false), 'too_few')
})

test('segments reconcile, group by reading with their past forecast error, and stay candidate', () => {
  const out = buildIngredientSegments(segments, checks, live)
  const r = Object.fromEntries(out.readings.map(x => [x.reading, x]))
  assert.equal(r.readiness.value_share_pct, 60); assert.deepEqual(r.readiness.top_ingredients, ['ceftriaxone']); assert.equal(r.readiness.past_forecast_error_pct, null)
  assert.equal(r.forecast.value_share_pct, 25); assert.deepEqual(r.forecast.past_forecast_error_pct, {low: 50.4, high: 50.4})
  assert.deepEqual(r.on_demand.past_forecast_error_pct, {low: 114.2, high: 119.0})
  assert.equal(r.too_few.ingredients, 1); assert.equal(r.too_few.past_forecast_error_pct, null)
  assert.equal(out.coverage.share_of_current_sales_pct, 80)
  assert.equal(out.checks.pattern_stable.outcome, 'pass'); assert.equal(out.checks.A_class_stable.outcome, 'fail')
  assert.equal(out.ingredients[0].ingredient, 'ceftriaxone'); assert.equal(out.source.rules_sha256, SHA)
  assert.equal(out.forecast_approved, false); assert.equal(out.stock_rule_activated, false)
})

test('a table that does not reconcile to the live warehouse fails with no substitute', () => {
  assert.throws(() => buildIngredientSegments(segments, checks, [{scope_net: '120.00', all_net: '125.00'}]), /do not reconcile/)
})

test('missing, mixed-version or wrong-window inputs fail closed', () => {
  assert.throws(() => buildIngredientSegments([], checks, live), /incomplete/)
  assert.throws(() => buildIngredientSegments(segments, checks.filter(c => c.check_id !== 'C3_lumpy'), live), /Missing check C3_lumpy/)
  assert.throws(() => buildIngredientSegments([...segments.slice(1), {...segments[0], rules_sha256: 'b'.repeat(64)}], checks, live), /Mixed segment versions/)
  assert.throws(() => buildIngredientSegments(segments.map(s => ({...s, window_w2: '2025-01..2026-12'})), checks, live), /window/)
  assert.throws(() => buildIngredientSegments(segments.map((s, i) => i ? s : {...s, net_php_w2: null}), checks, live), /Invalid number/)
})

test('reader issues the three fixed statements and propagates a warehouse failure', async () => {
  const seen: string[] = []
  const ok = async (sql: string) => { seen.push(sql); return {rows: sql === ingredientSegmentSql.segments ? segments : sql === ingredientSegmentSql.checks ? checks : live} }
  const out = await readIngredientSegments(ok as never)
  assert.equal(seen.length, 3); assert.equal(out.coverage.ingredients, 5)
  await assert.rejects(readIngredientSegments((async () => { throw new Error('warehouse down') }) as never), /warehouse down/)
})
