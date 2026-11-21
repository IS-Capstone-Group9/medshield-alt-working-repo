import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type AreaProduct = {rank: number; product: string; therapeutic_category: string | null; net_php: number; share_pct: number | null; margin_pct: number | null}
type AreaProducts = {source: {dataset_id: string; fact_version: number}; years: {year: number; areas: {area: string; net_php: number; share_pct: number; products: AreaProduct[]}[]}[]; notes: {areas: string}}
type Cell = string | number | null | (number | null)[]
type Catalog = {source: {dataset_id: string; fact_version: number; total_php: number}; years: number[]
  summary: {labels: number; by_activity: Record<string, {labels: number; net_php: number}>; by_mapping: Record<string, {labels: number; net_php: number}>}
  columns: string[]; rows: Cell[][]; notes: {labels: string; category: string; pricelist?: string}}

const peso = (v: number | null | undefined) => v === null || v === undefined || !Number.isFinite(v) ? '–' : '₱' + Math.round(v).toLocaleString('en-PH')
const pct = (v: number | null | undefined, d = 0) => v === null || v === undefined || !Number.isFinite(v) ? '–' : v.toFixed(d) + '%'
const title = (s: string | null) => s ? s.replace(/_/g, ' ').toLowerCase().replace(/^./, c => c.toUpperCase()) : '–'
// Government is a buyer group, not a place: say so wherever an area name is shown.
const areaName = (s: string | null) => s && /government/i.test(s) ? 'Government (buyer group)' : title(s)
const ACTIVITY: Record<string, string> = {ACTIVE_2026: 'Sold before and in 2026', NEW_IN_2026: 'New in 2026', LAST_SOLD_2025: 'Last sold 2025', NOT_SOLD_SINCE_2024_OR_EARLIER: 'Not sold since 2024 or earlier'}
const mPeso = (v: number) => Math.abs(v) >= 1e6 ? '₱' + (v / 1e6).toFixed(1) + 'M' : peso(v)
const STYLE = `.ca-panel{min-width:0}.ca-panel .ca-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:var(--space-3);margin:var(--space-3) 0}
  .ca-panel dt{font-size:12px;color:var(--text-secondary)}.ca-panel dd{margin:var(--space-1) 0;font-size:20px;font-weight:600}
  .ca-panel .ca-scroll{overflow:auto;max-width:100%;margin:var(--space-3) 0}.ca-panel th,.ca-panel td{padding:var(--space-2) var(--space-3);font-size:12px;white-space:nowrap}
  .ca-panel td:first-child,.ca-panel th:first-child{white-space:normal;overflow-wrap:anywhere;min-width:140px}.ca-panel p{margin:var(--space-2) 0;line-height:1.5}
  .ca-panel .ca-controls:not([hidden]){display:flex;flex-wrap:wrap;gap:var(--space-3);align-items:center;margin:var(--space-2) 0}.ca-panel select,.ca-panel input{min-height:32px;max-width:100%}`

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
    <div id="caAreaControls" class="ca-controls" data-summary-keep hidden><label for="caYear">Year</label><select id="caYear"></select><label for="caArea">Area</label><select id="caArea"></select></div>
    <div id="caAreaPlot" style="position:relative;height:300px" hidden><canvas id="caAreaChart" role="img" aria-label="Top products in the selected area by sales"></canvas></div>
    ${scroll('caAreaTable', 'Top products in the selected area and year')}
    <p class="chart-subtitle" id="caAreaNote"></p>`)
  const catalog = section('caCatalog', 'Product catalog, 2017–2026', `
    <p id="caCatalogStatus" role="status">Open Products to load the catalog review.</p>
    <dl class="ca-metrics"><div><dt>Product names</dt><dd id="caLabels">–</dd></div><div><dt>New in 2026</dt><dd id="caNew">–</dd></div>
      <div><dt>Not sold since 2024</dt><dd id="caLapsed">–</dd></div><div><dt>Grouped</dt><dd id="caMapped">–</dd></div></dl>
    <div class="ca-controls" data-summary-keep><button type="button" id="caDownload" class="btn btn-secondary" disabled>Download full list (CSV)</button></div>
    <p class="chart-subtitle" id="caCatalogNote"></p>`)
  const productDetails = (panel: HTMLElement, label: string) => {
    const details = document.createElement('details')
    details.id = panel.id + 'Context'
    details.className = 'dashboard-supporting-evidence'
    const summary = document.createElement('summary')
    summary.textContent = label
    details.append(summary, panel)
    products.append(details)
    return details
  }
  const areaDetails = productDetails(area, 'Products by area')
  const catalogDetails = productDetails(catalog, 'Product catalog and download')
  const q = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!
  const controller = new AbortController(); let chart: Chart | null = null, disposed = false, areaData: AreaProducts | null = null, cat: Catalog | null = null

  const renderArea = () => {
    if (!areaData) return
    const y = areaData.years.find(v => v.year === Number(q<HTMLSelectElement>('caYear').value)), areaSel = q<HTMLSelectElement>('caArea')
    const keep = areaSel.value; areaSel.replaceChildren(...(y?.areas ?? []).map(a => new Option(`${areaName(a.area)} (${pct(a.share_pct)})`, a.area)))
    if (y?.areas.some(a => a.area === keep)) areaSel.value = keep
    const a = y?.areas.find(v => v.area === areaSel.value)
    const lead = a?.products[0], top3 = (a?.products ?? []).slice(0, 3).reduce((n, p) => n + (p.share_pct ?? 0), 0)
    q('caAreaSummary').textContent = a ? `${areaName(a.area)}: ${mPeso(a.net_php)} in ${y!.year} (${pct(a.share_pct)} of sales).${lead ? ` Top product: ${lead.product} (${pct(lead.share_pct)}).` : ''}` : 'No area has 1% or more of sales this year.'
    chart?.destroy()
    const ps = a?.products ?? []
    q('caAreaPlot').hidden = ps.length === 0
    chart = ps.length ? new Chart(q<HTMLCanvasElement>('caAreaChart'), {type: 'bar', data: {labels: ps.map(p => p.product.length > 28 ? p.product.slice(0, 26) + '…' : p.product),
      datasets: [{label: 'Sales', data: ps.map(p => p.net_php), backgroundColor: '#1E3A5F'}]},
      options: {indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {display: false},
        tooltip: {callbacks: {title: items => ps[items[0].dataIndex].product, label: c => `${peso(Number(c.raw))} · ${pct(ps[c.dataIndex].share_pct, 1)} of area · margin ${pct(ps[c.dataIndex].margin_pct)}`}}},
        scales: {x: {ticks: {callback: v => peso(Number(v))}}}}}) : null
    table(q<HTMLTableElement>('caAreaTable'), [['Product (source label)', false], ['Rank', true], ['Sales', true], ['Share of area', true], ['Margin', true], ['Product group', false]],
      (a?.products ?? []).map(p => [p.product, p.rank, peso(p.net_php), pct(p.share_pct, 1), pct(p.margin_pct), title(p.therapeutic_category === 'NOT_CLASSIFIED' ? null : p.therapeutic_category)]))
  }
  const csvCell = (v: unknown) => { const t = v === null || v === undefined ? '' : String(v); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t }
  const downloadCatalog = () => {
    if (!cat) return
    const c = (k: string) => cat!.columns.indexOf(k)
    const head = ['product', 'first_sold', 'last_sold', 'years_active', 'net_php_2017_2026', 'margin_pct', ...cat.years.map(y => `net_php_${y}`), 'main_area', 'product_group', 'status']
    const lines = cat.rows.map(r => [r[c('product')], r[c('first_sold')], r[c('last_sold')], r[c('years_active')], r[c('net_php')], r[c('margin_pct')], ...(r[c('by_year')] as (number | null)[]),
      r[c('main_area')], r[c('therapeutic_category')] === 'NOT_CLASSIFIED' ? '' : r[c('therapeutic_category')], ACTIVITY[String(r[c('activity')])] ?? 'Not sold since ' + String(r[c('activity')]).slice(-4)].map(csvCell).join(','))
    const url = URL.createObjectURL(new Blob(['\ufeff' + [head.join(','), ...lines].join('\r\n')], {type: 'text/csv;charset=utf-8'}))
    const a = Object.assign(document.createElement('a'), {href: url, download: 'medshield_product_catalog_2017_2026.csv'}); a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const renderAreaData = (d: AreaProducts) => {
    areaData = d; const sel = q<HTMLSelectElement>('caYear'); sel.replaceChildren(...[...d.years].reverse().map(y => new Option(String(y.year), String(y.year))))
    q('caAreaControls').hidden = d.years.length === 0
    renderArea(); q('caAreaNote').textContent = d.notes.areas
    q('caAreaStatus').textContent = 'Live data · top 10 products per area'
  }
  const renderCatalogData = (d: Catalog) => {
    cat = d; const s = d.summary, lapsed = s.by_activity.NOT_SOLD_SINCE_2024_OR_EARLIER, mapped = s.by_mapping.FAMILY_AND_CATEGORY
    q('caLabels').textContent = s.labels.toLocaleString(); q('caNew').textContent = (s.by_activity.NEW_IN_2026?.labels ?? 0).toLocaleString()
    q('caLapsed').textContent = (lapsed?.labels ?? 0).toLocaleString(); q('caMapped').textContent = `${(mapped?.labels ?? 0).toLocaleString()} (${pct(100 * (mapped?.net_php ?? 0) / d.source.total_php)} of sales)`
    q('caCatalogNote').textContent = [d.notes.labels, d.notes.category, d.notes.pricelist].filter(Boolean).join(' '); q<HTMLButtonElement>('caDownload').disabled = false
    q('caCatalogStatus').textContent = 'Live data · 2017–2026 (2026: Jan–Sep)'
  }
  const loader = <T,>(statusId: string, url: string, render: (d: T) => void, label: string) => () => {
    const el = q(statusId); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<T>(url, {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = `${label} unavailable. Close and reopen this section to retry.` })
      .finally(() => { delete el.dataset.loading })
  }
  const loadArea = loader<AreaProducts>('caAreaStatus', '/api/sales/area-products', renderAreaData, 'Products by area')
  const loadCatalog = loader<Catalog>('caCatalogStatus', '/api/sales/catalog-review', renderCatalogData, 'Catalog review')
  q('caYear').addEventListener('change', renderArea); q('caArea').addEventListener('change', renderArea)
  q('caDownload').addEventListener('click', downloadCatalog)
  areaDetails.addEventListener('toggle', () => { if (areaDetails.open) loadArea() })
  catalogDetails.addEventListener('toggle', () => { if (catalogDetails.open) loadCatalog() })
  return () => { disposed = true; controller.abort(); chart?.destroy(); areaDetails.remove(); catalogDetails.remove() }
}
