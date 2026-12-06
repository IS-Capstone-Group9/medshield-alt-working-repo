import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {buildPrescriptivePolicy, quantile, readPrescriptivePolicy, policySalesSql} from '../src/prescriptivePolicy'
import {FAMILY_BINDING} from '../src/familyAbcXyz'
import {ITEMIZED_PREVIEW_BINDING} from '../src/itemizedPreviewBinding'
import {PRESCRIPTIVE_UNIT_COST_REFERENCE_SHA256, parseUnitCostReference} from '../src/unitCostReference'
const UNIT_COST_REFERENCE = parseUnitCostReference(readFileSync(path.resolve(__dirname, '../../outputs/prescriptive_unit_cost_reference_20261117/family_unit_cost_reference.json'), 'utf8'))

const payload = readFileSync(path.resolve(__dirname, '../../outputs/product_family_draft_20261111/family_mapping_v1_1_payload.json'), 'utf8')
const mapping = {families: {S1: 'STEADY', W1: 'WILD', T1: 'TINY'}, status: 'candidate', definition: 'brand_line', validation: {}}

/** 2020-01..2023-12: STEADY ~1,000 a month, WILD lumpy, TINY below the A cut. */
function rows(months = 48, drop?: string) {
  const out: Array<Record<string, string>> = []
  for (let i = 0; i < months; i++) {
    const period = `${2020 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`
    if (period === drop) continue
    out.push({normalized_product: 'S1', period, net_php: String(1000 + (i % 3) * 50)})
    out.push({normalized_product: 'W1', period, net_php: String(i % 4 === 0 ? 4000 : 100)})
    out.push({normalized_product: 'T1', period, net_php: '5'})
  }
  return out
}

test('quantile matches numpy linear interpolation', () => {
  assert.equal(quantile([1, 2, 3, 4], 0.9), 3.7)
  assert.equal(quantile([5], 0.95), 5)
  assert.equal(quantile([4, 1, 3, 2], 0.5), 2.5)
})

test('prescribes A-class families from tested rules and keeps procurement unapproved', () => {
  const out = buildPrescriptivePolicy(mapping, rows(), 14, UNIT_COST_REFERENCE)
  assert.equal(out.origin_period, '2023-12'); assert.equal(out.class_year, 2022)
  assert.deepEqual(out.families.map(f => [f.family, f.xyz_class, f.service_target]), [['STEADY', 'X', 0.95], ['WILD', 'Z', 0.9]])
  const steady = out.families.find(f => f.family === 'STEADY')!
  assert.ok(Math.abs(steady.monthly_demand_php - 1050) < 1e-9)
  assert.ok(steady.order_up_to_php >= steady.monthly_demand_php * (1 + 14 / 30))
  assert.ok(steady.safety_stock_php >= 0)
  assert.ok(!out.families.some(f => f.family === 'TINY'))
  assert.ok(out.backtest.family_months > 0 && out.backtest.cycle_service >= 0 && out.backtest.cycle_service <= 1)
  assert.equal(out.procurement_approved, false); assert.equal(out.units, 'php_sales_value_not_purchase_quantities')
})

test('longer lead times need more stock', () => {
  const short = buildPrescriptivePolicy(mapping, rows(), 7, UNIT_COST_REFERENCE), long = buildPrescriptivePolicy(mapping, rows(), 30, UNIT_COST_REFERENCE)
  assert.ok(long.totals.order_up_to_php > short.totals.order_up_to_php)
})

test('refuses gaps, short history and unsupported lead times', () => {
  assert.throws(() => buildPrescriptivePolicy(mapping, rows(48, '2021-05'), undefined, UNIT_COST_REFERENCE), /missing month/)
  assert.throws(() => buildPrescriptivePolicy(mapping, rows(30), undefined, UNIT_COST_REFERENCE), /Not enough history/)
  assert.throws(() => buildPrescriptivePolicy(mapping, rows(), 21, UNIT_COST_REFERENCE), /Unsupported lead time/)
  assert.throws(() => buildPrescriptivePolicy(mapping, rows().filter(r => r.period >= '2020-02'), undefined, UNIT_COST_REFERENCE), /must start/)
})

test('reads only the pinned mapping and fails closed when it changed', async () => {
  const release = {original_itemized: true, source_table: ITEMIZED_PREVIEW_BINDING.itemizedTable, fact_delta_version: 0}
  assert.match(policySalesSql(release as never), /is_net_sales_eligible AND date_delivered >= DATE'2020-01-01'/)
  const changed = (async (sql: string) => {
    if (sql.includes('DESCRIBE HISTORY')) return {rows: [{version: '1'}]}
    if (sql.includes(FAMILY_BINDING.table)) return {rows: [{mapping_sha256: FAMILY_BINDING.mappingSha256, payload_json: payload}]}
    return {rows: []}
  }) as never
  await assert.rejects(readPrescriptivePolicy(14, changed))
})

test('attaches per-family trade-price cost share and tiered unit/catalog references without approving procurement', () => {
  const realMap = {
    families: {B1: 'BUPIRIGHT', A1: 'ANTIZOAL', E1: 'EPIX', T1: 'TINY'},
    status: 'candidate', definition: 'brand_line', validation: {},
  }
  const realRows: Array<Record<string, string>> = []
  for (let i = 0; i < 48; i++) {
    const period = `${2020 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`
    realRows.push({normalized_product: 'B1', period, net_php: String(150000 + (i % 3) * 5000), cost_php: '3577', margin_basis_php: '10000'})
    realRows.push({normalized_product: 'A1', period, net_php: String(100000 + (i % 2) * 3000), cost_php: '5000', margin_basis_php: '10000'})
    realRows.push({normalized_product: 'E1', period, net_php: String(80000 + (i % 4) * 2000), cost_php: '5000', margin_basis_php: '10000'})
    realRows.push({normalized_product: 'T1', period, net_php: '10'})
  }
  const out = buildPrescriptivePolicy(realMap, realRows, 14, UNIT_COST_REFERENCE)
  assert.equal(out.unit_cost_reference.sha256, PRESCRIPTIVE_UNIT_COST_REFERENCE_SHA256)
  assert.ok(out.unit_cost_reference.product_references['SPEEDA']?.median_tp_php)
  const bup = out.families.find(f => f.family === 'BUPIRIGHT')!
  const ant = out.families.find(f => f.family === 'ANTIZOAL')!
  const epx = out.families.find(f => f.family === 'EPIX')!
  assert.equal(bup.unit_reference.tier, 'confirmed_scope')
  assert.equal(bup.cost_basis, 'recorded_family_tp')
  assert.equal(bup.cost_share, 0.3577)
  assert.ok(Math.abs(bup.order_up_to_cost_php! - bup.order_up_to_php * 0.3577) < 1e-6)
  assert.equal(bup.unit_reference.implied_order_up_to_units, null)
  assert.equal(bup.unit_reference.reference_only, true)
  assert.equal(ant.unit_reference.tier, 'catalog_single_container')
  assert.equal(ant.unit_reference.units_per_pack, 1)
  assert.equal(epx.unit_reference.tier, 'catalog_multi_container')
  assert.equal(epx.unit_reference.units_per_pack, 10)
  assert.ok(out.totals.order_up_to_cost_php! > 0 && out.totals.order_up_to_cost_php! < out.totals.order_up_to_php)
  assert.equal(out.procurement_approved, false)
})

test('new unmapped sales remain visible without changing mapped stock estimates or inventing a family', () => {
  const before = buildPrescriptivePolicy(mapping, rows(), undefined, UNIT_COST_REFERENCE)
  const after = buildPrescriptivePolicy(mapping, [...rows(),
    {normalized_product: 'NEW PRODUCT', period: '2023-12', net_php: '120'},
    {normalized_product: 'NEW PRODUCT', period: '2023-12', net_php: '-20'},
    {normalized_product: 'NEW PRODUCT', period: '2023-11', net_php: '50'},
  ], undefined, UNIT_COST_REFERENCE)
  assert.deepEqual(after.families, before.families)
  assert.deepEqual(after.backtest, before.backtest)
  assert.deepEqual(after.mapping_coverage.unmapped_products, [{product: 'NEW PRODUCT', net_php: 150, observed_months: 2}])
  assert.equal(after.mapping_coverage.unmapped_net_php, 150)
  assert.equal(after.mapping_coverage.status, 'partial_unmapped_products')
})

test('catalog and bundled cost references cannot fill missing Gold costs or imply physical quantities', () => {
  const map = {...mapping, families: {S1: 'BUPIRIGHT', W1: 'ANTIZOAL', T1: 'TINY'}}
  const out = buildPrescriptivePolicy(map, rows(), undefined, UNIT_COST_REFERENCE)
  assert.ok(out.families.length > 0)
  for (const f of out.families) {
    assert.equal(f.cost_share, null)
    assert.equal(f.cost_basis, 'unavailable')
    assert.equal(f.order_up_to_cost_php, null)
    assert.equal(f.monthly_demand_recorded_qty, null)
    assert.equal(f.unit_reference.implied_order_up_to_units, null)
  }
  assert.equal(out.totals.order_up_to_cost_php, null)
  assert.equal(out.totals.cost_covered_families, 0)
})

test('new mapped families need prior-year and post-first-sale error history', () => {
  const recent = rows().filter(r => r.normalized_product === 'S1' || r.normalized_product === 'T1')
  recent.push({normalized_product: 'W1', period: '2023-12', net_php: '1000000'})
  const out = buildPrescriptivePolicy(mapping, recent, undefined, UNIT_COST_REFERENCE)
  assert.ok(!out.families.some(f => f.family === 'WILD'))
  assert.deepEqual(out.mapping_coverage.limited_history_families, [{family: 'WILD', first_recorded_month: '2023-12', reason: 'insufficient_prior_year_or_error_history'}])
})

test('recorded loss-making acquisition cost shares are not clipped to 100 percent', () => {
  const out = buildPrescriptivePolicy(mapping, rows().map(r => ({...r, cost_php: '120', margin_basis_php: '100'})), undefined, UNIT_COST_REFERENCE)
  assert.equal(out.families[0].cost_share, 1.2)
  assert.equal(out.families[0].order_up_to_cost_php, out.families[0].order_up_to_php * 1.2)
})

test('malformed or unpaired cost evidence fails instead of becoming zero cost', () => {
  for (const extra of [{cost_php: '', margin_basis_php: '100'}, {cost_php: 'oops', margin_basis_php: '100'}, {cost_php: '10'}]) {
    assert.throws(() => buildPrescriptivePolicy(mapping, rows().map(r => ({...r, ...extra})), undefined, UNIT_COST_REFERENCE), /Invalid paired Gold cost evidence/)
  }
})

test('G05: retained policy benefits are not carried onto the served v2 cohort unless the population matches', async () => {
  const {policyValidationCrosswalk, POLICY_STUDIES} = await import('../src/prescriptivePolicy')
  const {FAMILY_BINDING} = await import('../src/familyAbcXyz')
  const x = policyValidationCrosswalk({mapping_sha256: FAMILY_BINDING.mappingSha256, families: 70, start: '2020-01', lead_days: 14})
  assert.equal(x.studies.length, POLICY_STUDIES.length)
  // Served mapping differs from the v1 mapping all family studies used, so no benefit transfers.
  assert.deepEqual(x.transferable_claims, [])
  for (const r of x.studies) { assert.equal(r.claim_status, 'not_evaluated_for_this_cohort'); assert.ok(r.differences.length > 0) }
  assert.ok(x.studies.find(r => r.study.includes('benefit_sensitivity'))!.differences.some(d => d.startsWith('family mapping')))
  // A hypothetically matching population with history gates would still be blocked by the gates difference only.
  const o4 = policyValidationCrosswalk({mapping_sha256: POLICY_STUDIES[0].mapping_sha256, families: 65, start: '2020-01', lead_days: 14}).studies[0]
  assert.deepEqual(o4.differences, ['first-observation history gates: absent in study, applied in v2'])
  // The 45-family v2 cohort matches the v2_policy_replay_20261129 study while earlier v1 studies stay non-transferable.
  const v2 = policyValidationCrosswalk({mapping_sha256: FAMILY_BINDING.mappingSha256, families: 45, start: '2020-01', lead_days: 14})
  assert.equal(v2.transferable_claims.length, 1)
  assert.match(v2.transferable_claims[0], /93\.9% cycle service/)
  assert.equal(v2.studies.filter(s => s.claim_status === 'evaluated_on_matching_population').length, 1)
  assert.equal(v2.studies.filter(s => s.claim_status === 'not_evaluated_for_this_cohort').length, POLICY_STUDIES.length - 1)
})
