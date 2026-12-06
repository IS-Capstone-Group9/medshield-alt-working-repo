import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {PROPHET_BINDING, parseProphetComparison, validateProphetSource} from '../src/prophetComparison'
import {modelRegister} from '../src/modelRegister'

const REPO_ROOT = path.resolve(__dirname, '../..')

function buildPinnedPayloadRaw() {
  const raw = readFileSync(path.join(REPO_ROOT, 'outputs/prophet_test_20261118/results.json'), 'utf8')
  const data = JSON.parse(raw)
  const resultsSha = createHash('sha256').update(raw).digest('hex')
  return JSON.stringify({
    schema_version: 'prophet_comparison_v1',
    status: 'retrospective_preregistered_comparison',
    study_date: '2026-11-18',
    prophet_version: '1.5.0',
    forecast_approved: false,
    activation_allowed: false,
    procurement_approved: false,
    source_identity: {
      dataset_id: 'e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10',
      fact_version: 0,
      rules_sha256: data.rules_sha256,
      results_sha256: resultsSha,
      evidence_folder: 'outputs/prophet_test_20261118',
    },
    scope: {
      recorded_months: data.recorded_months,
      history_start: '2017-01',
      history_end: '2026-09',
      development_start: '2022-01',
      development_end: '2023-12',
      test_start: '2024-01',
      test_end: '2026-09',
      test_months: data.T_total.test_months,
      lead_months: 1,
      regressors: ['Quezon rainfall (mm, lag 1)', 'Dengue DII (lag 1)', 'Leptospirosis DII (lag 1)', 'ENSO ONI (lag 1)'],
    },
    targets: {
      total: {
        label: 'Company total net sales',
        scope_note: 'All recorded itemized net sales (including ≥ ₱500k institutional orders)',
        reference: data.T_total.REF,
        prophet: data.T_total.PRO,
        prophet_external: data.T_total.PRX,
        cases: data.T_total.cases,
      },
      routine: {
        label: 'Company routine net sales',
        scope_note: 'Routine itemized net sales excluding ≥ ₱500k large delivery documents',
        reference: data.R_routine.REF,
        prophet: data.R_routine.PRO,
        prophet_external: data.R_routine.PRX,
        cases: data.R_routine.cases,
      },
    },
    decision_017: 'Disease and weather signals inform seasonal preparedness (Seasonal & Health); they do not drive sales forecasts. The 6-month mean stays the reference forecast.',
    limitations: [
      'Retrospective comparison over 33 previously observed test months (2024-01 to 2026-09); cannot grant forecast activation or procurement approval.',
      'Both Prophet and Prophet with lag-1 Quezon rainfall, dengue, leptospirosis, and ONI regressors scored ~20+ percentage points worse WAPE than mean_6 and failed all three win-rule checks (0/3).',
      'Prophet fits a stable trend and yearly seasonality; MedShield monthly sales have weak seasonality and are dominated by irregular institutional orders.',
      'All models, including mean_6, under-forecast 2024–2026 growth (negative bias).',
    ],
  })
}

test('Prophet comparison payload parses with exact pinned SHA-256 and matches Decision 017', () => {
  const raw = buildPinnedPayloadRaw()
  assert.equal(createHash('sha256').update(raw, 'utf8').digest('hex'), PROPHET_BINDING.payloadSha256)
  const parsed = parseProphetComparison(raw)
  assert.equal(parsed.forecast_approved, false)
  assert.equal(parsed.activation_allowed, false)
  assert.equal(parsed.procurement_approved, false)
  assert.equal(parsed.targets.total.cases.length, 57)
  assert.equal(parsed.targets.routine.cases.length, 57)
  assert.equal(Math.round(parsed.targets.total.prophet.test.wape_pct * 10) / 10, 65.6)
  assert.equal(Math.round(parsed.targets.total.prophet_external.test.wape_pct * 10) / 10, 63.6)
  assert.equal(Math.round(parsed.targets.routine.reference.test.wape_pct * 10) / 10, 32.7)
})

test('Prophet parser fails closed on checksum tampering and routine sales drift', () => {
  const raw = buildPinnedPayloadRaw()
  assert.throws(() => parseProphetComparison(raw.replace('1.5.0', '1.5.1')), /unavailable or inconsistent/)
  const parsed = parseProphetComparison(raw)
  const release = {dataset_id: parsed.source_identity.dataset_id, fact_delta_version: 0} as any
  const matching = parsed.targets.routine.cases.map(c => ({period: c.month, routine_php: String(c.actual)}))
  assert.doesNotThrow(() => validateProphetSource(parsed, release, matching))
  const drifted = matching.map((r, i) => i === 0 ? {...r, routine_php: String(Number(r.routine_php) + 1)} : r)
  assert.throws(() => validateProphetSource(parsed, release, drifted), /unavailable or inconsistent/)
  assert.throws(() => validateProphetSource(parsed, {...release, fact_delta_version: 1}, matching), /unavailable or inconsistent/)
})

test('Model register includes both Prophet benchmarks with dated evidence and no approval flags', () => {
  const reg = modelRegister()
  const names = reg.models.map(m => m.name)
  assert.ok(names.includes('Prophet (univariate)'))
  assert.ok(names.includes('Prophet + external regressors (Quezon rainfall, dengue, leptospirosis, ONI)'))
  for (const m of reg.models.filter(x => x.name.startsWith('Prophet'))) {
    assert.equal(m.status, 'benchmark')
    assert.equal(m.study_date, '2026-11-18')
    assert.equal(m.forecast_approved, false)
    assert.equal(m.procurement_approved, false)
  }
})
