import {getJson} from './api-client'

type Count = {flag: string; labels: number; net_php_24m: number}
type Item = {product: string; business_category: string | null; generic: string | null; abc: string; months_sold: number; net_php_24m: number; last_sold: string | null; flag: string; reason: string}
type Family = {family: string; business_category: string | null; months_sold_last_6: number; probability: number; outlook: string; net_php_12m: number}
type Ingredient = {ingredient: string; atc_group: string | null; point_php: number; low_php: number; high_php: number}
type Planning = {latest_month: string; target_month: string
  reduce: {counts: Count[]; items: Item[]; list_limit_per_flag: number}
  predict: {families: Family[]; validated: {auc_candidate: number; brier_candidate: number; brier_baseline: number; cases: number}}
  forecast: {ingredients: Ingredient[]; total_point_php: number; backtest: {test_wape_pct: number; test_bias_pct: number; test_inside_range_pct: number; cases_test: number}}}

const peso = (v: number) => '₱' + Math.round(v).toLocaleString('en-PH')
const mPeso = (v: number) => Math.abs(v) >= 1e6 ? '₱' + (v / 1e6).toFixed(1) + 'M' : peso(v)
const month = (k: string) => new Date(k + '-01T00:00:00Z').toLocaleDateString('en-PH', {month: 'short', year: 'numeric', timeZone: 'UTC'})
const csvCell = (v: unknown) => /[",\r\n]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? '')
const FLAG: Record<string, [string, string]> = {
  consolidate: ['Consolidate', 'Same generic, strength and form as a better-selling label'],
  slow_mover: ['Slow mover', 'Class C, sold in 3 or fewer of the last 24 months'],
  non_core: ['Non-core', 'Non-medical goods and services'],
  dormant: ['Dormant', 'No sale since before January 2025'],
  keep: ['Keep', 'Active pharmacy, hospital and medical lines'],
}
const STYLE = `.plan-panel{min-width:0}.plan-panel section{margin-top:20px}.plan-panel h3{font-size:15px;margin:0 0 6px}
  .plan-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin:10px 0;padding:0;list-style:none}
  .plan-cards li{border:1px solid var(--border,#d5dee9);border-radius:6px;padding:10px}.plan-cards strong{display:block;font-size:18px}
  .plan-cards span{font-size:12px;color:var(--text-secondary,#526477)}
  .plan-panel .plan-controls{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:8px 0}
  .plan-panel select,.plan-panel button{padding:8px;border:1px solid var(--border,#cad2da);border-radius:6px;background:var(--bg-card,#fff);color:inherit;max-width:100%}
  .plan-panel :focus-visible{outline:2px solid #335f78;outline-offset:3px}
  .plan-scroll{max-height:420px;overflow:auto}.plan-panel table{width:100%;border-collapse:collapse;font-size:13px}
  .plan-panel th,.plan-panel td{padding:6px 8px;text-align:left;border-top:1px solid var(--border,#e3e8ee);overflow-wrap:anywhere}
  .plan-panel .num{text-align:right;font-variant-numeric:tabular-nums}.plan-note{font-size:12px;color:var(--text-secondary,#526477)}`

function fill(table: HTMLTableElement, head: [string, boolean][], rows: (string | number)[][]) {
  table.replaceChildren(); const tr = table.createTHead().insertRow()
  for (const [h, n] of head) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = h; if (n) th.className = 'num'; tr.append(th) }
  const body = table.createTBody()
  for (const row of rows) { const r = body.insertRow(); row.forEach((v, i) => { const td = r.insertCell(); td.textContent = String(v); if (head[i][1]) td.className = 'num' }) }
}
function download(name: string, head: string[], rows: unknown[][]) {
  const url = URL.createObjectURL(new Blob(['﻿' + [head, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n')], {type: 'text/csv;charset=utf-8'}))
  const a = Object.assign(document.createElement('a'), {href: url, download: name}); a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * Products → Planning studies: reduce (review flags), predict (chance each top family sells next month, P5 rule) and
 * forecast (routine pesos for steady ingredients with a backtested range). Gateway-checked tables; unavailable state on failure.
 */
export function installProductPlanningPanel(root: HTMLElement) {
  const products = root.querySelector<HTMLElement>('#page-products')
  if (!products || products.querySelector('#planPanel')) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card plan-panel'; panel.id = 'planPanel'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Product planning: reduce, predict, forecast</h2>
    <p id="planStatus" role="status">Loading product planning…</p>
    <p id="planSummary" class="analytical-finding" data-summary-keep></p>
    <ul class="plan-cards" id="planHeadline" data-summary-keep></ul>
    <section aria-labelledby="planReduceTitle"><h3 id="planReduceTitle">1. Reduce: products to review</h3>
      <ul class="plan-cards" id="planReduceCards"></ul>
      <div class="plan-controls"><label for="planFlag">Show</label><select id="planFlag"><option value="consolidate">Consolidate</option><option value="slow_mover">Slow movers</option><option value="non_core">Non-core</option></select>
        <button type="button" id="planReduceExport" class="btn btn-secondary" disabled>Export review list CSV</button></div>
      <div class="plan-scroll" tabindex="0" role="region" aria-label="Products to review"><table id="planReduceTable"></table></div>
      <p class="plan-note" id="planReduceNote"></p></section>
    <section aria-labelledby="planPredictTitle"><h3 id="planPredictTitle">2. Predict: will each top product family sell next month?</h3>
      <ul class="plan-cards" id="planPredictCards"></ul>
      <div class="plan-controls"><button type="button" id="planPredictExport" class="btn btn-secondary" disabled>Export outlook CSV</button></div>
      <div class="plan-scroll" tabindex="0" role="region" aria-label="Chance each top family sells next month"><table id="planPredictTable"></table></div>
      <p class="plan-note" id="planPredictNote"></p></section>
    <section aria-labelledby="planForecastTitle"><h3 id="planForecastTitle">3. Forecast: steady medicines, routine sales</h3>
      <div class="plan-controls"><button type="button" id="planForecastExport" class="btn btn-secondary" disabled>Export forecast CSV</button></div>
      <div class="plan-scroll" tabindex="0" role="region" aria-label="Routine sales forecast for steady medicines"><table id="planForecastTable"></table></div>
      <p class="plan-note" id="planForecastNote"></p></section>
    <p class="plan-note">Review prompts and planning figures only. They do not approve delisting, purchases or stock levels; check stock, lead times and expiry first.</p>`
  products.append(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, data: Planning | null = null

  const renderReduce = () => {
    if (!data) return; const flag = q<HTMLSelectElement>('planFlag').value
    const rows = data.reduce.items.filter(i => i.flag === flag)
    fill(q<HTMLTableElement>('planReduceTable'), [['Product', false], ['Category', false], ['Class (24 mo)', false], ['Months sold', true], ['Sales, 24 months', true], ['Last sold', false], ['Why', false]],
      rows.map(i => [i.product, i.business_category ?? '–', i.abc, i.months_sold, peso(i.net_php_24m), i.last_sold ? month(i.last_sold) : '–', i.reason]))
    const total = data.reduce.counts.find(c => c.flag === flag)?.labels ?? 0
    q('planReduceNote').textContent = `${FLAG[flag][1]}. Showing ${rows.length.toLocaleString()} of ${total.toLocaleString()} labels, highest sales first. Flags are prompts for owner review.`
  }
  const render = (d: Planning) => {
    data = d; const target = month(d.target_month)
    q('planReduceCards').innerHTML = ''
    for (const c of d.reduce.counts) { const li = document.createElement('li'); li.innerHTML = '<span></span><strong></strong><span></span>'
      const [a, b, e] = li.children; a.textContent = FLAG[c.flag]?.[0] ?? c.flag; b.textContent = c.labels.toLocaleString() + ' labels'; e.textContent = mPeso(c.net_php_24m) + ' in 24 months'; q('planReduceCards').append(li) }
    renderReduce()
    const by = (o: string) => d.predict.families.filter(f => f.outlook === o).length
    q('planPredictCards').innerHTML = ''
    for (const [label, n] of [['Likely to sell', by('likely')], ['Possible', by('possible')], ['Unlikely', by('unlikely')]] as const) {
      const li = document.createElement('li'); li.innerHTML = '<span></span><strong></strong>'; li.children[0].textContent = label; li.children[1].textContent = `${n} families`; q('planPredictCards').append(li) }
    fill(q<HTMLTableElement>('planPredictTable'), [['Product family', false], ['Category', false], ['Months sold of last 6', true], [`Chance of a sale in ${target}`, true], ['Outlook', false], ['Sales, 12 months', true]],
      d.predict.families.map(f => [f.family, f.business_category ?? '–', f.months_sold_last_6, Math.round(f.probability * 100) + '%', f.outlook, peso(f.net_php_12m)]))
    const v = d.predict.validated
    q('planPredictNote').textContent = `Class-A families only. Chance = share of the last six months with a sale. Tested on ${v.cases.toLocaleString()} family-months (2024–2026): AUC ${v.auc_candidate.toFixed(2)}, Brier ${v.brier_candidate.toFixed(3)} vs ${v.brier_baseline.toFixed(3)} for "sold last month". It says whether a family sells, not how much.`
    fill(q<HTMLTableElement>('planForecastTable'), [['Ingredient', false], ['Group', false], [`Routine forecast, ${target}`, true], ['Likely range', true]],
      d.forecast.ingredients.map(i => [i.ingredient, i.atc_group ?? '–', peso(i.point_php), `${peso(i.low_php)} – ${peso(i.high_php)}`]))
    const b = d.forecast.backtest
    q('planForecastNote').textContent = `Only steady, routine-led ingredients (class A or B, smooth demand) get a peso forecast: ${d.forecast.ingredients.length} ingredients, ${peso(d.forecast.total_point_php)} in total. Six-month average; range from 2022–2023 errors. Backtest 2024–2026 (${b.cases_test} cases): ${b.test_wape_pct.toFixed(1)}% error, bias ${b.test_bias_pct.toFixed(1)}%, ${b.test_inside_range_pct.toFixed(0)}% of actuals inside the range. Other products sell too irregularly for a reliable peso forecast; use part 2.`
    for (const id of ['planReduceExport', 'planPredictExport', 'planForecastExport']) q<HTMLButtonElement>(id).disabled = false
    const flagged = d.reduce.counts.filter(c => c.flag !== 'keep'), keep = d.reduce.counts.find(c => c.flag === 'keep')
    const headline: [string, string, string][] = [
      ['Reduce', `${flagged.reduce((n, c) => n + c.labels, 0).toLocaleString()} labels to review`, `${(keep?.labels ?? 0).toLocaleString()} active labels carry ${mPeso(keep?.net_php_24m ?? 0)} of 24-month sales`],
      ['Predict', `${by('likely')} of ${d.predict.families.length} top families likely to sell`, `in ${target}; ${by('unlikely')} unlikely`],
      ['Forecast', `${peso(d.forecast.total_point_php)} routine`, `${d.forecast.ingredients.length} steady medicines in ${target}; ${b.test_wape_pct.toFixed(0)}% backtest error`]]
    q('planHeadline').innerHTML = ''
    for (const [k, v, n] of headline) { const li = document.createElement('li'); li.innerHTML = '<span></span><strong></strong><span></span>'; li.children[0].textContent = k; li.children[1].textContent = v; li.children[2].textContent = n; q('planHeadline').append(li) }
    q('planSummary').textContent = `Review ${flagged.reduce((n, c) => n + c.labels, 0).toLocaleString()} labels for consolidation or delisting; ${by('likely')} top families are likely to sell in ${target}. Open Details for the lists, chances and ranges.`
    q('planStatus').textContent = `Live data · sales through ${month(d.latest_month)} · checked against the stored summary`
  }
  q('planFlag').addEventListener('change', renderReduce)
  q('planReduceExport').addEventListener('click', () => data && download('medshield_product_review.csv', ['product', 'category', 'generic', 'class_24m', 'months_sold_24m', 'net_php_24m', 'last_sold', 'flag', 'reason'],
    data.reduce.items.map(i => [i.product, i.business_category, i.generic, i.abc, i.months_sold, i.net_php_24m.toFixed(2), i.last_sold, i.flag, i.reason])))
  q('planPredictExport').addEventListener('click', () => data && download(`medshield_sell_outlook_${data.target_month}.csv`, ['family', 'category', 'months_sold_last_6', 'probability', 'outlook', 'net_php_12m'],
    data.predict.families.map(f => [f.family, f.business_category, f.months_sold_last_6, f.probability, f.outlook, f.net_php_12m.toFixed(2)])))
  q('planForecastExport').addEventListener('click', () => data && download(`medshield_steady_medicine_forecast_${data.target_month}.csv`, ['ingredient', 'group', 'routine_forecast_php', 'range_low_php', 'range_high_php'],
    data.forecast.ingredients.map(i => [i.ingredient, i.atc_group, i.point_php.toFixed(2), i.low_php.toFixed(2), i.high_php.toFixed(2)])))
  getJson<Planning>('/api/sales/product-planning', {signal: controller.signal}).then(d => { if (!disposed) render(d) })
    .catch(() => { if (!disposed && !controller.signal.aborted) q('planStatus').textContent = 'Product planning unavailable. No substitute values are shown. Reload the page to retry.' })
  return () => { disposed = true; controller.abort(); panel.remove() }
}
