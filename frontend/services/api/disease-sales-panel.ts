import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type Month = {period: string; cases: number; sales_php: number | null}
type Group = {disease_group: string; categories: string[]; months: Month[]; correlation: number | null; months_compared: number; peak_case_month: number | null; peak_sales_month: number | null}
type DiseaseSales = {source: {regions: string}; window: {correlationFrom: number; correlationTo: number}; groups: Group[]; notes: {reading: string; mapping: string}}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const peso = (v: number | null) => v === null || !Number.isFinite(v) ? 'No sales record' : '₱' + Math.round(v).toLocaleString('en-PH')
const cat = (s: string) => s.replace(/_/g, ' ').toLowerCase()
const strength = (r: number | null) => r === null ? 'cannot be measured' : Math.abs(r) < 0.3 ? 'weak' : Math.abs(r) < 0.5 ? 'moderate' : 'strong'
const STYLE = `.ds-panel{min-width:0}.ds-panel .ds-controls{display:flex;flex-wrap:wrap;gap:var(--space-3,12px);align-items:center;margin:var(--space-2,8px) 0}.ds-panel select{min-height:32px}
  .ds-panel .ds-scroll{overflow:auto;max-width:100%;max-height:360px;margin:var(--space-3,12px) 0}.ds-panel th,.ds-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}
  .ds-panel .ds-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .ds-panel dt{font-size:12px;color:var(--text-secondary)}.ds-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}`

/** External context: monthly DOH cases beside sales of the matching product groups. Context only (decision 017). */
export function installDiseaseSalesPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-weather-validation')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card ds-panel'; panel.id = 'dsDiseaseSales'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Disease cases beside sales</h2>
    <p id="dsStatus" role="status">Open this page to load disease and sales context.</p>
    <p id="dsFinding" class="analytical-finding" data-summary-keep></p>
    <div class="ds-controls" data-summary-keep><label for="dsGroup">Disease</label><select id="dsGroup"></select></div>
    <dl class="ds-metrics"><div><dt>Cases usually peak in</dt><dd id="dsPeakCases">–</dd></div><div><dt>Matching sales usually peak in</dt><dd id="dsPeakSales">–</dd></div>
      <div><dt>Month-to-month link</dt><dd id="dsLink">–</dd></div></dl>
    <div style="position:relative;height:300px"><canvas id="dsChart" role="img" aria-label="Monthly disease cases and matching product sales"></canvas></div>
    <div class="ds-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Monthly cases and sales"><table id="dsTable" class="product-table"></table></div>
    <p class="chart-subtitle" id="dsNote"></p>`
  page.append(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, data: DiseaseSales | null = null, chart: Chart | null = null

  const render = () => {
    const g = data?.groups.find(x => x.disease_group === q<HTMLSelectElement>('dsGroup').value); if (!g || !data) return
    const w = data.window, month = (m: number | null) => m === null ? '–' : MONTHS[m - 1]
    q('dsPeakCases').textContent = month(g.peak_case_month); q('dsPeakSales').textContent = month(g.peak_sales_month)
    q('dsLink').textContent = `${strength(g.correlation)} (r = ${g.correlation === null ? '–' : g.correlation.toFixed(2)})`
    q('dsFinding').textContent = `${g.disease_group} cases in ${data.source.regions.split(' (')[0]} usually peak in ${month(g.peak_case_month)}, while sales of ${g.categories.map(cat).join(' and ')} usually peak in ${month(g.peak_sales_month)}. `
      + `Month to month the two move together ${strength(g.correlation) === 'weak' ? 'only weakly' : strength(g.correlation)} (${w.correlationFrom}–${w.correlationTo}, ${g.months_compared} months), so cases are planning context, not a sales signal.`
    chart?.destroy()
    chart = new Chart(q<HTMLCanvasElement>('dsChart'), {type: 'line', data: {labels: g.months.map(m => m.period), datasets: [
      {label: 'Cases', data: g.months.map(m => m.cases), borderColor: '#B45309', backgroundColor: '#B45309', yAxisID: 'cases', pointRadius: 0, borderWidth: 2},
      {label: 'Sales of matching products', data: g.months.map(m => m.sales_php), borderColor: '#1E3A5F', backgroundColor: '#1E3A5F', yAxisID: 'sales', pointRadius: 0, borderWidth: 2, spanGaps: false}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false, interaction: {mode: 'index', intersect: false}, plugins: {legend: {position: 'bottom'},
        tooltip: {callbacks: {label: c => c.dataset.yAxisID === 'sales' ? `Sales: ${peso(c.raw as number | null)}` : `Cases: ${Number(c.raw).toLocaleString()}`}}},
        scales: {x: {ticks: {maxTicksLimit: 10}}, cases: {position: 'left', title: {display: true, text: 'Cases'}},
          sales: {position: 'right', grid: {drawOnChartArea: false}, title: {display: true, text: 'Sales (₱)'}, ticks: {callback: v => '₱' + (Number(v) / 1e6).toFixed(1) + 'M'}}}}})
    const t = q<HTMLTableElement>('dsTable'); t.replaceChildren()
    const h = t.createTHead().insertRow(); for (const [l, n] of [['Month', false], ['Cases', true], ['Sales of matching products', true]] as const) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', n); h.append(th) }
    const b = t.createTBody(); for (const m of [...g.months].reverse()) { const r = b.insertRow(); [m.period, m.cases.toLocaleString(), peso(m.sales_php)].forEach((v, i) => { const td = r.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) }) }
  }
  q('dsGroup').addEventListener('change', render)
  const load = () => {
    const el = q('dsStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<DiseaseSales>('/api/sales/disease-sales', {signal: controller.signal}).then(d => {
      if (disposed) return; data = d
      const sel = q<HTMLSelectElement>('dsGroup'); sel.replaceChildren(...d.groups.map(g => new Option(g.disease_group, g.disease_group)))
      if (d.groups.some(g => g.disease_group === 'Dengue')) sel.value = 'Dengue'
      render(); q('dsNote').textContent = `${d.notes.reading} ${d.notes.mapping}`
      el.textContent = `Live from Gold · DOH monthly cases, ${d.source.regions.split(' (')[0]} · candidate view. Description only; nothing here authorizes a purchase.`; el.dataset.loaded = 'true'
    }).catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = 'Disease and sales context unavailable. Reopen the page to retry; no substitute values were used.' })
      .finally(() => { delete el.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'weather-validation') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
