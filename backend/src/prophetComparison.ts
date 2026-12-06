import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease} from './originalItemizedSource'
import {routineSalesMonthlySql} from './routineSalesHistory'

/**
 * SO3 Prophet and Prophet + external regressors (Quezon rainfall, dengue DII, leptospirosis DII, ONI lag 1).
 * Immutable Delta v0 candidate reference stored in Databricks Gold; fails closed on outage, version drift,
 * SHA-256 mismatch, or Gold monthly routine-sales drift. Comparison evidence only (Decision 017).
 */
export const PROPHET_BINDING = {
  table: 'workspace.medshield_warehouse.reference_prophet_comparison_v1_candidate',
  payloadSha256: 'dccbfcb6f5ed0b5c1b05416b22c83a813edd52ad9921f5761fef8473d6757e19',
} as const

type Release = Awaited<ReturnType<typeof readOriginalItemizedRelease>>
type Row = Record<string, string | null>

export type ProphetWindowScore = {
  wape_pct: number
  bias_pct: number
}

export type ProphetModelSummary = {
  development: ProphetWindowScore
  test: ProphetWindowScore
  bootstrap_90pct_mean_abs_diff_php: [number, number]
  fallbacks_test: number
  checks: {
    bootstrap_below_zero: boolean
    bias_within_5pct: boolean
    better_in_both_halves: boolean
  }
  passed: boolean
}

export type ProphetCase = {
  month: string
  actual: number
  REF: number
  PRO: number
  PRX: number
  fb_PRO: boolean
  fb_PRX: boolean
}

export type ProphetTargetBlock = {
  label: string
  scope_note: string
  reference: {development: ProphetWindowScore; test: ProphetWindowScore}
  prophet: ProphetModelSummary
  prophet_external: ProphetModelSummary
  cases: ProphetCase[]
}

export type ProphetComparisonPayload = {
  schema_version: 'prophet_comparison_v1'
  status: 'retrospective_preregistered_comparison'
  study_date: string
  prophet_version: string
  forecast_approved: false
  activation_allowed: false
  procurement_approved: false
  source_identity: {
    dataset_id: string
    fact_version: number
    rules_sha256: string
    results_sha256: string
    evidence_folder: string
  }
  scope: {
    recorded_months: number
    history_start: string
    history_end: string
    development_start: string
    development_end: string
    test_start: string
    test_end: string
    test_months: number
    lead_months: number
    regressors: string[]
  }
  targets: {
    total: ProphetTargetBlock
    routine: ProphetTargetBlock
  }
  decision_017: string
  limitations: string[]
}

const requireValue = (ok: unknown) => {
  if (!ok) throw new Error('Prophet comparison evidence is unavailable or inconsistent')
}
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const monthIndex = (p: string) => Number(p.slice(0, 4)) * 12 + Number(p.slice(5, 7)) - 1
const monthLabel = (n: number) => `${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, '0')}`

function validateScore(s: ProphetWindowScore) {
  requireValue(s && finite(s.wape_pct) && finite(s.bias_pct))
}

function validateModelSummary(m: ProphetModelSummary) {
  validateScore(m?.development)
  validateScore(m?.test)
  requireValue(
    Array.isArray(m.bootstrap_90pct_mean_abs_diff_php)
    && m.bootstrap_90pct_mean_abs_diff_php.length === 2
    && m.bootstrap_90pct_mean_abs_diff_php.every(finite)
    && Number.isSafeInteger(m.fallbacks_test) && m.fallbacks_test >= 0
    && typeof m.passed === 'boolean' && m.passed === false
    && m.checks && typeof m.checks.bootstrap_below_zero === 'boolean'
    && typeof m.checks.bias_within_5pct === 'boolean'
    && typeof m.checks.better_in_both_halves === 'boolean',
  )
}

function validateTarget(t: ProphetTargetBlock) {
  requireValue(t && typeof t.label === 'string' && typeof t.scope_note === 'string')
  validateScore(t.reference?.development)
  validateScore(t.reference?.test)
  validateModelSummary(t.prophet)
  validateModelSummary(t.prophet_external)
  requireValue(Array.isArray(t.cases) && t.cases.length === 57)
  t.cases.forEach((c, i) => {
    requireValue(
      c.month === monthLabel(monthIndex('2022-01') + i)
      && finite(c.actual) && finite(c.REF) && finite(c.PRO) && finite(c.PRX)
      && typeof c.fb_PRO === 'boolean' && typeof c.fb_PRX === 'boolean',
    )
  })
}

export function parseProphetComparison(raw: string): ProphetComparisonPayload {
  requireValue(createHash('sha256').update(raw, 'utf8').digest('hex') === PROPHET_BINDING.payloadSha256)
  const p = JSON.parse(raw) as ProphetComparisonPayload
  requireValue(
    p.schema_version === 'prophet_comparison_v1'
    && p.status === 'retrospective_preregistered_comparison'
    && p.forecast_approved === false && p.activation_allowed === false && p.procurement_approved === false
    && p.scope?.test_months === 33 && p.scope.lead_months === 1
    && Array.isArray(p.scope.regressors) && p.scope.regressors.length === 4
    && /^[a-f0-9]{64}$/.test(p.source_identity?.dataset_id ?? '')
    && /^[a-f0-9]{64}$/.test(p.source_identity?.rules_sha256 ?? '')
    && /^[a-f0-9]{64}$/.test(p.source_identity?.results_sha256 ?? '')
    && Array.isArray(p.limitations) && p.limitations.length >= 3,
  )
  validateTarget(p.targets?.total)
  validateTarget(p.targets?.routine)
  return p
}

export function validateProphetSource(payload: ProphetComparisonPayload, release: Release, monthly: Row[]) {
  requireValue(
    release.dataset_id === payload.source_identity.dataset_id
    && release.fact_delta_version === payload.source_identity.fact_version,
  )
  requireValue(monthly.length > 0 && new Set(monthly.map(r => r.period)).size === monthly.length)
  const byMonth = new Map(monthly.map(r => [r.period, r]))
  for (const c of payload.targets.routine.cases) {
    const row = byMonth.get(c.month)
    const routineVal = row?.routine_php ? Number(row.routine_php) : NaN
    requireValue(finite(routineVal) && Math.abs(routineVal - c.actual) <= 0.01)
  }
}

export async function readProphetComparison(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [stored, history, monthly] = await Promise.all([
    execute(`SELECT payload_sha256, payload_json FROM ${PROPHET_BINDING.table} VERSION AS OF 0`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${PROPHET_BINDING.table} LIMIT 1`, {rowLimit: 1}),
    execute(routineSalesMonthlySql(release), {rowLimit: 2000}),
  ])
  requireValue(
    history.rows.length === 1 && history.rows[0].version === '0'
    && stored.rows.length === 1 && stored.rows[0].payload_sha256 === PROPHET_BINDING.payloadSha256,
  )
  const payload = parseProphetComparison(String(stored.rows[0].payload_json ?? ''))
  validateProphetSource(payload, release, monthly.rows)
  return {
    ...payload,
    source: {
      dataset_id: release.dataset_id,
      fact_version: release.fact_delta_version,
      payload_sha256: PROPHET_BINDING.payloadSha256,
      table: PROPHET_BINDING.table,
      table_version: 0,
      current_gold_reconciled: true,
    },
  }
}
