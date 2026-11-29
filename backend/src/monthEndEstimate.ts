import {executeDatabricksStatement} from './databricks'

/**
 * Day-20 month-end estimate (nowcast) of the CURRENT month's total eligible net sales — accuracy round 2, E1
 * (outputs/accuracy_round2_20261111, registration SHA-256 0976d8fc9811…). Frozen method:
 *   pace     = sales delivered on days 1–20 / median share delivered by day 20 over the 24 prior months
 *   estimate = 0.75 × pace + 0.25 × mean_6 (average of the six prior months)
 * Retrospective result on 2024-01..2026-09 (33 months): 28.75% WAPE, bias −2.27%, against 41.80% for the mean_6 forecast
 * made before the month starts. Window from 2020-01, as registered (earlier Gold months have gaps). Every read recomputes that evaluation from pinned Gold and fails closed if it does not
 * reproduce. A nowcast, not a forecast; it does not authorize procurement. Months without sales are unknown, not zero:
 * a gap in the monthly series makes the read fail rather than be filled.
 */
type Row = Record<string, string | null>
export const MONTH_END = {start: '2020-01', day: 20, weight: 0.75, shareMonths: 24, meanMonths: 6, registration: '0976d8fc9811',
  evaluation: {from: '2024-01', to: '2026-09', months: 33, estimate_wape_pct: 28.7526, estimate_bias_pct: -2.2655, mean6_wape_pct: 41.8043, mean6_bias_pct: -24.1974}} as const
const GOLD = 'workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0'

export const monthEndSql = `SELECT DATE_FORMAT(date_delivered, 'yyyy-MM') AS period, CAST(SUM(net_sales) AS STRING) AS net_php,
  CAST(SUM(CASE WHEN DAY(date_delivered) <= ${MONTH_END.day} THEN net_sales ELSE 0 END) AS STRING) AS mtd_php,
  CAST(MAX(date_delivered) AS STRING) AS last_delivery
  FROM ${GOLD} WHERE is_net_sales_technically_eligible GROUP BY 1 ORDER BY 1`

const num = (v: string | null | undefined) => { const n = Number(v); if (v === null || v === undefined || v === '' || !Number.isFinite(n)) throw new Error('Invalid number'); return n }
const nextMonth = (ym: string) => { const [y, m] = ym.split('-').map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}` }
const median = (v: number[]) => { const s = [...v].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2 }
const wapeBias = (actual: number[], fc: number[]) => { const d = actual.reduce((a, v) => a + Math.abs(v), 0)
  if (d === 0) throw new Error('Zero denominator in WAPE/bias calculation')
  return {wape_pct: 100 * actual.reduce((a, v, i) => a + Math.abs(v - fc[i]), 0) / d, bias_pct: 100 * actual.reduce((a, v, i) => a + fc[i] - v, 0) / d} }

/** Today's date in Manila as YYYY-MM-DD. */
export const manilaToday = (now = new Date()) => new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Manila', year: 'numeric', month: '2-digit', day: '2-digit'}).format(now)

type Registered = {from: string; to: string; months: number; estimate_wape_pct: number; estimate_bias_pct: number; mean6_wape_pct: number; mean6_bias_pct: number}

/** `registered` is overridden only by tests; production always checks the frozen accuracy-round-2 values. */
export function buildMonthEndEstimate(rows: Row[], today: string, registered: Registered = MONTH_END.evaluation) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new Error('Invalid date')
  rows = rows.filter(r => String(r.period) >= MONTH_END.start)
  const months = rows.map(r => String(r.period)), total = rows.map(r => num(r.net_php)), mtd = rows.map(r => num(r.mtd_php))
  if (months[0] !== MONTH_END.start) throw new Error('Window start missing')
  for (let i = 1; i < months.length; i++) if (months[i] !== nextMonth(months[i - 1])) throw new Error('Gap in monthly sales')
  const ix = new Map(months.map((m, i) => [m, i]))
  const parts = (t: number) => {
    if (t < MONTH_END.shareMonths) return null
    const shares = []; for (let k = t - MONTH_END.shareMonths; k < t; k++) if (total[k] > 0) shares.push(mtd[k] / total[k])
    if (!shares.length) return null
    const share = median(shares)
    if (share <= 0) return null
    const pace = mtd[t] / share, mean6 = total.slice(t - MONTH_END.meanMonths, t).reduce((a, b) => a + b, 0) / MONTH_END.meanMonths
    return {month_to_date_php: mtd[t], median_share_by_day_pct: 100 * share, pace_php: pace, mean6_php: mean6, estimate_php: MONTH_END.weight * pace + (1 - MONTH_END.weight) * mean6}
  }
  // Reproduce the registered evaluation before showing anything.
  const R = registered
  const ev = months.map((m, i) => [m, i] as const).filter(([m]) => m >= R.from && m <= R.to).map(([, i]) => i)
  if (ev.length !== R.months) throw new Error('Evaluation months missing')
  const evParts = ev.map(t => { const p = parts(t); if (!p) throw new Error('Evaluation history missing'); return p })
  const actual = ev.map(t => total[t]), est = wapeBias(actual, evParts.map(p => p.estimate_php)), ref = wapeBias(actual, evParts.map(p => p.mean6_php))
  const close = (a: number, b: number) => Math.abs(a - b) < 0.001
  if (!close(est.wape_pct, R.estimate_wape_pct) || !close(est.bias_pct, R.estimate_bias_pct) || !close(ref.wape_pct, R.mean6_wape_pct) || !close(ref.bias_pct, R.mean6_bias_pct))
    throw new Error('Registered day-20 evaluation does not reproduce')

  const latest = months.at(-1)!, current = today.slice(0, 7), day = Number(today.slice(8, 10)), ci = ix.get(current)
  let state: 'estimate' | 'before_day' | 'waiting' | 'after_final_data', estimate = null as ReturnType<typeof parts>
  // Decision 039: September 2026 is the final client month, so later calendar months never get sales.
  if (ci === undefined) state = current > latest ? 'after_final_data' : 'waiting'
  else if (day < MONTH_END.day) state = 'before_day'
  else { estimate = parts(ci); state = estimate ? 'estimate' : 'waiting' }
  const closed = months.map((m, i) => i).filter(i => months[i] < current && parts(i)).slice(-12)
  const recent = closed.map(i => { const p = parts(i)!; return {month: months[i], ...p, actual_php: total[i],
    estimate_error_pct: total[i] === 0 ? null : 100 * (p.estimate_php - total[i]) / total[i], mean6_error_pct: total[i] === 0 ? null : 100 * (p.mean6_php - total[i]) / total[i]} })
  return {status: 'month_end_estimate', forecast_approved: false as const,
    method: {day: MONTH_END.day, weight_month_to_date: MONTH_END.weight, share_window_months: MONTH_END.shareMonths, reference: 'mean_6', registration_sha256_prefix: MONTH_END.registration},
    source: {gold: 'pinned Gold v0 (original itemized candidates)', first_month: months[0], latest_month: latest, latest_delivery: rows.at(-1)!.last_delivery, today},
    current: {month: current, state, day_of_month: day, estimate,
      note: state === 'after_final_data' ? `Client sales end in ${latest}, so no live estimate is possible. The historical tests below show how the method performed (backtest demonstration, decision 039).` : null},
    recent,
    recent_summary: recent.length ? {months: recent.length, estimate: wapeBias(recent.map(r => r.actual_php), recent.map(r => r.estimate_php)),
      mean6: wapeBias(recent.map(r => r.actual_php), recent.map(r => r.mean6_php))} : null,
    evaluation: {window: `${R.from}..${R.to}`, months: R.months, estimate: est, mean6: ref, reproduces_registered: true},
    notes: {
      basis: 'Total eligible net sales, all buyers and large orders included. The weight and day were fixed on 2022–2023 before testing.',
      status: 'Retrospective candidate: it passed the win rule on 33 past months that earlier studies had already inspected. It estimates the current month only; it is not a forecast of future months and does not authorize purchases.',
      limits: 'Delivery date stands in for when sales are known, so live use needs deliveries entered within days. A large order delivered before day 20 lifts the estimate and one delivered after day 20 is missed, so single months can be off by 50% or more.'}}
}

export async function readMonthEndEstimate(rows: () => Promise<Row[]>, today = manilaToday()) {
  return buildMonthEndEstimate(await rows(), today)
}

export async function readMonthEndRows(execute = executeDatabricksStatement) {
  return (await execute(monthEndSql, {rowLimit: 600})).rows as Row[]
}
