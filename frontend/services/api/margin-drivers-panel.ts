import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {salesPartialYearPlugin} from './sales-diagnostics-runtime'

type Segment = {segment: string; share_before_pct: number; share_after_pct: number; margin_before_pct: number | null; margin_after_pct: number | null; mix_pts: number; rate_pts: number}
type Split = {mix_pts: number; rate_pts: number; segments: Segment[]} | null
type Year = {year: number; months: number; net_php: number; gross_margin_php: number; margin_pct: number | null; margin_coverage_pct: number | null
  coverage?: {row_coverage_pct: number | null; missing_cost_positive_php: number | null; missing_cost_negative_php: number | null; value_coverage_change_pts: number | null; cohort_shift_flag: boolean}
  change: {from_year: number; change_pts: number; by_buyer: Split; by_category: Split} | null}
type Product = {product: string; net_php: number; margin_pct: number | null; prior_net_php: number | null; prior_margin_pct: number | null}
type Buyer = {buyer: string; share_pct: number; active_months: number; months: number; total_orders: number; median_orders_per_active_month: number | null; monthly_sales_cv: number | null; pattern: string}
type Drivers = {source: {dataset_id: string; fact_version: number}; latest_year: number; latest_year_months: number; years: Year[]
  products: {year: number; compared_with: number | null; company_margin_pct: number | null; top: Product[]; low_margin: Product[]}
  regularity: {from: string | null; to: string | null; buyers: Buyer[]}; notes: Record<'margin' | 'split' | 'labels' | 'regularity', string> & {coverage?: string}}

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
  const growth = revenue?.querySelector('#salesOutputPanel-growth')
  if (!revenue || !growth) return () => {}
  const panel = document.createElement('section'); panel.className = 'chart-card md-panel'; panel.id = 'mdMarginDrivers'; panel.setAttribute('data-runtime-panel', ''); panel.dataset.summaryLayout = 'done'
  panel.setAttribute('aria-labelledby', 'mdHeading')
  panel.innerHTML = `<style>${STYLE}</style><h2 id="mdHeading" class="chart-title">Gross margin drivers</h2>
    <p id="mdStatus" role="status">Open Sales Diagnostics to load margin drivers.</p>
    <p id="mdCoverageWarn" class="chart-subtitle" hidden></p>
    <p id="mdFinding" class="analytical-finding"></p>
    <dl class="md-metrics"><div><dt>Margin, then → now</dt><dd id="mdRange">–</dd></div>
      <div><dt>Biggest drop</dt><dd id="mdDrop">–</dd></div>
      <div><dt>Main reason</dt><dd id="mdCause">–</dd></div>
      <div><dt>Low-margin best sellers</dt><dd id="mdLowCount">–</dd></div></dl>
    <div class="md-chart" style="position:relative;height:260px" hidden><canvas id="mdChart" role="img" aria-label="Yearly change in margin: from buyer shifts and from margin changes within buyers"></canvas></div>
    <details id="mdMarginDriversDetails" class="summary-layout-details" data-summary-keep><summary>View detail tables</summary>
    <h3>Gross margin by year</h3>${scroll('mdYears', 'Gross margin and its mix and rate split by year')}
    <h3>What moved it</h3>
    <div class="md-controls"><label for="mdYear">Change into</label><select id="mdYear"></select>
      <label for="mdDim">Split by</label><select id="mdDim"><option value="by_buyer">Buyer label</option><option value="by_category">Product type</option></select></div>
    ${scroll('mdSegments', 'Contribution of each segment to the selected margin change')}
    <details><summary>Products: top sellers and low-margin items</summary><p id="mdProductNote"></p>
      <h4>Top products by sales</h4>${scroll('mdTop', 'Top products by sales with margin')}
      <h4>High-sales products well below the company margin</h4>${scroll('mdLow', 'High-sales products with low margin')}</details>
    <details><summary>How regularly each buyer orders</summary><p id="mdRegNote"></p>${scroll('mdRegularity', 'Order regularity by buyer label')}</details>
    <p class="chart-subtitle" id="mdNotes"></p></details>`
  growth.append(panel)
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
    const highlights = growth.querySelector('#salesGrowthMarginHighlights')
    if (highlights) {
      const margin = document.createElement('p')
      margin.textContent = `${last.year} gross margin: ${pct(last.margin_pct)} · ${last.months} recorded months with usable cost data`
      const heading = document.createElement('h3')
      heading.textContent = 'Where margin fell'
      highlights.replaceChildren(margin, heading)
      for (const year of changes.filter(y => y.change!.change_pts < 0).sort((a, b) => a.change!.change_pts - b.change!.change_pts).slice(0, 2)) {
        const change = year.change!, buyers = change.by_buyer
        const row = document.createElement('p')
        const reason = buyers ? Math.abs(buyers.rate_pts) >= Math.abs(buyers.mix_pts)
          ? ' · Lower margins within buyer groups' : ' · More sales from lower-margin buyers' : ''
        row.textContent = `${year.year} · ${pts(change.change_pts)}${reason}`
        highlights.append(row)
      }
      const link = document.createElement('button')
      link.type = 'button'; link.className = 'btn btn-secondary'; link.textContent = 'View margin breakdown'
      link.onclick = () => {
        const details = q<HTMLDetailsElement>('mdMarginDriversDetails')
        details.open = true
        details.querySelector('summary')?.focus()
      }
      highlights.append(link)
    }
    q('mdRange').textContent = `${pct(first.margin_pct, 0)} → ${pct(last.margin_pct, 0)}`
    if (drop?.change && drop.change.change_pts < 0) {
      q('mdDrop').textContent = `${Math.round(drop.change.change_pts)} pts (${drop.year})`
      const b = drop.change.by_buyer, top = b ? byRate(b) : undefined
      q('mdCause').textContent = b ? (Math.abs(b.rate_pts) >= Math.abs(b.mix_pts) ? `${top ? title(top.segment) : 'Buyer'} margins fell` : 'More low-margin buyers') : '–'
    }
    q('mdLowCount').textContent = String(d.products.low_margin.length)
    // The two largest drops, in year order; a rate drop names the buyer whose own margin moved most.
    const drops = changes.filter(y => y.change!.change_pts <= -3).sort((a, c) => a.change!.change_pts - c.change!.change_pts).slice(0, 2).sort((a, c) => a.year - c.year).map(y => {
      const b = y.change!.by_buyer, seg = b ? byRate(b) : undefined
      const why = !b ? '' : Math.abs(b.rate_pts) >= Math.abs(b.mix_pts) ? `${seg ? title(seg.segment) : 'buyer'} margins fell` : 'more sales to low-margin buyers'
      return `${y.year}${why ? ` (${why})` : ''}` })
    const firstMargin = first.margin_pct, lastMargin = last.margin_pct
    const change = firstMargin === null || lastMargin === null ? null : lastMargin - firstMargin
    const marginFinding = change === null ? 'The first and latest margins cannot be compared.'
      : change === 0 ? `Margin held at ${pct(lastMargin, 0)}.`
      : `Margin ${change < 0 ? 'fell' : 'rose'} from ${pct(firstMargin, 0)} to ${pct(lastMargin, 0)}.`
    q('mdFinding').textContent = marginFinding + (drops.length ? ` Biggest drops: ${drops.join(' and ')}.` : '')
    chart?.destroy()
    const canvas = q<HTMLCanvasElement>('mdChart')
    canvas.parentElement!.hidden = !changes.length
    chart = changes.length ? new Chart(canvas, {type: 'bar', data: {labels: changes.map(y => y.year === d.latest_year && d.latest_year_months < 12 ? `${y.year} YTD` : String(y.year)), datasets: [
      {label: 'Buyer mix', data: changes.map(y => y.change!.by_buyer?.mix_pts ?? null), backgroundColor: '#21827D', stack: 's', maxBarThickness: 44},
      {label: 'Within-buyer margin', data: changes.map(y => y.change!.by_buyer?.rate_pts ?? null), backgroundColor: '#263F7C', stack: 's', maxBarThickness: 44}]},
      plugins: [salesPartialYearPlugin],
      options: {responsive: true, maintainAspectRatio: false, animation: false, plugins: {legend: {position: 'bottom'},
        tooltip: {callbacks: {label: c => `${c.dataset.label}: ${pts(Number(c.raw))}`, footer: items => `Total: ${pts(changes[items[0].dataIndex].change!.change_pts)}`}}},
        scales: {
          x: {stacked: true, border: {display: true, color: '#334155'}, grid: {drawOnChartArea: false}, title: {display: true, text: 'Year'}, ticks: {maxRotation: 0, includeBounds: true}},
          y: {stacked: true, beginAtZero: true, border: {display: true, color: '#334155'}, grid: {color: c => c.tick.value === 0 ? '#475569' : '#E2E8F0', lineWidth: c => c.tick.value === 0 ? 1.5 : 1},
            title: {display: true, text: 'Margin change (pts)'}, ticks: {callback: v => `${v} pts`}},
        }}}) : null
    table(q<HTMLTableElement>('mdYears'), [['Year', false], ['Months recorded', true], ['Net sales', true], ['Gross margin', true], ['Margin', true], ['Sales with cost (value)', true], ['Lines with cost', true], ['Sales without cost', true], ['Change', true], ['Buyer mix', true], ['Within-buyer margin', true]],
      ys.map(y => [String(y.year), String(y.months), peso(y.net_php), peso(y.gross_margin_php), pct(y.margin_pct),
        pct(y.margin_coverage_pct, 0) + (y.coverage?.cohort_shift_flag ? ' ⚠' : ''), pct(y.coverage?.row_coverage_pct ?? null, 0),
        y.coverage?.missing_cost_positive_php == null ? '–' : peso(y.coverage.missing_cost_positive_php + (y.coverage.missing_cost_negative_php ?? 0)), pts(y.change?.change_pts), pts(y.change?.by_buyer?.mix_pts), pts(y.change?.by_buyer?.rate_pts)]))
    const sel = q<HTMLSelectElement>('mdYear'); sel.replaceChildren(...changes.map(y => new Option(`${y.change!.from_year} → ${y.year}`, String(y.year))))
    sel.value = String((drop ?? changes.at(-1))?.year ?? ''); renderSegments()
    const prodHead: [string, boolean][] = [['Product (source label)', false], [`Sales ${d.products.year}`, true], ['Margin', true], [`Sales ${d.products.compared_with ?? ''}`, true], ['Margin before', true]]
    const prodRow = (p: Product) => [p.product, peso(p.net_php), pct(p.margin_pct, 0), peso(p.prior_net_php), pct(p.prior_margin_pct, 0)]
    table(q<HTMLTableElement>('mdTop'), prodHead, d.products.top.map(prodRow)); table(q<HTMLTableElement>('mdLow'), prodHead, d.products.low_margin.map(prodRow))
    q('mdProductNote').textContent = `${d.products.year}${d.latest_year_months < 12 ? ` (${d.latest_year_months} months)` : ''}. Low margin means among the top 50 sellers and more than 10 points below the company margin of ${pct(d.products.company_margin_pct, 0)}.`
    table(q<HTMLTableElement>('mdRegularity'), [['Buyer label', false], ['Share of sales', true], ['Months with orders', true], ['Orders', true], ['Typical orders a month', true], ['Monthly sales variation (CV)', true], ['Pattern', false]],
      d.regularity.buyers.map(b => [title(b.buyer), pct(b.share_pct, 0), `${b.active_months} of ${b.months}`, b.total_orders.toLocaleString(), b.median_orders_per_active_month?.toString() ?? '–', b.monthly_sales_cv?.toFixed(2) ?? '–', b.pattern]))
    q('mdRegNote').textContent = `${d.regularity.from} to ${d.regularity.to}. ${d.notes.regularity}`
    // Recommendation 11: say on screen, not only with ⚠, when a year's costed share moved enough to colour its margin change.
    const shifted = ys.filter(y => y.coverage?.cohort_shift_flag)
    q('mdCoverageWarn').textContent = shifted.length ? `Read margin changes in ${shifted.map(y => y.year).join(', ')} with care: the share of sales with a usable cost moved more than 5 points from the year before (${shifted.map(y => `${y.year}: ${y.margin_coverage_pct?.toFixed(0)}%`).join(', ')}), so part of the change may reflect which sales have costs.` : ''
    q('mdCoverageWarn').hidden = !shifted.length
    q('mdNotes').textContent = `${d.notes.margin} ${d.notes.coverage ?? ''} ⚠ marks a flagged coverage change. ${d.notes.split} ${d.notes.labels} Source: dataset ${d.source.dataset_id.slice(0, 12)}… v${d.source.fact_version}. Description only; not a purchase instruction.`
    q('mdStatus').textContent = `Itemized sales with usable recorded costs · ${first.year}–${last.year}${d.latest_year_months < 12 ? ` (${last.year}: ${d.latest_year_months} months)` : ''}`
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
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page="revenue"], [data-sales-output-tab="growth"]')) load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (revenue.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); chart?.destroy(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
