import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {
  PRESCRIPTIVE_UNIT_COST_REFERENCE_SHA256,
  UNIT_COST_REFERENCE_TABLE,
  parseUnitCostReference,
  readUnitCostReference,
} from '../src/unitCostReference'
import {buildPrescriptivePolicy} from '../src/prescriptivePolicy'

const payload = readFileSync(path.resolve(__dirname, '../../outputs/prescriptive_unit_cost_reference_20261117/family_unit_cost_reference.json'), 'utf8')

function fakeGold(version: string, rows: Array<Record<string, string>>) {
  const seen: string[] = []
  const execute = (async (sql: string) => {
    seen.push(sql)
    if (sql.startsWith('DESCRIBE HISTORY')) return {rows: [{version}]}
    if (sql.includes(UNIT_COST_REFERENCE_TABLE)) return {rows}
    return {rows: []}
  }) as never
  return {execute, seen}
}

test('parses the dated reference only when it matches the pinned checksum', () => {
  const ref = parseUnitCostReference(payload)
  assert.equal(ref.sha256, PRESCRIPTIVE_UNIT_COST_REFERENCE_SHA256)
  assert.equal(ref.asOfPeriod, '2026-09')
  assert.equal(Object.keys(ref.families).length, 65)
  assert.equal(Object.keys(ref.products).length, 100)
  assert.throws(() => parseUnitCostReference(payload.replace('"2026-09"', '"2026-10"')), /pinned checksum/)
})

test('reads the single Gold row at Delta version 0 and verifies it', async () => {
  const {execute, seen} = fakeGold('0', [{reference_sha256: PRESCRIPTIVE_UNIT_COST_REFERENCE_SHA256, payload_json: payload}])
  const ref = await readUnitCostReference(execute)
  assert.equal(ref.families['ZINACARE']?.reference_price_php, 120)
  assert.ok(seen.every(sql => sql.includes(UNIT_COST_REFERENCE_TABLE)))
})

test('fails closed when the Gold reference changed, is missing or duplicated', async () => {
  const good = {reference_sha256: PRESCRIPTIVE_UNIT_COST_REFERENCE_SHA256, payload_json: payload}
  await assert.rejects(readUnitCostReference(fakeGold('1', [good]).execute), /changed or missing/)
  await assert.rejects(readUnitCostReference(fakeGold('0', []).execute), /changed or missing/)
  await assert.rejects(readUnitCostReference(fakeGold('0', [good, good]).execute), /changed or missing/)
  await assert.rejects(readUnitCostReference(fakeGold('0', [{...good, payload_json: payload + ' '}]).execute), /pinned checksum/)
})

test('the policy builder refuses to run without the Gold reference instead of dropping unit references', () => {
  const mapping = {families: {S1: 'STEADY'}, status: 'candidate', definition: 'brand_line', validation: {}}
  assert.throws(() => buildPrescriptivePolicy(mapping as never, []), /Gold unit-cost reference is required/)
})
