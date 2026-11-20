import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type Ingredient = {generic_inn: string; atc_group: string | null; net_php_all_years: number; share_of_resolved_pct: number; net_php_latest_year: number}
type ActiveIngredients = {years: number[]; latest_year: number; distinct_ingredients: number; ingredients: Ingredient[]
  resolved_pct_all_years: number; resolved_pct_latest_year: number; notes: {basis: string; excluded: string}}

const pct = (v: number, d = 0) => Number.isFinite(v) ? v.toFixed(d) + '%' : '–'
const mPeso = (v: number) => '₱' + (v / 1e6).toFixed(1) + 'M'
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const STYLE = `.ai-panel .ai-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .ai-panel dt{font-size:12px;color:var(--text-secondary)}.ai-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .ai-panel .ai-scroll{overflow:auto;max-width:100%}.ai-panel th,.ai-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}`

/** Products page: demand by active ingredient (catalog v2, decision 022). Unresolved generics are excluded and their share shown. */
export function installActiveIngredientPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-products')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card ai-panel'; panel.id = 'aiDemand'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Demand by active ingredient</h2>
    <p id="aiStatus" role="status">Open Products to load demand by active ingredient.</p>
    <p id="aiFinding" class="analytical-finding"></p>
    <dl class="ai-metrics"><div><dt>Top ingredient, 2017–2026</dt><dd id="aiTop">–</dd></div><div><dt>Active ingredients</dt><dd id="aiCount">–</dd></div>
      <div><dt>Sales with a known ingredient</dt><dd id="aiResolved">–</dd></div><div><dt>Excluded (not identified or not a medicine)</dt><dd id="aiExcluded">–</dd></div></dl>
    <div style="position:relative;height:340px"><canvas id="aiChart" role="img" aria-label="Top active ingredients by sales, 2017 to 2026"></canvas></div>
    <div class="ai-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Top active ingredients"><table id="aiTable" class="product-table"></table></div>
    <p class="chart-subtitle" id="aiNote"></p>`
  page.append(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null

  const render = (d: ActiveIngredients) => {
    const top = d.ingredients[0], first = d.years[0], last = d.latest_year
    q('aiTop').textContent = top ? cap(top.generic_inn) : '–'; q('aiCount').textContent = String(d.distinct_ingredients)
    q('aiResolved').textContent = pct(d.resolved_pct_all_years, 1); q('aiExcluded').textContent = pct(100 - d.resolved_pct_all_years, 1)
    const top3 = d.ingredients.slice(0, 3).reduce((n, i) => n + i.share_of_resolved_pct, 0)
    q('aiFinding').textContent = top ? `${cap(top.generic_inn)} sold the most from ${first} to ${last}; the top three ingredients make up ${pct(top3)} of sales with a known ingredient.` : ''
    chart?.destroy()
    chart = new Chart(q<HTMLCanvasElement>('aiChart'), {type: 'bar', data: {labels: d.ingredients.map(i => cap(i.generic_inn)),
      datasets: [{label: `Sales ${first}–${last}`, data: d.ingredients.map(i => i.net_php_all_years / 1e6), backgroundColor: '#1E3A5F'}]},
      options: {indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {display: false},
        tooltip: {callbacks: {label: c => `₱${Number(c.raw).toFixed(1)}M`}}}, scales: {x: {ticks: {callback: v => '₱' + v + 'M'}}}}})
    const tb = q<HTMLTableElement>('aiTable'); tb.replaceChildren()
    const cols = ['Active ingredient', 'Drug group (ATC)', `Sales ${first}–${last}`, 'Share of known', `Sales ${last}`]
    const h = tb.createTHead().insertRow(); cols.forEach((l, i) => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', i > 1); h.append(th) })
    const b = tb.createTBody(); for (const i of d.ingredients) { const r = b.insertRow(); [cap(i.generic_inn), i.atc_group ?? '–', mPeso(i.net_php_all_years), pct(i.share_of_resolved_pct, 1), mPeso(i.net_php_latest_year)]
      .forEach((v, k) => { const td = r.insertCell(); td.textContent = v; td.classList.toggle('num', k > 1) }) }
    q('aiNote').textContent = `${d.notes.basis} ${d.notes.excluded}`
    q('aiStatus').textContent = `Live data · ${first}–${last} · catalog v2 of 19 Nov 2026 (decision 022)`
  }
  const load = () => {
    const el = q('aiStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<ActiveIngredients>('/api/sales/active-ingredients', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = 'Demand by active ingredient unavailable. Reopen the page to retry; no substitute values were used.' })
      .finally(() => { delete el.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'products') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
