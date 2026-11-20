import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type Range = {low: number; high: number} | null
type Reading = {reading: string; label: string; ingredients: number; value_share_pct: number; past_forecast_error_pct: Range; top_ingredients: string[]}
type Check = {ingredient: number | null; label: number | null; rule: string; outcome: string}
type Ingredient = {ingredient: string; atc_group: string | null; abc: string; pattern: string; large_order_led: boolean; net_php: number; reading: string}
type Segments = {source: {window_current: string; window_classified: string; rules_sha256: string; catalog_version: string}
  coverage: {ingredients: number; share_of_current_sales_pct: number}
  checks: {A_class_stable: Check; pattern_stable: Check; error_order: Check}
  readings: Reading[]; ingredients: Ingredient[]; notes: {basis: string; status: string; limits: string}}

const pct = (v: number | null | undefined, d = 0) => typeof v === 'number' && Number.isFinite(v) ? v.toFixed(d) + '%' : '–'
const mPeso = (v: number) => '₱' + (v / 1e6).toFixed(1) + 'M'
const plural = (n: number) => `${n} ingredient${n === 1 ? '' : 's'}`
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const month = (ym: string) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleString('en-PH', {month: 'short', year: 'numeric'}) }
const span = (w: string) => { const [a, b] = w.split('..'); return `${month(a)}–${month(b)}` }
const errText = (r: Range) => !r ? 'No point forecast' : Math.round(r.low) === Math.round(r.high) ? `about ${pct(r.low)}` : `${pct(r.low)}–${pct(r.high)}`
const SHORT: Record<string, string> = {forecast: 'Forecast usable', buffer: 'Larger buffer', on_demand: 'Order on demand', readiness: 'Plan for readiness', too_few: 'Too few sales'}
const COLOR: Record<string, string> = {forecast: '#1E3A5F', buffer: '#4F7CAC', on_demand: '#9DB4CF', readiness: '#B7791F', too_few: '#C9CED6'}
const STYLE = `.seg-panel .seg-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .seg-panel dt{font-size:12px;color:var(--text-secondary)}.seg-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .seg-panel dd small{display:block;font-size:12px;font-weight:400;color:var(--text-secondary)}
  .seg-panel .seg-scroll{overflow:auto;max-width:100%;margin-top:var(--space-3,12px)}.seg-panel th,.seg-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}
  .seg-panel .seg-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;color:#fff}
  .seg-panel .seg-badge.light{color:#1f2937}.seg-panel h3{font-size:14px;margin:var(--space-4,16px) 0 0}`

/** Products page: ingredient demand segments (pre-registered study, rules-SHA bound). Candidate planning readings only. */
export function installIngredientSegmentPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-products')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card seg-panel'; panel.id = 'ingredientSegments'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">How to plan each active ingredient</h2>
    <p id="segStatus" role="status">Open Products to load ingredient demand segments.</p>
    <p id="segFinding" class="analytical-finding"></p>
    <dl class="seg-metrics">
      <div><dt>Led by large orders: plan for readiness</dt><dd id="segReadiness">–</dd></div>
      <div><dt>Forecast worth using (smooth demand)</dt><dd id="segForecast">–</dd></div>
      <div><dt>Demand pattern held between periods</dt><dd id="segPattern">–</dd></div>
      <div><dt>Top-value list held between periods</dt><dd id="segAbc">–</dd></div></dl>
    <div style="position:relative;height:220px"><canvas id="segChart" role="img" aria-label="Share of current medicine sales by planning reading"></canvas></div>
    <div class="seg-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Planning readings"><table id="segReadings" class="product-table"></table></div>
    <h3 id="segIngTitle">Largest ingredients</h3>
    <div class="seg-scroll table-responsive-wrap" tabindex="0" role="region" aria-labelledby="segIngTitle"><table id="segIngredients" class="product-table"></table></div>
    <p class="chart-subtitle" id="segNote"></p>`
  page.append(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null

  const table = (el: HTMLTableElement, cols: string[], numFrom: number, rows: (string | HTMLElement)[][]) => {
    el.replaceChildren(); const h = el.createTHead().insertRow()
    cols.forEach((l, i) => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', i >= numFrom); h.append(th) })
    const b = el.createTBody(); for (const row of rows) { const r = b.insertRow(); row.forEach((v, k) => { const td = r.insertCell(); if (typeof v === 'string') td.textContent = v; else td.append(v); td.classList.toggle('num', k >= numFrom) }) }
  }
  const badge = (reading: string) => { const s = document.createElement('span'); s.className = 'seg-badge' + (['on_demand', 'too_few'].includes(reading) ? ' light' : '')
    s.style.background = COLOR[reading] ?? '#C9CED6'; s.textContent = SHORT[reading] ?? reading; return s }

  const render = (d: Segments) => {
    const by = Object.fromEntries(d.readings.map(r => [r.reading, r])), cur = span(d.source.window_current), prev = span(d.source.window_classified)
    const ready = by.readiness, fc = by.forecast, pat = d.checks.pattern_stable, abc = d.checks.A_class_stable
    q('segReadiness').innerHTML = ''; q('segReadiness').append(pct(ready?.value_share_pct), Object.assign(document.createElement('small'), {textContent: plural(ready?.ingredients ?? 0)}))
    q('segForecast').innerHTML = ''; q('segForecast').append(pct(fc?.value_share_pct, 1), Object.assign(document.createElement('small'), {textContent: `${plural(fc?.ingredients ?? 0)} · past error ${errText(fc?.past_forecast_error_pct ?? null)}`}))
    q('segPattern').innerHTML = ''; q('segPattern').append(pct(pat.ingredient), Object.assign(document.createElement('small'), {textContent: `of sales · product labels ${pct(pat.label)} · check ${pat.outcome === 'pass' ? 'passed' : 'failed'}`}))
    q('segAbc').innerHTML = ''; q('segAbc').append(pct(abc.ingredient), Object.assign(document.createElement('small'), {textContent: `of top-value sales · check ${abc.outcome === 'pass' ? 'passed' : 'failed'}, so it is refreshed each period`}))
    q('segFinding').textContent = `In ${cur}, ${pct(ready?.value_share_pct)} of medicine sales came from ingredients led by large orders, where a monthly forecast does not help; plan for readiness instead. A point forecast is worth using for only ${pct(fc?.value_share_pct, 1)} of sales.`
    chart?.destroy()
    chart = new Chart(q<HTMLCanvasElement>('segChart'), {type: 'bar', data: {labels: d.readings.map(r => SHORT[r.reading] ?? r.reading),
      datasets: [{label: `Share of sales ${cur}`, data: d.readings.map(r => r.value_share_pct), backgroundColor: d.readings.map(r => COLOR[r.reading] ?? '#C9CED6')}]},
      options: {indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {display: false},
        tooltip: {callbacks: {label: c => `${Number(c.raw).toFixed(1)}% of sales`}}}, scales: {x: {min: 0, ticks: {callback: v => v + '%'}}}}})
    table(q<HTMLTableElement>('segReadings'), ['Planning reading', 'What it means', 'Past forecast error', 'Ingredients', 'Share of sales', 'Largest'], 3,
      d.readings.map(r => [badge(r.reading), r.label, errText(r.past_forecast_error_pct), String(r.ingredients), pct(r.value_share_pct, 1), r.top_ingredients.slice(0, 3).map(cap).join(', ') || '–']))
    q('segIngTitle').textContent = `Largest ${d.ingredients.length} ingredients, ${cur}`
    table(q<HTMLTableElement>('segIngredients'), ['Active ingredient', 'Drug group (ATC)', 'Value class', 'Demand pattern', 'Large orders lead', 'Planning reading', `Sales ${cur}`], 6,
      d.ingredients.map(i => [cap(i.ingredient), i.atc_group ?? '–', i.abc, cap(i.pattern), i.large_order_led ? 'Yes' : 'No', badge(i.reading), mPeso(i.net_php)]))
    q('segNote').textContent = `${d.notes.basis} Classes set on ${prev} and checked on ${cur}. ${d.notes.status} ${d.notes.limits} Covers ${pct(d.coverage.share_of_current_sales_pct, 1)} of sales in ${cur}.`
    q('segStatus').textContent = `Live data · candidate · ${cur} · ${d.source.catalog_version} · rules ${d.source.rules_sha256.slice(0, 12)}`
  }
  const load = () => {
    const el = q('segStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from the warehouse…'
    getJson<Segments>('/api/sales/ingredient-segments', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = 'Ingredient demand segments unavailable. Reopen the page to retry; no substitute values were used.' })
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
