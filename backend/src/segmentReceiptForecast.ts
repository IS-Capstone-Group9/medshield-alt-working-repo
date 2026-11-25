import {executeDatabricksStatement} from './databricks'
import {percentile} from './quarterlyRange'

/**
 * Routine delivery receipts by segment, next quarter (decision 035; outputs/activity_breakdown_20261123, rules SHA below).
 * Segments: private accounts (buyer type), QUEZON and BATANGAS (recorded delivery-area labels). Recomputed live from the
 * approved sales view (decision 030). Routine = receipt whose month total is under PHP 500,000. Forecast = mean of the
 * last two quarters; 80% range = forecast x (1 + 10th / 90th percentile of the ratio errors of all earlier quarters since
 * 2020, at least 8). The live 2024Q1..2026Q3 backtest must reproduce the registered WAPE and coverage, and stay under the
 * 20% approval bar (decision 035), otherwise the route fails with no substitute. Planning figures for workload only.
 */
type Row = Record<string, string | null>
export const SEGMENT_RECEIPTS = {study: 'outputs/activity_breakdown_20261123', decision: '035',
  rules_sha256: '24cc63e05126425dc937f83ad915abcd076102af75315fbd7bcc429c72bdb731',
  view: 'workspace.medshield_warehouse.sales_area_v1', approval_wape_pct: 20,
  segments: [
    {id: 'private_accounts', label: 'Private accounts', column: 'buyer_type', value: 'private_accounts', registered: {wape_pct: 9.6895, coverage_pct: 81.8}, study_rule_passed: true},
    {id: 'quezon', label: 'Quezon', column: 'area_label', value: 'QUEZON', registered: {wape_pct: 15.5908, coverage_pct: 81.8}, study_rule_passed: false},
    {id: 'batangas', label: 'Batangas', column: 'area_label', value: 'BATANGAS', registered: {wape_pct: 18.8, coverage_pct: 81.8}, study_rule_passed: false},
  ]} as const

export const segmentReceiptSql = () => `WITH d AS (SELECT month_start, dr_number, buyer_type, area_label,
    SUM(net_sales) OVER (PARTITION BY month_start, dr_number) AS doc_net
  FROM ${SEGMENT_RECEIPTS.view} WHERE is_net_sales_technically_eligible AND month_start >= DATE'2020-01-01'),
  r AS (SELECT * FROM d WHERE dr_number IS NOT NULL AND doc_net < 500000)
  SELECT DATE_FORMAT(month_start,'yyyy-MM') AS period, 'private_accounts' AS segment, CAST(COUNT(DISTINCT dr_number) AS STRING) AS receipts FROM r WHERE buyer_type = 'private_accounts' GROUP BY month_start
  UNION ALL SELECT DATE_FORMAT(month_start,'yyyy-MM'), 'quezon', CAST(COUNT(DISTINCT dr_number) AS STRING) FROM r WHERE area_label = 'QUEZON' GROUP BY month_start
  UNION ALL SELECT DATE_FORMAT(month_start,'yyyy-MM'), 'batangas', CAST(COUNT(DISTINCT dr_number) AS STRING) FROM r WHERE area_label = 'BATANGAS' GROUP BY month_start`

const monthsBetween = (a: string, b: string) => { let [y, m] = a.split('-').map(Number); const out: string[] = []
  while (`${y}-${String(m).padStart(2, '0')}` <= b) { out.push(`${y}-${String(m).padStart(2, '0')}`); m++; if (m === 13) { y++; m = 1 } } return out }
const quarterOf = (m: string) => `${m.slice(0, 4)}Q${Math.floor((Number(m.slice(5)) - 1) / 3) + 1}`
const nextQuarter = (q: string) => q.endsWith('Q4') ? `${Number(q.slice(0, 4)) + 1}Q1` : `${q.slice(0, 5)}${Number(q.slice(5)) + 1}`

export function buildSegmentReceiptForecast(rows: Row[]) {
  if (!rows.length) throw new Error('No segment receipts')
  const cells = new Map<string, number>()
  for (const r of rows) {
    const n = Number(r.receipts); if (r.receipts == null || r.receipts === '' || !Number.isFinite(n) || n < 0) throw new Error('Invalid number')
    cells.set(`${r.segment}|${r.period}`, n)
  }
  const latest = rows.map(r => String(r.period)).sort().at(-1)!
  const months = monthsBetween('2020-01', latest)
  const quarters = [...new Set(months.map(quarterOf))].filter(q => months.filter(m => quarterOf(m) === q).length === 3)
  const segments = SEGMENT_RECEIPTS.segments.map(seg => {
    // A month with no routine receipt for the segment counts as zero, as in the registered study.
    const y = quarters.map(q => months.filter(m => quarterOf(m) === q).reduce((n, m) => n + (cells.get(`${seg.id}|${m}`) ?? 0), 0))
    const f = (t: number) => (y[t - 1] + y[t - 2]) / 2
    const errs = (t: number) => { const e: number[] = []; for (let s = 2; s < t; s++) if (f(s) > 0) e.push(y[s] / f(s) - 1); return e }
    const range = (t: number) => { const e = errs(t); if (e.length < 8) throw new Error('Too few past errors'); return [f(t) * (1 + percentile(e, 10)), f(t) * (1 + percentile(e, 90))] }
    const test = quarters.map((q, t) => ({q, t})).filter(({q, t}) => t >= 2 && q >= '2024Q1').map(({q, t}) => {
      const [low, high] = range(t); return {period: q, actual: y[t], forecast: f(t), low, high, covered: low <= y[t] && y[t] <= high}
    })
    const den = test.reduce((n, p) => n + p.actual, 0)
    const backtest = {wape_pct: 100 * test.reduce((n, p) => n + Math.abs(p.forecast - p.actual), 0) / den,
      bias_pct: 100 * test.reduce((n, p) => n + p.forecast - p.actual, 0) / den,
      coverage_pct: 100 * test.filter(p => p.covered).length / test.length, covered: test.filter(p => p.covered).length, scored: test.length}
    if (Math.abs(backtest.wape_pct - seg.registered.wape_pct) > 0.01 || Math.abs(backtest.coverage_pct - seg.registered.coverage_pct) > 0.1)
      throw new Error('Segment receipt forecast does not reproduce the registered result')
    if (backtest.wape_pct >= SEGMENT_RECEIPTS.approval_wape_pct) throw new Error('Segment forecast is above the approval bar')
    const [low, high] = range(y.length)
    return {id: seg.id, label: seg.label, filter: `${seg.column} = ${seg.value}`, study_rule_passed: seg.study_rule_passed,
      test, backtest, next: {period: nextQuarter(quarters.at(-1)!), forecast: f(y.length), low, high}}
  })
  return {status: 'segment_receipt_forecast', latest_period: latest, segments,
    notes: {method: 'Routine delivery receipts (under ₱500,000 in the month) per segment. Next quarter = average of the last two quarters; the 80% range comes from how far earlier quarters landed from their forecast.',
      approval: 'Approved by Adrian on 23 November 2026 for planning while backtest error stays under 20% (decision 035). The study’s own 15% rule was met by private accounts only; Quezon and Batangas are approved under the 20% bar set after the results.',
      limits: 'Retrospective. Counts documents, not customers, pesos or medicine units. Area labels are recorded labels. For workload, staffing and delivery planning; not a procurement quantity.'},
    study: SEGMENT_RECEIPTS.study, decision: SEGMENT_RECEIPTS.decision, rules_sha256: SEGMENT_RECEIPTS.rules_sha256, source_view: SEGMENT_RECEIPTS.view,
    reproduces_registered: true, forecast_approved: false, planning_use_approved: true}
}

export async function readSegmentReceiptForecast(execute = executeDatabricksStatement) {
  const r = await execute(segmentReceiptSql(), {rowLimit: 1000, timeoutMs: 90_000})
  return buildSegmentReceiptForecast(r.rows)
}
