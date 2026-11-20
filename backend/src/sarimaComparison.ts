import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease} from './originalItemizedSource'
import {routineSalesMonthlySql} from './routineSalesHistory'

/** Offline research evidence only; immutable candidate, never an active forecast. */
export const SARIMA_BINDING = {
  table: 'workspace.medshield_warehouse.reference_sarima_comparison_42eccc649caea3cb_candidate',
  payloadSha256: '42eccc649caea3cbcc0a1d4583aa8725bdd172e8755febdcd0842061fbb2839f',
} as const
type Release = Awaited<ReturnType<typeof readOriginalItemizedRelease>>
type Row = Record<string, string | null>
export type SarimaPoint = {period: string; origin_period: string; stage: 'development' | 'retrospective'; lead_months: number;
  actual: number; mean_6: number; sarima: number | null; missing_reason: string | null;
  safe_fit: {prediction: number | null; converged: boolean; warnings: string[]; reason: string | null}}
export type SarimaScore = {n: number; expected: number; wape_pct: number | null; mae_php: number | null; rmse_php: number | null; mean_error_php: number | null; bias_pct: number | null}
export type SarimaPayload = {schema_version: string; status: string; forecast_approved: false; procurement_approved: false; activation_allowed: false;
  scope: string; generated_at: string; identity: {input_manifest: {dataset_id: string; fact_version: number; cells_sha256: string}; protocol_sha256: string; script_sha256: string};
  history: {period: string; actual: number | null; recorded: boolean}[]; points: SarimaPoint[];
  summaries: Record<'development' | 'retrospective', {sarima: SarimaScore; mean_6_common: SarimaScore; mean_6_all: SarimaScore; passed: boolean;
    checks: Record<string, boolean>; months_sarima_better: number; unavailable_months: string[]; bootstrap_90pct_mean_abs_diff_php: number[] | null}>;
  limitations: string[]}
const requireValue = (ok: unknown) => {if (!ok) throw new Error('SARIMA comparison evidence is unavailable or inconsistent')}
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const index = (p: string) => Number(p.slice(0, 4)) * 12 + Number(p.slice(5, 7)) - 1
const period = (n: number) => `${Math.floor(n / 12)}-${String(n % 12 + 1).padStart(2, '0')}`

export function sarimaScore(rows: SarimaPoint[], model: 'sarima' | 'mean_6'): SarimaScore {
  const values = rows.filter(p => p[model] !== null), errors = values.map(p => p[model]! - p.actual)
  const n = values.length, denominator = values.reduce((s, p) => s + Math.abs(p.actual), 0)
  const absolute = errors.reduce((s, e) => s + Math.abs(e), 0), signed = errors.reduce((s, e) => s + e, 0)
  return {n, expected: rows.length, wape_pct: denominator ? absolute / denominator * 100 : null,
    mae_php: n ? absolute / n : null, rmse_php: n ? Math.sqrt(errors.reduce((s, e) => s + e * e, 0) / n) : null,
    mean_error_php: n ? signed / n : null, bias_pct: denominator ? signed / denominator * 100 : null}
}

export function parseSarimaPayload(raw: string): SarimaPayload {
  requireValue(createHash('sha256').update(raw).digest('hex') === SARIMA_BINDING.payloadSha256)
  const p: SarimaPayload = JSON.parse(raw)
  requireValue(p.schema_version === 'sarima_comparison_v1' && p.status === 'exploratory_evaluated_unpublished'
    && p.scope === 'company_routine_itemized_net_sales_php_lead1_fixed_all_buyers'
    && p.forecast_approved === false && p.procurement_approved === false && p.activation_allowed === false)
  requireValue(p.history?.length === 117 && p.points?.length === 57)
  p.history.forEach((h, i) => requireValue(h.period === period(index('2017-01') + i) && typeof h.recorded === 'boolean'
    && (h.recorded ? finite(h.actual) : h.actual === null)))
  p.points.forEach((r, i) => {
    requireValue(r.period === period(index('2022-01') + i) && index(r.period) - index(r.origin_period) === 1 && r.lead_months === 1)
    requireValue(r.stage === (r.period < '2024-01' ? 'development' : 'retrospective'))
    requireValue(finite(r.actual) && finite(r.mean_6) && (r.sarima === null || finite(r.sarima)))
    requireValue(p.history.find(h => h.period === r.period)?.actual === r.actual)
    const known = p.history.filter(h => h.period <= r.origin_period && h.recorded).slice(-6)
    requireValue(known.length === 6 && Math.abs(known.reduce((s, h) => s + h.actual!, 0) / 6 - r.mean_6) < 0.00001)
    requireValue(r.safe_fit.prediction === r.sarima && Array.isArray(r.safe_fit.warnings))
    requireValue(r.sarima === null ? !!r.missing_reason && r.safe_fit.reason === r.missing_reason
      : r.safe_fit.converged === true && r.missing_reason === null)
  })
  for (const stage of ['development', 'retrospective'] as const) {
    const rows = p.points.filter(r => r.stage === stage), common = rows.filter(r => r.sarima !== null)
    const summary = p.summaries[stage]
    for (const [key, score] of [['sarima', sarimaScore(common, 'sarima')], ['mean_6_common', sarimaScore(common, 'mean_6')], ['mean_6_all', sarimaScore(rows, 'mean_6')]] as const) {
      for (const field of Object.keys(score) as (keyof SarimaScore)[]) {
        const actual = score[field], stored = summary[key][field]
        requireValue(actual === null ? stored === null : finite(stored) && Math.abs(actual - stored) < 0.00001)
      }
    }
  }
  return p
}

/** Reproduce study A's eligibility and document threshold on the currently validated Gold binding. */
export const sarimaMonthlySql = routineSalesMonthlySql

export function validateSarimaSource(payload: SarimaPayload, release: Release, monthly: Row[]) {
  requireValue(release.dataset_id === payload.identity.input_manifest.dataset_id && release.fact_delta_version === payload.identity.input_manifest.fact_version)
  requireValue(new Set(monthly.map(r => r.period)).size === monthly.length && monthly.length > 0)
  const byMonth = new Map(monthly.map(r => [r.period, r]))
  for (const h of payload.history) {
    const row = byMonth.get(h.period), lines = row ? Number(row.lines) : 0
    requireValue(Number.isSafeInteger(lines) && lines >= 0)
    requireValue(h.recorded === (lines >= 50))
    if (h.recorded) requireValue(typeof row?.routine_php === 'string' && row.routine_php.trim() !== ''
      && finite(Number(row.routine_php)) && Math.abs(Number(row.routine_php) - h.actual!) <= 0.01)
  }
  // Later source months need a new, explicitly reviewed study rather than a silently stale display.
  requireValue(monthly.every(r => typeof r.period === 'string' && r.period >= '2017-01' && r.period <= '2026-09'))
}

export async function readSarimaComparison(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [stored, history, monthly] = await Promise.all([
    execute(`SELECT payload_sha256, payload_json FROM ${SARIMA_BINDING.table} VERSION AS OF 0`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${SARIMA_BINDING.table} LIMIT 1`, {rowLimit: 1}),
    execute(sarimaMonthlySql(release), {rowLimit: 2000}),
  ])
  requireValue(history.rows.length === 1 && history.rows[0].version === '0' && stored.rows.length === 1 && stored.rows[0].payload_sha256 === SARIMA_BINDING.payloadSha256)
  const payload = parseSarimaPayload(String(stored.rows[0].payload_json))
  validateSarimaSource(payload, release, monthly.rows)
  return {...payload, source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version,
    payload_sha256: SARIMA_BINDING.payloadSha256, table: SARIMA_BINDING.table, table_version: 0, current_gold_reconciled: true}}
}
