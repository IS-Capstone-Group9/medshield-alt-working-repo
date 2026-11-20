import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type TestQuarter = {quarter: string; actual: number; forecast: number; low: number; high: number; covered: boolean}
type Series = {test_quarters: TestQuarter[]; coverage_pct: number; covered: number; wape_pct: number; mean_width_pct: number
  next: {quarter: string; point_php: number; low_php: number; high_php: number; quarters_used: number}; monthly_reference_php: number}
type QuarterlyRange = {latest_period: string; routine: Series; total: Series; notes: {method: string; evidence: string; limits: string}}

const m = (v: number) => '₱' + (v / 1e6).toFixed(1) + 'M'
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
  const panel = document.createElement('section'); panel.className = 'chart-card qr-panel'; panel.id = 'qrRange'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Next quarter's sales: a planning range</h2>
    <p id="qrStatus" role="status">Open Forecast to load the quarterly range.</p>
    <p id="qrFinding" class="analytical-finding"></p>
    <dl class="qr-metrics"><div><dt id="qrTotalLabel">All sales, next quarter</dt><dd id="qrTotal">–</dd></div>
      <div><dt id="qrRoutineLabel">Routine sales (no large orders), next quarter</dt><dd id="qrRoutine">–</dd></div>
      <div><dt>Past quarters inside the range</dt><dd id="qrCoverage">–</dd></div>
      <div><dt>Monthly reference (six-month average, routine)</dt><dd id="qrMonthly">–</dd></div></dl>
    <div class="qr-controls" data-summary-keep><label for="qrSeries">Show</label><select id="qrSeries"><option value="total">All sales</option><option value="routine">Routine sales</option></select></div>
    <div style="position:relative;height:280px"><canvas id="qrChart" role="img" aria-label="Quarterly sales against the forecast range, 2024 to next quarter"></canvas></div>
    <div class="qr-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Quarterly forecast, range and actual sales"><table id="qrTable" class="product-table"></table></div>
    <p class="chart-subtitle" id="qrNote"></p>`
  const lead = page.querySelector(':scope > .analytics-output-hub')
  if (lead) lead.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null, data: QuarterlyRange | null = null

  const drawChart = () => {
    if (!data) return
    const s = data[q<HTMLSelectElement>('qrSeries').value === 'routine' ? 'routine' : 'total']
    const rows = [...s.test_quarters.map(t => ({label: t.quarter, low: t.low, high: t.high, forecast: t.forecast, actual: t.actual as number | null})),
      {label: s.next.quarter, low: s.next.low_php, high: s.next.high_php, forecast: s.next.point_php, actual: null}]
    chart?.destroy()
    chart = new Chart(q<HTMLCanvasElement>('qrChart'), {type: 'line', data: {labels: rows.map(r => r.label), datasets: [
      {label: '80% range', data: rows.map(r => r.high / 1e6), borderColor: 'rgba(79,124,172,0.4)', backgroundColor: 'rgba(79,124,172,0.18)', fill: '+1', pointRadius: 0, borderWidth: 1},
      {label: '80% range (lower)', data: rows.map(r => r.low / 1e6), borderColor: 'rgba(79,124,172,0.4)', pointRadius: 0, borderWidth: 1, fill: false},
      {label: 'Forecast', data: rows.map(r => r.forecast / 1e6), borderColor: '#4F7CAC', borderDash: [5, 4], pointRadius: 2, fill: false},
      {label: 'Actual', data: rows.map(r => r.actual === null ? null : r.actual / 1e6), borderColor: '#1E3A5F', backgroundColor: '#1E3A5F', showLine: false, pointRadius: 4, fill: false}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false,
        plugins: {legend: {position: 'bottom', labels: {filter: item => item.text !== '80% range (lower)'}}, tooltip: {callbacks: {label: c => `${c.dataset.label}: ₱${Number(c.raw).toFixed(1)}M`}}},
        scales: {y: {ticks: {callback: v => '₱' + v + 'M'}}}}})
  }
  const render = (d: QuarterlyRange) => {
    data = d; const t = d.total, r = d.routine, next = quarterName(t.next.quarter)
    q('qrTotalLabel').textContent = `All sales, ${next}`; q('qrRoutineLabel').textContent = `Routine sales (no large orders), ${next}`
    q('qrTotal').innerHTML = ''; q('qrTotal').append(`${m(t.next.low_php)}–${m(t.next.high_php)}`, Object.assign(document.createElement('small'), {textContent: `forecast ${m(t.next.point_php)}`}))
    q('qrRoutine').innerHTML = ''; q('qrRoutine').append(`${m(r.next.low_php)}–${m(r.next.high_php)}`, Object.assign(document.createElement('small'), {textContent: `forecast ${m(r.next.point_php)}`}))
    q('qrCoverage').innerHTML = ''; q('qrCoverage').append(`${t.covered} of ${t.test_quarters.length}`, Object.assign(document.createElement('small'), {textContent: `target 70–90%; routine ${r.covered} of ${r.test_quarters.length}`}))
    q('qrMonthly').textContent = m(r.monthly_reference_php)
    q('qrFinding').textContent = `Plan ${next} for ${m(t.next.low_php)}–${m(t.next.high_php)} of sales, including large orders (forecast ${m(t.next.point_php)}). The range is wide because large orders are hard to predict; in past tests actual sales landed inside it in ${t.covered} of ${t.test_quarters.length} quarters.`
    const tb = q<HTMLTableElement>('qrTable'); tb.replaceChildren()
    const cols = ['Quarter', 'All sales: forecast', 'All sales: 80% range', 'All sales: actual', 'Routine: forecast', 'Routine: 80% range', 'Routine: actual']
    const h = tb.createTHead().insertRow(); cols.forEach((l, i) => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', i > 0); h.append(th) })
    const body = tb.createTBody(), cell = (x?: TestQuarter) => x ? [m(x.forecast), `${m(x.low)}–${m(x.high)}`, `${m(x.actual)}${x.covered ? '' : ' (outside)'}`] : ['–', '–', '–']
    for (const tq of t.test_quarters) { const rq = r.test_quarters.find(x => x.quarter === tq.quarter); const row = body.insertRow()
      ;[quarterName(tq.quarter), ...cell(tq), ...cell(rq)].forEach((v, i) => { const td = row.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) }) }
    const nx = body.insertRow(); [`${next} (next)`, m(t.next.point_php), `${m(t.next.low_php)}–${m(t.next.high_php)}`, 'not yet', m(r.next.point_php), `${m(r.next.low_php)}–${m(r.next.high_php)}`, 'not yet']
      .forEach((v, i) => { const td = nx.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) })
    drawChart()
    q('qrNote').textContent = `${d.notes.method} ${d.notes.evidence} ${d.notes.limits}`
    q('qrStatus').textContent = `Live data · sales through ${d.latest_period} · recomputed from Gold and matches the registered test`
  }
  q<HTMLSelectElement>('qrSeries').addEventListener('change', drawChart)
  const load = () => {
    const el = q('qrStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold (can take up to a minute)…'
    getJson<QuarterlyRange>('/api/sales/quarterly-range', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = 'Quarterly range unavailable. Reopen the page to retry; no substitute values were used.' })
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
