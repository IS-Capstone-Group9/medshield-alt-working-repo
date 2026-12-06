import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease} from './originalItemizedSource'

/**
 * SO4 Stock Policy Comparison & Simulated Expiry (<= 5% target) with client operating inputs
 * (outputs/so4_client_inputs_20261202 & outputs/service_value_20261203, Decision 068).
 * Immutable Delta v0 candidate reference stored in Databricks Gold; fails closed on outage,
 * version drift, SHA-256 mismatch, or Gold release identity drift. Simulated only; authorizes no purchase.
 */
export const SO4_POLICY_REPLAY_BINDING = {
  table: 'workspace.medshield_warehouse.reference_so4_policy_replay_v1_candidate',
  payloadSha256: '395319abe3947b43c4926885bea7d8a00b1d49f15ba075403e85044ceaa9a030',
} as const

type Release = Awaited<ReturnType<typeof readOriginalItemizedRelease>>
export type PolicyName = 'SINGLE' | 'COVER' | 'SEGMENT'

export type So4ReplayCell = {
  lead_days: number
  shelf_life: number
  policy: PolicyName
  routine_fill_pct: number
  avg_stock_php: number
  expired_share_pct: number
  expired_php_per_year: number
  large_from_stock_pct: number
}

export type So4NetValuePolicy = {
  net_value_yr: number
  fill_pct: number
  avg_stock_cost: number
  expired_cost_yr: number
  lost_margin_yr_lam100: number
  routine_demand_yr: number
}

export type So4B3Row = {
  lead_days: number
  shelf_life: number
  best_policy: PolicyName
  robust: boolean
  wins_of_9: number
  policies: Record<PolicyName, So4NetValuePolicy>
}

export type So4B1Row = {
  ingredients: number
  routine_share_pct: number
  k_months: number
  cr_base: number
  target_base: number | null
  cr_min: number
  cr_max: number
  robust_target: number | null
  combos: number
}

export type So4PolicyReplayPayload = {
  schema_version: 'so4_policy_replay_v1'
  status: 'simulated_policy_comparison_candidate'
  study_dates: {client_inputs_replay: string; service_value_study: string}
  simulated_only: true
  procurement_approved: false
  expiry_target_pct: 5
  source_identity: {
    dataset_id: string
    fact_version: number
    so4_results_sha256: string
    service_value_results_sha256: string
    service_value_rules_sha256: string
    evidence_folders: string[]
  }
  population: {
    ingredients: number
    replay_origins: string
    review_cadence: string
    routine_demand_yr_php: number
    gross_margin_pct: number
    capital_cost_base_pct: number
    leads_days: number[]
    shelf_life_months: number[]
  }
  client_inputs: {
    decision: string
    supplier_lead_time: string
    shelf_life_on_receipt: string
    storage_cost: string
    reported_expired_stock: string
    buying_mode: string
  }
  cells: So4ReplayCell[]
  b3_net_value: So4B3Row[]
  b1_service_targets: Record<'smooth' | 'erratic' | 'lumpy' | 'intermittent' | 'rare', So4B1Row>
  robustness_summary: {single_wins: number; total_cases: number; note: string}
  limitations: string[]
}

const requireValue = (ok: unknown) => {
  if (!ok) throw new Error('SO4 policy comparison evidence is unavailable or inconsistent')
}
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const POLICIES: readonly PolicyName[] = ['SINGLE', 'COVER', 'SEGMENT']
const PATTERNS = ['smooth', 'erratic', 'lumpy', 'intermittent', 'rare'] as const

export function parseSo4PolicyReplay(raw: string): So4PolicyReplayPayload {
  requireValue(createHash('sha256').update(raw, 'utf8').digest('hex') === SO4_POLICY_REPLAY_BINDING.payloadSha256)
  const p = JSON.parse(raw) as So4PolicyReplayPayload
  requireValue(
    p.schema_version === 'so4_policy_replay_v1'
    && p.status === 'simulated_policy_comparison_candidate'
    && p.simulated_only === true && p.procurement_approved === false && p.expiry_target_pct === 5
    && /^[a-f0-9]{64}$/.test(p.source_identity?.dataset_id ?? '')
    && /^[a-f0-9]{64}$/.test(p.source_identity?.so4_results_sha256 ?? '')
    && /^[a-f0-9]{64}$/.test(p.source_identity?.service_value_results_sha256 ?? '')
    && /^[a-f0-9]{64}$/.test(p.source_identity?.service_value_rules_sha256 ?? '')
    && p.population?.ingredients === 278
    && Array.isArray(p.cells) && p.cells.length === 27
    && Array.isArray(p.b3_net_value) && p.b3_net_value.length === 6
    && Array.isArray(p.limitations) && p.limitations.length >= 3,
  )
  for (const c of p.cells) {
    requireValue(
      [7, 14, 30].includes(c.lead_days) && [12, 24, 36].includes(c.shelf_life)
      && POLICIES.includes(c.policy)
      && [c.routine_fill_pct, c.avg_stock_php, c.expired_share_pct, c.expired_php_per_year, c.large_from_stock_pct].every(finite),
    )
  }
  for (const b3 of p.b3_net_value) {
    requireValue(
      [7, 14, 30].includes(b3.lead_days) && [24, 36].includes(b3.shelf_life)
      && POLICIES.includes(b3.best_policy) && typeof b3.robust === 'boolean' && Number.isSafeInteger(b3.wins_of_9),
    )
    for (const pol of POLICIES) {
      const m = b3.policies?.[pol]
      requireValue(m && [m.net_value_yr, m.fill_pct, m.avg_stock_cost, m.expired_cost_yr, m.lost_margin_yr_lam100, m.routine_demand_yr].every(finite))
    }
  }
  for (const pat of PATTERNS) {
    const b1 = p.b1_service_targets?.[pat]
    requireValue(
      b1 && Number.isSafeInteger(b1.ingredients) && b1.ingredients > 0
      && [b1.routine_share_pct, b1.k_months, b1.cr_base, b1.cr_min, b1.cr_max].every(finite)
      && (b1.target_base === null || finite(b1.target_base))
      && (b1.robust_target === null || finite(b1.robust_target)),
    )
  }
  return p
}

export function validateSo4PolicySource(payload: So4PolicyReplayPayload, release: Release) {
  requireValue(
    release.dataset_id === payload.source_identity.dataset_id
    && release.fact_delta_version === payload.source_identity.fact_version,
  )
}

export async function readSo4PolicyReplay(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [stored, history] = await Promise.all([
    execute(`SELECT payload_sha256, payload_json FROM ${SO4_POLICY_REPLAY_BINDING.table} VERSION AS OF 0`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${SO4_POLICY_REPLAY_BINDING.table} LIMIT 1`, {rowLimit: 1}),
  ])
  requireValue(
    history.rows.length === 1 && history.rows[0].version === '0'
    && stored.rows.length === 1 && stored.rows[0].payload_sha256 === SO4_POLICY_REPLAY_BINDING.payloadSha256,
  )
  const payload = parseSo4PolicyReplay(String(stored.rows[0].payload_json ?? ''))
  validateSo4PolicySource(payload, release)
  return {
    ...payload,
    source: {
      dataset_id: release.dataset_id,
      fact_version: release.fact_delta_version,
      payload_sha256: SO4_POLICY_REPLAY_BINDING.payloadSha256,
      table: SO4_POLICY_REPLAY_BINDING.table,
      table_version: 0,
      current_gold_reconciled: true,
    },
  }
}
