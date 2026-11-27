import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {buildDiseaseMedicineOutlook, OUTLOOK_BINDING, parseOutlookPayload, readDiseaseMedicineOutlook} from '../src/diseaseMedicineOutlook'

const raw = readFileSync(path.resolve(__dirname, '../../outputs/disease_outlook_20261123/outlook_table_payload.json'), 'utf8')

test('payload is hash-pinned, never a sales forecast, and keeps procurement unapproved', () => {
  const p = parseOutlookPayload(raw)
  assert.equal(p.sales_forecast, false); assert.equal(p.procurement_approved, false)
  assert.equal(p.protocol_status, 'source_checked_not_clinically_reviewed')
  assert.throws(() => parseOutlookPayload(raw + ' '), /hash mismatch/)
})

test('territory need is the sum of province need, per medicine', () => {
  const p = parseOutlookPayload(raw), out = buildDiseaseMedicineOutlook(p)
  for (const t of out.territory_need) {
    const rows = p.province_need.filter(n => n.disease === t.disease && n.generic === t.generic && n.product === t.product)
    assert.ok(Math.abs(t.units_mid - rows.reduce((s, n) => s + n.units_mid, 0)) < 1e-6)
    assert.ok(t.units_low <= t.units_mid && t.units_mid <= t.units_high)
  }
  assert.equal(out.interpretation, 'territory_medicine_need_not_medshield_sales')
})

test('dengue is a case forecast without weather skill; others are calendar scenarios', () => {
  const out = buildDiseaseMedicineOutlook(parseOutlookPayload(raw))
  assert.match(out.diseases.find(d => d.disease === 'Dengue')!.basis, /CASE_FORECAST_NO_WEATHER/)
  for (const d of ['Leptospirosis', 'Typhoid']) assert.match(out.diseases.find(x => x.disease === d)!.basis, /RISK_CALENDAR_SCENARIO/)
  assert.equal(out.provinces.length, 21)
})

test('fails closed when the table changed or the hash differs', async () => {
  const changed = (async (sql: string) => sql.includes('DESCRIBE HISTORY') ? {rows: [{version: '1'}]} : {rows: [{payload_sha256: OUTLOOK_BINDING.payloadSha256, payload_json: raw}]}) as never
  await assert.rejects(readDiseaseMedicineOutlook(changed), /changed or missing/)
  const tampered = (async (sql: string) => sql.includes('DESCRIBE HISTORY') ? {rows: [{version: '0'}]} : {rows: [{payload_sha256: OUTLOOK_BINDING.payloadSha256, payload_json: raw.replace('"Dengue"', '"Dengu3"')}]}) as never
  await assert.rejects(readDiseaseMedicineOutlook(tampered), /hash mismatch/)
  const ok = (async (sql: string) => sql.includes('DESCRIBE HISTORY') ? {rows: [{version: '0'}]} : {rows: [{payload_sha256: OUTLOOK_BINDING.payloadSha256, payload_json: raw}]}) as never
  assert.equal((await readDiseaseMedicineOutlook(ok)).month, '2026-10')
})

test('item 4: each needed generic carries MedShield demand pattern by exact generic only', async () => {
  const csv = readFileSync(path.resolve(__dirname, '../../outputs/ingredient_segments_20261120/ingredient_segments.csv'), 'utf8').trim().split('\n')
  const head = csv[0].split(','), segments = csv.slice(1).map(l => { const v = l.split(','), o = Object.fromEntries(head.map((h, i) => [h.toLowerCase(), v[i]]))
    return {ingredient: o.ingredient, abc_w2: o.abc_w2, pattern_w2: o.pattern_w2, large_order_led_w2: String(o.large_order_led_w2).toLowerCase(), window_w2: '2024-10..2026-09', rules_sha256: 'r'} })
  const out = buildDiseaseMedicineOutlook(parseOutlookPayload(raw), segments)
  const by = (g: string) => out.territory_need.find(t => t.generic === g)!
  assert.deepEqual(by('ceftriaxone').medshield_pattern, {abc: 'A', demand_pattern: 'erratic', large_order_led: false, reading: 'buffer', reading_label: 'Forecast rough: reorder with a larger buffer'})
  assert.equal(by('doxycycline').medshield_pattern!.reading, 'readiness')
  assert.equal(by('sodium chloride').medshield_match, 'not_classified'); assert.equal(by('sodium chloride').medshield_pattern, null)
  // Without segments the outlook still serves, and no pattern is guessed.
  const none = buildDiseaseMedicineOutlook(parseOutlookPayload(raw), null)
  assert.ok(none.territory_need.every(t => t.medshield_match === 'unavailable' && t.medshield_pattern === null))
  assert.equal(none.medshield_pattern_source.status, 'unavailable')
  // A failing segment query does not fail the outlook.
  const exec = (async (sql: string) => sql.includes('DESCRIBE HISTORY') ? {rows: [{version: '0'}]} : sql.includes('ingredient_segment') ? Promise.reject(new Error('down'))
    : {rows: [{payload_sha256: OUTLOOK_BINDING.payloadSha256, payload_json: raw}]}) as never
  assert.ok((await readDiseaseMedicineOutlook(exec)).territory_need.every(t => t.medshield_match === 'unavailable'))
})
