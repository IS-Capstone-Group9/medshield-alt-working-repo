import Chart, {type Plugin} from 'chart.js/auto'
import {getJson} from './api-client'
import {monthLabel} from './panel-kit'

type TestQuarter = {quarter: string; actual: number; forecast: number; low: number; high: number; covered: boolean}
type Series = {test_quarters: TestQuarter[]; coverage_pct: number; covered: number; wape_pct: number; mean_width_pct: number
  next: {quarter: string; point_php: number; low_php: number; high_php: number; quarters_used: number}; monthly_reference_php: number}
type QuarterlyRange = {latest_period: string; routine: Series; total: Series; notes: {method: string; evidence: string; limits: string}}

const m = (v: number) => '₱' + (v / 1e6).toFixed(1) + 'M'
const peso = new Intl.NumberFormat('en-PH', {style: 'currency', currency: 'PHP'})
const QUARTER_MONTHS = ['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec']
const quarterName = (q: string) => `${QUARTER_MONTHS[Number(q.slice(5)) - 1]} ${q.slice(0, 4)}`
const STYLE = `.qr-panel .qr-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .qr-panel dt{font-size:12px;color:var(--text-secondary)}.qr-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}.qr-panel dd small{display:block;font-size:12px;font-weight:400;color:var(--text-secondary)}
  .qr-panel .qr-controls{display:flex;gap:var(--space-2,8px);align-items:center;margin:var(--space-2,8px) 0}
  .qr-panel .qr-scroll{overflow:auto;max-width:100%}.qr-panel th,.qr-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`

/** Forecast page headline: next quarter's sales as an 80% range (the forecast form that passed its pre-registered rule). */
export function installQuarterlyRangePanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'qr-panel'; panel.id = 'qrRange'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><div class="chart-card forecast-lead-card">
    <div class="forecast-heading"><h2 class="chart-title">Quarterly sales outlook</h2><span id="qrPeriod"></span><span id="qrCandidate" class="forecast-candidate" hidden>Unpublished candidate</span></div>
    <p id="qrStatus" role="status">Open Forecast to load the quarterly range.</p>
    <dl id="qrMetrics" class="qr-metrics forecast-metrics" hidden><div><dt id="qrTotalLabel">All sales</dt><dd id="qrTotal">–</dd></div>
      <div><dt id="qrRoutineLabel">Routine sales</dt><dd id="qrRoutine">–</dd></div>
      <div><dt>Past quarters in range</dt><dd id="qrCoverage">–</dd></div></dl>
    </div><div id="qrResult" hidden>
    <div class="chart-card forecast-chart-card">
    <div class="forecast-heading forecast-heading-between"><h3 class="chart-title">Sales by quarter</h3><div class="qr-controls"><label for="qrSeries">Show</label><select id="qrSeries"><option value="total">All sales</option><option value="routine">Routine sales</option></select></div></div>
    <div class="forecast-plot"><canvas id="qrChart" role="img" aria-label="Recorded quarterly sales and the candidate planning range"></canvas></div>
    <div class="forecast-chart-key"><span><i class="forecast-key-bar" aria-hidden="true"></i>Recorded sales</span><span><i class="forecast-key-range" aria-hidden="true">↕</i>80% planning range</span><span><i class="forecast-key-estimate" aria-hidden="true">◆</i>Candidate estimate</span></div>
    <div class="forecast-card-footer"><span>For revenue planning only</span><details class="chart-method"><summary>Quarterly values &amp; method</summary>
    <div class="qr-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Quarterly forecast, range and actual sales"><table id="qrTable" class="product-table"></table></div>
    <p class="chart-subtitle" id="qrNote"></p></details></div></div></div>
    <div class="forecast-quarter-followups"><div class="chart-card forecast-routine-reference" id="qrReference" hidden><h3 class="chart-title">Monthly routine sales reference</h3><strong id="qrMonthly">–</strong><p>Six-month average, excluding large orders</p></div></div>`
  const lead = page.querySelector(':scope > .analytics-output-hub')
  if (lead) lead.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  type QuarterChart = Chart<'bar' | 'line', (number | null)[], string>
  const controller = new AbortController(); let disposed = false, chart: QuarterChart | null = null, data: QuarterlyRange | null = null

  const drawChart = () => {
    if (!data) return
    const routine = q<HTMLSelectElement>('qrSeries').value === 'routine'
    const s = routine ? data.routine : data.total
    const recent = s.test_quarters.slice(-4)
    const labels = [...recent.map(t => quarterName(t.quarter)), [quarterName(s.next.quarter), 'Candidate']]
    const low = s.next.low_php / 1e6, high = s.next.high_php / 1e6, point = s.next.point_php / 1e6
    const estimate = (value: number) => [...recent.map(() => null), value]
    const range: Plugin<'bar' | 'line'> = {
      id: 'quarterCandidateRange',
      beforeDatasetsDraw({ctx, chartArea: area, scales: {x, y}}) {
        const center = x.getPixelForValue(recent.length)
        const boundary = recent.length ? (x.getPixelForValue(recent.length - 1) + center) / 2 : area.left
        ctx.save()
        ctx.fillStyle = 'rgba(18, 109, 161, 0.08)'
        ctx.fillRect(boundary, area.top, area.right - boundary, area.bottom - area.top)
        ctx.strokeStyle = '#50718c'
        ctx.setLineDash([4, 4])
        ctx.beginPath(); ctx.moveTo(boundary, area.top); ctx.lineTo(boundary, area.bottom); ctx.stroke()
        ctx.setLineDash([])
        ctx.strokeStyle = '#1d6ca4'; ctx.lineWidth = 2
        const top = y.getPixelForValue(high), bottom = y.getPixelForValue(low)
        ctx.beginPath(); ctx.moveTo(center, top); ctx.lineTo(center, bottom)
        for (const cap of [top, bottom]) { ctx.moveTo(center - 7, cap); ctx.lineTo(center + 7, cap) }
        ctx.stroke(); ctx.restore()
      },
    }
    const oldest = s.test_quarters[0], last = s.test_quarters.at(-1)
    q('qrCoverage').replaceChildren(`${s.covered} of ${s.test_quarters.length}`,
      Object.assign(document.createElement('small'), {textContent: oldest && last ? `${quarterName(oldest.quarter)} – ${quarterName(last.quarter)} · ${routine ? 'Routine sales' : 'All sales'}` : 'No scored quarters'}))
    q('qrChart').setAttribute('aria-label', `${routine ? 'Routine' : 'All'} sales by quarter, ${quarterName(s.next.quarter)} candidate ${m(s.next.point_php)}, 80% range ${m(s.next.low_php)} to ${m(s.next.high_php)}`)
    chart?.destroy()
    chart = new Chart<'bar' | 'line', (number | null)[], string>(q<HTMLCanvasElement>('qrChart'), {type: 'bar', plugins: [range], data: {labels: labels.map(label => Array.isArray(label) ? label.join(' · ') : label), datasets: [
      {type: 'bar', label: 'Recorded sales', data: [...recent.map(t => t.actual / 1e6), null], backgroundColor: '#183b5b', borderRadius: 3, maxBarThickness: 104},
      {type: 'line', label: 'Candidate estimate', data: estimate(point), showLine: false, pointStyle: 'rectRot', pointRadius: 6, pointHoverRadius: 8, backgroundColor: '#1d6ca4', borderColor: '#1d6ca4'}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false,
        plugins: {legend: {display: false}, tooltip: {callbacks: {label: c => c.dataset.type === 'line' ? [`Candidate estimate: ${m(s.next.point_php)}`, `80% range: ${m(s.next.low_php)}–${m(s.next.high_php)}`] : `Recorded sales: ${m(Number(c.raw) * 1e6)}`}}},
        scales: {x: {title: {display: true, text: 'Quarter'}, ticks: {maxRotation: 0, callback: value => {
          const label = labels[Number(value)]
          return (Array.isArray(label) ? label : [label]).map(text => text.replace(/(20)(\d{2})$/, '’$2'))
        }}, grid: {display: false}}, y: {beginAtZero: true, suggestedMax: high, suggestedMin: low, ticks: {callback: v => '₱' + v + 'M'}}}}})
  }
  const render = (d: QuarterlyRange) => {
    data = d; const t = d.total, r = d.routine, next = quarterName(t.next.quarter)
    q('qrPeriod').textContent = next
    q('qrCandidate').hidden = false
    q('qrTotal').replaceChildren(`${m(t.next.low_php)}–${m(t.next.high_php)}`, Object.assign(document.createElement('small'), {textContent: `Estimate ${m(t.next.point_php)}`}))
    q('qrRoutine').replaceChildren(`${m(r.next.low_php)}–${m(r.next.high_php)}`, Object.assign(document.createElement('small'), {textContent: `Excludes large orders · Estimate ${m(r.next.point_php)}`}))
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
