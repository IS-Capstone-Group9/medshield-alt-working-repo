import {executeDatabricksStatement} from './databricks'
import {itemizedFactSource, originalItemizedFactSql, readOriginalItemizedRelease} from './originalItemizedSource'
import {percentile} from './quarterlyRange'

/**
 * Routine delivery receipts: next month and next quarter with 80% ranges (decision 031;
 * outputs/receipt_forecast_20261123, rules SHA in RECEIPT_FORECAST). Recomputed live from the verified warehouse view
 * workspace.medshield_warehouse.sales_routine_activity_v1 (routine = delivery receipts under PHP 500,000 in the month).
 * Month: mean of the last 6 months; range = forecast x (1 + 10th / 90th percentile of the ratio errors of all earlier
 * months from 2021-01, at least 8). Quarter: mean of the last two full quarters; range from earlier quarters from 2021Q1.
 * The live backtest (2024-01..2026-09 and 2024Q1..2026Q3) must reproduce the registered errors and coverage, otherwise
 * the route fails with no substitute. Planning figures for workload, not approved forecasts or purchase quantities.
 */
type Row = Record<string, string | null>
export const RECEIPT_FORECAST = {study: 'outputs/receipt_forecast_20261123', decision: '031',
  rules_sha256: '272081b0267f4e195dd32aebecb1e478d7e4d85867fb26fb9c89b6793daa75d7',
  view: 'workspace.medshield_warehouse.sales_routine_activity_v1',
  registered_cutoff: {month: '2026-09', quarter: '2026Q3'},
  registered: {month: {wape_pct: 14.0167, coverage_pct: 81.8}, quarter: {wape_pct: 9.9936, coverage_pct: 81.8}}} as const

export const receiptForecastSql = () => `SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, CAST(routine_receipts AS STRING) AS receipts
  FROM ${RECEIPT_FORECAST.view} WHERE month_start >= DATE'2020-01-01' ORDER BY month_start`

const monthsBetween = (a: string, b: string) => { let [y, m] = a.split('-').map(Number); const out: string[] = []
  while (`${y}-${String(m).padStart(2, '0')}` <= b) { out.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m === 13) { y++; m = 1 } } return out }
const quarterOf = (m: string) => `${m.slice(0, 4)}Q${Math.floor((Number(m.slice(5)) - 1) / 3) + 1}`
const nextQuarter = (q: string) => q.endsWith('Q4') ? `${Number(q.slice(0, 4)) + 1}Q1` : `${q.slice(0, 5)}${Number(q.slice(5)) + 1}`
const nextMonth = (m: string) => monthsBetween(m, `${Number(m.slice(0, 4)) + 1}-12`)[1]

type Point = {period: string; actual: number; forecast: number; low: number; high: number; covered: boolean}
function score(points: Point[]) {
  const den = points.reduce((n, p) => n + p.actual, 0)
  return {wape_pct: 100 * points.reduce((n, p) => n + Math.abs(p.forecast - p.actual), 0) / den,
    bias_pct: 100 * points.reduce((n, p) => n + p.forecast - p.actual, 0) / den,
    coverage_pct: 100 * points.filter(p => p.covered).length / points.length, covered: points.filter(p => p.covered).length, scored: points.length}
}
/**
 * G10 time-local reliability: the same backtest points split into fixed, non-overlapping calendar-year windows
 * (pre-specified; no window is chosen for its score and no miss is dropped). Window absolute errors sum to the whole-study
 * total, so the windows reconcile to the registered WAPE. Windows with fewer than 4 points are flagged low_count.
 */
export function reliabilityWindows(points: Point[]) {
  const years = [...new Set(points.map(p => p.period.slice(0, 4)))].sort()
  const windows = years.map(y => { const pts = points.filter(p => p.period.startsWith(y)), s = score(pts)
    return {window: y, from: pts[0].period, to: pts.at(-1)!.period, scored: s.scored, wape_pct: s.wape_pct, bias_pct: s.bias_pct,
      coverage_pct: s.coverage_pct, covered: s.covered, mean_range_width_pct: 100 * pts.reduce((n, p) => n + (p.high - p.low) / p.forecast, 0) / pts.length,
      under_forecast_periods: pts.filter(p => p.forecast < p.actual).length, low_count: pts.length < 4} })
  const absWindows = years.reduce((n, y) => n + points.filter(p => p.period.startsWith(y)).reduce((m, p) => m + Math.abs(p.forecast - p.actual), 0), 0)
  const absAll = points.reduce((n, p) => n + Math.abs(p.forecast - p.actual), 0)
  if (Math.abs(absWindows - absAll) > 1e-6) throw new Error('Reliability windows do not reconcile')
  return {grain: 'calendar_year', windows, reconciles_to_whole_study: true,
    note: 'Historical windows of the registered backtest. They show where error, bias and range coverage changed over time; they do not measure future performance.'}
}

/** Forecasts for every period, ranges from ratio errors of earlier periods >= firstErr; returns backtest (bounded to registered cutoff) and next (from full latest history). */
function series(periods: string[], y: number[], fc: (t: number) => number, history: number, firstErr: string, testFrom: string, testTo: string, next: string) {
  const f: number[] = []; for (let t = history; t <= y.length; t++) f[t] = fc(t)
  const errsBefore = (t: number) => { const e: number[] = []; for (let s = history; s < t; s++) if (periods[s] >= firstErr) e.push(y[s] / f[s] - 1); return e }
  const range = (t: number) => { const e = errsBefore(t); if (e.length < 8) throw new Error('Too few past errors'); return [f[t] * (1 + percentile(e, 10)), f[t] * (1 + percentile(e, 90))] }
  const test: Point[] = []
  for (let t = history; t < y.length; t++) if (periods[t] >= testFrom && periods[t] <= testTo) { const [low, high] = range(t); test.push({period: periods[t], actual: y[t], forecast: f[t], low, high, covered: low <= y[t] && y[t] <= high}) }
  const [low, high] = range(y.length)
  return {test, backtest: score(test), reliability: reliabilityWindows(test), next: {period: next, forecast: f[y.length], low, high}}
}

export function buildReceiptForecast(rows: Row[]) {
  if (!rows.length) throw new Error('No monthly receipts')
  const by = new Map(rows.map(r => { const n = Number(r.receipts); if (r.receipts == null || r.receipts === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return [String(r.period), n] }))
  const latest = [...by.keys()].sort().at(-1)!
  const months = monthsBetween('2020-01', latest); if (months.some(m => !by.has(m))) throw new Error('Missing months')
  const R = months.map(m => by.get(m)!)
  const month = series(months, R, t => R.slice(t - 6, t).reduce((a, b) => a + b, 0) / 6, 6, '2021-01', '2024-01', RECEIPT_FORECAST.registered_cutoff.month, nextMonth(latest))
  const quarters = [...new Set(months.map(quarterOf))].filter(q => months.filter(m => quarterOf(m) === q).length === 3)
  const RQ = quarters.map(q => months.reduce((n, m, i) => n + (quarterOf(m) === q ? R[i] : 0), 0))
  const quarter = series(quarters, RQ, t => (RQ[t - 1] + RQ[t - 2]) / 2, 2, '2021Q1', '2024Q1', RECEIPT_FORECAST.registered_cutoff.quarter, nextQuarter(quarters.at(-1)!))
  for (const [k, s] of [['month', month], ['quarter', quarter]] as const) {
    const reg = RECEIPT_FORECAST.registered[k]
    if (Math.abs(s.backtest.wape_pct - reg.wape_pct) > 0.01 || Math.abs(s.backtest.coverage_pct - reg.coverage_pct) > 0.1) throw new Error('Receipt forecast does not reproduce the registered result')
  }
  return {status: 'receipt_forecast', latest_period: latest, month, quarter,
    notes: {method: 'Routine delivery receipts (under ₱500,000 in the month). Next month = average of the last six months; next quarter = average of the last two quarters. The 80% range comes from how far past periods landed from their forecast.',
      evidence: `Pre-registered backtest: ${month.backtest.wape_pct.toFixed(1)}% monthly and ${quarter.backtest.wape_pct.toFixed(1)}% quarterly error; the range held the actual in ${month.backtest.covered} of ${month.backtest.scored} months and ${quarter.backtest.covered} of ${quarter.backtest.scored} quarters. No model of 23 families beat these averages (decision 031).`,
      limits: 'Retrospective. Counts order activity, not pesos or medicine units. For workload, staffing and delivery planning; not a procurement quantity.'},
    study: RECEIPT_FORECAST.study, decision: RECEIPT_FORECAST.decision, rules_sha256: RECEIPT_FORECAST.rules_sha256, source_view: RECEIPT_FORECAST.view,
    reproduces_registered: true, forecast_approved: false}
}

export async function readReceiptForecast(execute = executeDatabricksStatement) {
  if (itemizedFactSource().mode === 'warehouse_head') {
    const release = await readOriginalItemizedRelease(execute)
    const f = `(SELECT month_start, dr_number, net_sales FROM ${originalItemizedFactSql(release, 'itemized')} WHERE is_net_sales_eligible AND month_start >= DATE'2020-01-01' AND dr_number IS NOT NULL)`
    const sql = `WITH docs AS (SELECT month_start, dr_number, SUM(net_sales) AS doc_net FROM ${f} GROUP BY month_start, dr_number)
      SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, CAST(COUNT(*) AS STRING) AS receipts
      FROM docs WHERE doc_net < 500000 GROUP BY month_start ORDER BY month_start`
    const r = await execute(sql, {rowLimit: 500, timeoutMs: 90_000})
    return {...buildReceiptForecast(r.rows), source_view: release.source_table ?? RECEIPT_FORECAST.view}
  }
  const r = await execute(receiptForecastSql(), {rowLimit: 500, timeoutMs: 90_000})
  return buildReceiptForecast(r.rows)
}
