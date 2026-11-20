import {executeDatabricksStatement} from './databricks'

/**
 * Ingredient demand segments v1 (pre-registered study outputs/ingredient_segments_20261120, rules SHA 769d5506aff8...).
 * Each active ingredient (catalog v2, medicines only) carries its ABC value class and Syntetos-Boylan routine demand
 * pattern for W2 (Oct 2024 - Sep 2026), and whether large orders led its sales. A fixed planning reading follows from the
 * pattern; the forecast error behind each reading comes from the study's checks table. The table's W2 total must equal the
 * live warehouse W2 total for the same scope, otherwise the route fails with no substitute. Candidate planning attributes:
 * no forecast change (decision 017), no stock rule, no procurement approval.
 */
type Row = Record<string, string | null>
const W = 'workspace.medshield_warehouse'
export const INGREDIENT_SEGMENTS = {table: `${W}.reference_ingredient_segment_v1`, checks: `${W}.reference_ingredient_segment_checks_v1`,
  study: 'outputs/ingredient_segments_20261120'} as const

export type Reading = 'forecast' | 'buffer' | 'on_demand' | 'readiness' | 'too_few'
export const READINGS: Record<Reading, {label: string; pattern_basis: string[]}> = {
  forecast: {label: 'Forecast usable: reorder from the forecast', pattern_basis: ['smooth']},
  buffer: {label: 'Forecast rough: reorder with a larger buffer', pattern_basis: ['erratic']},
  on_demand: {label: 'Forecast unreliable: order on demand and review', pattern_basis: ['intermittent', 'lumpy']},
  readiness: {label: 'Large orders lead: plan for readiness, not a forecast', pattern_basis: []},
  too_few: {label: 'Too few routine sales to classify', pattern_basis: ['rare', 'none']},
}

export function planningReading(pattern: string, largeOrderLed: boolean): Reading {
  if (largeOrderLed) return 'readiness'
  if (pattern === 'smooth') return 'forecast'
  if (pattern === 'erratic') return 'buffer'
  if (pattern === 'intermittent' || pattern === 'lumpy') return 'on_demand'
  return 'too_few'
}

const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const cents = (v: number) => Math.round(v * 100)

export const ingredientSegmentSql = {
  segments: `SELECT ingredient, atc_level1, abc_w2, pattern_w2, CAST(routine_months_w2 AS STRING) AS routine_months_w2,
      CAST(large_order_led_w2 AS STRING) AS large_order_led_w2, abc_w1, pattern_w1, CAST(net_php_w2 AS STRING) AS net_php_w2,
      window_w1, window_w2, rules_sha256, catalog_version FROM ${INGREDIENT_SEGMENTS.table}`,
  checks: `SELECT check_id, description, CAST(ingredient_value AS STRING) AS ingredient_value, CAST(label_value AS STRING) AS label_value,
      rule, outcome, rules_sha256 FROM ${INGREDIENT_SEGMENTS.checks}`,
  live: `SELECT CAST(SUM(v.net_sales) AS STRING) AS all_net,
      CAST(SUM(CASE WHEN g.reporting_category = 'medicine' AND TRIM(COALESCE(g.generic_inn, '')) <> '' THEN v.net_sales END) AS STRING) AS scope_net
    FROM ${W}.vw_itemized_generic_v2 v LEFT JOIN ${W}.reference_generic_v2 g ON g.product_label = v.normalized_product
    WHERE v.is_net_sales_technically_eligible AND DATE_FORMAT(v.month_start, 'yyyy-MM') BETWEEN '2024-10' AND '2026-09'`,
}

export function buildIngredientSegments(segments: Row[], checks: Row[], live: Row[], top = 40) {
  if (!segments.length || !checks.length || live.length !== 1) throw new Error('Ingredient segments incomplete')
  const sha = new Set([...segments, ...checks].map(r => r.rules_sha256)); if (sha.size !== 1) throw new Error('Mixed segment versions')
  const windows = new Set(segments.map(r => `${r.window_w1}|${r.window_w2}`)); if (windows.size !== 1) throw new Error('Mixed segment windows')
  const [w1, w2] = [...windows][0].split('|')
  if (w2 !== '2024-10..2026-09') throw new Error('Segment window does not match the live reconciliation window')
  const items = segments.map(r => {
    const large = r.large_order_led_w2 === 'true', pattern = String(r.pattern_w2), net = num(r.net_php_w2)
    return {ingredient: String(r.ingredient), atc_group: r.atc_level1 || null, abc: String(r.abc_w2), pattern, large_order_led: large,
      routine_months: num(r.routine_months_w2), abc_previous: String(r.abc_w1), pattern_previous: String(r.pattern_w1), net_php: net,
      reading: planningReading(pattern, large)}
  })
  const tableNet = items.reduce((a, i) => a + i.net_php, 0), scopeNet = num(live[0].scope_net), allNet = num(live[0].all_net)
  if (Math.abs(cents(tableNet) - cents(scopeNet)) > items.length) throw new Error('Ingredient segments do not reconcile to the warehouse')
  const positive = items.reduce((a, i) => a + Math.max(i.net_php, 0), 0)
  const byCheck = new Map(checks.map(c => [String(c.check_id), c]))
  const check = (id: string) => { const c = byCheck.get(id); if (!c) throw new Error(`Missing check ${id}`)
    return {description: String(c.description), ingredient: c.ingredient_value === null ? null : num(c.ingredient_value),
      label: c.label_value === null ? null : num(c.label_value), rule: String(c.rule), outcome: String(c.outcome)} }
  const pastError = Object.fromEntries(['smooth', 'erratic', 'intermittent', 'lumpy'].map(p => [p, check(`C3_${p}`).ingredient]))
  const readings = (Object.keys(READINGS) as Reading[]).map(key => {
    const group = items.filter(i => i.reading === key).sort((a, b) => b.net_php - a.net_php)
    const errs = READINGS[key].pattern_basis.map(p => pastError[p]).filter((v): v is number => typeof v === 'number')
    return {reading: key, label: READINGS[key].label, ingredients: group.length,
      value_share_pct: 100 * group.reduce((a, i) => a + Math.max(i.net_php, 0), 0) / positive,
      past_forecast_error_pct: errs.length ? {low: Math.min(...errs), high: Math.max(...errs)} : null,
      top_ingredients: group.slice(0, 5).map(i => i.ingredient)}
  })
  return {status: 'ingredient_segments', source: {...INGREDIENT_SEGMENTS, rules_sha256: [...sha][0], catalog_version: segments[0].catalog_version,
      window_classified: w1, window_current: w2, reconciled_net_php: scopeNet},
    coverage: {ingredients: items.length, share_of_current_sales_pct: 100 * scopeNet / allNet},
    checks: {A_class_stable: check('C1'), pattern_stable: check('C2'), error_order: check('C3')}, past_forecast_error_pct: pastError,
    readings, ingredients: [...items].sort((a, b) => b.net_php - a.net_php).slice(0, top),
    notes: {basis: 'ABC value class and Syntetos–Boylan demand pattern per active ingredient, medicines only (catalog v2 candidates).',
      status: 'Pre-registered retrospective study: the pattern held (C2 pass); which ingredients are A did not (C1 fail), so classes are refreshed per period.',
      limits: 'Readings are suggestions for planning review, not stock rules or purchase instructions. Recorded peso sales, not verified unit demand.'},
    forecast_approved: false, stock_rule_activated: false}
}

export async function readIngredientSegments(execute = executeDatabricksStatement) {
  const [segments, checks, live] = await Promise.all([execute(ingredientSegmentSql.segments, {rowLimit: 2000}),
    execute(ingredientSegmentSql.checks, {rowLimit: 50}), execute(ingredientSegmentSql.live, {rowLimit: 1})])
  return buildIngredientSegments(segments.rows, checks.rows, live.rows)
}
