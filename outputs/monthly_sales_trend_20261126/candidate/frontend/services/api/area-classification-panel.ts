import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type Year = {year: number; net_php: number; quezon_pct: number | null; government_hospital_pct: number | null; unresolved_pct: number | null;
  provinces: Record<string, number>; buyers: Record<string, number>}
type AreaClassification = {source: {total_php: number; view: string; decision: string}; years: Year[];
  provinces_all_years: {province: string}[]; province_known_pct: number | null; notes: {basis: string; scope: string}}

const isShare = (value: number | null): value is number => value !== null && Number.isFinite(value)
const pct = (value: number | null, digits = 1) => isShare(value) ? `${value.toFixed(digits)}%` : '–'
const peso = new Intl.NumberFormat('en-PH', {style: 'currency', currency: 'PHP'})
const BUYERS: Record<string, string> = {government: 'Government (Quezon)', hospital: 'Hospital (Quezon)', private_accounts: 'Private accounts', business_line: 'Business lines (no place stated)',
  house_accounts: 'Office / house accounts', business_line_ppe: 'PPE and infection control line', business_line_supplies: 'Medical supplies and equipment line', hospital_pharmacy: 'Hospital pharmacy channel',
  internal_adjustment: 'Internal adjustments', unresolved: 'Unresolved'}
const STYLE = `.ac-panel .ac-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .ac-panel dt{font-size:12px;color:var(--text-secondary)}.ac-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .ac-panel .ac-scroll{overflow:auto;max-width:100%}.ac-panel th,.ac-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`

/** Area Prioritization lead card: recorded itemized net sales by classified delivery province. */
export function installAreaClassificationPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-territory')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card ac-panel'; panel.id = 'acWhere'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Share of sales by province</h2>
    <p id="acStatus" role="status">Open Area Prioritization to load delivery areas.</p>
    <div id="acResult" hidden><p id="acCoverageContext" class="area-coverage-note" data-summary-keep>Province assignments include interpreted labels. They differ from confirmed delivery areas.</p>
    <p id="acFinding" class="analytical-finding"></p>
    <dl class="ac-metrics"><div><dt id="acQuezonLabel">Quezon</dt><dd id="acQuezon">–</dd></div><div id="acBuyerMetric"><dt id="acGovHospLabel">Government and hospital</dt><dd id="acGovHosp">–</dd></div>
      <div><dt>Province assigned</dt><dd id="acKnown">–</dd><small class="ac-period"></small></div><div><dt>Province unknown</dt><dd id="acUnresolved">–</dd><small class="ac-period"></small></div></dl>
    <div id="acPlot" style="position:relative;height:260px" hidden><canvas id="acChart" role="img" aria-label="Share of recorded net sales by delivery province and year"></canvas></div>
    <details class="summary-layout-details" id="acWhereDetails"><summary>Details</summary>
    <div class="ac-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Sales by year and delivery area"><table id="acTable" class="product-table"></table></div>
    <div class="ac-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Sales by buyer type, all years"><table id="acBuyers" class="product-table"></table></div>
    <p class="chart-subtitle" id="acNote"></p></details></div>`
  const lead = page.querySelector(':scope > .analytics-output-hub')
  if (lead) lead.after(panel); else page.prepend(panel)
  panel.querySelector('#acWhereDetails')?.append(panel.querySelector('#acBuyerMetric')!)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null

  const render = (d: AreaClassification) => {
    const years = d.years
    const last = years.at(-1)
    if (!last) throw new Error('No delivery classification years')
    const first = years[0]
    const period = first.year === last.year ? String(last.year) : `${first.year}–${last.year}`
    const version = d.source.view?.match(/_v\d+$/)?.[0].slice(1)
    const identity = [version && `Area mapping ${version}`, d.source.decision && `Decision ${d.source.decision}`].filter(Boolean).join(' · ')
    q('acQuezonLabel').textContent = `Quezon, ${last.year}`
    panel.querySelectorAll('.ac-period').forEach(el => { el.textContent = `All years · ${period}` })
    q('acGovHospLabel').textContent = `Government and hospital, ${last.year}`
    q('acQuezon').textContent = pct(last.quezon_pct)
    q('acGovHosp').textContent = pct(last.government_hospital_pct)
    q('acKnown').textContent = pct(d.province_known_pct)
    q('acUnresolved').textContent = pct(isShare(d.province_known_pct) ? 100 - d.province_known_pct : null)
    q('acFinding').textContent = isShare(last.quezon_pct)
      ? `Quezon accounted for ${pct(last.quezon_pct)} of recorded net sales in ${last.year}.`
      : `The ${last.year} province shares are unavailable.`
    const others = (year: Year) => isShare(year.quezon_pct) && isShare(year.unresolved_pct) ? 100 - year.quezon_pct - year.unresolved_pct : null
    chart?.destroy()
    q('acPlot').hidden = !years.some(y => isShare(y.quezon_pct))
    chart = new Chart(q<HTMLCanvasElement>('acChart'), {type: 'bar', data: {labels: years.map(y => String(y.year)), datasets: [
      {label: 'Quezon', data: years.map(y => isShare(y.quezon_pct) ? y.quezon_pct : null), backgroundColor: '#1E3A5F', stack: 's'},
      {label: 'Other provinces', data: years.map(others), backgroundColor: '#8FA9C8', stack: 's'},
      {label: 'Province unknown', data: years.map(y => isShare(y.unresolved_pct) ? y.unresolved_pct : null), backgroundColor: '#CBD5E1', stack: 's'}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'bottom'}, tooltip: {callbacks: {label: c => `${c.dataset.label}: ${pct(Number(c.raw), 1)}`}}},
        scales: {x: {stacked: true}, y: {stacked: true, suggestedMax: 100, ticks: {callback: v => v + '%'}}}}})
    const provinces = d.provinces_all_years.map(p => p.province)
    const tb = q<HTMLTableElement>('acTable'); tb.replaceChildren()
    const h = tb.createTHead().insertRow(); for (const l of ['Year', 'Net sales', ...provinces.map(p => p === 'Unresolved' ? 'Province unknown' : p)]) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', l !== 'Year'); h.append(th) }
    const b = tb.createTBody(); for (const y of years) { const r = b.insertRow(); [String(y.year), peso.format(y.net_php), ...provinces.map(p => pct(100 * (y.provinces[p] ?? 0) / y.net_php))]
      .forEach((v, i) => { const td = r.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) }) }
    const buyers: Record<string, number> = {}; for (const y of years) for (const [k, v] of Object.entries(y.buyers)) buyers[k] = (buyers[k] ?? 0) + v
    const tb2 = q<HTMLTableElement>('acBuyers'); tb2.replaceChildren()
    const h2 = tb2.createTHead().insertRow(); for (const [i, label] of [`Buyer type, ${period}`, 'Net sales', 'Share'].entries()) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = label; th.classList.toggle('num', i > 0); h2.append(th) }
    const b2 = tb2.createTBody(); for (const [k, v] of Object.entries(buyers).sort((a, c) => c[1] - a[1])) { const r = b2.insertRow(); [BUYERS[k] ?? k, peso.format(v), pct(100 * v / d.source.total_php)]
      .forEach((x, i) => { const td = r.insertCell(); td.textContent = x; td.classList.toggle('num', i > 0) }) }
    q('acNote').textContent = `${identity}. ${d.notes.basis} ${d.notes.scope} Province unknown includes region-only records. Signed adjustments can put shares outside 0%–100%. Latest year reflects available records.`
    q('acStatus').textContent = `Recorded sales · ${period}`
    q('acResult').hidden = false
    chart?.resize()
  }
  const load = () => {
    const el = q('acStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<AreaClassification>('/api/sales/area-classification', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => {
        if (disposed || controller.signal.aborted) return
        q('acResult').hidden = true
        el.textContent = 'Delivery areas unavailable. Reopen the page to retry.'
      })
      .finally(() => { delete el.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'territory') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
