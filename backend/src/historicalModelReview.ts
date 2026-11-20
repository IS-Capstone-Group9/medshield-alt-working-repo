import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease} from './originalItemizedSource'
import {researchOutcomeControlsSql, validateResearchGold, type OutcomesPayload} from './researchOutcomes'

export const HISTORICAL_REVIEW_BINDING = {table: 'workspace.medshield_warehouse.reference_historical_closeout_48d1356f35fa214a_candidate', sha256: '48d1356f35fa214a827cd992b58fe472c0c37d2253e0d0b71438adae3cd2c74c'} as const
type Point = {period: string; origin_period: string; actual: number; reference: number; prediction: number}
type Contribution = {label: string; contribution_php: number}
type Guard = {passes: boolean; paired_difference_90_pct_interval_php: number[]; bias_guard: boolean; paired_guard: boolean; both_halves_guard: boolean}
export type HistoricalReview = {
  schema_version: string; status: string; forecast_approved: false; activation_allowed: false; procurement_approved: false; new_models_fitted: 0;
  source: OutcomesPayload['source']; sources: {path: string; sha256: string}[];
  scope: {target: string; start: string; end: string; cases: number; lead_months: number; definition: string};
  availability: {october_2026: string; reported_date: string; new_accepted_months: number}; overall_development_choice: string;
  methods: {id: string; name: string; wape_pct: number; bias_pct: number; mae_php: number; development_wape_pct: number; selection: string; role: string; source_path: string; guard: Guard | null; points: Point[]}[];
  adaptation_grid: {id: string; family: string; family_selected: boolean; development_wape_pct: number; wape_pct: number; bias_pct: number; n: number}[];
  diagnosis: {reference_wape_pct: number; reference_bias_pct: number; top_five_absolute_error_share_pct: number; source_path: string;
    misses: {period: string; actual_php: number; reference_php: number; underforecast_php: number; share_of_absolute_error_pct: number; buyer_contributions: Contribution[]; product_contributions: Contribution[]; leading_day: string; leading_day_share_pct: number; routine_lines: number; unreviewed_lines: number}[]};
  limitations: string[];
}
const requireValue = (value: unknown) => {if (!value) throw new Error('Historical model review unavailable or inconsistent')}
const close = (a: number, b: number, tolerance = 0.000001) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tolerance
const IDS = ['mean_6', 'recent_weighted_6', 'ses_0.2', 'bias_mean6_6', 'local_ridge_100', 'sarima', 'theta', 'sarimax', 'seasonal_naive']

export function validateHistoricalReview(p: HistoricalReview) {
  requireValue(p.schema_version === 'historical_model_closeout_v1' && p.status === 'exploratory_historical_review'
    && p.forecast_approved === false && p.activation_allowed === false && p.procurement_approved === false && p.new_models_fitted === 0)
  requireValue(p.source.fact_version === 0 && p.source.latest_month === '2026-09' && /^[a-f0-9]{64}$/.test(p.source.dataset_id)
    && p.source.gold_controls.length === 107 && new Set(p.source.gold_controls.map(r => r.period)).size === 107)
  requireValue(p.scope.start === '2024-01' && p.scope.end === '2026-09' && p.scope.cases === 33 && p.scope.lead_months === 1
    && p.availability.october_2026 === 'unavailable_user_report' && p.availability.new_accepted_months === 0
    && p.overall_development_choice === 'recent_weighted_6')
  requireValue(p.sources.length > 0 && p.sources.every(s => s.path.startsWith('outputs/') && !s.path.includes('..') && /^[a-f0-9]{64}$/.test(s.sha256)))
  const sources = new Set(p.sources.map(s => s.path))
  requireValue(p.methods.length === IDS.length && IDS.every((id, i) => p.methods[i].id === id))
  const base = p.methods[0].points
  for (const m of p.methods) {
    requireValue(m.role === (m.id === 'mean_6' ? 'reference' : 'research_only') && sources.has(m.source_path)
      && [m.wape_pct, m.bias_pct, m.mae_php, m.development_wape_pct].every(Number.isFinite) && m.points.length === 33)
    let absolute = 0, signed = 0, denominator = 0
    m.points.forEach((r, i) => {
      const year = 2024 + Math.floor(i / 12), month = i % 12 + 1
      const period = `${year}-${String(month).padStart(2, '0')}`
      const origin = `${month === 1 ? year - 1 : year}-${String(month === 1 ? 12 : month - 1).padStart(2, '0')}`
      requireValue(r.period === period && r.origin_period === origin && [r.actual, r.reference, r.prediction].every(Number.isFinite)
        && close(r.actual, base[i].actual) && close(r.reference, base[i].reference))
      absolute += Math.abs(r.prediction - r.actual); signed += r.prediction - r.actual; denominator += Math.abs(r.actual)
    })
    requireValue(denominator > 0 && close(m.wape_pct, 100 * absolute / denominator, 1e-9)
      && close(m.bias_pct, 100 * signed / denominator, 1e-9) && close(m.mae_php, absolute / 33))
    if (!['mean_6', 'seasonal_naive'].includes(m.id)) requireValue(m.guard?.passes === false
      && m.guard.paired_difference_90_pct_interval_php.length === 2 && m.guard.paired_difference_90_pct_interval_php.every(Number.isFinite))
  }
  requireValue(p.adaptation_grid.length === 10 && new Set(p.adaptation_grid.map(r => r.id)).size === 10
    && p.adaptation_grid.filter(r => r.family_selected).length === 5
    && p.adaptation_grid.every(r => r.n === 33 && [r.wape_pct, r.bias_pct, r.development_wape_pct].every(Number.isFinite)))
  const errors = base.map(r => ({...r, error: Math.abs(r.actual - r.reference)})).sort((a, b) => b.error - a.error)
  const total = errors.reduce((s, r) => s + r.error, 0)
  requireValue(sources.has(p.diagnosis.source_path) && p.diagnosis.misses.length === 5
    && close(p.diagnosis.reference_wape_pct, p.methods[0].wape_pct) && close(p.diagnosis.reference_bias_pct, p.methods[0].bias_pct))
  p.diagnosis.misses.forEach((m, i) => {
    const r = errors[i]
    requireValue(m.period === r.period && close(m.actual_php, r.actual) && close(m.reference_php, r.reference)
      && close(m.underforecast_php, r.actual - r.reference) && close(m.share_of_absolute_error_pct, r.error / total * 100)
      && Number.isFinite(m.leading_day_share_pct) && m.leading_day_share_pct >= 0 && m.leading_day_share_pct <= 100)
    for (const contributions of [m.buyer_contributions, m.product_contributions]) requireValue(contributions.length > 0
      && contributions.every(c => typeof c.label === 'string' && Number.isFinite(c.contribution_php))
      && close(contributions.reduce((s, c) => s + c.contribution_php, 0), m.underforecast_php))
  })
  requireValue(close(p.diagnosis.top_five_absolute_error_share_pct, p.diagnosis.misses.reduce((s, r) => s + r.share_of_absolute_error_pct, 0)) && p.limitations.length >= 6)
}

export function parseHistoricalReview(raw: string): HistoricalReview {
  requireValue(createHash('sha256').update(raw).digest('hex') === HISTORICAL_REVIEW_BINDING.sha256)
  const p: HistoricalReview = JSON.parse(raw)
  validateHistoricalReview(p)
  return p
}

export async function readHistoricalModelReview(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [stored, history, controls] = await Promise.all([
    execute(`SELECT payload_sha256,payload_json FROM ${HISTORICAL_REVIEW_BINDING.table} VERSION AS OF 0`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${HISTORICAL_REVIEW_BINDING.table} LIMIT 1`, {rowLimit: 1}),
    execute(researchOutcomeControlsSql(release), {rowLimit: 2000}),
  ])
  requireValue(stored.rows.length === 1 && stored.rows[0].payload_sha256 === HISTORICAL_REVIEW_BINDING.sha256
    && history.rows.length === 1 && history.rows[0].version === '0')
  const p = parseHistoricalReview(String(stored.rows[0].payload_json))
  validateResearchGold(p, release, controls.rows)
  return {...p, binding: {table: HISTORICAL_REVIEW_BINDING.table, version: 0, payload_sha256: HISTORICAL_REVIEW_BINDING.sha256, current_gold_reconciled: true}}
}
