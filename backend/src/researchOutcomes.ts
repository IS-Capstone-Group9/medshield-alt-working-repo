import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'
import {decimalMicros} from './itemizedPreview'
import {originalItemizedFactSql, readOriginalItemizedRelease} from './originalItemizedSource'

export const OUTCOMES_BINDING = {
  table: 'workspace.medshield_warehouse.reference_research_outcomes_e06c9bb9d7beec7b_candidate',
  sha256: 'e06c9bb9d7beec7b5c74abed0a47bfffade569dfd38d5e4891b9c3ad89fc5c9b',
} as const
export const RESEARCH_METHOD_NAMES: Record<string, string> = {
  split_total: 'Split forecast (routine + large) for the total', day15: 'Day-15 mid-month estimate',
  signals: 'DII and RSI as forecast inputs', category_link: 'Disease link by therapeutic category',
  surge_alerts: 'Disease and typhoon surge alerts', weather_ranges: 'Weather-regime forecast ranges (W1)',
  typhoon_disruption: 'Typhoon delivery-disruption flag (W2)', segment_chance: 'Large-order chance by segment, budget cycle (P1)',
  product_survival: 'New-product survival model (P3)', readiness_reserve: 'Large-order readiness reserve (P90, 12 months)',
}
export type ResearchView = {title: string; unit: string; labels: string[]; observed: number[]; reference: number[]; observed_label: string; reference_label: string; caption: string}
export type ResearchMethod = {id: string; name: string; status: string; scope: string; finding: string; activation_allowed: false;
  metrics: {label: string; value: number; unit: string}[]; views: ResearchView[];
  detail: {columns: string[]; rows: (string | number | boolean | null)[][]};
  evidence: {source_path: string; selectors: string[]}[]; limitations: string[];
  improvement: {status: string; assessment: string; next_action: string; requires: string[]; owner: string; new_fit_performed: false}}
export type OutcomesPayload = {schema_version: string; status: string; forecast_approved: false; activation_allowed: false; procurement_approved: false; new_models_fitted?: number; new_model_specifications?: number;
  source: {dataset_id: string; fact_version: number; gold_controls: {period: string; eligible: number; net_php: string}[]; latest_month: string; external_scope: string};
  sources: {path: string; sha256: string}[]; methods: ResearchMethod[];
  improvement_review: {new_accepted_months_after_202609: number; conclusion: string; decision_017: string}}
const requireValue = (v: unknown) => {if (!v) throw new Error('Research outcomes unavailable or inconsistent')}
const hash = (v: unknown) => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v)
export function parseResearchOutcomes(raw: string): OutcomesPayload {
  requireValue(createHash('sha256').update(raw).digest('hex') === OUTCOMES_BINDING.sha256)
  const p: OutcomesPayload = JSON.parse(raw)
  requireValue(p.schema_version === 'research_outcomes_v1' && p.status === 'historical_research_comparisons'
    && p.forecast_approved === false && p.activation_allowed === false && p.procurement_approved === false && p.new_models_fitted === 0)
  requireValue(hash(p.source?.dataset_id) && p.source.fact_version === 0 && p.source.latest_month === '2026-09')
  requireValue(Array.isArray(p.source.gold_controls) && p.source.gold_controls.length === 107)
  requireValue(new Set(p.source.gold_controls.map(r => r.period)).size === 107)
  requireValue(Array.isArray(p.methods) && p.methods.length === 10 && new Set(p.methods.map(m => m.id)).size === 10)
  requireValue(Array.isArray(p.sources) && p.sources.every(s => s.path.startsWith('outputs/') && !s.path.includes('..') && hash(s.sha256)))
  const sources = new Set(p.sources.map(s => s.path))
  for (const m of p.methods) {
    requireValue(RESEARCH_METHOD_NAMES[m.id] === m.name && m.status === 'failed_historical_test' && m.activation_allowed === false
      && m.improvement?.new_fit_performed === false && m.metrics.length > 0 && m.metrics.length <= 4 && m.views.length > 0)
    requireValue(m.metrics.every(x => typeof x.value === 'number' && Number.isFinite(x.value) && typeof x.unit === 'string'))
    requireValue(m.views.every(v => v.labels.length > 0 && v.labels.length === v.observed.length && v.labels.length === v.reference.length
      && [...v.observed, ...v.reference].every(x => typeof x === 'number' && Number.isFinite(x))))
    requireValue(m.detail.rows.length > 0 && m.detail.rows.every(r => r.length === m.detail.columns.length
      && r.every(v => v === null || typeof v === 'string' || typeof v === 'boolean' || typeof v === 'number' && Number.isFinite(v))))
    requireValue(m.evidence.length > 0 && m.evidence.every(e => sources.has(e.source_path) && e.selectors.length > 0))
  }
  requireValue(p.improvement_review.new_accepted_months_after_202609 === 0)
  return p
}

export function researchOutcomeControlsSql(release: Awaited<ReturnType<typeof readOriginalItemizedRelease>>) {
  return `SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, CAST(COUNT(*) AS STRING) AS eligible,
    CAST(SUM(net_sales) AS STRING) AS net_php FROM ${originalItemizedFactSql(release, 'itemized')}
    WHERE is_net_sales_eligible GROUP BY month_start ORDER BY month_start`
}
export function validateResearchGold(p: Pick<OutcomesPayload, 'source'>, release: {dataset_id: string; fact_delta_version: number}, rows: Record<string, string | null>[]) {
  requireValue(release.dataset_id === p.source.dataset_id && release.fact_delta_version === p.source.fact_version)
  requireValue(rows.length === p.source.gold_controls.length && new Set(rows.map(r => r.period)).size === rows.length)
  const byPeriod = new Map(rows.map(r => [r.period, r]))
  for (const control of p.source.gold_controls) {
    const r = byPeriod.get(control.period)
    requireValue(r && r.eligible === String(control.eligible) && typeof r.net_php === 'string'
      && decimalMicros(r.net_php) === decimalMicros(control.net_php))
  }
}
export async function readResearchOutcomes(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const [stored, history, controls] = await Promise.all([
    execute(`SELECT payload_sha256,payload_json FROM ${OUTCOMES_BINDING.table} VERSION AS OF 0`, {rowLimit: 2}),
    execute(`DESCRIBE HISTORY ${OUTCOMES_BINDING.table} LIMIT 1`, {rowLimit: 1}),
    execute(researchOutcomeControlsSql(release), {rowLimit: 2000}),
  ])
  requireValue(stored.rows.length === 1 && stored.rows[0].payload_sha256 === OUTCOMES_BINDING.sha256 && history.rows.length === 1 && history.rows[0].version === '0')
  const p = parseResearchOutcomes(String(stored.rows[0].payload_json))
  validateResearchGold(p, release, controls.rows)
  return {...p, binding: {table: OUTCOMES_BINDING.table, version: 0, payload_sha256: OUTCOMES_BINDING.sha256, current_gold_reconciled: true}}
}
