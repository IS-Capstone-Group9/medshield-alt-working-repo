/**
 * Publishes two immutable, SHA-256-pinned Delta version-0 study reference tables into
 * workspace.medshield_warehouse (following Decision 073 so Databricks remains the only
 * source of served analytical numbers):
 *
 * 1. workspace.medshield_warehouse.reference_prophet_comparison_v1_candidate
 *    Built verbatim from outputs/prophet_test_20261118/results.json (SO3 Prophet & external regressors).
 * 2. workspace.medshield_warehouse.reference_so4_policy_replay_v1_candidate
 *    Built verbatim from outputs/so4_client_inputs_20261202/results.json and
 *    outputs/service_value_20261203/results.json (SO4 policy comparison, expiry <= 5%, B1/B3).
 *
 * Run from backend/:
 *   npx tsx ../scripts/ops/load-so3-so4-gold-references.ts
 */
import '../../backend/node_modules/dotenv/config'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import path from 'node:path'
import {executeDatabricksStatement} from '../../backend/src/databricks'
import {readOriginalItemizedRelease} from '../../backend/src/originalItemizedSource'

const REPO_ROOT = path.resolve(__dirname, '../..')
const PROPHET_TABLE = 'workspace.medshield_warehouse.reference_prophet_comparison_v1_candidate'
const SO4_TABLE = 'workspace.medshield_warehouse.reference_so4_policy_replay_v1_candidate'
const EOQ_TABLE = 'workspace.medshield_warehouse.reference_so4_eoq_sensitivity_v1_candidate'
const EOQ_ROP_TABLE = 'workspace.medshield_warehouse.reference_so4_eoq_rop_sensitivity_v1_candidate'

const sha256Hex = (value: string | Buffer) => createHash('sha256').update(value).digest('hex')

async function publishImmutableTable(table: string, payloadObj: Record<string, unknown>, extraCols: Record<string, string>) {
  const payloadJson = JSON.stringify(payloadObj)
  const payloadSha = sha256Hex(payloadJson)
  const payloadB64 = Buffer.from(payloadJson, 'utf8').toString('base64')
  const loadedAt = '2026-12-06T04:10:00Z'

  const existing = await executeDatabricksStatement(
    `SHOW TABLES IN workspace.medshield_warehouse LIKE '${table.split('.').pop()}'`,
    {rowLimit: 5},
  )
  if (existing.rows.length > 0) {
    const check = await executeDatabricksStatement(
      `SELECT payload_sha256, sha2(payload_json, 256) AS computed_sha FROM ${table} VERSION AS OF 0`,
      {rowLimit: 2},
    )
    const hist = await executeDatabricksStatement(`DESCRIBE HISTORY ${table} LIMIT 1`, {rowLimit: 1})
    if (
      hist.rows[0]?.version === '0'
      && check.rows.length === 1
      && check.rows[0].payload_sha256 === payloadSha
      && check.rows[0].computed_sha === payloadSha
    ) {
      console.log(`ALREADY PUBLISHED (v0 verified): ${table} sha256=${payloadSha}`)
      return payloadSha
    }
    throw new Error(`${table} already exists with different version or checksum; refusing to overwrite automatically`)
  }

  const extraSelect = Object.entries(extraCols)
    .map(([col, val]) => `'${val.replace(/'/g, "''")}' AS ${col}`)
    .join(', ')

  await executeDatabricksStatement(
    `CREATE TABLE ${table} USING DELTA AS
     SELECT
       '${payloadSha}' AS payload_sha256,
       ${extraSelect ? extraSelect + ',' : ''}
       decode(unbase64('${payloadB64}'), 'UTF-8') AS payload_json,
       '${loadedAt}' AS loaded_at`,
    {rowLimit: 1, timeoutMs: 120_000},
  )

  const [verify, hist] = await Promise.all([
    executeDatabricksStatement(
      `SELECT payload_sha256, sha2(payload_json, 256) AS computed_sha, length(payload_json) AS payload_len FROM ${table} VERSION AS OF 0`,
      {rowLimit: 2},
    ),
    executeDatabricksStatement(`DESCRIBE HISTORY ${table} LIMIT 1`, {rowLimit: 1}),
  ])

  if (hist.rows[0]?.version !== '0') {
    throw new Error(`${table} Delta version is ${hist.rows[0]?.version}, expected 0`)
  }
  if (verify.rows.length !== 1 || verify.rows[0].payload_sha256 !== payloadSha || verify.rows[0].computed_sha !== payloadSha) {
    throw new Error(`${table} SHA-256 verification failed: ${JSON.stringify(verify.rows[0])}`)
  }
  console.log(`PUBLISHED v0: ${table} sha256=${payloadSha} bytes=${verify.rows[0].payload_len}`)
  return payloadSha
}

async function main() {
  const release = await readOriginalItemizedRelease()

  const prophetPath = path.join(REPO_ROOT, 'outputs/prophet_test_20261118/results.json')
  const prophetRaw = readFileSync(prophetPath, 'utf8')
  const prophetData = JSON.parse(prophetRaw)
  const prophetResultsSha = sha256Hex(prophetRaw)

  const prophetPayload = {
    schema_version: 'prophet_comparison_v1',
    status: 'retrospective_preregistered_comparison',
    study_date: '2026-11-18',
    prophet_version: '1.5.0',
    forecast_approved: false,
    activation_allowed: false,
    procurement_approved: false,
    source_identity: {
      dataset_id: release.dataset_id,
      fact_version: release.fact_delta_version,
      rules_sha256: prophetData.rules_sha256,
      results_sha256: prophetResultsSha,
      evidence_folder: 'outputs/prophet_test_20261118',
    },
    scope: {
      recorded_months: prophetData.recorded_months,
      history_start: '2017-01',
      history_end: '2026-09',
      development_start: '2022-01',
      development_end: '2023-12',
      test_start: '2024-01',
      test_end: '2026-09',
      test_months: prophetData.T_total.test_months,
      lead_months: 1,
      regressors: ['Quezon rainfall (mm, lag 1)', 'Dengue DII (lag 1)', 'Leptospirosis DII (lag 1)', 'ENSO ONI (lag 1)'],
    },
    targets: {
      total: {
        label: 'Company total net sales',
        scope_note: 'All recorded itemized net sales (including ≥ ₱500k institutional orders)',
        reference: prophetData.T_total.REF,
        prophet: prophetData.T_total.PRO,
        prophet_external: prophetData.T_total.PRX,
        cases: prophetData.T_total.cases,
      },
      routine: {
        label: 'Company routine net sales',
        scope_note: 'Routine itemized net sales excluding ≥ ₱500k large delivery documents',
        reference: prophetData.R_routine.REF,
        prophet: prophetData.R_routine.PRO,
        prophet_external: prophetData.R_routine.PRX,
        cases: prophetData.R_routine.cases,
      },
    },
    decision_017: 'Disease and weather signals inform seasonal preparedness (Seasonal & Health); they do not drive sales forecasts. The 6-month mean stays the reference forecast.',
    limitations: [
      'Retrospective comparison over 33 previously observed test months (2024-01 to 2026-09); cannot grant forecast activation or procurement approval.',
      'Both Prophet and Prophet with lag-1 Quezon rainfall, dengue, leptospirosis, and ONI regressors scored ~20+ percentage points worse WAPE than mean_6 and failed all three win-rule checks (0/3).',
      'Prophet fits a stable trend and yearly seasonality; MedShield monthly sales have weak seasonality and are dominated by irregular institutional orders.',
      'All models, including mean_6, under-forecast 2024–2026 growth (negative bias).',
    ],
  }

  const so4Path = path.join(REPO_ROOT, 'outputs/so4_client_inputs_20261202/results.json')
  const svPath = path.join(REPO_ROOT, 'outputs/service_value_20261203/results.json')
  const so4Raw = readFileSync(so4Path, 'utf8')
  const svRaw = readFileSync(svPath, 'utf8')
  const so4Data = JSON.parse(so4Raw)
  const svData = JSON.parse(svRaw)

  const so4Payload = {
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
      dataset_id: release.dataset_id,
      fact_version: release.fact_delta_version,
      so4_results_sha256: sha256Hex(so4Raw),
      service_value_results_sha256: sha256Hex(svRaw),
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
  }

  const eoqPath = path.join(REPO_ROOT, 'outputs/eoq_client_inputs_20261202/results.json')
  const eoqRaw = readFileSync(eoqPath, 'utf8')
  const eoqData = JSON.parse(eoqRaw)

  const eoqPayload = {
    schema_version: 'so4_eoq_sensitivity_v1',
    status: 'scenario_sensitivity_candidate',
    study_date: '2026-12-02',
    post_hoc: true,
    scenario_only: true,
    procurement_approved: false,
    source_identity: {
      dataset_id: release.dataset_id,
      fact_version: release.fact_delta_version,
      eoq_results_sha256: sha256Hex(eoqRaw),
      evidence_folder: 'outputs/eoq_client_inputs_20261202',
    },
    population: {
      ingredients_with_demand: eoqData.ingredients_with_demand,
      annual_demand_at_cost_php: eoqData.annual_demand_at_cost_php,
      demand_window: 'Oct 2025–Sep 2026',
      cost_share_of_sales_pct: 41,
      holding_rates: [0.12, 0.15],
      order_costs_php: [500, 1000, 2000, 5000],
      default_holding_rate: 0.12,
      researcher_order_cost_estimate_php: 1000,
    },
    assumptions: {
      holding_rate_basis: 'Client storage ₱600k/yr (2.3–4.9% of simulated average stock) + 10% assumed cost of money -> 12% and 15% holding rates.',
      order_cost_basis: 'Ordering cost per PO was not supplied by the client, so it is swept across ₱500–₱5,000. Researcher estimate (approved by Adrian, 2 Dec 2026): ₱1,000/order (~4–5 staff hours at ₱100–₱150/hr plus calls/printing; supplier-paid delivery excluded; ~1–2% of a typical PO at cost).',
      shelf_life_compatibility: 'Median 1.2–1.4 orders/year per ingredient fits safely within the client 2–3 year shelf life.',
      contract_boundary: 'Under contract-driven buying (Decision 068), contract quantities are fixed by contracts; EOQ is a cadence guide for non-contract routine top-up stock only.',
    },
    cells: eoqData.cells,
    limitations: [
      'Post-hoc scenario sensitivity on 192 medicine ingredients with routine demand (Oct 2025–Sep 2026); authorizes no purchase orders.',
      'Ordering cost per purchase order is the single missing client input; one verified client number selects the operating row.',
      'Holding rates combine client verbal storage cost (₱50k/month) with an assumed 10% cost of money; no audited average stock value exists.',
      'Applies to non-contract routine top-up replenishment only; contract quantities are set by client contracts.',
    ],
  }

  const ropPath = path.join(REPO_ROOT, 'outputs/eoq_client_inputs_20261202/rop_results.json')
  const ropRaw = readFileSync(ropPath, 'utf8')
  const ropData = JSON.parse(ropRaw)

  const eoqRopPayload = {
    ...eoqPayload,
    schema_version: 'so4_eoq_rop_sensitivity_v1',
    study_date: '2026-12-06',
    source_identity: {
      ...eoqPayload.source_identity,
      rop_results_sha256: sha256Hex(ropRaw),
    },
    population: {
      ...eoqPayload.population,
      avg_daily_demand_at_cost_php: ropData.avg_daily_demand_at_cost_php,
      days_per_year: ropData.days_per_year,
      lead_days: [7, 14, 30],
      default_lead_days: ropData.default_lead_days,
    },
    assumptions: {
      ...eoqPayload.assumptions,
      rop_formula: 'ROP = average daily demand (D / 365) × lead time (L) + empirical safety stock (SS).',
      safety_stock_basis: ropData.safety_stock_method,
    },
    rop_by_lead_days: ropData.rop_by_lead_days,
    top_ingredients: ropData.top_ingredients,
    limitations: [
      ...eoqPayload.limitations,
      'Reorder point (ROP = average daily demand × lead time + safety stock) uses client verbal lead times (7–30 days, Decision 068) and empirical forecast-error quantiles scaled by sqrt(L / 30); physical on-hand stock and open purchase orders are required before triggering any live reorder.',
    ],
  }

  const prophetSha = await publishImmutableTable(PROPHET_TABLE, prophetPayload, {
    rules_sha256: prophetData.rules_sha256,
  })
  const so4Sha = await publishImmutableTable(SO4_TABLE, so4Payload, {
    service_value_rules_sha256: svData.rules_sha256,
  })
  const eoqSha = await publishImmutableTable(EOQ_TABLE, eoqPayload, {})
  const eoqRopSha = await publishImmutableTable(EOQ_ROP_TABLE, eoqRopPayload, {})

  console.log('\nPIN THESE CONSTANTS:')
  console.log('PROPHET_PAYLOAD_SHA256 =', prophetSha)
  console.log('SO4_POLICY_REPLAY_SHA256 =', so4Sha)
  console.log('SO4_EOQ_SENSITIVITY_SHA256 =', eoqSha)
  console.log('SO4_EOQ_ROP_SENSITIVITY_SHA256 =', eoqRopSha)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
