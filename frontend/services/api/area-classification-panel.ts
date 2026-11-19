import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type Year = {year: number; net_php: number; province_known_pct: number; quezon_pct: number; government_hospital_pct: number; unresolved_pct: number
  provinces: Record<string, number>; buyers: Record<string, number>}
type AreaClassification = {source: {total_php: number}; years: Year[]; provinces_all_years: {province: string; net_php: number; share_pct: number}[]
  province_known_pct: number; notes: {basis: string; scope: string}}

const pct = (v: number | null | undefined, d = 0) => v === null || v === undefined || !Number.isFinite(v) ? '–' : v.toFixed(d) + '%'
const mPeso = (v: number) => '₱' + (v / 1e6).toFixed(1) + 'M'
const BUYERS: Record<string, string> = {government: 'Government (Quezon)', hospital: 'Hospital (Quezon)', private_accounts: 'Private accounts', business_line: 'Business lines (no place stated)',
  house_accounts: 'Office / house accounts', business_line_ppe: 'PPE and infection control line', business_line_supplies: 'Medical supplies and equipment line', hospital_pharmacy: 'Hospital pharmacy channel',
  internal_adjustment: 'Internal adjustments', unresolved: 'Unresolved'}
const STYLE = `.ac-panel .ac-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .ac-panel dt{font-size:12px;color:var(--text-secondary)}.ac-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .ac-panel .ac-scroll{overflow:auto;max-width:100%}.ac-panel th,.ac-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`

/** Area Prioritization lead card: delivery geography by year from the decision-021 classification. */
export function installAreaClassificationPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-territory')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card ac-panel'; panel.id = 'acWhere'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Where sales are delivered</h2>
    <p id="acStatus" role="status">Open Area Prioritization to load delivery areas.</p>
    <p id="acFinding" class="analytical-finding"></p>
    <dl class="ac-metrics"><div><dt>Quezon, latest year</dt><dd id="acQuezon">–</dd></div><div><dt>Government and hospital</dt><dd id="acGovHosp">–</dd></div>
      <div><dt>Province known, all years</dt><dd id="acKnown">–</dd></div><div><dt>No place stated</dt><dd id="acUnresolved">–</dd></div></dl>
    <div style="position:relative;height:260px"><canvas id="acChart" role="img" aria-label="Share of sales by delivery area, by year"></canvas></div>
    <div class="ac-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Sales by year and delivery area"><table id="acTable" class="product-table"></table></div>
    <div class="ac-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Sales by buyer type, all years"><table id="acBuyers" class="product-table"></table></div>
    <p class="chart-subtitle" id="acNote"></p>`
  const lead = page.querySelector(':scope > .analytics-output-hub')
  if (lead) lead.after(panel); else page.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null

  const render = (d: AreaClassification) => {
    const ys = d.years, last = ys.at(-1)!, first = ys[0]
    q('acQuezon').textContent = pct(last.quezon_pct); q('acGovHosp').textContent = pct(last.government_hospital_pct)
    q('acKnown').textContent = pct(d.province_known_pct, 1); q('acUnresolved').textContent = pct(100 - d.province_known_pct, 1)
    q('acFinding').textContent = `Quezon Province received ${pct(last.quezon_pct)} of ${last.year} sales, up from ${pct(first.quezon_pct)} in ${first.year}, almost all through government and hospital buyers.`
    const others = (y: Year) => 100 - y.quezon_pct - y.unresolved_pct
    chart?.destroy()
    chart = new Chart(q<HTMLCanvasElement>('acChart'), {type: 'bar', data: {labels: ys.map(y => String(y.year)), datasets: [
      {label: 'Quezon', data: ys.map(y => y.quezon_pct), backgroundColor: '#1E3A5F', stack: 's'},
      {label: 'Other provinces', data: ys.map(others), backgroundColor: '#8FA9C8', stack: 's'},
      {label: 'No place stated', data: ys.map(y => y.unresolved_pct), backgroundColor: '#CBD5E1', stack: 's'}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'bottom'}, tooltip: {callbacks: {label: c => `${c.dataset.label}: ${pct(Number(c.raw), 1)}`}}},
        scales: {x: {stacked: true}, y: {stacked: true, max: 100, ticks: {callback: v => v + '%'}}}}})
    const provinces = d.provinces_all_years.map(p => p.province)
    const tb = q<HTMLTableElement>('acTable'); tb.replaceChildren()
    const h = tb.createTHead().insertRow(); for (const l of ['Year', 'Sales', ...provinces]) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', l !== 'Year'); h.append(th) }
    const b = tb.createTBody(); for (const y of ys) { const r = b.insertRow(); [String(y.year), mPeso(y.net_php), ...provinces.map(p => pct(100 * (y.provinces[p] ?? 0) / y.net_php, 1))]
      .forEach((v, i) => { const td = r.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) }) }
    const buyers: Record<string, number> = {}; for (const y of ys) for (const [k, v] of Object.entries(y.buyers)) buyers[k] = (buyers[k] ?? 0) + v
    const tb2 = q<HTMLTableElement>('acBuyers'); tb2.replaceChildren()
    const h2 = tb2.createTHead().insertRow(); for (const l of ['Buyer type, 2017–2026', 'Sales', 'Share']) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', l !== 'Buyer type, 2017–2026'); h2.append(th) }
    const b2 = tb2.createTBody(); for (const [k, v] of Object.entries(buyers).sort((a, c) => c[1] - a[1])) { const r = b2.insertRow(); [BUYERS[k] ?? k, mPeso(v), pct(100 * v / d.source.total_php, 1)]
      .forEach((x, i) => { const td = r.insertCell(); td.textContent = x; td.classList.toggle('num', i > 0) }) }
    q('acNote').textContent = `${d.notes.basis} ${d.notes.scope}`
    q('acStatus').textContent = `Live data · ${first.year}–${last.year} · classification of 18 Nov 2026 (decision 021)`
  }
  const load = () => {
    const el = q('acStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<AreaClassification>('/api/sales/area-classification', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = 'Delivery areas unavailable. Reopen the page to retry; no substitute values were used.' })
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
