import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'
import {readOriginalItemizedRelease} from './originalItemizedSource'
import {type OutcomesPayload, researchOutcomeControlsSql, validateResearchGold} from './researchOutcomes'

export const MODEL_REVIEW_BINDING = {table: 'workspace.medshield_warehouse.reference_model_review_da1f3ab0ab0190bd_candidate', sha256: 'da1f3ab0ab0190bdda0176a6b397e30a03e83728a69186dabe3c0de29525472d'} as const
export const MODEL_REVIEW_NAMES: Record<string, string> = {
  "mean6_reference": "6-month mean (mean_6)",
  "day20": "Day-20 month-end estimate",
  "large_frequency": "Large-order frequency (long-run share)",
  "large_range": "Large-order range (P10–P90, 24 months)",
  "government_range": "Government large-order range",
  "late_reorder": "Late-reorder flag per area",
  "family_classes": "Family ABC–XYZ (mapping v1.1)",
  "family_safety": "Per-family safety stock at 95%",
  "order_up_to": "Data-driven order-up-to policy",
  "margin_bridge": "Margin mix/rate split, sales-change bridge",
  "unusual_months": "Unusual-month flag (robust z ≥ 3)",
  "early_signal": "New-product early signal",
  "risk_calendar": "Surge risk calendar (DOH, PAGASA)",
  "seasonal_naive": "Seasonal naive",
  "sarima": "SARIMA",
  "ml_benchmarks": "Ridge, HistGBDT (machine learning)",
  "simple_benchmarks": "Last value, 12-month mean, 6-month median, combinations",
  "split_total": "Split forecast (routine + large) for the total",
  "day15": "Day-15 mid-month estimate",
  "signals": "DII and RSI as forecast inputs",
  "category_link": "Disease link by therapeutic category",
  "surge_alerts": "Disease and typhoon surge alerts",
  "weather_ranges": "Weather-regime forecast ranges (W1)",
  "typhoon_disruption": "Typhoon delivery-disruption flag (W2)",
  "segment_chance": "Large-order chance by segment, budget cycle (P1)",
  "product_survival": "New-product survival model (P3)",
  "readiness_reserve": "Large-order readiness reserve (P90, 12 months)",
  "calendar_timing": "Calendar timing of large orders",
  "demand_profile": "Demand profile as a planning guide",
  "abc_classifiers": "ABC classifiers (XGBoost, logistic)",
  "volatility_ranges": "Volatility-scaled ranges (PD3)",
  "hierarchical": "Hierarchical reconciliation",
  "company_intervals": "Company 80% prediction ranges",
  "unit_forecasts": "Unit (quantity) forecasts",
  "tsb": "TSB for intermittent products",
  "registered_ets_blend_growth": "ETS, 4-method blend, growth-adjusted mean (R1/R4/R5)"
}
const requireValue = (v: unknown) => {if (!v) throw new Error('Model review unavailable or inconsistent')}
export function parseFullModelReview(raw: string): OutcomesPayload {
  requireValue(createHash('sha256').update(raw).digest('hex') === MODEL_REVIEW_BINDING.sha256)
  const p: OutcomesPayload = JSON.parse(raw)
  requireValue(p.schema_version === 'model_review_v2' && p.status === 'full_model_research_review' && p.new_model_specifications === 0
    && p.forecast_approved === false && p.activation_allowed === false && p.procurement_approved === false)
  requireValue(p.source.fact_version === 0 && p.source.latest_month === '2026-09'
    && /^[a-f0-9]{64}$/.test(p.source.dataset_id) && p.source.gold_controls.length === 107)
  requireValue(p.methods.length === 36 && new Set(p.methods.map(m => m.id)).size === 36)
  requireValue(Array.isArray(p.sources) && p.sources.every(s => s.path.startsWith('outputs/') && !s.path.includes('..') && /^[a-f0-9]{64}$/.test(s.sha256)))
  const sources = new Set(p.sources.map(s => s.path))
  for (const m of p.methods) {
    requireValue(MODEL_REVIEW_NAMES[m.id] === m.name && /^(kept|failed|waiting|benchmark)_historical_test$/.test(m.status)
      && m.activation_allowed === false && m.metrics.length <= 4 && m.detail.rows.length > 0)
    requireValue(m.metrics.every(x => Number.isFinite(x.value)) && m.views.every(v => v.labels.length > 0
      && v.labels.length === v.observed.length && v.labels.length === v.reference.length && [...v.observed,...v.reference].every(Number.isFinite)))
    requireValue(m.detail.rows.every(r => r.length === m.detail.columns.length && r.every(v => v === null || typeof v === 'string' || typeof v === 'boolean' || typeof v === 'number' && Number.isFinite(v))))
    requireValue(m.evidence.length > 0 && m.evidence.every(e => sources.has(e.source_path) && e.selectors.length > 0))
  }
  return p
}
/** The stored payload is immutable (VERSION AS OF 0, SHA-256 bound), so it is fetched once per process; history and Gold controls are still checked on every request. */
let storedPayload: Promise<ReturnType<typeof parseFullModelReview>> | null = null
function readStoredModelReview(execute: typeof executeDatabricksStatement) {
  storedPayload ??= execute(`SELECT payload_sha256,payload_json FROM ${MODEL_REVIEW_BINDING.table} VERSION AS OF 0`, {rowLimit: 2, timeoutMs: 120_000}).then(stored => {
    requireValue(stored.rows.length === 1 && stored.rows[0].payload_sha256 === MODEL_REVIEW_BINDING.sha256)
    return parseFullModelReview(String(stored.rows[0].payload_json))
  })
  storedPayload.catch(() => { storedPayload = null })
  return storedPayload
}
export function resetFullModelReviewCache() { storedPayload = null }
export async function readFullModelReview(execute = executeDatabricksStatement) {
  const [release, p, history] = await Promise.all([readOriginalItemizedRelease(execute), readStoredModelReview(execute),
    execute(`DESCRIBE HISTORY ${MODEL_REVIEW_BINDING.table} LIMIT 1`, {rowLimit: 1})])
  requireValue(history.rows.length === 1 && history.rows[0].version === '0')
  const controls = await execute(researchOutcomeControlsSql(release), {rowLimit: 2000})
  validateResearchGold(p, release, controls.rows)
  return {...p, binding: {table: MODEL_REVIEW_BINDING.table, version: 0, payload_sha256: MODEL_REVIEW_BINDING.sha256, current_gold_reconciled: true}}
}
