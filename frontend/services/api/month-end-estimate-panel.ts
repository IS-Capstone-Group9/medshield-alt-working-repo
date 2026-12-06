import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type WB = {wape_pct: number; bias_pct: number}
type Parts = {month_to_date_php: number; median_share_by_day_pct: number; pace_php: number; mean6_php: number; estimate_php: number}
type Recent = Parts & {month: string; actual_php: number; estimate_error_pct: number; mean6_error_pct: number}
type Estimate = {method: {day: number; weight_month_to_date: number; share_window_months: number; registration_sha256_prefix: string}
  source: {gold: string; first_month: string; latest_month: string; latest_delivery: string | null; today: string}
  current: {month: string; state: 'estimate' | 'before_day' | 'waiting' | 'after_final_data'; day_of_month: number; estimate: Parts | null; note?: string | null}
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
const ACTUAL = '#163a59', ESTIMATE = '#0b7a8c', REFERENCE = '#7c8fa3'

/** Forecast page: day-20 month-end estimate (accuracy round 2, E1; passed retrospectively). Fails closed to an unavailable state. */
export function installMonthEndEstimatePanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card me-panel'; panel.id = 'monthEndEstimate'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><div id="meSummary">
    <div class="forecast-heading forecast-heading-between me-head-row">
      <div class="me-head-title">
        <div class="forecast-heading"><h2 class="chart-title">Mid-month check (Day 20)</h2><span class="forecast-candidate">Historical candidate</span></div>
        <p id="meFinding" class="me-subtitle" hidden></p>
      </div>
      <button type="button" class="btn btn-secondary me-replay-trigger" id="meOpenReplay" aria-controls="meReplay" hidden>View monthly replay <span aria-hidden="true">›</span></button>
    </div>
    <div id="meResult" hidden>
      <div class="me-compact-grid">
        <div class="me-chart-panel">
          <div class="me-panel-head">
            <h3>Error vs. 6-month average <span class="me-hint">Lower bar = closer</span></h3>
            <div class="me-legend" aria-hidden="true">
              <span><i class="me-swatch me-swatch--est"></i>Day-20</span>
              <span><i class="me-swatch me-swatch--ref"></i>6-mo avg</span>
            </div>
          </div>
          <div class="forecast-plot forecast-error-plot me-error-plot"><canvas id="meComparison" data-no-business-answer role="img" aria-label="Day-20 and six-month average errors by test window"></canvas></div>
          <dl class="me-inline-stats">
            <div><dt id="meEvalLabel">Full historical test</dt><dd id="meEval">–</dd></div>
            <div><dt id="meRecentLabel">Recent historical test</dt><dd id="meRecent">–</dd></div>
          </dl>
        </div>
        <div class="me-right-col">
          <dl class="me-now-card">
            <div><dt id="meNowLabel">This month</dt><dd id="meNow">–</dd></div>
          </dl>
          <div class="me-replay-example" id="meLatestExample" hidden>
            <div class="me-replay-top">
              <h3 class="chart-title" id="meExampleMonth"></h3>
              <strong id="meExampleError" class="me-error-pill"></strong>
            </div>
            <div class="me-bars">
              <div class="me-bar-row">
                <div class="me-bar-meta"><span>Day-20 estimate</span><p id="meExampleEstimate"></p></div>
                <div class="me-bar-track"><div class="me-bar-fill me-bar-fill--est" id="meBarEstimate"></div></div>
              </div>
              <div class="me-bar-row">
                <div class="me-bar-meta"><span>Actual recorded</span><p id="meExampleRecorded"></p></div>
                <div class="me-bar-track"><div class="me-bar-fill me-bar-fill--act" id="meBarActual"></div></div>
              </div>
            </div>
            <div class="me-replay-gap"><span>Difference</span><strong id="meExampleGap">–</strong></div>
          </div>
        </div>
      </div>
    </div>
    <details class="me-source-details" id="meSourceDetails" open>
      <summary>Method &amp; Gold verification</summary>
      <p id="meStatus" role="status">Open Forecast to load the month-end estimate.</p>
    </details>
    </div>
    <div id="meReplay" hidden>
    <div class="forecast-heading forecast-heading-between"><button type="button" class="forecast-link" id="meBack">‹ Past accuracy</button><button type="button" class="btn btn-secondary" id="meExport" disabled>Export replay CSV</button></div>
    <div class="forecast-heading"><h2 class="chart-title" id="meReplayHeading" tabindex="-1">Day-20 monthly replay</h2><span class="forecast-candidate">Historical candidate</span></div>
    <p id="meReplayScope"></p>
    <dl class="forecast-metrics"><div><dt>Sales-weighted error</dt><dd id="meReplayError"></dd></div><div><dt>Largest underestimate</dt><dd id="meReplayLow"></dd></div><div><dt>Largest overestimate</dt><dd id="meReplayHigh"></dd></div></dl>
    <h3 class="chart-title">How each month compared</h3>
    <div class="forecast-plot"><canvas id="meChart" role="img" aria-label="Recorded monthly sales, day-20 estimates and six-month averages"></canvas></div>
    <p id="meReplayExample"></p>
    <details class="chart-method"><summary>Monthly values and method</summary>
    <div class="me-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Day-20 estimate, six-month average and actual sales by month"><table id="meTable" class="product-table"></table></div>
    <p class="chart-subtitle" id="meNote"></p></details></div>`
  const anchor = page.querySelector(':scope > #qrRange') ?? page.querySelector(':scope > .analytics-output-hub')
  if (anchor) anchor.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null, comparison: Chart | null = null
  let replayData: Estimate | null = null
  const metric = (id: string, big: string, small: string) => { q(id).replaceChildren(big, Object.assign(document.createElement('small'), {textContent: small})) }
  const setReplay = (open: boolean) => {
    q('meSummary').hidden = open
    q('meReplay').hidden = !open
    q(open ? 'meReplayHeading' : 'meOpenReplay').focus()
    const currentChart = open ? chart : comparison
    currentChart?.resize()
  }
  q('meOpenReplay').addEventListener('click', () => setReplay(true))
  q('meBack').addEventListener('click', () => setReplay(false))
  const exportButton = q<HTMLButtonElement>('meExport')
  exportButton.addEventListener('click', () => {
    if (!replayData?.recent.length) return
    const {recent, source, method} = replayData
    const rows = [
      ['month', 'recorded_php', 'day20_estimate_php', 'six_month_average_php', 'sales_by_day20_php', 'usual_share_by_day20_pct', 'estimate_error_pct', 'reference_error_pct', 'evidence', 'gold_source', 'latest_month', 'method_registration'],
      ...recent.map(r => [r.month, r.actual_php, r.estimate_php, r.mean6_php, r.month_to_date_php, r.median_share_by_day_pct, r.estimate_error_pct, r.mean6_error_pct, 'retrospective_candidate', source.gold, source.latest_month, method.registration_sha256_prefix]),
    ]
    const csv = rows.map(row => row.map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], {type: 'text/csv;charset=utf-8'}))
    const link = document.createElement('a')
    link.href = url
    link.download = 'medshield-day-20-replay.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  })
  const setCurrent = (message: string) => {
    panel.dataset.forecastDayStatus = message
    page.dispatchEvent(new CustomEvent('medshield:forecast-day-status', {detail: message}))
  }

  const render = (d: Estimate) => {
    const cur = d.current, day = d.method.day, ev = d.evaluation, rs = d.recent_summary
    q('meNowLabel').textContent = `This month (${monthName(cur.month, true)})`
    if (cur.state === 'estimate' && cur.estimate) metric('meNow', mPeso(cur.estimate.estimate_php), `sold by the ${day}th ${mPeso(cur.estimate.month_to_date_php)} · six-month average ${mPeso(cur.estimate.mean6_php)}`)
    else if (cur.state === 'before_day') metric('meNow', `From ${day} ${monthName(cur.month).split(' ')[0]}`, `the estimate needs sales delivered through day ${day}`)
    else if (cur.state === 'after_final_data') metric('meNow', 'Backtest demonstration', cur.note ?? `client sales end in ${monthName(d.source.latest_month, true)}; see the historical tests`)
    else metric('meNow', 'No sales data for this month', `sales are available through ${monthName(d.source.latest_month, true)}`)
    metric('meEval', pct(ev.estimate.wape_pct), `six-month average ${pct(ev.mean6.wape_pct)} · bias ${signed(ev.estimate.bias_pct)} vs ${signed(ev.mean6.bias_pct)}`)
    setCurrent(cur.state === 'after_final_data' ? `Client sales end in ${monthName(d.source.latest_month, true)} · backtest demonstration only`
      : cur.state === 'waiting' ? `${monthName(cur.month, true)} sales unavailable`
      : cur.state === 'estimate' && cur.estimate ? `${monthName(cur.month, true)} candidate estimate · ${mPeso(cur.estimate.estimate_php)}`
      : `Estimate available from day ${day} when sales are recorded`)
    q('meEvalLabel').textContent = `Full historical test · ${ev.months} months`
    q('meRecentLabel').textContent = rs ? `Recent historical test · ${rs.months} months` : 'Recent historical test'
    if (rs) metric('meRecent', pct(rs.estimate.wape_pct), `six-month average ${pct(rs.mean6.wape_pct)}`)
    else metric('meRecent', 'Unavailable', 'No scored recent months')
    q('meFinding').textContent = `Historical replay · Sales recorded through ${monthName(d.source.latest_month, true)}. Blends day-${day} deliveries with the six-month average.`
    q('meFinding').hidden = false
    const comparisons = rs ? [rs, ev] : [ev]
    const barLabelsPlugin = {
      id: 'meComparisonLabels',
      afterDatasetsDraw(c: Chart) {
        const {ctx} = c
        ctx.save()
        ctx.textAlign = 'center'
        ctx.textBaseline = 'bottom'
        ctx.font = '700 11.5px Inter, system-ui, sans-serif'
        c.data.datasets.forEach((ds, dsIdx) => {
          c.getDatasetMeta(dsIdx).data.forEach((bar, i) => {
            const val = Number(ds.data[i])
            if (!Number.isFinite(val)) return
            ctx.fillStyle = dsIdx === 0 ? '#095966' : '#53697e'
            ctx.fillText(pct(val), bar.x, bar.y - 4)
          })
        })
        ctx.restore()
      },
    }
    const deltaText = (group: {estimate: WB; mean6: WB}) => {
      const diff = group.mean6.wape_pct - group.estimate.wape_pct
      return Math.abs(diff) < 0.05 ? 'Same error' : diff > 0 ? `${diff.toFixed(1)} pts closer` : `${(-diff).toFixed(1)} pts higher`
    }
    comparison?.destroy()
    comparison = new Chart(q<HTMLCanvasElement>('meComparison'), {type: 'bar', plugins: [barLabelsPlugin], data: {
      labels: comparisons.map((group, index) => [rs && index === 0 ? `Last ${group.months} months` : `Full test (${group.months} months)`, deltaText(group)]),
      datasets: [{label: 'Day-20 estimate', data: comparisons.map(group => group.estimate.wape_pct), backgroundColor: ESTIMATE, borderRadius: 5, barPercentage: 0.72, categoryPercentage: 0.5},
        {label: 'Six-month average', data: comparisons.map(group => group.mean6.wape_pct), backgroundColor: REFERENCE, borderRadius: 5, barPercentage: 0.72, categoryPercentage: 0.5}],
    }, options: {responsive: true, maintainAspectRatio: false, animation: false,
      layout: {padding: {top: 20, right: 4}},
      plugins: {legend: {display: false}, tooltip: {callbacks: {label: c => `${c.dataset.label}: ${pct(Number(c.raw))}`}}},
      scales: {x: {grid: {display: false}, ticks: {maxRotation: 0, font: {size: 11}}}, y: {beginAtZero: true, suggestedMax: 50, ticks: {callback: value => value + '%'}}}}})
    const last = d.recent.at(-1)
    q('meLatestExample').hidden = !last
    q('meOpenReplay').hidden = !last
    if (last) {
      const amount = (v: number) => '₱' + (v / 1e6).toFixed(2) + 'M'
      const relative = last.estimate_error_pct
      const direction = Number.isFinite(relative) ? relative === 0 ? 'Matched' : `${pct(Math.abs(relative), 0)} ${relative < 0 ? 'low' : 'high'}` : 'Error unavailable'
      const gap = last.estimate_php - last.actual_php
      const maxVal = Math.max(Math.abs(last.estimate_php), Math.abs(last.actual_php), 1)
      q('meExampleMonth').textContent = `${monthName(last.month, true)} replay`
      q('meExampleEstimate').textContent = amount(last.estimate_php)
      q('meExampleRecorded').textContent = amount(last.actual_php)
      q('meExampleError').textContent = direction
      q('meBarEstimate').style.width = `${Math.max(8, Math.min(100, Math.round(Math.abs(last.estimate_php) / maxVal * 94)))}%`
      q('meBarActual').style.width = `${Math.max(8, Math.min(100, Math.round(Math.abs(last.actual_php) / maxVal * 94)))}%`
      q('meExampleGap').textContent = gap === 0 ? 'Matched actual' : `${gap > 0 ? '+' : '−'}${amount(Math.abs(gap))} ${gap > 0 ? 'above' : 'below'} actual`
      q('meReplayScope').textContent = `${monthName(d.recent[0].month)}–${monthName(last.month)} · ${d.recent.length} recorded months`
      q('meReplayExample').textContent = `${monthName(last.month, true)} · ${amount(last.estimate_php)} estimated · ${amount(last.actual_php)} recorded · ${direction}`
    }
    const errors = d.recent.map(row => row.estimate_error_pct).filter(Number.isFinite)
    const low = Math.min(0, ...errors), high = Math.max(0, ...errors)
    q('meReplayLow').textContent = errors.length ? low < 0 ? `${pct(-low)} low` : 'None recorded' : 'Unavailable'
    q('meReplayHigh').textContent = errors.length ? high > 0 ? `${pct(high)} high` : 'None recorded' : 'Unavailable'
    metric('meReplayError', rs ? pct(rs.estimate.wape_pct) : 'Unavailable', rs ? `Six-month average: ${pct(rs.mean6.wape_pct)}` : '')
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
    const details = q<HTMLDetailsElement>('meSourceDetails')
    el.dataset.loading = 'true'; el.textContent = 'Loading from the warehouse…'; details.open = true
    getJson<Estimate>('/api/forecast/month-end-estimate', {signal: controller.signal})
      .then(d => {
        if (disposed) return
        render(d)
        replayData = d
        exportButton.disabled = !d.recent.length
        q('meResult').hidden = false
        details.open = false
        el.dataset.loaded = 'true'
      })
      .catch(() => { if (disposed || controller.signal.aborted) return; q('meResult').hidden = true; q('meFinding').hidden = true; q('meOpenReplay').hidden = true; details.open = true; el.textContent = 'Month-end estimate unavailable. Reopen Forecast to retry.'; setCurrent('Month-end estimate unavailable') })
      .finally(() => { delete el.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'forecast') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); comparison?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
