import {executeDatabricksStatement} from './databricks'
import {originalItemizedFactSql, readOriginalItemizedRelease} from './originalItemizedSource'
import type {DescriptiveRelease} from './descriptiveSource'

/**
 * Quarterly sales with an 80% range — the one forecast form that passed its pre-registered rule
 * (outputs/forecast_alternatives_20261119, part B; rules SHA in QUARTERLY_RANGE). Recomputed live from pinned itemized Gold with the
 * registered definitions: a month is recorded when it has >= 50 eligible lines; ROUTINE excludes lines whose delivery
 * document (month, DR) totals PHP 500,000 or more; quarter forecast = 3 x mean of the last 6 recorded months before the
 * quarter; 80% range = forecast x (1 + 10th / 90th percentile of the ratio errors of all earlier evaluable quarters, at
 * least 8). The live backtest on 2024Q1..2026Q3 must reproduce the registered coverage and WAPE, otherwise the route
 * fails with no substitute. The next-quarter range is a candidate planning range; mean_6 stays the monthly reference.
 */
type Row = Record<string, string | null>
export const QUARTERLY_RANGE = {study: 'outputs/forecast_alternatives_20261119', rules_sha256: 'a0464609959ea275bed5bcc0bcf2a3f335bde8807cc80c28ce9c80c846643892', min_lines: 50, large_php: 500000,
  registered_cutoff: '2026Q3',
  registered: {routine: {coverage_pct: 72.7, wape_pct: 32.0}, total: {coverage_pct: 72.7, wape_pct: 35.8}}} as const

export function quarterlyRangeSql(release: DescriptiveRelease) {
  const f = `(SELECT * FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible)`
  return `WITH d AS (SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, dr_number, net_sales,
      SUM(net_sales) OVER (PARTITION BY month_start, dr_number) AS doc_net FROM ${f})
    SELECT period, CAST(COUNT(*) AS STRING) AS lines, CAST(SUM(net_sales) AS STRING) AS total_php,
      CAST(SUM(CASE WHEN dr_number IS NOT NULL AND doc_net >= ${QUARTERLY_RANGE.large_php} THEN 0 ELSE net_sales END) AS STRING) AS routine_php
    FROM d GROUP BY period ORDER BY period`
}

const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
/** numpy.percentile default (linear interpolation). */
export function percentile(values: number[], p: number) {
  const s = [...values].sort((a, b) => a - b), k = (s.length - 1) * p / 100, lo = Math.floor(k), hi = Math.ceil(k)
  return s[lo] + (s[hi] - s[lo]) * (k - lo)
}
const monthsBetween = (a: string, b: string) => { let [y, m] = a.split('-').map(Number); const out: string[] = []
  while (`${y}-${String(m).padStart(2, '0')}` <= b) { out.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m === 13) { y++; m = 1 } } return out }

/** Last-quarter-level comparison over the same test quarters. Research only: never replaces the registered range. */
export function lastQuarterComparison(quarters: {quarter: string; actual: number}[], testQuarters: string[], nextQuarter: string) {
  const at = new Map(quarters.map((q, i) => [q.quarter, i]))
  const pts = testQuarters.flatMap(t => { const i = at.get(t)!; return i > 0 ? [{quarter: t, actual: quarters[i].actual, forecast: quarters[i - 1].actual}] : [] })
  const den = pts.reduce((n, p) => n + Math.abs(p.actual), 0)
  return {method: 'last_full_quarter', status: 'research_only_not_adopted', evidence: 'outputs/quarterly_peso_tournament_20261128',
    wape_pct: 100 * pts.reduce((n, p) => n + Math.abs(p.forecast - p.actual), 0) / den, bias_pct: 100 * pts.reduce((n, p) => n + p.forecast - p.actual, 0) / den,
    scored: pts.length, next: {quarter: nextQuarter, point_php: quarters.at(-1)!.actual}}
}

export function quarterlyForecastWindow(recorded: string[], latest: string) {
  const [year, month] = latest.split('-').map(Number)
  const quarterStartMonth = 3 * Math.floor(month / 3) + 1
  const nextYear = quarterStartMonth > 12 ? year + 1 : year
  const nextMonth = quarterStartMonth > 12 ? 1 : quarterStartMonth
  const targetStart = `${nextYear}-${String(nextMonth).padStart(2, '0')}`
  // A pre-quarter range excludes recorded months within the target quarter.
  return { nextQuarter: `${nextYear}Q${Math.ceil(nextMonth / 3)}`, forecastHistory: recorded.filter(m => m < targetStart).slice(-6) }
}

export function buildQuarterlyRange(rows: Row[]) {
  if (!rows.length) throw new Error('No monthly sales')
  const byPeriod = new Map(rows.map(r => [String(r.period), {lines: num(r.lines), total: num(r.total_php), routine: num(r.routine_php)}]))
  const latest = [...byPeriod.keys()].sort().at(-1)!, first = [...byPeriod.keys()].sort()[0]
  const recorded = monthsBetween(first, latest).filter(m => (byPeriod.get(m)?.lines ?? 0) >= QUARTERLY_RANGE.min_lines)
  const { nextQuarter, forecastHistory } = quarterlyForecastWindow(recorded, latest)
  if (forecastHistory.length !== 6) throw new Error('Quarterly range requires six recorded months before the target quarter')
  const series = (key: 'total' | 'routine') => {
    const y = (m: string) => byPeriod.get(m)![key]
    const quarters: {quarter: string; actual: number; forecast: number}[] = []
    for (let yr = Number(first.slice(0, 4)); yr <= Number(latest.slice(0, 4)); yr++) for (let q = 0; q < 4; q++) {
      const ms = [1, 2, 3].map(k => `${yr}-${String(3 * q + k).padStart(2, '0')}`)
      if (ms[2] > latest || !ms.every(m => recorded.includes(m))) continue
      const hist = recorded.filter(m => m < ms[0]).slice(-6); if (hist.length < 6) continue
      quarters.push({quarter: `${yr}Q${q + 1}`, actual: ms.reduce((n, m) => n + y(m), 0), forecast: 3 * hist.reduce((n, m) => n + y(m), 0) / 6})
    }
    const test = quarters.flatMap((qq, i) => {
      const past = quarters.slice(0, i).map(p => p.actual / p.forecast - 1)
      if (qq.quarter < '2024Q1' || qq.quarter > QUARTERLY_RANGE.registered_cutoff || past.length < 8) return []
      const low = qq.forecast * (1 + percentile(past, 10)), high = qq.forecast * (1 + percentile(past, 90))
      return [{...qq, low, high, covered: low <= qq.actual && qq.actual <= high}]
    })
    const den = test.reduce((n, t) => n + Math.abs(t.actual), 0)
    const errs = quarters.map(p => p.actual / p.forecast - 1)
    const nextPoint = 3 * forecastHistory.reduce((n, m) => n + y(m), 0) / 6
    const monthlyPoint = recorded.slice(-6).reduce((n, m) => n + y(m), 0) / 6
    return {test_quarters: test, coverage_pct: 100 * test.filter(t => t.covered).length / test.length, covered: test.filter(t => t.covered).length,
      wape_pct: 100 * test.reduce((n, t) => n + Math.abs(t.forecast - t.actual), 0) / den,
      mean_width_pct: test.reduce((n, t) => n + 100 * (t.high - t.low) / t.forecast, 0) / test.length,
      next: {quarter: nextQuarter, origin_period: forecastHistory.at(-1)!, point_php: nextPoint, low_php: nextPoint * (1 + percentile(errs, 10)), high_php: nextPoint * (1 + percentile(errs, 90)), quarters_used: errs.length},
      monthly_reference_php: monthlyPoint,
      // Research comparison (outputs/quarterly_peso_tournament_20261128): next quarter = the last full quarter's actual.
      // Significantly lower error than the reference on total pesos but still beyond the 15% bias limit, so not adopted.
      last_quarter_comparison: lastQuarterComparison(quarters, test.map(t => t.quarter), nextQuarter)}
  }
  const routine = series('routine'), total = series('total')
  for (const [k, s] of [['routine', routine], ['total', total]] as const) {
    const reg = QUARTERLY_RANGE.registered[k]
    if (Math.abs(s.coverage_pct - reg.coverage_pct) > 0.1 || Math.abs(s.wape_pct - reg.wape_pct) > 0.1) throw new Error('Quarterly range does not reproduce the registered result')
  }
  return {status: 'quarterly_range', latest_period: latest, routine, total,
    notes: {method: 'Quarter forecast = 3 x the average of the last six recorded months before the target quarter; the 80% range comes from how far past quarters landed from their forecast (10th to 90th percentile).',
      evidence: `Pre-registered test: actual sales fell inside the range in ${routine.covered} of ${routine.test_quarters.length} quarters (2024Q1–${QUARTERLY_RANGE.registered_cutoff}), within the 70–90% target.`,
      limits: 'Retrospective; the range is wide and can be exceeded, mostly by large orders. Monthly figures use the six-month average (reference). Candidate planning range, not a procurement quantity.'},
    study: QUARTERLY_RANGE.study, rules_sha256: QUARTERLY_RANGE.rules_sha256, reproduces_registered: true, forecast_approved: false}
}

export async function readQuarterlyRange(execute = executeDatabricksStatement) {
  const release = await readOriginalItemizedRelease(execute)
  const r = await execute(quarterlyRangeSql(release), {rowLimit: 500, timeoutMs: 90_000})
  return {...buildQuarterlyRange(r.rows), source: {dataset_id: release.dataset_id, fact_version: release.fact_delta_version,
    fact_table: release.source_table, policy_version: release.policy_version,
    publication_status: release.publication_status, sales_approval: release.original_itemized?.sales_approval}}
}
