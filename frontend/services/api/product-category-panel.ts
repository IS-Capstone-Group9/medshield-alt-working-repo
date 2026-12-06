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
  const base = `${periodLabel}: ${mPeso(totalPhp)} recorded net sales. ${top.category} lead with ${pct(top.share_pct)}.`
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

const TILE_PALETTE: ReadonlyArray<{bg: string; fg: string}> = [
  {bg: '#0f2a44', fg: '#ffffff'}, // 1
  {bg: '#163756', fg: '#ffffff'}, // 2
  {bg: '#1d4468', fg: '#ffffff'}, // 3
  {bg: '#24527a', fg: '#ffffff'}, // 4
  {bg: '#2b5f8c', fg: '#ffffff'}, // 5
  {bg: '#336c9c', fg: '#ffffff'}, // 6
  {bg: '#3d79aa', fg: '#ffffff'}, // 7
  {bg: '#4985b5', fg: '#ffffff'}, // 8
  {bg: '#5691bf', fg: '#ffffff'}, // 9
  {bg: '#659dc8', fg: '#ffffff'}, // 10
  {bg: '#1f4959', fg: '#ffffff'}, // 11
  {bg: '#2a5a6c', fg: '#ffffff'}, // 12
  {bg: '#366b7f', fg: '#ffffff'}, // 13
  {bg: '#447c91', fg: '#ffffff'}, // 14
  {bg: '#548da2', fg: '#ffffff'}, // 15
  {bg: '#334155', fg: '#ffffff'}, // 16
  {bg: '#415064', fg: '#ffffff'}, // 17
  {bg: '#4f5f74', fg: '#ffffff'}, // 18
  {bg: '#5e6f84', fg: '#ffffff'}, // 19
  {bg: '#6e7f94', fg: '#ffffff'}, // 20
  {bg: '#c7d9ea', fg: '#0f2a44'}, // 21
  {bg: '#d2e2f0', fg: '#0f2a44'}, // 22
  {bg: '#ddeaf5', fg: '#0f2a44'}, // 23
  {bg: '#d7e5eb', fg: '#0f2a44'}, // 24
  {bg: '#e2edf2', fg: '#0f2a44'}, // 25
  {bg: '#e5ebf2', fg: '#0f2a44'}, // 26
  {bg: '#edf2f7', fg: '#0f2a44'}, // 27
  {bg: '#f4f7fa', fg: '#0f2a44'}, // 28
]

function tileTone(index: number): {bg: string; fg: string} {
  if (index < TILE_PALETTE.length) return TILE_PALETTE[index]
  const lightness = Math.min(97, 89 + (index - TILE_PALETTE.length) * 1.5)
  return {bg: `hsl(210 26% ${lightness.toFixed(1)}%)`, fg: '#0f2a44'}
}

function categoryIcon(name: string): string {
  const n = name.toLowerCase()
  const base = 'width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"'
  if (/vaccin|biolog|serum|rabies|immun/.test(n)) {
    return `<svg ${base}><path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/><path d="m14 4 6 6"/></svg>`
  }
  if (/antibact|infect|pharma|medicin|drug|prescrip|rx|therap/.test(n)) {
    return `<svg ${base}><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`
  }
  if (/critical|iv|fluid|inject|anesthe|hospital|emerg/.test(n)) {
    return `<svg ${base}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/><path d="M12 11v6"/><path d="M9 14h6"/></svg>`
  }
  if (/cardio|heart|metab|diabet/.test(n)) {
    return `<svg ${base}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`
  }
  if (/respir|asthma|pulmon|cough|vitamin|supplem|nutrit/.test(n)) {
    return `<svg ${base}><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`
  }
  if (/suppl|device|ppe|consum|diagnos|equip|surg/.test(n)) {
    return `<svg ${base}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M12 11v5"/><path d="M9.5 13.5h5"/></svg>`
  }
  return `<svg ${base}><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`
}

const STYLE = `.pc-panel{min-width:0}.pc-panel .pc-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:12px 0}
  .pc-panel .pc-status-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:6px 0}
  .pc-panel .pc-scope-line{font-size:12px;color:var(--text-secondary,#526477);margin:2px 0 8px}
  .pc-panel select,.pc-panel button:not(.pc-tile){padding:8px 10px;border:1px solid var(--border,#cad2da);border-radius:6px;background:var(--bg-card,#fff);color:inherit;max-width:100%}
  .pc-panel button:disabled{opacity:.5;cursor:not-allowed}
  .pc-panel :focus-visible{outline:2px solid #335f78;outline-offset:3px}
  #pcList.pc-treemap{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-auto-rows:minmax(106px,auto);gap:8px}
  #pcList.pc-treemap>li{min-width:0;display:flex}
  #pcList.pc-treemap>li.pc-span-lead{grid-column:span 3;grid-row:span 2;min-height:220px}
  #pcList.pc-treemap>li.pc-span-wide{grid-column:span 3}
  #pcList.pc-treemap>li.pc-span-med{grid-column:span 2}
  #pcList.pc-treemap>li.pc-span-sm{grid-column:span 2}
  .pc-tile{width:100%;border:0;border-radius:10px;padding:14px 16px;text-align:left;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between;gap:10px;font:inherit;transition:filter .14s ease,transform .12s ease}
  .pc-tile:hover{filter:brightness(1.06)}
  .pc-tile[aria-pressed="true"]{outline:3px solid #f59e0b;outline-offset:-3px;box-shadow:0 4px 12px rgba(15,42,68,.16)}
  .pc-tile-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}
  .pc-tile-icon{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:8px;background:rgba(255,255,255,.16);flex-shrink:0}
  .pc-tile.is-light .pc-tile-icon{background:rgba(15,42,68,.08)}
  .pc-tile-name{font-size:14.5px;font-weight:700;line-height:1.3}
  .pc-tile-foot{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .pc-tile-pct{font-size:21px;font-weight:800;letter-spacing:-.015em;font-variant-numeric:tabular-nums}
  .pc-tile-amt{font-size:13.5px;font-weight:600;opacity:1;font-variant-numeric:tabular-nums}
  .pc-drill{margin-top:14px;border:1px solid var(--border,#d5dee9);border-radius:10px;background:#f8fafc;padding:14px 16px}
  .pc-drill-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px}
  .pc-drill-head h3{margin:0;font-size:14px;font-weight:700;color:#0f2a44;display:inline-flex;align-items:center;gap:8px}
  .pc-drill-meta{font-size:12px;color:#526477;font-variant-numeric:tabular-nums}
  .pc-drill table{width:100%;font-size:13px;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden;border:1px solid #e2e8f0}
  .pc-drill th,.pc-drill td{padding:8px 10px;text-align:left;border-bottom:1px solid #eef2f6}
  .pc-drill thead th{font-size:11.5px;font-weight:700;color:#526477;background:#f1f5f9}
  .pc-drill tbody tr:last-child td{border-bottom:0}
  .pc-num{text-align:right;font-variant-numeric:tabular-nums}
  .pc-details{margin-top:12px;font-size:12px;color:var(--text-secondary,#526477)}
  .pc-details summary{cursor:pointer;font-weight:600;color:#0f2a44}
  .pc-note{font-size:12px;color:var(--text-secondary);margin:8px 0 0;line-height:1.5}
  @media(max-width:760px){#pcList.pc-treemap{grid-template-columns:repeat(2,minmax(0,1fr))}#pcList.pc-treemap>li.pc-span-lead,#pcList.pc-treemap>li.pc-span-wide{grid-column:span 2;grid-row:span 1;min-height:110px}#pcList.pc-treemap>li.pc-span-med,#pcList.pc-treemap>li.pc-span-sm{grid-column:span 1}}`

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
    <ol id="pcList" class="pc-treemap" data-summary-keep aria-label="Net sales by product category treemap; select a category for its subcategories"></ol>
    <div id="pcDrill" class="pc-drill" data-summary-keep hidden>
      <div class="pc-drill-head"><h3 id="pcDrillTitle"></h3><span id="pcDrillMeta" class="pc-drill-meta"></span>
        <button id="pcFindProducts" class="btn btn-secondary" type="button">Find these products</button></div>
      <div class="table-responsive-wrap" role="region" aria-label="Subcategory breakdown" tabindex="0">
        <table><thead><tr><th scope="col">Subcategory</th><th scope="col" class="pc-num">Net sales</th><th scope="col" class="pc-num">Share of category</th><th scope="col" class="pc-num">Product names</th></tr></thead>
        <tbody id="pcDrillBody"></tbody></table>
      </div>
    </div>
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
  let selectedCategory = ''
  const renderDrill = (cat: Cat | undefined) => {
    const drill = q('pcDrill')
    if (!cat) { drill.hidden = true; return }
    selectedCategory = cat.category
    q('pcFindProducts').setAttribute('aria-label', `Find products in ${cat.category}`)
    q('pcDrillTitle').innerHTML = `${categoryIcon(cat.category)}<span>Subcategories · ${esc(cat.category)}</span>`
    q('pcDrillMeta').textContent = `${mPeso(cat.net_php)} · ${pct(cat.share_pct)} of period sales`
    q('pcDrillBody').innerHTML = cat.subcategories.map(s => `<tr><td>${esc(s.subcategory)}</td><td class="pc-num">${mPeso(s.net_php)}</td><td class="pc-num">${pct(s.share_of_category_pct)}</td><td class="pc-num">${s.labels.toLocaleString('en-PH')}</td></tr>`).join('')
    drill.hidden = false
  }
  const render = () => {
    const c = current(); if (!c) return
    q('pcScopeLine').textContent = `Applied to this panel: ${c.label} · Recorded net sales (${mPeso(c.total)}) · Click any tile to view subcategories and find its products`
    const count = c.categories.length
    const active = c.categories.find(k => k.category === selectedCategory) ?? c.categories[0]
    selectedCategory = active?.category ?? ''
    const spanClass = (i: number) => {
      if (count === 1 || i === 0) return 'pc-span-lead'
      if (i === 1 || i === 2) return 'pc-span-wide'
      return 'pc-span-sm'
    }
    q('pcList').innerHTML = c.categories.map((k, i) => {
      const tone = tileTone(i)
      const isLight = tone.fg !== '#ffffff'
      const pressed = k.category === selectedCategory
      return `<li class="${spanClass(i)}"><button type="button" class="pc-tile${isLight ? ' is-light' : ''}" data-pc-cat="${esc(k.category)}" aria-pressed="${pressed}" style="background:${tone.bg};color:${tone.fg}">
        <div class="pc-tile-head"><span class="pc-tile-name">${esc(k.category)}</span><span class="pc-tile-icon">${categoryIcon(k.category)}</span></div>
        <div class="pc-tile-foot"><span class="pc-tile-pct">${pct(k.share_pct)}</span><span class="pc-tile-amt">${mPeso(k.net_php)}</span></div>
      </button></li>`
    }).join('')
    renderDrill(active)
    q('pcSummary').textContent = buildProductCategoryNarrative(c.label, c.total, c.categories, c.scopeSummary)
  }
  q('pcList').addEventListener('click', event => {
    const btn = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-pc-cat]')
    if (!btn) return
    const c = current()
    const cat = c?.categories.find(k => k.category === btn.dataset.pcCat)
    if (!cat) return
    q('pcList').querySelectorAll<HTMLButtonElement>('[data-pc-cat]').forEach(t => t.setAttribute('aria-pressed', String(t === btn)))
    renderDrill(cat)
  })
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
  // Opens Find a product filtered to the selected tile's category (same Business Taxonomy v2 labels).
  const findProducts = () => {
    const setCategory = (window as unknown as {setProductBusinessCategory?: (value: string, resetScope?: boolean) => void}).setProductBusinessCategory
    if (!selectedCategory || typeof setCategory !== 'function') return
    products.querySelector<HTMLButtonElement>('#ppTab-explorer')?.click()
    const lookup = products.querySelector<HTMLDetailsElement>('#productLookupDetails'); if (lookup) lookup.open = true
    setCategory(selectedCategory, true)
    requestAnimationFrame(() => {
      const target = products.querySelector<HTMLElement>('#productTableBusinessCategorySelect')
      target?.scrollIntoView({block: 'center'}); target?.focus({preventScroll: true})
    })
  }
  q('pcFindProducts').addEventListener('click', findProducts)
  q('pcExport').addEventListener('click', exportCsv)
  q('pcRetry').addEventListener('click', load)
  window.addEventListener('medshield:product-period-sync', onSyncPeriod)
  load()
  return () => { disposed = true; controller.abort(); window.removeEventListener('medshield:product-period-sync', onSyncPeriod); panel.remove() }
}
