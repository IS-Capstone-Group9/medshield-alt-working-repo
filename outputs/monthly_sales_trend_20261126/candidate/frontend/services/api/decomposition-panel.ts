import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type Components = Record<string, number>
type Margin = {pair: string; margin_from_pct: number; margin_to_pct: number; mix_pts: number; rate_pts: number; top_negative_mix: [string, number][]; top_negative_rate: [string, number][]}
type PriceVolume = {pair: string; by_buyer_php_m: Record<string, Components>; total_change_php_m: number}
type Decomposition = {margin: Margin[]; price_volume: PriceVolume[]; notes: {units: string; costs: string; reading: string}}

const BUYERS: Record<string, string> = {government: 'Government (Quezon)', hospital: 'Hospital (Quezon)', private_accounts: 'Private accounts', house_accounts: 'Office / house accounts',
  business_line_ppe: 'PPE line', business_line_supplies: 'Supplies line', hospital_pharmacy: 'Hospital pharmacy', internal_adjustment: 'Internal adjustments', unresolved: 'Unresolved'}
const PARTS: [string, string, string][] = [['volume', 'More or fewer pieces', '#1E3A5F'], ['price', 'Price per piece', '#C8A24A'], ['new', 'New products', '#3F7F5F'],
  ['lost', 'Lost products', '#B5524A'], ['unit_inconsistent', 'Unit unclear', '#9AA5B1'], ['no_unit', 'No unit recorded', '#CBD5E1']]
const pts = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1) + ' pts'
const mPeso = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + '₱' + Math.abs(v).toFixed(1) + 'M'
const peso = new Intl.NumberFormat('en-PH', {style: 'currency', currency: 'PHP'})
const exactPeso = (millions: number) => peso.format(millions * 1e6)
const buyerChange = (components: Components) => Object.values(components).reduce((total, amount) => total + amount, 0)
const pairLabel = (pair: string) => {
  const [prior, current] = pair.split('->')
  return current === '2026' ? `Jan–Sep ${prior} → Jan–Sep ${current}` : `${prior} → ${current}`
}
const productName = (s: string) => { const [g, st, f] = s.split(' | '); return [g.charAt(0).toUpperCase() + g.slice(1), st && !st.includes('not stated') ? st : '', f && !f.includes('not stated') ? f : ''].filter(Boolean).join(' ') }
const STYLE = `.dc-panel .dc-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .dc-panel dt{font-size:12px;color:var(--text-secondary)}.dc-panel dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .dc-panel h3{font-size:14px;margin:var(--space-4,16px) 0 var(--space-2,8px)}.dc-panel .dc-scroll{overflow:auto;max-width:100%}
  .dc-panel th,.dc-panel td{padding:var(--space-2,8px) var(--space-3,12px);font-size:12px;white-space:nowrap}.dc-panel select{margin-left:var(--space-2,8px)}`

/** Fixed-study sales changes and imputed-cost margin evidence. */
export function installDecompositionPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-revenue')
  if (!page) return () => {}
  const context = document.createElement('details')
  context.id = 'dcWhyContext'
  context.className = 'dashboard-supporting-evidence chart-card'
  const summary = document.createElement('summary')
  summary.textContent = 'Price, volume and buyer breakdown · Fixed study'
  const panel = document.createElement('section'); panel.className = 'chart-card dc-panel'; panel.id = 'dcWhy'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">What moved studied sales?</h2>
    <p id="dcStatus" role="status">Open Sales to load the breakdown.</p>
    <p id="dcFinding" class="analytical-finding"></p>
    <dl class="dc-metrics"><div><dt>Biggest buyer increase</dt><dd id="dcIncrease">–</dd></div><div><dt>Biggest buyer decrease</dt><dd id="dcDecrease">–</dd></div></dl>
    <h3>Sales change by buyer <label>Years<select id="dcPair"></select></label></h3>
    <div style="position:relative;height:260px"><canvas id="dcChart" role="img" aria-label="Sales change by buyer type, split into volume, price, new and lost products"></canvas></div>
    <div class="dc-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Sales change by buyer type"><table id="dcTable" class="product-table"></table></div>
    <section aria-label="Gross margin with imputed costs"><h3>Margin with imputed costs</h3>
      <dl class="dc-metrics"><div><dt id="dcMarginLabel">Gross margin</dt><dd id="dcMargin">–</dd></div><div><dt>Change in products sold</dt><dd id="dcMix">–</dd></div>
        <div><dt>Change within products</dt><dd id="dcRate">–</dd></div></dl>
      <div class="dc-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Products that lowered margin most"><table id="dcDrags" class="product-table"></table></div>
    </section>
    <p class="chart-subtitle" id="dcNote"></p>`
  context.append(summary, panel)
  ;(page.querySelector('#salesOutputPanel-diagnostics') ?? page).append(context)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, chart: Chart | null = null, data: Decomposition | null = null

  const renderPair = () => {
    if (!data) return
    const pv = data.price_volume.find(p => p.pair === q<HTMLSelectElement>('dcPair').value) ?? data.price_volume.at(-1)!
    const ranked = Object.entries(pv.by_buyer_php_m).map(([buyer, components]) => ({label: BUYERS[buyer] ?? buyer, net: buyerChange(components)})).sort((a, b) => b.net - a.net)
    const componentLabel = (row: (typeof ranked)[number] | undefined) => row ? `${row.label} · ${exactPeso(row.net)}` : 'None recorded'
    q('dcIncrease').textContent = componentLabel(ranked.find(row => row.net > 0))
    q('dcDecrease').textContent = componentLabel(ranked.findLast(row => row.net < 0))
    const change = pv.total_change_php_m
    q('dcFinding').textContent = change === 0 ? 'Net sales held steady in the study scope.'
      : `Net sales ${change > 0 ? 'rose' : 'fell'} by ${exactPeso(Math.abs(change))} in the study scope.`
    q('dcStatus').textContent = `Fixed itemized study · ${pairLabel(pv.pair)} · Estimated pieces`
    const allBuyers = Object.entries(pv.by_buyer_php_m)
      .sort((a, b) => Object.values(b[1]).reduce((n, v) => n + Math.abs(v), 0) - Object.values(a[1]).reduce((n, v) => n + Math.abs(v), 0))
    const buyers = allBuyers.filter(([, c]) => Object.values(c).some(v => Math.abs(v) >= 0.05))
    chart?.destroy()
    chart = new Chart(q<HTMLCanvasElement>('dcChart'), {type: 'bar', data: {labels: buyers.map(([b]) => BUYERS[b] ?? b),
      datasets: PARTS.map(([k, l, c]) => ({label: l, data: buyers.map(([, v]) => v[k] ?? 0), backgroundColor: c, stack: 's'}))},
      options: {indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'bottom'}, tooltip: {callbacks: {label: c => `${c.dataset.label}: ${mPeso(Number(c.raw))}`}}},
        scales: {x: {stacked: true, ticks: {callback: v => '₱' + v + 'M'}}, y: {stacked: true}}}})
    const tb = q<HTMLTableElement>('dcTable'); tb.replaceChildren()
    const h = tb.createTHead().insertRow(); ['Buyer', ...PARTS.map(p => p[1]), 'Total'].forEach((l, i) => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', i > 0); h.append(th) })
    const body = tb.createTBody(); for (const [b, c] of allBuyers) { const r = body.insertRow(); [BUYERS[b] ?? b, ...PARTS.map(([k]) => exactPeso(c[k] ?? 0)), exactPeso(buyerChange(c))]
      .forEach((v, i) => { const td = r.insertCell(); td.textContent = v; td.classList.toggle('num', i > 0) }) }
  }
  const render = (d: Decomposition) => {
    const m = d.margin[0], last = d.price_volume.at(-1)
    if (!m || !last) throw new Error('No comparable periods in the fixed study')
    data = d
    const [a, b] = m.pair.split('->')
    q('dcMarginLabel').textContent = `Gross margin, ${a} → ${b}`; q('dcMargin').textContent = `${m.margin_from_pct.toFixed(1)}% → ${m.margin_to_pct.toFixed(1)}%`
    q('dcMix').textContent = pts(m.mix_pts); q('dcRate').textContent = pts(m.rate_pts)
    const dt = q<HTMLTableElement>('dcDrags'); dt.replaceChildren()
    const h = dt.createTHead().insertRow(); ['Product whose own margin fell most', 'Effect on company margin'].forEach((l, i) => { const th = document.createElement('th'); th.scope = 'col'; th.textContent = l; th.classList.toggle('num', i > 0); h.append(th) })
    const body = dt.createTBody(); for (const [p, v] of m.top_negative_rate.slice(0, 5)) { const r = body.insertRow(); [productName(p), pts(v)].forEach((x, i) => { const td = r.insertCell(); td.textContent = x; td.classList.toggle('num', i > 0) }) }
    const sel = q<HTMLSelectElement>('dcPair'); sel.replaceChildren(...d.price_volume.map(p => new Option(pairLabel(p.pair), p.pair))); sel.value = last.pair
    renderPair()
    q('dcNote').textContent = `The sales breakdown includes groups with positive net itemized sales by product, month and buyer. ${d.notes.reading} ${d.notes.units} ${d.notes.costs} The chart omits buyers whose components are all below ₱50,000 in absolute value. The table includes them.`
  }
  q<HTMLSelectElement>('dcPair').addEventListener('change', renderPair)
  const load = () => {
    const el = q('dcStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<Decomposition>('/api/sales/decomposition', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = 'Breakdown unavailable. Reopen the page to retry; no substitute values were used.' })
      .finally(() => { delete el.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'revenue') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); context.remove() }
}
