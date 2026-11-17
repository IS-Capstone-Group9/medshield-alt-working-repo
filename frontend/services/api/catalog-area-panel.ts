import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type AreaProduct = {rank: number; product: string; therapeutic_category: string | null; net_php: number; share_pct: number | null; margin_pct: number | null}
type AreaProducts = {source: {dataset_id: string; fact_version: number}; years: {year: number; areas: {area: string; net_php: number; share_pct: number; products: AreaProduct[]}[]}[]; notes: {areas: string}}
type Cell = string | number | null | (number | null)[]
type Catalog = {source: {dataset_id: string; fact_version: number; total_php: number}; years: number[]
  summary: {labels: number; by_activity: Record<string, {labels: number; net_php: number}>; by_mapping: Record<string, {labels: number; net_php: number}>}
  columns: string[]; rows: Cell[][]; notes: {labels: string; category: string}}

const peso = (v: number | null | undefined) => v === null || v === undefined || !Number.isFinite(v) ? '–' : '₱' + Math.round(v).toLocaleString('en-PH')
const pct = (v: number | null | undefined, d = 0) => v === null || v === undefined || !Number.isFinite(v) ? '–' : v.toFixed(d) + '%'
const title = (s: string | null) => s ? s.replace(/_/g, ' ').toLowerCase().replace(/^./, c => c.toUpperCase()) : '–'
const ACTIVITY: Record<string, string> = {ACTIVE_2026: 'Sold before and in 2026', NEW_IN_2026: 'New in 2026', LAST_SOLD_2025: 'Last sold 2025', NOT_SOLD_SINCE_2024_OR_EARLIER: 'Not sold since 2024 or earlier'}
const PAGE = 50
const STYLE = `.ca-panel{min-width:0}.ca-panel .ca-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:var(--space-3);margin:var(--space-3) 0}
  .ca-panel dt{font-size:12px;color:var(--text-secondary)}.ca-panel dd{margin:var(--space-1) 0;font-size:20px;font-weight:600}
  .ca-panel .ca-scroll{overflow:auto;max-width:100%;margin:var(--space-3) 0}.ca-panel th,.ca-panel td{padding:var(--space-2) var(--space-3);font-size:12px;white-space:nowrap}
  .ca-panel td:first-child,.ca-panel th:first-child{white-space:normal;overflow-wrap:anywhere;min-width:140px}.ca-panel p{margin:var(--space-2) 0;line-height:1.5}
  .ca-panel .ca-controls{display:flex;flex-wrap:wrap;gap:var(--space-3);align-items:center;margin:var(--space-2) 0}.ca-panel select,.ca-panel input{min-height:32px;max-width:100%}`

function table(el: HTMLTableElement, head: [string, boolean][], rows: (string | number)[][]) {
  el.replaceChildren()
  const tr = el.createTHead().insertRow()
  for (const [label, numeric] of head) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = label; th.classList.toggle('num', numeric); tr.append(th) }
  const body = el.createTBody()
  for (const row of rows) { const r = body.insertRow(); row.forEach((v, i) => { const td = r.insertCell(); td.textContent = String(v); td.classList.toggle('num', head[i]?.[1] ?? false) }) }
}
const scroll = (id: string, label: string) => `<div class="ca-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="${label}"><table id="${id}" class="product-table"></table></div>`
function section(id: string, heading: string, html: string) {
  const panel = document.createElement('section'); panel.className = 'chart-card ca-panel'; panel.id = id; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">${heading}</h2>${html}`; return panel
}

/**
 * Products page: top products in each area per year, and the 2017–2026 catalog review (one row per source label).
 * Both read candidate Databricks views through the gateway, reconciled to pinned Gold; explicit unavailable state on failure.
 */
export function installCatalogAreaPanels(root: HTMLElement) {
  const products = root.querySelector<HTMLElement>('#page-products')
  if (!products) return () => {}
  const area = section('caAreaProducts', 'Top products in each area', `
    <p id="caAreaStatus" role="status">Open Products to load products by area.</p>
    <p id="caAreaSummary" class="analytical-finding" data-summary-keep></p>
    <div class="ca-controls" data-summary-keep><label for="caYear">Year</label><select id="caYear"></select><label for="caArea">Area</label><select id="caArea"></select></div>
    <div style="position:relative;height:300px"><canvas id="caAreaChart" role="img" aria-label="Top products in the selected area by sales"></canvas></div>
    ${scroll('caAreaTable', 'Top products in the selected area and year')}
    <p class="chart-subtitle" id="caAreaNote"></p>`)
  const catalog = section('caCatalog', 'Product catalog review, 2017–2026', `
    <p id="caCatalogStatus" role="status">Open Products to load the catalog review.</p>
    <dl class="ca-metrics"><div><dt>Product labels</dt><dd id="caLabels">–</dd></div><div><dt>New in 2026</dt><dd id="caNew">–</dd></div>
      <div><dt>Not sold since 2024 or earlier</dt><dd id="caLapsed">–</dd></div><div><dt>With a product group</dt><dd id="caMapped">–</dd></div></dl>
    <div class="ca-controls"><label for="caSearch">Search</label><input id="caSearch" type="search" autocomplete="off" placeholder="Product name">
      <label for="caActivity">Status</label><select id="caActivity"><option value="">All</option>${Object.entries(ACTIVITY).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
    <p id="caCount" aria-live="polite"></p>${scroll('caCatalogTable', 'Product catalog review')}
    <div class="ca-controls"><button type="button" id="caMore" class="btn btn-secondary">Show more</button></div>
    <p class="chart-subtitle" id="caCatalogNote"></p>`)
  products.append(area, catalog)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!
  const controller = new AbortController(); let chart: Chart | null = null, disposed = false, areaData: AreaProducts | null = null, cat: Catalog | null = null, shown = PAGE

  const renderArea = () => {
    if (!areaData) return
    const y = areaData.years.find(v => v.year === Number(q<HTMLSelectElement>('caYear').value)), areaSel = q<HTMLSelectElement>('caArea')
    const keep = areaSel.value; areaSel.replaceChildren(...(y?.areas ?? []).map(a => new Option(`${title(a.area)} (${pct(a.share_pct)})`, a.area)))
    if (y?.areas.some(a => a.area === keep)) areaSel.value = keep
    const a = y?.areas.find(v => v.area === areaSel.value)
    const lead = a?.products[0], top3 = (a?.products ?? []).slice(0, 3).reduce((n, p) => n + (p.share_pct ?? 0), 0)
    q('caAreaSummary').textContent = a ? `${title(a.area)} bought ${peso(a.net_php)} in ${y!.year} (${pct(a.share_pct)} of all sales).${lead ? ` ${lead.product} led with ${pct(lead.share_pct)}; the top three made up ${pct(top3)}.` : ''}` : 'No area holds 1% or more of this year.'
    chart?.destroy()
    const ps = a?.products ?? []
    chart = new Chart(q<HTMLCanvasElement>('caAreaChart'), {type: 'bar', data: {labels: ps.map(p => p.product.length > 28 ? p.product.slice(0, 26) + '…' : p.product),
      datasets: [{label: 'Sales', data: ps.map(p => p.net_php), backgroundColor: '#1E3A5F'}]},
      options: {indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {display: false},
        tooltip: {callbacks: {title: items => ps[items[0].dataIndex].product, label: c => `${peso(Number(c.raw))} · ${pct(ps[c.dataIndex].share_pct, 1)} of area · margin ${pct(ps[c.dataIndex].margin_pct)}`}}},
        scales: {x: {ticks: {callback: v => peso(Number(v))}}}}})
    table(q<HTMLTableElement>('caAreaTable'), [['Product (source label)', false], ['Rank', true], ['Sales', true], ['Share of area', true], ['Margin', true], ['Product group', false]],
      (a?.products ?? []).map(p => [p.product, p.rank, peso(p.net_php), pct(p.share_pct, 1), pct(p.margin_pct), title(p.therapeutic_category === 'NOT_CLASSIFIED' ? null : p.therapeutic_category)]))
  }
  const renderCatalog = () => {
    if (!cat) return
    const c = (k: string) => cat!.columns.indexOf(k), term = q<HTMLInputElement>('caSearch').value.trim().toUpperCase(), act = q<HTMLSelectElement>('caActivity').value
    const rows = cat.rows.filter(r => (!term || String(r[c('product')]).includes(term))
      && (!act || (act === 'NOT_SOLD_SINCE_2024_OR_EARLIER' ? String(r[c('activity')]).startsWith('NOT_SOLD_SINCE_') : r[c('activity')] === act)))
    const recent = cat.years.slice(-4)
    table(q<HTMLTableElement>('caCatalogTable'), [['Product (source label)', false], ['First sold', false], ['Last sold', false], ['Years', true], ['Sales 2017–2026', true], ['Margin', true],
      ...recent.map(y => [`Sales ${y}`, true] as [string, boolean]), ['Main area', false], ['Product group', false], ['Status', false]],
      rows.slice(0, shown).map(r => { const by = r[c('by_year')] as (number | null)[], tc = r[c('therapeutic_category')] as string | null
        return [String(r[c('product')]), String(r[c('first_sold')] ?? '–'), String(r[c('last_sold')] ?? '–'), Number(r[c('years_active')]), peso(r[c('net_php')] as number), pct(r[c('margin_pct')] as number | null),
          ...recent.map(y => peso(by[cat!.years.indexOf(y)])), title(r[c('main_area')] as string | null), title(tc === 'NOT_CLASSIFIED' ? null : tc),
          ACTIVITY[String(r[c('activity')])] ?? 'Not sold since ' + String(r[c('activity')]).slice(-4)] }))
    q('caCount').textContent = `Showing ${Math.min(shown, rows.length).toLocaleString()} of ${rows.length.toLocaleString()} labels, largest sales first.`
    q('caMore').style.display = shown >= rows.length ? 'none' : ''
  }
  const renderAreaData = (d: AreaProducts) => {
    areaData = d; const sel = q<HTMLSelectElement>('caYear'); sel.replaceChildren(...[...d.years].reverse().map(y => new Option(String(y.year), String(y.year))))
    renderArea(); q('caAreaNote').textContent = d.notes.areas
    q('caAreaStatus').textContent = `Live from Gold · dataset ${d.source.dataset_id.slice(0, 12)}… v${d.source.fact_version} · candidate view. Description only; nothing here authorizes a purchase.`
  }
  const renderCatalogData = (d: Catalog) => {
    cat = d; const s = d.summary, lapsed = s.by_activity.NOT_SOLD_SINCE_2024_OR_EARLIER, mapped = s.by_mapping.FAMILY_AND_CATEGORY
    q('caLabels').textContent = s.labels.toLocaleString(); q('caNew').textContent = (s.by_activity.NEW_IN_2026?.labels ?? 0).toLocaleString()
    q('caLapsed').textContent = (lapsed?.labels ?? 0).toLocaleString(); q('caMapped').textContent = `${(mapped?.labels ?? 0).toLocaleString()} (${pct(100 * (mapped?.net_php ?? 0) / d.source.total_php)} of sales)`
    q('caCatalogNote').textContent = `${d.notes.labels} ${d.notes.category}`; renderCatalog()
    q('caCatalogStatus').textContent = `Live from Gold · dataset ${d.source.dataset_id.slice(0, 12)}… v${d.source.fact_version} · ${peso(d.source.total_php)} recorded net, 2017–2026 (2026 is January–September).`
  }
  const loader = <T,>(statusId: string, url: string, render: (d: T) => void, label: string) => () => {
    const el = q(statusId); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<T>(url, {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = `${label} unavailable. Reopen the page to retry; no substitute values were used.` })
      .finally(() => { delete el.dataset.loading })
  }
  const loadArea = loader<AreaProducts>('caAreaStatus', '/api/sales/area-products', renderAreaData, 'Products by area')
  const loadCatalog = loader<Catalog>('caCatalogStatus', '/api/sales/catalog-review', renderCatalogData, 'Catalog review')
  const reset = () => { shown = PAGE; renderCatalog() }
  q('caYear').addEventListener('change', renderArea); q('caArea').addEventListener('change', renderArea)
  q('caSearch').addEventListener('input', reset); q('caActivity').addEventListener('change', reset)
  q('caMore').addEventListener('click', () => { shown += PAGE; renderCatalog() })
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'products') { loadArea(); loadCatalog() }
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (products.classList.contains('active')) { loadArea(); loadCatalog() }
  return () => { disposed = true; controller.abort(); chart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); area.remove(); catalog.remove() }
}
