import {executeDatabricksStatement} from './databricks'

/**
 * Product planning (outputs/product_planning_20261129): reduce (label review flags), predict (chance a class-A family
 * sells next month, the P5 rule that passed its pre-registered test) and forecast (routine pesos for steady ingredients
 * with a backtested range). Reads candidate tables in workspace.medshield_warehouse and checks them against the stored
 * summary in the same request; any mismatch fails with no substitute values.
 */
const W = 'workspace.medshield_warehouse'
export const PRODUCT_PLANNING = {reduce: `${W}.product_review_flags_v1`, predict: `${W}.product_sell_outlook_v1`,
  forecast: `${W}.ingredient_routine_forecast_v1`, summary: `${W}.product_planning_summary_v1`, study: 'outputs/product_planning_20261129'} as const
export const REVIEW_LIST_LIMIT = 300
type Row = Record<string, string | null>
const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const FLAGS = ['consolidate', 'slow_mover', 'non_core', 'dormant', 'keep'] as const

export const productPlanningSql = {
  summary: `SELECT rules_sha256, summary_json FROM ${PRODUCT_PLANNING.summary}`,
  counts: `SELECT review_flag, CAST(COUNT(*) AS STRING) AS labels, CAST(SUM(CAST(net_php_24m AS DOUBLE)) AS STRING) AS net_php FROM ${PRODUCT_PLANNING.reduce} GROUP BY 1`,
  review: `SELECT product_label, business_category, generic_inn, abc_24m, months_sold_24m, net_php_24m, last_sold, review_flag, reason
    FROM ${PRODUCT_PLANNING.reduce} WHERE review_flag IN ('consolidate', 'slow_mover', 'non_core')
    QUALIFY ROW_NUMBER() OVER (PARTITION BY review_flag ORDER BY CAST(net_php_24m AS DOUBLE) DESC, product_label) <= ${REVIEW_LIST_LIMIT}`,
  predict: `SELECT family, business_category, months_sold_last_6, probability_sells_2026_10, outlook, net_php_12m FROM ${PRODUCT_PLANNING.predict}`,
  forecast: `SELECT ingredient, atc_level1, routine_forecast_php_2026_10, range_low_php, range_high_php FROM ${PRODUCT_PLANNING.forecast}`,
}

export function buildProductPlanning(summaryRows: Row[], counts: Row[], review: Row[], predict: Row[], forecast: Row[]) {
  if (summaryRows.length !== 1 || !summaryRows[0].summary_json) throw new Error('Product planning summary unavailable')
  const s = JSON.parse(summaryRows[0].summary_json)
  if (s.rules_sha256 !== summaryRows[0].rules_sha256) throw new Error('Product planning summary mismatch')
  const flagCounts = Object.fromEntries(counts.map(r => [String(r.review_flag), {labels: num(r.labels), net_php: num(r.net_php)}]))
  for (const f of FLAGS) if ((flagCounts[f]?.labels ?? 0) !== (s.reduce[f]?.labels ?? 0)) throw new Error('Review flags do not match the summary')
  if (predict.length !== s.predict.families || forecast.length !== s.forecast.ingredients) throw new Error('Planning tables do not match the summary')
  const families = predict.map(r => ({family: String(r.family), business_category: r.business_category, months_sold_last_6: num(r.months_sold_last_6),
    probability: num(r.probability_sells_2026_10), outlook: String(r.outlook), net_php_12m: num(r.net_php_12m)}))
    .sort((a, b) => b.probability - a.probability || b.net_php_12m - a.net_php_12m)
  const ingredients = forecast.map(r => ({ingredient: String(r.ingredient), atc_group: r.atc_level1, point_php: num(r.routine_forecast_php_2026_10),
    low_php: num(r.range_low_php), high_php: num(r.range_high_php)})).sort((a, b) => b.point_php - a.point_php)
  const items = review.map(r => ({product: String(r.product_label), business_category: r.business_category, generic: r.generic_inn, abc: String(r.abc_24m),
    months_sold: num(r.months_sold_24m), net_php_24m: num(r.net_php_24m), last_sold: r.last_sold, flag: String(r.review_flag), reason: r.reason ?? ''}))
    .sort((a, b) => FLAGS.indexOf(a.flag as never) - FLAGS.indexOf(b.flag as never) || b.net_php_24m - a.net_php_24m)
  return {status: 'product_planning_candidate', source: {...PRODUCT_PLANNING, rules_sha256: s.rules_sha256}, latest_month: s.latest_month, target_month: s.target_month,
    reduce: {counts: FLAGS.map(f => ({flag: f, labels: flagCounts[f]?.labels ?? 0, net_php_24m: flagCounts[f]?.net_php ?? 0})), items, list_limit_per_flag: REVIEW_LIST_LIMIT},
    predict: {families, validated: s.predict.validated_test},
    forecast: {ingredients, total_point_php: s.forecast.total_point_php, backtest: s.forecast.backtest},
    interpretation: 'review_prompts_and_planning_figures', delisting_approved: false, forecast_approved: false, procurement_approved: false}
}

export async function readProductPlanning(execute = executeDatabricksStatement) {
  const [summary, counts, review, predict, forecast] = await Promise.all([
    execute(productPlanningSql.summary, {rowLimit: 2}), execute(productPlanningSql.counts, {rowLimit: 20}),
    execute(productPlanningSql.review, {rowLimit: 3 * REVIEW_LIST_LIMIT + 10}), execute(productPlanningSql.predict, {rowLimit: 2000}),
    execute(productPlanningSql.forecast, {rowLimit: 2000})])
  return buildProductPlanning(summary.rows, counts.rows, review.rows, predict.rows, forecast.rows)
}
