import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type WB = {wape_pct: number; bias_pct: number}
type Parts = {month_to_date_php: number; median_share_by_day_pct: number; pace_php: number; mean6_php: number; estimate_php: number}
type Recent = Parts & {month: string; actual_php: number; estimate_error_pct: number; mean6_error_pct: number}
type Estimate = {method: {day: number; weight_month_to_date: number; share_window_months: number; registration_sha256_prefix: string}
  source: {gold: string; first_month: string; latest_month: string; latest_delivery: string | null; today: string}
  current: {month: string; state: 'estimate' | 'before_day' | 'waiting'; day_of_month: number; estimate: Parts | null}
  recent: Recent[]; recent_summary: {months: number; estimate: WB; mean6: WB} | null
  evaluation: {window: string; months: number; estimate: WB; mean6: WB; reproduces_registered: boolean}
  notes: {basis: string; status: string; limits: string}}

const pct = (v: number, d = 1) => v.toFixed(d) + '%'
const signed = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + '%'
const mPeso = (v: number) => '₱' + (v / 1e6).toFixed(1) + 'M'
const monthName = (ym: string, long = false) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleString('en-PH', {month: long ? 'long' : 'short', year: 'numeric'}) }
const STYLE = `.me-panel .me-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .me-panel dt{font-size:12px;color:var(--text-secondary)}.me-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .me-panel dd small{display:block;font-size:12px;font-weight:400;color:var(--text-secondary)}
  .me-panel .me-scroll{overflow:auto;max-width:100%}.me-panel th,.me-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`
const ACTUAL = '#2E6DB4', ESTIMATE = '#B7791F', REFERENCE = '#6B7280'

/** Forecast page: day-20 month-end estimate (accuracy round 2, E1; passed retrospectively). Fails closed to an unavailable state. */
export function installMonthEndEstimatePanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card me-panel'; panel.id = 'monthEndEstimate'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">This month's sales, estimated on the 20th</h2>
    <p id="meStatus" role="status">Open Forecast to load the month-end estimate.</p>
    <div id="meResult" hidden>
    <p id="meFinding" class="analytical-finding"></p>
    <dl class="me-metrics"><div><dt id="meNowLabel">This month</dt><dd id="meNow">–</dd></div>
      <div><dt>Past error, 33 months (2024–2026)</dt><dd id="meEval">–</dd></div>
      <div><dt>Past error, last 12 months</dt><dd id="meRecent">–</dd></div></dl>
    <div style="position:relative;height:260px"><canvas id="meChart" role="img" aria-label="Monthly sales against the day-20 estimate and the six-month average, last 12 months"></canvas></div>
    <details class="chart-method"><summary>Monthly values and method</summary>
    <div class="me-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Day-20 estimate, six-month average and actual sales by month"><table id="meTable" class="product-table"></table></div>
    <p class="chart-subtitle" id="meNote"></p></details></div>`
  const anchor = page.querySelector(':scope > #qrRange') ?? page.querySelector(':scope > .analytics-output-hub')
  if (anchor) anchor.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null
  const metric = (id: string, big: string, small: string) => { q(id).replaceChildren(big, Object.assign(document.createElement('small'), {textContent: small})) }

  const render = (d: Estimate) => {
    const cur = d.current, day = d.method.day, ev = d.evaluation, rs = d.recent_summary
    q('meNowLabel').textContent = `This month (${monthName(cur.month, true)})`
    if (cur.state === 'estimate' && cur.estimate) metric('meNow', mPeso(cur.estimate.estimate_php), `sold by the ${day}th ${mPeso(cur.estimate.month_to_date_php)} · six-month average ${mPeso(cur.estimate.mean6_php)}`)
    else if (cur.state === 'before_day') metric('meNow', `From ${day} ${monthName(cur.month).split(' ')[0]}`, `the estimate needs sales delivered through day ${day}`)
    else metric('meNow', 'No sales data for this month', `sales are available through ${monthName(d.source.latest_month, true)}`)
    metric('meEval', pct(ev.estimate.wape_pct), `six-month average ${pct(ev.mean6.wape_pct)} · bias ${signed(ev.estimate.bias_pct)} vs ${signed(ev.mean6.bias_pct)}`)
    if (rs) metric('meRecent', pct(rs.estimate.wape_pct), `six-month average ${pct(rs.mean6.wape_pct)} · single months ${signed(Math.min(...d.recent.map(r => r.estimate_error_pct)))} to ${signed(Math.max(...d.recent.map(r => r.estimate_error_pct)))}`)
    else metric('meRecent', '–', 'no closed months')
    const gain = 100 * (1 - ev.estimate.wape_pct / ev.mean6.wape_pct)
    q('meFinding').textContent = `By the ${day}th, sales delivered so far estimate the month's total with ${pct(ev.estimate.wape_pct)} error, against ${pct(ev.mean6.wape_pct)} for the six-month average made before the month began (${gain.toFixed(0)}% lower).`
      + (cur.state === 'waiting' ? ` Sales are available through ${monthName(d.source.latest_month, true)}, so it is shown for past months only.` : '')
    chart?.destroy()
    chart = new Chart(q<HTMLCanvasElement>('meChart'), {data: {labels: d.recent.map(r => monthName(r.month)), datasets: [
      {type: 'bar', label: 'Actual sales', data: d.recent.map(r => r.actual_php / 1e6), backgroundColor: ACTUAL, borderRadius: 4, order: 3},
      {type: 'line', label: `Estimate on the ${day}th`, data: d.recent.map(r => r.estimate_php / 1e6), borderColor: ESTIMATE, backgroundColor: ESTIMATE, borderWidth: 2, pointRadius: 4, order: 1},
      {type: 'line', label: 'Six-month average (before the month)', data: d.recent.map(r => r.mean6_php / 1e6), borderColor: REFERENCE, backgroundColor: REFERENCE, borderWidth: 2, borderDash: [6, 4], pointRadius: 4, pointStyle: 'rectRot', order: 2}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false, interaction: {mode: 'index', intersect: false},
        plugins: {legend: {position: 'bottom', labels: {usePointStyle: true, boxWidth: 8, boxHeight: 8}}, tooltip: {callbacks: {label: c => `${c.dataset.label}: ₱${Number(c.raw).toFixed(2)}M`}}},
        scales: {x: {grid: {display: false}}, y: {beginAtZero: true, ticks: {callback: v => '₱' + v + 'M'}}}}})
    const t = q<HTMLTableElement>('meTable'); t.replaceChildren(); const h = t.createTHead().insertRow()
    ;['Month', `Sold by day ${day}`, `Usual share by day ${day}`, 'Estimate', 'Six-month average', 'Actual', 'Estimate error', 'Average error'].forEach((l, i) => {
      const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', i > 0); h.append(th) })
    const b = t.createTBody()
    for (const r of [...d.recent].reverse()) { const row = b.insertRow()
      ;[monthName(r.month), mPeso(r.month_to_date_php), pct(r.median_share_by_day_pct, 0), mPeso(r.estimate_php), mPeso(r.mean6_php), mPeso(r.actual_php), signed(r.estimate_error_pct), signed(r.mean6_error_pct)]
        .forEach((v, i) => { const c = row.insertCell(); c.textContent = v; c.classList.toggle('num', i > 0) }) }
    q('meNote').textContent = `Estimate = ${d.method.weight_month_to_date} × (sales by day ${day} ÷ median share delivered by day ${day} in the previous ${d.method.share_window_months} months) + ${1 - d.method.weight_month_to_date} × six-month average. ${d.notes.basis} ${d.notes.status} ${d.notes.limits} Past months are replays: what the estimate would have said on the ${day}th.`
    q('meStatus').textContent = `Live data · retrospective candidate · ${d.source.gold} · registration ${d.method.registration_sha256_prefix}… · past result reproduced on this read`
  }
  const load = () => {
    const el = q('meStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from the warehouse…'
    getJson<Estimate>('/api/forecast/month-end-estimate', {signal: controller.signal})
      .then(d => { if (disposed) return; render(d); q('meResult').hidden = false; el.dataset.loaded = 'true' })
      .catch(() => { if (disposed || controller.signal.aborted) return; q('meResult').hidden = true; el.textContent = 'Month-end estimate unavailable. Reopen Forecast to retry.' })
      .finally(() => { delete el.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'forecast') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
