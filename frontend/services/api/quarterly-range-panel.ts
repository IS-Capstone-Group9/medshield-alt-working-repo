import Chart, {type Plugin} from 'chart.js/auto'
import {getJson} from './api-client'
import {monthLabel} from './panel-kit'

type TestQuarter = {quarter: string; actual: number; forecast: number; low: number; high: number; covered: boolean}
type Series = {test_quarters: TestQuarter[]; coverage_pct: number; covered: number; wape_pct: number; mean_width_pct: number
  next: {quarter: string; origin_period?: string; point_php: number; low_php: number; high_php: number; quarters_used: number}; monthly_reference_php: number}
type QuarterlyRange = {latest_period: string; routine: Series; total: Series; notes: {method: string; evidence: string; limits: string}}

const m = (v: number) => '₱' + (v / 1e6).toFixed(1) + 'M'
const peso = new Intl.NumberFormat('en-PH', {style: 'currency', currency: 'PHP'})
const QUARTER_MONTHS = ['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec']
const quarterName = (q: string) => `${QUARTER_MONTHS[Number(q.slice(5)) - 1]} ${q.slice(0, 4)}`
const STYLE = `.qr-panel .qr-controls{display:flex;gap:var(--space-2,8px);align-items:center}
  .qr-panel .qr-scroll{overflow:auto;max-width:100%}.qr-panel th,.qr-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`

/** Forecast page headline: next quarter's sales as an 80% range (the forecast form that passed its pre-registered rule). */
export function installQuarterlyRangePanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'qr-panel'; panel.id = 'qrRange'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><div class="forecast-lead-card forecast-ledger-wrap">
    <div class="forecast-heading forecast-heading-between forecast-ledger-head">
      <div class="forecast-heading"><h2 class="chart-title">Quarterly sales outlook</h2><span id="qrPeriod" class="forecast-period-tag"></span><span id="qrCandidate" class="forecast-candidate" hidden>Unpublished candidate</span></div>
      <p id="qrStatus" role="status">Open Forecast to load the quarterly range.</p>
    </div>
    <dl id="qrMetrics" class="qr-metrics forecast-metrics forecast-ledger-strip forecast-ledger-q" hidden>
      <div class="forecast-ledger-cell"><dt id="qrTotalLabel">All sales <span class="forecast-tag">80% range</span></dt><dd id="qrTotal">–</dd><dd id="qrTotalScale" class="forecast-scale-block" hidden></dd></div>
      <div class="forecast-ledger-cell"><dt id="qrRoutineLabel">Routine sales <span class="forecast-tag">80% range</span></dt><dd id="qrRoutine">–</dd><dd id="qrRoutineScale" class="forecast-scale-block" hidden></dd></div>
      <div class="forecast-ledger-cell forecast-ledger-subtle"><dt>Past quarters in range <span class="forecast-tag" id="qrCovBasis">All sales</span></dt><dd id="qrCoverage">–</dd><dd id="qrCovTicks" class="forecast-scale-block" hidden></dd></div>
    </dl>
    </div><div id="qrResult" hidden>
    <div class="chart-card forecast-chart-card">
    <div class="forecast-heading forecast-heading-between">
      <div><h3 class="chart-title">Sales by quarter</h3><p class="forecast-card-sub">Recorded quarters compared with the candidate planning range</p></div>
      <div class="qr-controls">
        <div class="forecast-seg" role="group" aria-label="Sales basis">
          <button type="button" data-qr-series="total" aria-pressed="true">All sales</button>
          <button type="button" data-qr-series="routine" aria-pressed="false">Routine sales</button>
        </div>
        <label class="dashboard-visually-hidden" for="qrSeries">Show</label>
        <select id="qrSeries" class="dashboard-visually-hidden" tabindex="-1"><option value="total">All sales</option><option value="routine">Routine sales</option></select>
      </div>
    </div>
    <div class="forecast-chart-key"><span><i class="forecast-key-bar" aria-hidden="true"></i>Recorded sales</span><span><i class="forecast-key-estimate" aria-hidden="true">◆</i>Candidate estimate</span><span><i class="forecast-key-range" aria-hidden="true"></i>80% planning range</span></div>
    <div class="forecast-plot"><canvas id="qrChart" data-no-business-answer role="img" aria-label="Recorded quarterly sales and the candidate planning range"></canvas></div>
    <div class="forecast-card-footer"><span>For revenue planning only · Wide range reflects irregular large orders</span><details class="chart-method"><summary>Quarterly values &amp; method</summary>
    <div class="qr-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Quarterly forecast, range and actual sales"><table id="qrTable" class="product-table"></table></div>
    <p class="chart-subtitle" id="qrNote"></p></details></div></div></div>
    <div class="forecast-quarter-followups"><div class="forecast-routine-reference" id="qrReference" hidden><span class="forecast-ref-label">Monthly routine sales reference</span><div class="forecast-ref-value"><strong id="qrMonthly">–</strong><span>/ month</span></div><p>Six-month routine average, excluding ₱500k+ large orders</p><button type="button" class="forecast-link" data-forecast-outlook="routine">Open routine &amp; large orders <span aria-hidden="true">→</span></button></div></div>`
  const lead = page.querySelector(':scope > .analytics-output-hub')
  if (lead) lead.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => (panel.querySelector<T>('#' + id) ?? page.querySelector<T>('#' + id))!
  type QuarterChart = Chart<'bar' | 'line', (number | null)[], string>
  const controller = new AbortController(); let disposed = false, chart: QuarterChart | null = null, data: QuarterlyRange | null = null

  const syncSeriesButtons = (value: string) => {
    panel.querySelectorAll<HTMLButtonElement>('[data-qr-series]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.qrSeries === value))
    })
  }
  const renderScale = (host: HTMLElement, low: number, point: number, high: number, maxVal: number, captionLeft: string, captionRight: string, solid: boolean) => {
    if (!Number.isFinite(low) || !Number.isFinite(high) || !Number.isFinite(point) || maxVal <= 0 || high < low) {
      host.hidden = true; host.replaceChildren(); return
    }
    const pct = (v: number) => Math.max(0, Math.min(100, (v / maxVal) * 100))
    const l = pct(low), h = pct(high), p = pct(point)
    const track = document.createElement('div'); track.className = 'forecast-hairline-scale'; track.setAttribute('aria-hidden', 'true')
    const span = document.createElement('div'); span.className = solid ? 'forecast-hairline-span is-ink' : 'forecast-hairline-span'
    span.style.left = `${l.toFixed(1)}%`; span.style.width = `${Math.max(2, h - l).toFixed(1)}%`
    const mark = document.createElement('div'); mark.className = 'forecast-hairline-mark'; mark.style.left = `${p.toFixed(1)}%`
    track.append(span, mark)
    const cap = document.createElement('div'); cap.className = 'forecast-scale-caption'
    const c1 = document.createElement('span'); c1.textContent = captionLeft
    const c2 = document.createElement('span'); c2.textContent = captionRight
    cap.append(c1, c2)
    host.replaceChildren(track, cap)
    host.hidden = false
  }
  const renderTicks = (host: HTMLElement, quarters: TestQuarter[]) => {
    if (!quarters.length) { host.hidden = true; host.replaceChildren(); return }
    const row = document.createElement('div'); row.className = 'forecast-tick-row'; row.setAttribute('aria-hidden', 'true')
    row.style.gridTemplateColumns = `repeat(${quarters.length}, minmax(0, 1fr))`
    for (const tq of quarters) {
      const tick = document.createElement('i')
      if (!tq.covered) tick.className = 'is-off'
      row.append(tick)
    }
    const cap = document.createElement('div'); cap.className = 'forecast-scale-caption'
    const first = document.createElement('span'); first.textContent = quarterName(quarters[0].quarter)
    const last = document.createElement('span'); last.textContent = quarterName(quarters.at(-1)!.quarter)
    cap.append(first, last)
    host.replaceChildren(row, cap)
    host.hidden = false
  }

  const drawChart = () => {
    if (!data) return
    const routine = q<HTMLSelectElement>('qrSeries').value === 'routine'
    syncSeriesButtons(routine ? 'routine' : 'total')
    const s = routine ? data.routine : data.total
    const recent = s.test_quarters.slice(-4)
    const labels = [...recent.map(t => quarterName(t.quarter)), [quarterName(s.next.quarter), 'Candidate']]
    const low = s.next.low_php / 1e6, high = s.next.high_php / 1e6, point = s.next.point_php / 1e6
    const maxData = Math.max(high, ...recent.map(t => t.actual / 1e6), 1)
    const yMax = Math.ceil((maxData * 1.2) / 10) * 10
    const estimate = (value: number) => [...recent.map(() => null), value]
    const cutoffLabel = `Cutoff · ${monthLabel(s.next.origin_period ?? data.latest_period).replace(/ 20(\d{2})$/, ' ’$1')}`
    const range: Plugin<'bar' | 'line'> = {
      id: 'quarterCandidateRange',
      beforeDatasetsDraw({ctx, chartArea: area, scales: {x, y}}) {
        const center = x.getPixelForValue(recent.length)
        const boundary = recent.length ? (x.getPixelForValue(recent.length - 1) + center) / 2 : area.left
        ctx.save()
        ctx.fillStyle = '#f6f9fc'
        ctx.fillRect(boundary, area.top, area.right - boundary, area.bottom - area.top)
        ctx.strokeStyle = '#94a3b8'
        ctx.lineWidth = 1
        ctx.setLineDash([4, 4])
        ctx.beginPath(); ctx.moveTo(boundary, area.top); ctx.lineTo(boundary, area.bottom); ctx.stroke()
        ctx.setLineDash([])
        if (area.right - boundary >= 90) {
          ctx.fillStyle = '#52657a'; ctx.font = '500 10.5px Inter, system-ui, sans-serif'; ctx.textAlign = 'left'
          ctx.fillText(cutoffLabel, boundary + 8, area.top + 13)
        }
        const top = y.getPixelForValue(high), bottom = y.getPixelForValue(low)
        const bandW = 26
        ctx.fillStyle = 'rgba(47, 93, 138, 0.12)'
        ctx.fillRect(center - bandW / 2, top, bandW, Math.max(2, bottom - top))
        ctx.strokeStyle = '#2f5d8a'; ctx.lineWidth = 1.8
        ctx.beginPath(); ctx.moveTo(center, top); ctx.lineTo(center, bottom)
        for (const cap of [top, bottom]) { ctx.moveTo(center - 8, cap); ctx.lineTo(center + 8, cap) }
        ctx.stroke(); ctx.restore()
      },
      afterDatasetsDraw(c) {
        const {ctx, chartArea: area, scales: {x, y}} = c
        ctx.save()
        ctx.font = '600 11px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#112233'
        const meta = c.getDatasetMeta(0)
        recent.forEach((t, i) => {
          const bar = meta.data[i]
          if (bar) ctx.fillText(m(t.actual), bar.x, Math.max(area.top + 10, bar.y - 7))
        })
        const center = x.getPixelForValue(recent.length)
        const yHigh = y.getPixelForValue(high), yLow = y.getPixelForValue(low), yMid = y.getPixelForValue(point)
        ctx.font = '500 10.5px Inter, system-ui, sans-serif'; ctx.fillStyle = '#475569'
        ctx.fillText(`High ${m(s.next.high_php)}`, center, Math.max(area.top + 22, yHigh - 7))
        if (area.bottom - yLow >= 18) ctx.fillText(`Low ${m(s.next.low_php)}`, center, yLow + 14)
        const estText = `Est. ${m(s.next.point_php)}`
        ctx.font = '700 11px Inter, system-ui, sans-serif'; ctx.fillStyle = '#112233'
        const estWidth = ctx.measureText(estText).width
        const boundary = recent.length ? (x.getPixelForValue(recent.length - 1) + center) / 2 : area.left
        if (area.right - (center + 14) >= estWidth + 4) {
          ctx.textAlign = 'left'
          ctx.fillText(estText, center + 14, yMid + 4)
        } else if (center - 16 - estWidth >= boundary + 4) {
          ctx.textAlign = 'right'
          ctx.fillText(estText, center - 16, yMid + 4)
        }
        ctx.restore()
      },
    }
    const oldest = s.test_quarters[0], last = s.test_quarters.at(-1)
    const covPct = s.test_quarters.length ? Math.round((s.covered / s.test_quarters.length) * 100) : null
    q('qrCovBasis').textContent = routine ? 'Routine sales' : 'All sales'
    const denom = Object.assign(document.createElement('span'), {className: 'forecast-denom', textContent: ` / ${s.test_quarters.length}`})
    q('qrCoverage').replaceChildren(String(s.covered), denom,
      Object.assign(document.createElement('small'), {textContent: oldest && last ? `${covPct}% fell inside range · ${quarterName(oldest.quarter)} – ${quarterName(last.quarter)}` : 'No scored quarters'}))
    renderTicks(q('qrCovTicks'), s.test_quarters)
    q('qrChart').setAttribute('aria-label', `${routine ? 'Routine' : 'All'} sales by quarter, ${quarterName(s.next.quarter)} candidate ${m(s.next.point_php)}, 80% range ${m(s.next.low_php)} to ${m(s.next.high_php)}`)
    chart?.destroy()
    chart = new Chart<'bar' | 'line', (number | null)[], string>(q<HTMLCanvasElement>('qrChart'), {type: 'bar', plugins: [range], data: {labels: labels.map(label => Array.isArray(label) ? label.join(' · ') : label), datasets: [
      {type: 'bar', label: 'Recorded sales', data: [...recent.map(t => t.actual / 1e6), null], backgroundColor: '#1b3650', borderRadius: {topLeft: 4, topRight: 4}, maxBarThickness: 72},
      {type: 'line', label: 'Candidate estimate', data: estimate(point), showLine: false, pointStyle: 'rectRot', pointRadius: 6, pointHoverRadius: 8, backgroundColor: '#2f5d8a', borderColor: '#ffffff', borderWidth: 1.8}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false, layout: {padding: {top: 18, right: 14}},
        plugins: {legend: {display: false}, tooltip: {callbacks: {label: c => c.dataset.type === 'line' ? [`Candidate estimate: ${m(s.next.point_php)}`, `80% range: ${m(s.next.low_php)}–${m(s.next.high_php)}`] : `Recorded sales: ${m(Number(c.raw) * 1e6)}`}}},
        scales: {x: {title: {display: false, text: 'Quarter'}, ticks: {maxRotation: 0, callback: value => {
          const label = labels[Number(value)]
          return (Array.isArray(label) ? label : [label]).map(text => text.replace(/(20)(\d{2})$/, '’$2'))
        }}, grid: {display: false}, border: {color: '#cbd5e1'}}, y: {beginAtZero: true, suggestedMax: yMax, border: {display: false}, grid: {color: '#eef2f6'}, ticks: {callback: v => '₱' + v + 'M'}}}}})
  }
  const render = (d: QuarterlyRange) => {
    data = d; const t = d.total, r = d.routine, next = quarterName(t.next.quarter)
    q('qrPeriod').textContent = next
    q('qrCandidate').hidden = false
    q('qrTotal').replaceChildren(`${m(t.next.low_php)}–${m(t.next.high_php)}`, Object.assign(document.createElement('small'), {textContent: `Estimate ${m(t.next.point_php)}`}))
    q('qrRoutine').replaceChildren(`${m(r.next.low_php)}–${m(r.next.high_php)}`, Object.assign(document.createElement('small'), {textContent: `Estimate ${m(r.next.point_php)}`}))
    const sharedMax = Math.ceil((Math.max(t.next.high_php, r.next.high_php, 1) / 1e6) / 10) * 10 * 1e6
    const scaleTag = `₱0–${m(sharedMax)} scale`
    renderScale(q('qrTotalScale'), t.next.low_php, t.next.point_php, t.next.high_php, sharedMax, 'Includes large orders', scaleTag, false)
    renderScale(q('qrRoutineScale'), r.next.low_php, r.next.point_php, r.next.high_php, sharedMax, 'Excludes ₱500k+ orders', 'Same scale', true)
    q('qrMonthly').textContent = m(r.monthly_reference_php)
    const tb = q<HTMLTableElement>('qrTable'); tb.replaceChildren()
    const cols = ['Quarter', 'All sales: forecast', 'All sales: 80% range', 'All sales: actual', 'Routine: forecast', 'Routine: 80% range', 'Routine: actual']
    const h = tb.createTHead().insertRow(); cols.forEach((l, i) => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', i > 0); h.append(th) })
    const body = tb.createTBody(), cell = (x?: TestQuarter) => x ? [peso.format(x.forecast), `${peso.format(x.low)}–${peso.format(x.high)}`, `${peso.format(x.actual)}${x.covered ? '' : ' (outside)'}`] : ['–', '–', '–']
    for (const tq of t.test_quarters) { const rq = r.test_quarters.find(x => x.quarter === tq.quarter); const row = body.insertRow()
      ;[quarterName(tq.quarter), ...cell(tq), ...cell(rq)].forEach((v, i) => { const td = row.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) }) }
    const nx = body.insertRow(); [`${next} (next)`, peso.format(t.next.point_php), `${peso.format(t.next.low_php)}–${peso.format(t.next.high_php)}`, 'Unavailable', peso.format(r.next.point_php), `${peso.format(r.next.low_php)}–${peso.format(r.next.high_php)}`, 'Unavailable']
      .forEach((v, i) => { const td = nx.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) })
    q('qrResult').hidden = false
    q('qrMetrics').hidden = false
    q('qrReference').hidden = false
    drawChart()
    q('qrNote').textContent = `${d.notes.method} ${d.notes.evidence} ${d.notes.limits}`
    q('qrStatus').textContent = `Recorded sales through ${monthLabel(d.latest_period)}`
  }
  q<HTMLSelectElement>('qrSeries').addEventListener('change', drawChart)
  panel.addEventListener('click', event => {
    const btn = (event.target as Element).closest<HTMLButtonElement>('[data-qr-series]')
    if (!btn?.dataset.qrSeries) return
    const select = q<HTMLSelectElement>('qrSeries')
    if (select.value !== btn.dataset.qrSeries) { select.value = btn.dataset.qrSeries; drawChart() }
  })
  const load = () => {
    const el = q('qrStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold (can take up to a minute)…'
    getJson<QuarterlyRange>('/api/sales/quarterly-range', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => {
        if (disposed || controller.signal.aborted) return
        q('qrResult').hidden = true
        el.textContent = 'Quarterly range unavailable. Reopen Forecast to retry.'
      })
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
