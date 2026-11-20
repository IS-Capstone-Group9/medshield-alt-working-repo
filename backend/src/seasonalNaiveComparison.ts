import {createHash} from 'node:crypto'
import {executeDatabricksStatement} from './databricks'
import {forecastMetrics, monthIndex, monthLabel} from './forecastEvidence'
import {readOriginalItemizedRelease} from './originalItemizedSource'
import {routineSalesMonthlySql} from './routineSalesHistory'

export const SEASONAL_NAIVE_POLICY = {
  version: 'seasonal_naive_comparison_v1', calendar_start: '2017-01', calendar_end: '2026-09',
  development_start: '2022-01', development_end: '2023-12', assessment_start: '2024-01', assessment_end: '2026-09',
  lag_calendar_months: 12, lead_months: 1, reference_recorded_months: 6, recorded_min_lines: 50,
  large_document_threshold_php: 500000, target: 'company_routine_itemized_net_sales_php',
  missing_policy: 'unavailable_without_substitution', reference_policy: 'last_six_recorded_before_target',
} as const
type Row = Record<string, string | null>
export type SeasonalPoint = {period: string; origin_period: string; lag_period: string; stage: 'development' | 'retrospective'; lead_months: 1;
  actual: number | null; seasonal_naive: number | null; mean_6: number | null; missing_reason: string | null; common_case: boolean}
type Release = Awaited<ReturnType<typeof readOriginalItemizedRelease>>
const digest = (value: string) => createHash('sha256').update(value).digest('hex')
const requireValue = (value: unknown) => {if (!value) throw new Error('Seasonal-naive Gold evidence is unavailable or inconsistent')}

export function seasonalSummary(points: SeasonalPoint[]) {
  const common = points.filter(p => p.common_case)
  const reference = points.filter(p => p.actual !== null && p.mean_6 !== null)
  const score = (rows: SeasonalPoint[], model: 'seasonal_naive' | 'mean_6') => ({...forecastMetrics(rows.map(p => [p.actual!, p[model]!])), expected: points.length})
  const differences = common.map(p => Math.abs(p.seasonal_naive! - p.actual!) - Math.abs(p.mean_6! - p.actual!))
  return {seasonal_naive: score(common, 'seasonal_naive'), mean_6_common: score(common, 'mean_6'), mean_6_all: score(reference, 'mean_6'),
    months_seasonal_better: differences.filter(d => d < 0).length, months_reference_better: differences.filter(d => d > 0).length,
    ties: differences.filter(d => d === 0).length, common_cases: common.length, expected_cases: points.length,
    missing_actual_cases: points.filter(p => p.actual === null).length,
    missing_seasonal_cases: points.filter(p => p.seasonal_naive === null).length,
    missing_reference_cases: points.filter(p => p.mean_6 === null).length}
}

/** Pure arithmetic only. No optimizer, learned transforms or post-origin values. */
export function buildSeasonalNaiveComparison(release: Release, rows: Row[]) {
  requireValue(rows.length > 0 && rows.length < 2000)
  const all = new Map<string, {lines: number; routine_php: number}>()
  for (const row of rows) {
    requireValue(typeof row.period === 'string')
    monthIndex(row.period!)
    requireValue(!all.has(row.period!) && typeof row.lines === 'string' && /^\d+$/.test(row.lines))
    const lines = Number(row.lines)
    requireValue(Number.isSafeInteger(lines) && lines > 0 && typeof row.routine_php === 'string' && row.routine_php.trim() !== '' && Number.isFinite(Number(row.routine_php)))
    all.set(row.period!, {lines, routine_php: Number(row.routine_php)})
  }
  const policy = SEASONAL_NAIVE_POLICY
  requireValue([...all.keys()].some(p => p >= policy.calendar_start && p <= policy.calendar_end))
  const history = Array.from({length: monthIndex(policy.calendar_end) - monthIndex(policy.calendar_start) + 1}, (_, i) => {
    const period = monthLabel(monthIndex(policy.calendar_start) + i), source = all.get(period)
    const recorded = (source?.lines ?? 0) >= policy.recorded_min_lines
    return {period, eligible_lines: source?.lines ?? 0, recorded, actual: recorded ? source!.routine_php : null}
  })
  const byPeriod = new Map(history.map(h => [h.period, h]))
  const points: SeasonalPoint[] = Array.from({length: monthIndex(policy.assessment_end) - monthIndex(policy.development_start) + 1}, (_, i) => {
    const target = monthIndex(policy.development_start) + i, period = monthLabel(target), lag_period = monthLabel(target - 12)
    const actual = byPeriod.get(period)?.actual ?? null, seasonal_naive = byPeriod.get(lag_period)?.actual ?? null
    const earlier = history.filter(h => h.period < period && h.actual !== null).slice(-6)
    const mean_6 = earlier.length === 6 ? earlier.reduce((s, h) => s + h.actual!, 0) / 6 : null
    const reasons = [actual === null ? 'Target month not recorded' : '', seasonal_naive === null ? 'Same calendar month last year not recorded' : '', mean_6 === null ? 'Fewer than six earlier recorded months' : ''].filter(Boolean)
    return {period, origin_period: monthLabel(target - 1), lag_period, lead_months: 1,
      stage: period <= policy.development_end ? 'development' : 'retrospective', actual, seasonal_naive, mean_6,
      missing_reason: reasons.length ? reasons.join('; ') : null, common_case: reasons.length === 0}
  })
  return {schema_version: policy.version, status: 'retrospective_benchmark_comparison', policy,
    forecast_approved: false, activation_allowed: false, procurement_approved: false,
    source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version, history_sha256: digest(JSON.stringify(history)),
      policy_sha256: digest(JSON.stringify(policy)), current_gold_validated: true, calculation: 'gateway_from_gold'},
    history, points, summaries: {
      development: seasonalSummary(points.filter(p => p.stage === 'development')),
      retrospective: seasonalSummary(points.filter(p => p.stage === 'retrospective'))},
    limitations: ['Already inspected history; no untouched holdout or prospective accuracy.',
      'Routine itemized net sales in PHP, not physical medicine demand or complete company sales.',
      'Repeating last year is a benchmark; its errors do not prove that all seasonality is absent.',
      'Reference uses the last six recorded observations. Missing actuals or lags remain unavailable.',
      'No promotion verdict, prediction interval, operational procurement or model activation approval.']}
}

export async function readSeasonalNaiveComparison(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const monthly = await execute(routineSalesMonthlySql(release), {rowLimit: 2000})
  return buildSeasonalNaiveComparison(release, monthly.rows)
}
