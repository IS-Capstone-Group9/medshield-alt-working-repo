import Chart from 'chart.js/auto'
import {getJson} from './api-client'

type Segment = {segment: string; share_before_pct: number; share_after_pct: number; margin_before_pct: number | null; margin_after_pct: number | null; mix_pts: number; rate_pts: number}
type Split = {mix_pts: number; rate_pts: number; segments: Segment[]} | null
type Year = {year: number; months: number; net_php: number; gross_margin_php: number; margin_pct: number | null; margin_coverage_pct: number | null
  change: {from_year: number; change_pts: number; by_buyer: Split; by_category: Split} | null}
type Product = {product: string; net_php: number; margin_pct: number | null; prior_net_php: number | null; prior_margin_pct: number | null}
type Buyer = {buyer: string; share_pct: number; active_months: number; months: number; total_orders: number; median_orders_per_active_month: number | null; monthly_sales_cv: number | null; pattern: string}
type Drivers = {source: {dataset_id: string; fact_version: number}; latest_year: number; latest_year_months: number; years: Year[]
  products: {year: number; compared_with: number | null; company_margin_pct: number | null; top: Product[]; low_margin: Product[]}
  regularity: {from: string | null; to: string | null; buyers: Buyer[]}; notes: Record<'margin' | 'split' | 'labels' | 'regularity', string>}

const peso = (v: number | null | undefined) => v === null || v === undefined || !Number.isFinite(v) ? '–' : '₱' + Math.round(v).toLocaleString('en-PH')
const pct = (v: number | null | undefined, d = 1) => v === null || v === undefined || !Number.isFinite(v) ? '–' : v.toFixed(d) + '%'
const pts = (v: number | null | undefined) => v === null || v === undefined || !Number.isFinite(v) ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v).toFixed(1) + ' pts'
const title = (s: string) => s.replace(/_/g, ' ').toLowerCase().replace(/^./, c => c.toUpperCase())
const STYLE = `.md-panel{min-width:0}.md-panel .md-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:var(--space-3);margin:var(--space-3) 0}
  .md-panel dt{font-size:12px;color:var(--text-secondary)}.md-panel dd{margin:var(--space-1) 0;font-size:20px;font-weight:600}
  .md-panel .md-scroll{overflow:auto;max-width:100%;margin:var(--space-3) 0}.md-panel th,.md-panel td{padding:var(--space-2) var(--space-3);font-size:12px;white-space:nowrap}
  .md-panel td:first-child,.md-panel th:first-child{white-space:normal;overflow-wrap:anywhere;min-width:110px}.md-panel p{margin:var(--space-2) 0;line-height:1.5}
  .md-panel details{margin:var(--space-3) 0}.md-panel summary{cursor:pointer;font-weight:600;padding:var(--space-2) 0}.md-panel summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  .md-panel .md-controls{display:flex;flex-wrap:wrap;gap:var(--space-3);align-items:center;margin:var(--space-2) 0}.md-panel select{min-height:32px}`

function table(el: HTMLTableElement, head: [string, boolean][], rows: (string | number)[][]) {
  el.replaceChildren()
  const tr = el.createTHead().insertRow()
  for (const [label, numeric] of head) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = label; th.classList.toggle('num', numeric); tr.append(th) }
  const body = el.createTBody()
  for (const row of rows) { const r = body.insertRow(); row.forEach((v, i) => { const td = r.insertCell(); td.textContent = String(v); td.classList.toggle('num', head[i]?.[1] ?? false) }) }
}
const scroll = (id: string, label: string) => `<div class="md-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="${label}"><table id="${id}" class="product-table"></table></div>`

/**
 * Why gross margin moved (mix vs rate by buyer label and product type), high-sales low-margin products, and order
 * regularity by buyer label. Live Gold through the gateway; explicit unavailable state on failure. Description only.
 */
export function installMarginDriversPanel(root: HTMLElement) {
  const revenue = root.querySelector<HTMLElement>('#page-revenue')
  if (!revenue) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card md-panel'; panel.id = 'mdMarginDrivers'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><h2 class="chart-title">Margin by buyer and product type</h2>
    <p id="mdStatus" role="status">Open Sales Diagnostics to load margin drivers.</p>
    <p id="mdFinding" class="analytical-finding"></p>
    <dl class="md-metrics"><div><dt>Gross margin, first → latest year</dt><dd id="mdRange">–</dd></div>
      <div><dt>Largest yearly drop</dt><dd id="mdDrop">–</dd></div>
      <div><dt>Main cause of that drop</dt><dd id="mdCause">–</dd></div>
      <div><dt>High-sales products well below average margin</dt><dd id="mdLowCount">–</dd></div></dl>
    <div class="md-chart" style="position:relative;height:260px"><canvas id="mdChart" role="img" aria-label="Yearly change in gross margin, split into mix and rate, in percentage points"></canvas></div>
    <p class="md-legend-note" data-summary-keep style="font-size:12px;color:var(--text-secondary)">Mix: sales moved between buyers with different margins. Rate: margin changed within the same buyer.</p>
    <h3>Gross margin by year</h3>${scroll('mdYears', 'Gross margin and its mix and rate split by year')}
    <h3>What moved it</h3>
    <div class="md-controls"><label for="mdYear">Change into</label><select id="mdYear"></select>
      <label for="mdDim">Split by</label><select id="mdDim"><option value="by_buyer">Buyer label</option><option value="by_category">Product type</option></select></div>
    ${scroll('mdSegments', 'Contribution of each segment to the selected margin change')}
    <details><summary>Products: top sellers and low-margin items</summary><p id="mdProductNote"></p>
      <h4>Top products by sales</h4>${scroll('mdTop', 'Top products by sales with margin')}
      <h4>High-sales products well below the company margin</h4>${scroll('mdLow', 'High-sales products with low margin')}</details>
    <details><summary>How regularly each buyer orders</summary><p id="mdRegNote"></p>${scroll('mdRegularity', 'Order regularity by buyer label')}</details>
    <p class="chart-subtitle" id="mdNotes"></p>`
  revenue.append(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController(); let disposed = false, data: Drivers | null = null, chart: Chart | null = null

  const renderSegments = () => {
    if (!data) return
    const y = data.years.find(v => v.year === Number(q<HTMLSelectElement>('mdYear').value)), dim = q<HTMLSelectElement>('mdDim').value as 'by_buyer' | 'by_category'
    const s = y?.change?.[dim]
    table(q<HTMLTableElement>('mdSegments'), [['Segment', false], ['Share before', true], ['Share after', true], ['Margin before', true], ['Margin after', true], ['Mix', true], ['Rate', true], ['Total', true]],
      s ? [...s.segments.map(r => [title(r.segment), pct(r.share_before_pct, 0), pct(r.share_after_pct, 0), pct(r.margin_before_pct, 0), pct(r.margin_after_pct, 0), pts(r.mix_pts), pts(r.rate_pts), pts(r.mix_pts + r.rate_pts)]),
        ['All', '100%', '100%', pct(data.years.find(v => v.year === y!.change!.from_year)?.margin_pct, 0), pct(y!.margin_pct, 0), pts(s.mix_pts), pts(s.rate_pts), pts(y!.change!.change_pts)]] : [])
  }
  const render = (d: Drivers) => {
    data = d
    const ys = d.years, first = ys[0], last = ys.at(-1)!, changes = ys.filter(y => y.change)
    const byRate = (s: NonNullable<Split>) => [...s.segments].sort((a, c) => a.rate_pts - c.rate_pts)[0]
    const drop = changes.reduce<Year | null>((m, y) => !m || y.change!.change_pts < m.change!.change_pts ? y : m, null)
    q('mdRange').textContent = `${pct(first.margin_pct, 0)} → ${pct(last.margin_pct, 0)} (${first.year}–${last.year})`
    if (drop?.change && drop.change.change_pts < 0) {
      q('mdDrop').textContent = `${pts(drop.change.change_pts)} in ${drop.year}`
      const b = drop.change.by_buyer, top = b ? byRate(b) : undefined
      q('mdCause').textContent = b ? (Math.abs(b.rate_pts) >= Math.abs(b.mix_pts) ? `Rate: margin fell within buyers${top ? ` (mostly ${title(top.segment)})` : ''}` : `Mix: sales shifted to lower-margin buyers`) : '–'
    }
    q('mdLowCount').textContent = `${d.products.low_margin.length} in ${d.products.year}`
    // The two largest drops, in year order; a rate drop names the buyer whose own margin moved most.
    const drops = changes.filter(y => y.change!.change_pts <= -3).sort((a, c) => a.change!.change_pts - c.change!.change_pts).slice(0, 2).sort((a, c) => a.year - c.year).map(y => {
      const b = y.change!.by_buyer, seg = b ? byRate(b) : undefined
      const why = !b ? '' : Math.abs(b.rate_pts) >= Math.abs(b.mix_pts) ? `lower margins within ${seg ? title(seg.segment) : 'buyers'}` : 'more sales to lower-margin buyers'
      return `${pts(y.change!.change_pts)} in ${y.year}${why ? ` (${why})` : ''}` })
    q('mdFinding').textContent = `Gross margin went from ${pct(first.margin_pct, 0)} in ${first.year} to ${pct(last.margin_pct, 0)} in ${last.year}${last.months < 12 ? ` (${last.months} months)` : ''}.`
      + (drops.length ? ` The biggest drops: ${drops.join('; ')}.` : '')
    chart?.destroy()
    chart = new Chart(q<HTMLCanvasElement>('mdChart'), {type: 'bar', data: {labels: changes.map(y => String(y.year)), datasets: [
      {label: 'Mix', data: changes.map(y => y.change!.by_buyer?.mix_pts ?? null), backgroundColor: '#8FA9C8', stack: 's'},
      {label: 'Rate', data: changes.map(y => y.change!.by_buyer?.rate_pts ?? null), backgroundColor: '#1E3A5F', stack: 's'}]},
      options: {responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'bottom'},
        tooltip: {callbacks: {label: c => `${c.dataset.label}: ${pts(Number(c.raw))}`, footer: items => `Total: ${pts(changes[items[0].dataIndex].change!.change_pts)}`}}},
        scales: {x: {stacked: true}, y: {stacked: true, title: {display: true, text: 'Change in margin (points)'}, ticks: {callback: v => `${v} pts`}}}}})
    table(q<HTMLTableElement>('mdYears'), [['Year', false], ['Months recorded', true], ['Net sales', true], ['Gross margin', true], ['Margin', true], ['Rows with margin', true], ['Change', true], ['Mix (buyer)', true], ['Rate (buyer)', true]],
      ys.map(y => [String(y.year), String(y.months), peso(y.net_php), peso(y.gross_margin_php), pct(y.margin_pct), pct(y.margin_coverage_pct, 0), pts(y.change?.change_pts), pts(y.change?.by_buyer?.mix_pts), pts(y.change?.by_buyer?.rate_pts)]))
    const sel = q<HTMLSelectElement>('mdYear'); sel.replaceChildren(...changes.map(y => new Option(`${y.change!.from_year} → ${y.year}`, String(y.year))))
    sel.value = String((drop ?? changes.at(-1))?.year ?? ''); renderSegments()
    const prodHead: [string, boolean][] = [['Product (source label)', false], [`Sales ${d.products.year}`, true], ['Margin', true], [`Sales ${d.products.compared_with ?? ''}`, true], ['Margin before', true]]
    const prodRow = (p: Product) => [p.product, peso(p.net_php), pct(p.margin_pct, 0), peso(p.prior_net_php), pct(p.prior_margin_pct, 0)]
    table(q<HTMLTableElement>('mdTop'), prodHead, d.products.top.map(prodRow)); table(q<HTMLTableElement>('mdLow'), prodHead, d.products.low_margin.map(prodRow))
    q('mdProductNote').textContent = `${d.products.year}${d.latest_year_months < 12 ? ` (${d.latest_year_months} months)` : ''}. Low margin means among the top 50 sellers and more than 10 points below the company margin of ${pct(d.products.company_margin_pct, 0)}.`
    table(q<HTMLTableElement>('mdRegularity'), [['Buyer label', false], ['Share of sales', true], ['Months with orders', true], ['Orders', true], ['Typical orders a month', true], ['Monthly sales variation (CV)', true], ['Pattern', false]],
      d.regularity.buyers.map(b => [title(b.buyer), pct(b.share_pct, 0), `${b.active_months} of ${b.months}`, b.total_orders.toLocaleString(), b.median_orders_per_active_month?.toString() ?? '–', b.monthly_sales_cv?.toFixed(2) ?? '–', b.pattern]))
    q('mdRegNote').textContent = `${d.regularity.from} to ${d.regularity.to}. ${d.notes.regularity}`
    q('mdNotes').innerHTML = ''; q('mdNotes').append(Object.assign(document.createElement('strong'), {textContent: 'Reading notes: '}), `${d.notes.margin} ${d.notes.split} ${d.notes.labels} Description only; nothing here authorizes a purchase.`)
    q('mdStatus').textContent = `Live from Gold · dataset ${d.source.dataset_id.slice(0, 12)}… v${d.source.fact_version} · ${d.latest_year} covers ${d.latest_year_months} month${d.latest_year_months === 1 ? '' : 's'}.`
  }
  const onSelect = () => renderSegments()
  q('mdYear').addEventListener('change', onSelect); q('mdDim').addEventListener('change', onSelect)
  const load = () => {
    const el = q('mdStatus'); if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'; el.textContent = 'Loading from Gold…'
    getJson<Drivers>('/api/sales/margin-drivers', {signal: controller.signal}).then(d => { if (disposed) return; render(d); el.dataset.loaded = 'true' })
      .catch(() => { if (!disposed && !controller.signal.aborted) el.textContent = 'Margin drivers unavailable. Reopen the page to retry; no substitute values were used.' })
      .finally(() => { delete el.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'revenue') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (revenue.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
