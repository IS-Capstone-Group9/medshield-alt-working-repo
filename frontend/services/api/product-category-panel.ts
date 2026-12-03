import {getJson} from './api-client'

type Sub = {subcategory: string; net_php: number; labels: number; share_of_category_pct: number}
type Cat = {category: string; net_php: number; share_pct: number; subcategories: Sub[]}
type ProductCategories = {source: {total_php: number}; all_years: Cat[]; years: {year: number; total_php: number; categories: Cat[]}[]
  notes: {classification: string; not_in_catalog: string}}
export type AnalysisScopeShare = {analysis_scope: string; net_sales_php: number; share_pct: number}
type BusinessCategoryScopesPayload = {
  source: {years_covered: string; total_php: number; latest_month: string}
  scope_summary: AnalysisScopeShare[]
  years: {year: number; total_php: number; scope_summary: AnalysisScopeShare[]}[]
}

const mPeso = (v: number) => Math.abs(v) >= 1e6 ? '₱' + (v / 1e6).toFixed(1) + 'M' : '₱' + Math.round(v).toLocaleString('en-PH')
const pct = (v: number) => v.toFixed(1) + '%'
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]!)
const csvCell = (v: string | number) => /[",\r\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v)

/**
 * Pure narrative builder for Product Sales category summary.
 * Uses the approved explicit analysis-scope classification (medical / non_medical / unclassified) from
 * Business Taxonomy v2 rather than excluding a hardcoded list of old labels. Never hardcodes audited shares.
 */
export function buildProductCategoryNarrative(
  periodLabel: string,
  totalPhp: number,
  categories: readonly Pick<Cat, 'category' | 'share_pct'>[],
  scopeSummary: readonly AnalysisScopeShare[] | null | undefined,
): string {
  const top = categories[0]
  if (!top) return ''
  const base = `${periodLabel}: ${mPeso(totalPhp)} itemized net sales. ${top.category} lead with ${pct(top.share_pct)}.`
  if (!scopeSummary || !scopeSummary.length) {
    return `${base} Medical vs. non-medical scope shares are shown in Sales by business category when available.`
  }
  const byScope = new Map(scopeSummary.map(s => [s.analysis_scope, s.share_pct]))
  const med = byScope.get('medical')
  const nonMed = byScope.get('non_medical')
  const unclass = byScope.get('unclassified')
  if (typeof med !== 'number' || !Number.isFinite(med)) {
    return `${base} Medical vs. non-medical scope shares are unavailable for this period.`
  }
  const parts = [`medical core ${pct(med)}`]
  if (typeof nonMed === 'number' && Number.isFinite(nonMed)) parts.push(`non-medical ${pct(nonMed)}`)
  if (typeof unclass === 'number' && Number.isFinite(unclass) && unclass > 0) parts.push(`unclassified ${pct(unclass)}`)
  return `${base} By approved analysis scope: ${parts.join(', ')}.`
}

const STYLE = `.pc-panel{min-width:0}.pc-panel .pc-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:12px 0}
  .pc-panel .pc-status-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:6px 0}
  .pc-panel .pc-scope-line{font-size:12px;color:var(--text-secondary,#526477);margin:2px 0 8px}
  .pc-panel select,.pc-panel button{padding:8px 10px;border:1px solid var(--border,#cad2da);border-radius:6px;background:var(--bg-card,#fff);color:inherit;max-width:100%}
  .pc-panel button:disabled{opacity:.5;cursor:not-allowed}
  .pc-panel :focus-visible{outline:2px solid #335f78;outline-offset:3px}
  #pcList{list-style:none;margin:0;padding:0;display:grid;gap:10px}
  #pcList details{border:1px solid var(--border,#cad2da);border-radius:6px;padding:10px 12px}
  #pcList summary{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,2fr) 8ch 6ch;gap:12px;align-items:center;cursor:pointer;font-size:14px}
  .pc-track{height:16px;border-radius:3px;background:#e6edf4;overflow:hidden}.pc-track i{display:block;height:100%;background:#5B7FA6;border-radius:3px}
  .pc-num{text-align:right;font-variant-numeric:tabular-nums}
  #pcList table{width:100%;margin-top:10px;font-size:13px;border-collapse:collapse}#pcList th,#pcList td{padding:6px 8px;text-align:left;border-top:1px solid var(--border,#e3e8ee)}
  #pcList th.pc-num,#pcList td.pc-num{text-align:right}
  .pc-details{margin-top:12px;font-size:12px;color:var(--text-secondary,#526477)}
  .pc-details summary{cursor:pointer;font-weight:600;color:#0f2a44}
  .pc-note{font-size:12px;color:var(--text-secondary);margin:8px 0 0;line-height:1.5}
  @media(max-width:600px){#pcList summary{grid-template-columns:minmax(0,1fr) 8ch;gap:6px 12px}.pc-track{grid-column:1/-1;grid-row:2}#pcList summary .pc-share{display:none}}`

/**
 * Products page: sales by product category & subcategories (Catalog v2) with medical-scope narrative
 * derived from the approved explicit analysis-scope taxonomy (Business Taxonomy v2).
 * Reads /api/sales/product-categories and /api/sales/business-category-analytics; explicit unavailable state on failure.
 */
export function installProductCategoryPanel(root: HTMLElement) {
  const products = root.querySelector<HTMLElement>('#page-products')
  if (!products || products.querySelector('#pcPanel')) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card pc-panel'; panel.id = 'pcPanel'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Sales by product category</h2>
    <p id="pcScopeLine" class="pc-scope-line">Panel scope: Catalog v2 subcategories · Medical share from Business Taxonomy v2</p>
    <div class="pc-status-row"><p id="pcStatus" role="status" style="margin:0">Loading product categories…</p><button id="pcRetry" class="btn btn-secondary" type="button" hidden>Retry</button></div>
    <p id="pcSummary" class="analytical-finding" data-summary-keep></p>
    <div class="pc-controls" id="pcControls" hidden><label for="pcYear">Panel period</label><select id="pcYear"></select>
      <button id="pcExport" class="btn btn-secondary" type="button" disabled>Export categories CSV</button></div>
    <ol id="pcList" aria-label="Net sales by business category; open a category for its subcategories"></ol>
    <details class="pc-details" id="pcDetails" hidden><summary>Classification &amp; reconciliation details</summary><p class="pc-note" id="pcNote"></p></details>`
  products.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  let controller = new AbortController()
  let data: ProductCategories | null = null
  let taxonomy: BusinessCategoryScopesPayload | null = null
  let disposed = false

  const current = () => {
    const v = q<HTMLSelectElement>('pcYear').value
    if (!data) return null
    if (v === 'all') {
      const y0 = data.years[0]?.year, y1 = data.years.at(-1)?.year
      return {key: 'all', label: `${y0}–${y1}`, total: data.source.total_php, categories: data.all_years, scopeSummary: taxonomy?.scope_summary ?? null}
    }
    const y = data.years.find(row => String(row.year) === v)
    if (!y) return null
    const taxYear = taxonomy?.years.find(row => row.year === y.year)
    return {key: String(y.year), label: String(y.year), total: y.total_php, categories: y.categories, scopeSummary: taxYear?.scope_summary ?? null}
  }
  const render = () => {
    const c = current(); if (!c) return
    q('pcScopeLine').textContent = `Applied to this panel: ${c.label} · Itemized net sales (${mPeso(c.total)}) · Subcategories from Catalog v2; medical scope from Business Taxonomy v2`
    const max = Math.max(...c.categories.map(k => k.share_pct), 1)
    q('pcList').innerHTML = c.categories.map(k => `<li><details><summary><span>${esc(k.category)}</span>
        <span class="pc-track" aria-hidden="true"><i style="width:${(100 * Math.max(k.share_pct, 0) / max).toFixed(1)}%"></i></span>
        <span class="pc-num">${mPeso(k.net_php)}</span><span class="pc-num pc-share">${pct(k.share_pct)}</span></summary>
        <table><thead><tr><th scope="col">Subcategory</th><th scope="col" class="pc-num">Net sales</th><th scope="col" class="pc-num">Share of category</th><th scope="col" class="pc-num">Product names</th></tr></thead>
        <tbody>${k.subcategories.map(s => `<tr><td>${esc(s.subcategory)}</td><td class="pc-num">${mPeso(s.net_php)}</td><td class="pc-num">${pct(s.share_of_category_pct)}</td><td class="pc-num">${s.labels.toLocaleString('en-PH')}</td></tr>`).join('')}</tbody></table>
      </details></li>`).join('')
    q('pcSummary').textContent = buildProductCategoryNarrative(c.label, c.total, c.categories, c.scopeSummary)
  }
  const exportCsv = () => {
    const c = current(); if (!c) return
    const lines = [['period', 'classification_version', 'category', 'subcategory', 'net_sales_php', 'share_of_period_pct', 'share_of_category_pct', 'product_names'].join(',')]
    for (const k of c.categories) for (const s of k.subcategories)
      lines.push([c.label, 'catalog_v2', k.category, s.subcategory, s.net_php.toFixed(2), (100 * s.net_php / c.total).toFixed(2), s.share_of_category_pct.toFixed(2), s.labels].map(csvCell).join(','))
    const url = URL.createObjectURL(new Blob(['\uFEFF' + lines.join('\r\n')], {type: 'text/csv;charset=utf-8'}))
    const a = Object.assign(document.createElement('a'), {href: url, download: `medshield_product_categories_${c.label}.csv`}); a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const load = () => {
    controller.abort()
    controller = new AbortController()
    const signal = controller.signal
    q('pcStatus').textContent = 'Loading product categories…'
    q<HTMLButtonElement>('pcRetry').hidden = true
    q<HTMLButtonElement>('pcExport').disabled = true
    void Promise.allSettled([
      getJson<ProductCategories>('/api/sales/product-categories', {signal}),
      getJson<BusinessCategoryScopesPayload>('/api/sales/business-category-analytics', {signal}),
    ]).then(([catRes, taxRes]) => {
      if (disposed || signal.aborted) return
      if (taxRes.status === 'fulfilled') taxonomy = taxRes.value
      if (catRes.status !== 'fulfilled') {
        data = null
        q('pcControls').hidden = true
        q('pcList').replaceChildren()
        q('pcSummary').textContent = ''
        q('pcStatus').textContent = 'Product categories unavailable. No substitute values are shown.'
        q<HTMLButtonElement>('pcRetry').hidden = false
        return
      }
      data = catRes.value
      const sel = q<HTMLSelectElement>('pcYear')
      const prev = sel.value
      sel.replaceChildren(new Option('All years', 'all'), ...[...data.years].reverse().map(y => new Option(String(y.year), String(y.year))))
      if (prev && [...sel.options].some(o => o.value === prev)) sel.value = prev
      q('pcControls').hidden = false
      q<HTMLButtonElement>('pcExport').disabled = false
      q('pcDetails').hidden = false
      q('pcNote').textContent = `${data.notes.classification} ${data.notes.not_in_catalog} Subcategory amounts reflect Catalog v2; medical vs. non-medical scope shares reflect Business Taxonomy v2 (Decisions 064–065), so small boundary differences between named buckets reflect classification version updates while both reconcile to the same total sales.`
      q('pcStatus').textContent = 'Live data · reconciled to recorded sales'
      render()
    })
  }

  const onSyncPeriod = (event: Event) => {
    const detail = (event as CustomEvent<{source: string; value: string}>).detail
    if (!detail || detail.source === 'pcYear' || !data) return
    const sel = q<HTMLSelectElement>('pcYear')
    if ([...sel.options].some(o => o.value === detail.value) && sel.value !== detail.value) {
      sel.value = detail.value
      render()
    }
  }

  q('pcYear').addEventListener('change', () => {
    render()
    window.dispatchEvent(new CustomEvent('medshield:product-period-sync', {detail: {source: 'pcYear', value: q<HTMLSelectElement>('pcYear').value}}))
  })
  q('pcExport').addEventListener('click', exportCsv)
  q('pcRetry').addEventListener('click', load)
  window.addEventListener('medshield:product-period-sync', onSyncPeriod)
  load()
  return () => { disposed = true; controller.abort(); window.removeEventListener('medshield:product-period-sync', onSyncPeriod); panel.remove() }
}
