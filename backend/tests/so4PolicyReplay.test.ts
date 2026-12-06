import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {SO4_POLICY_REPLAY_BINDING, parseSo4PolicyReplay, validateSo4PolicySource} from '../src/so4PolicyReplay'

const REPO_ROOT = path.resolve(__dirname, '../..')

function buildPinnedSo4Raw() {
  const so4Raw = readFileSync(path.join(REPO_ROOT, 'outputs/so4_client_inputs_20261202/results.json'), 'utf8')
  const svRaw = readFileSync(path.join(REPO_ROOT, 'outputs/service_value_20261203/results.json'), 'utf8')
  const so4Data = JSON.parse(so4Raw)
  const svData = JSON.parse(svRaw)
  return JSON.stringify({
    schema_version: 'so4_policy_replay_v1',
    status: 'simulated_policy_comparison_candidate',
    study_dates: {
      client_inputs_replay: so4Data.client_inputs_date,
      service_value_study: '2026-12-03',
    },
    simulated_only: true,
    procurement_approved: false,
    expiry_target_pct: 5,
    source_identity: {
      dataset_id: 'e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10',
      fact_version: 0,
      so4_results_sha256: createHash('sha256').update(so4Raw).digest('hex'),
      service_value_results_sha256: createHash('sha256').update(svRaw).digest('hex'),
      service_value_rules_sha256: svData.rules_sha256,
      evidence_folders: ['outputs/so4_client_inputs_20261202', 'outputs/service_value_20261203'],
    },
    population: {
      ingredients: so4Data.ingredients,
      replay_origins: '2022-07..2026-09',
      review_cadence: 'Monthly review, FEFO, lost sales',
      routine_demand_yr_php: svData.B3_net_value[0].policies.SINGLE.routine_demand_yr,
      gross_margin_pct: 59.03,
      capital_cost_base_pct: 10,
      leads_days: so4Data.leads_days,
      shelf_life_months: so4Data.shelf_life_months,
    },
    client_inputs: {
      decision: 'Decision 068 (2 Dec 2026, verbal client answers — scenario inputs, not audited records)',
      supplier_lead_time: '7 days normal; 30 days worst (14 days kept as base comparison)',
      shelf_life_on_receipt: '24–36 months (12 months kept as old assumption)',
      storage_cost: 'About ₱50,000/month (fixed facility cost; excluded from incremental policy comparison)',
      reported_expired_stock: '₱0.5M–₱1.0M per year',
      buying_mode: 'Contract-driven; policy comparison applies to routine non-contract replenishment only',
    },
    cells: so4Data.cells,
    b3_net_value: svData.B3_net_value,
    b1_service_targets: svData.B1_service_targets,
    robustness_summary: {
      single_wins: 53,
      total_cases: 54,
      note: 'SINGLE achieves the highest net peso value in 53 of 54 sensitivity cases across lead time, shelf life, gross margin, capital cost, and lost-sale share.',
    },
    limitations: [
      'Simulated FEFO replay on 278 medicine ingredients (routine non-contract replenishment only); contract quantities are governed by contracts, not stock rules.',
      'Client lead-time, shelf-life, and expiry answers are verbal scenario inputs (Decision 068), not audited inventory or batch records.',
      'Capital cost (6/10/15%) and lost-sale share (25/50/100%) are swept assumptions; confirming whether shortages become lost sales or delayed orders is a key open business question.',
      'Simulated results inform stock-policy selection and working-capital planning only; they do not authorize purchase orders.',
    ],
  })
}

test('SO4 policy replay payload verifies pinned SHA-256 and client <= 5% expiry results', () => {
  const raw = buildPinnedSo4Raw()
  assert.equal(createHash('sha256').update(raw, 'utf8').digest('hex'), SO4_POLICY_REPLAY_BINDING.payloadSha256)
  const parsed = parseSo4PolicyReplay(raw)
  assert.equal(parsed.simulated_only, true)
  assert.equal(parsed.procurement_approved, false)
  assert.equal(parsed.expiry_target_pct, 5)
  assert.equal(parsed.cells.length, 27)
  assert.equal(parsed.b3_net_value.length, 6)
  const clientCells = parsed.cells.filter(c => c.shelf_life >= 24)
  assert.equal(clientCells.length, 18)
  assert.ok(clientCells.every(c => c.expired_share_pct <= 5))
})

test('SO4 policy replay fails closed on checksum or release drift', () => {
  const raw = buildPinnedSo4Raw()
  assert.throws(() => parseSo4PolicyReplay(raw.replace('59.03', '59.04')), /unavailable or inconsistent/)
  const parsed = parseSo4PolicyReplay(raw)
  const release = {dataset_id: parsed.source_identity.dataset_id, fact_delta_version: 0} as any
  assert.doesNotThrow(() => validateSo4PolicySource(parsed, release))
  assert.throws(() => validateSo4PolicySource(parsed, {...release, fact_delta_version: 1}), /unavailable or inconsistent/)
})
