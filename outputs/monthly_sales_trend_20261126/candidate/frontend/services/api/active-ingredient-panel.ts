import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {disclosure} from './page-layout'
import {productChartCurrency, productChartLabel} from './product-chart-view'

type Ingredient = {generic_inn: string; atc_group: string | null; net_php_all_years: number; share_of_resolved_pct: number | null; net_php_latest_year: number}
type ActiveIngredients = {years: number[]; latest_year: number; distinct_ingredients: number; ingredients: Ingredient[]
  resolved_pct_all_years: number | null; notes: {basis: string; excluded: string}}

const pct = (v: number | null) => v !== null && Number.isFinite(v) ? v.toFixed(1) + '%' : 'Unavailable'
const exactPeso = new Intl.NumberFormat('en-PH', {style: 'currency', currency: 'PHP'})
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const STYLE = `.ai-panel .ai-metrics:not([hidden]){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .ai-panel dt{font-size:12px;color:var(--text-secondary)}.ai-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .ai-panel .ai-scroll{overflow:auto;max-width:100%}.ai-panel th,.ai-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}
  .ai-panel td:first-child,.ai-panel th:first-child{min-width:130px;white-space:normal;overflow-wrap:anywhere}`

/** Ranked itemized net sales by candidate catalog ingredient (decision 022). */
export function installActiveIngredientPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-products')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card ai-panel'; panel.id = 'aiDemand'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Net sales by active ingredient</h2>
    <p id="aiStatus" role="status"></p>
    <p id="aiFinding" class="analytical-finding"></p>
    <dl class="ai-metrics" id="aiMetrics" hidden>
      <div><dt>Ingredient names</dt><dd id="aiCount">–</dd></div>
      <div><dt>Mapped sales share</dt><dd id="aiResolved">–</dd></div>
      <div><dt>Excluded sales share</dt><dd id="aiExcluded">–</dd></div>
    </dl>
    <div id="aiPlot" class="product-ranking-plot" style="position:relative" hidden><canvas id="aiChart" role="img"></canvas></div>
    <ol id="aiRankingList" class="product-ranking-list" aria-label="Top five ingredients by net sales" hidden></ol>
    <div id="aiEvidence" class="ai-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Exact net sales by active ingredient" hidden><table id="aiTable" class="product-table"></table></div>
    <p class="chart-subtitle" id="aiNote"></p>`
  const details = disclosure('Active ingredient sales', panel)
  details.id = 'productIngredientDetails'
  page.append(details)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null

  const render = (d: ActiveIngredients) => {
    const top = d.ingredients[0], first = d.years[0], last = d.latest_year
    if (!Number.isInteger(first) || !Number.isInteger(last)) throw new Error('Ingredient sales period unavailable')
    const period = first === last ? String(last) : `${first}–${last}`
    q('aiCount').textContent = String(d.distinct_ingredients)
    q('aiResolved').textContent = pct(d.resolved_pct_all_years)
    q('aiExcluded').textContent = pct(d.resolved_pct_all_years === null ? null : 100 - d.resolved_pct_all_years)
    q('aiFinding').textContent = top ? `${cap(top.generic_inn)} leads at ${productChartCurrency(top.net_php_all_years)} in net sales.` : 'No sales with mapped ingredients in this period.'
    q('aiMetrics').hidden = false
    q('aiNote').textContent = `${d.notes.basis} ${d.notes.excluded} Year totals use the recorded rows available for each year. Catalog v2 · decision 022.`
    q('aiStatus').textContent = `Itemized sales · ${period} · Candidate mapping`
    if (!top) return

    const ranking = q('aiRankingList')
    ranking.replaceChildren(...d.ingredients.slice(0, 5).map(ingredient => {
      const item = document.createElement('li')
      const name = document.createElement('strong'); name.textContent = cap(ingredient.generic_inn)
      const net = document.createElement('small'); net.textContent = productChartCurrency(ingredient.net_php_all_years) + ' net sales'
      item.append(name, net)
      return item
    }))
    ranking.hidden = false

    const tb = q<HTMLTableElement>('aiTable'); tb.replaceChildren()
    const cols = ['Active ingredient', 'Drug group (ATC)', `Net sales ${period} (₱)`, 'Share of mapped sales', `Net sales ${last} (₱)`]
    const h = tb.createTHead().insertRow(); cols.forEach((l, i) => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', i > 1); h.append(th) })
    const b = tb.createTBody(); for (const i of d.ingredients) { const r = b.insertRow(); [cap(i.generic_inn), i.atc_group ?? '–', exactPeso.format(i.net_php_all_years), pct(i.share_of_resolved_pct), exactPeso.format(i.net_php_latest_year)]
      .forEach((v, k) => { const td = r.insertCell(); td.textContent = v; td.classList.toggle('num', k > 1) }) }
    q('aiEvidence').hidden = false

    const canvas = q<HTMLCanvasElement>('aiChart')
    canvas.setAttribute('aria-label', `Top active ingredients by recorded net sales in pesos, ${period}`)
    const plot = q('aiPlot')
    plot.style.height = Math.max(180, 40 + d.ingredients.length * 20) + 'px'
    plot.hidden = false
    chart = new Chart(canvas, {type: 'bar', data: {labels: d.ingredients.map(i => cap(i.generic_inn)),
      datasets: [{label: 'Net sales (₱)', data: d.ingredients.map(i => i.net_php_all_years), backgroundColor: '#1E3A5F', maxBarThickness: 28}]},
      options: {indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {display: false},
        tooltip: {callbacks: {label: c => exactPeso.format(Number(c.raw))}}}, scales: {
        x: {beginAtZero: true, ticks: {callback: productChartCurrency}, title: {display: true, text: 'Net sales (₱)'}},
        y: {ticks: {callback: function(value) { return productChartLabel(this.getLabelForValue(Number(value)), this.chart.width < 720 ? 22 : 32, 1) }}},
      }}})
  }
  const load = () => {
    const el = q('aiStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<ActiveIngredients>('/api/sales/active-ingredients', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => {
        if (disposed || controller.signal.aborted) return
        chart?.destroy()
        for (const id of ['aiMetrics', 'aiPlot', 'aiRankingList', 'aiEvidence']) q(id).hidden = true
        q('aiFinding').textContent = ''
        q('aiNote').textContent = ''
        el.textContent = 'Ingredient sales unavailable. Reopen this section to retry.'
      })
      .finally(() => { delete el.dataset.loading })
  }
  details.addEventListener('toggle', () => { if (details.open && !disposed) load() })
  return () => { disposed = true; controller.abort(); chart?.destroy(); details.remove() }
}
