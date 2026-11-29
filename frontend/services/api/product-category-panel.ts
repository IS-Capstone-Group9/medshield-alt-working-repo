import {getJson} from './api-client'

type Sub = {subcategory: string; net_php: number; labels: number; share_of_category_pct: number}
type Cat = {category: string; net_php: number; share_pct: number; subcategories: Sub[]}
type ProductCategories = {source: {total_php: number}; all_years: Cat[]; years: {year: number; total_php: number; categories: Cat[]}[]
  notes: {classification: string; not_in_catalog: string}}

const mPeso = (v: number) => Math.abs(v) >= 1e6 ? '₱' + (v / 1e6).toFixed(1) + 'M' : '₱' + Math.round(v).toLocaleString('en-PH')
const pct = (v: number) => v.toFixed(1) + '%'
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]!)
const csvCell = (v: string | number) => /[",\r\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v)

const STYLE = `.pc-panel{min-width:0}.pc-panel .pc-controls{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:12px 0}
  .pc-panel select,.pc-panel button{padding:8px;border:1px solid var(--border,#cad2da);border-radius:6px;background:var(--bg-card,#fff);color:inherit;max-width:100%}
  .pc-panel :focus-visible{outline:2px solid #335f78;outline-offset:3px}
  #pcList{list-style:none;margin:0;padding:0;display:grid;gap:10px}
  #pcList details{border:1px solid var(--border,#cad2da);border-radius:6px;padding:10px 12px}
  #pcList summary{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,2fr) 8ch 6ch;gap:12px;align-items:center;cursor:pointer;font-size:14px}
  .pc-track{height:16px;border-radius:3px;background:#e6edf4;overflow:hidden}.pc-track i{display:block;height:100%;background:#5B7FA6;border-radius:3px}
  .pc-num{text-align:right;font-variant-numeric:tabular-nums}
  #pcList table{width:100%;margin-top:10px;font-size:13px;border-collapse:collapse}#pcList th,#pcList td{padding:6px 8px;text-align:left;border-top:1px solid var(--border,#e3e8ee)}
  #pcList th.pc-num,#pcList td.pc-num{text-align:right}
  .pc-note{font-size:12px;color:var(--text-secondary);margin-top:12px}
  @media(max-width:600px){#pcList summary{grid-template-columns:minmax(0,1fr) 8ch;gap:6px 12px}.pc-track{grid-column:1/-1;grid-row:2}#pcList summary .pc-share{display:none}}`

/**
 * Products page: sales by business category (decision 045) with subcategories, all years or one year.
 * Reads /api/sales/product-categories, reconciled to pinned Gold by the gateway; explicit unavailable state on failure.
 */
export function installProductCategoryPanel(root: HTMLElement) {
  const products = root.querySelector<HTMLElement>('#page-products')
  if (!products || products.querySelector('#pcPanel')) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card pc-panel'; panel.id = 'pcPanel'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Sales by product category</h2>
    <p id="pcStatus" role="status">Loading product categories from Gold…</p>
    <p id="pcSummary" class="analytical-finding" data-summary-keep></p>
    <div class="pc-controls" id="pcControls" hidden><label for="pcYear">Period</label><select id="pcYear"></select>
      <button id="pcExport" class="btn btn-secondary" type="button">Export categories CSV</button></div>
    <ol id="pcList" aria-label="Net sales by business category; open a category for its subcategories"></ol>
    <p class="pc-note" id="pcNote"></p>`
  products.prepend(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController()
  let data: ProductCategories | null = null, disposed = false

  const current = () => {
    const v = q<HTMLSelectElement>('pcYear').value
    if (!data) return null
    if (v === 'all') { const y0 = data.years[0]?.year, y1 = data.years.at(-1)?.year; return {label: `${y0}–${y1}`, total: data.source.total_php, categories: data.all_years} }
    const y = data.years.find(y => String(y.year) === v)!; return {label: String(y.year), total: y.total_php, categories: y.categories}
  }
  const render = () => {
    const c = current(); if (!c) return
    const max = Math.max(...c.categories.map(k => k.share_pct), 1)
    q('pcList').innerHTML = c.categories.map(k => `<li><details><summary><span>${esc(k.category)}</span>
        <span class="pc-track" aria-hidden="true"><i style="width:${(100 * Math.max(k.share_pct, 0) / max).toFixed(1)}%"></i></span>
        <span class="pc-num">${mPeso(k.net_php)}</span><span class="pc-num pc-share">${pct(k.share_pct)}</span></summary>
        <table><thead><tr><th scope="col">Subcategory</th><th scope="col" class="pc-num">Net sales</th><th scope="col" class="pc-num">Share of category</th><th scope="col" class="pc-num">Product names</th></tr></thead>
        <tbody>${k.subcategories.map(s => `<tr><td>${esc(s.subcategory)}</td><td class="pc-num">${mPeso(s.net_php)}</td><td class="pc-num">${pct(s.share_of_category_pct)}</td><td class="pc-num">${s.labels.toLocaleString('en-PH')}</td></tr>`).join('')}</tbody></table>
      </details></li>`).join('')
    const top = c.categories[0], medical = c.categories.filter(k => !['Non-medical goods', 'Other services', 'Unclassified', 'Not in catalog'].includes(k.category)).reduce((a, k) => a + k.share_pct, 0)
    q('pcSummary').textContent = top ? `${c.label}: ${mPeso(c.total)} net sales. ${top.category} lead with ${pct(top.share_pct)}; pharmacy, hospital and medical lines together are ${pct(medical)}.` : ''
  }
  const exportCsv = () => {
    const c = current(); if (!c) return
    const lines = [['period', 'category', 'subcategory', 'net_sales_php', 'share_of_period_pct', 'share_of_category_pct', 'product_names'].join(',')]
    for (const k of c.categories) for (const s of k.subcategories)
      lines.push([c.label, k.category, s.subcategory, s.net_php.toFixed(2), (100 * s.net_php / c.total).toFixed(2), s.share_of_category_pct.toFixed(2), s.labels].map(csvCell).join(','))
    const url = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], {type: 'text/csv;charset=utf-8'}))
    const a = Object.assign(document.createElement('a'), {href: url, download: `medshield_product_categories_${c.label}.csv`}); a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  getJson<ProductCategories>('/api/sales/product-categories', {signal: controller.signal}).then(d => {
    if (disposed) return
    data = d
    const sel = q<HTMLSelectElement>('pcYear')
    sel.replaceChildren(new Option('All years', 'all'), ...[...d.years].reverse().map(y => new Option(String(y.year), String(y.year))))
    q('pcControls').hidden = false; q('pcNote').textContent = `${d.notes.classification} ${d.notes.not_in_catalog}`
    q('pcStatus').textContent = 'Live data · reconciled to Gold'
    render()
  }).catch(() => { if (!disposed && !controller.signal.aborted) q('pcStatus').textContent = 'Product categories unavailable. No substitute values are shown. Reload the page to retry.' })
  q('pcYear').addEventListener('change', render); q('pcExport').addEventListener('click', exportCsv)
  return () => { disposed = true; controller.abort(); panel.remove() }
}
