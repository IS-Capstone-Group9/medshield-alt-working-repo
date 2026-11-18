import test from 'node:test'
import assert from 'node:assert/strict'
import {buildAreaClassification} from '../src/areaClassification'

const cells = [{year: '2025', province: 'Quezon', buyer_type: 'government', geography_status: 'client_confirmed', net_php: '60'},
  {year: '2025', province: 'Quezon', buyer_type: 'hospital', geography_status: 'client_confirmed', net_php: '30'},
  {year: '2025', province: 'Batangas', buyer_type: 'private_accounts', geography_status: 'label_name', net_php: '5'},
  {year: '2025', province: 'Unresolved', buyer_type: 'business_line', geography_status: 'unresolved', net_php: '5'}]
const gold = [{year: '2025', net_php: '100'}]

test('area classification reconciles to Gold per year and reports province, Quezon and buyer shares', () => {
  const out = buildAreaClassification(cells, [{n: '0'}], gold), y = out.years[0]
  assert.equal(y.quezon_pct, 90); assert.equal(y.province_known_pct, 95); assert.equal(y.government_hospital_pct, 90); assert.equal(y.unresolved_pct, 5)
  assert.equal(out.provinces_all_years[0].province, 'Quezon'); assert.equal(out.forecast_approved, false)
})

test('unclassified labels or a total mismatch fail with no substitute', () => {
  assert.throws(() => buildAreaClassification(cells, [{n: '3'}], gold), /Unclassified/)
  assert.throws(() => buildAreaClassification(cells.slice(1), [{n: '0'}], gold), /does not reconcile/)
})
