import {getJson} from './api-client'
import {STOCK_POLICY_STATE_EVENT, type StockPolicyState} from './prescriptive-policy-panel'

/**
 * Prescriptive Planning: "Next quarter at a glance" in plain language. Every figure comes live from an existing
 * gateway route or the current Stock Review response. A failed route shows its
 * own unavailable line; no substitute values are used. Nothing here is a purchase approval (decisions 017, 031, 032).
 */
type Next = {period: string; forecast: number; low: number; high: number}
type Receipts = {month: {next: Next}; quarter: {next: Next}}
type Quarterly = {routine: {next: {quarter: string; low_php: number; high_php: number}}}
type Breakdowns = {
  government_range?: {next_month: string; next_month_low_php: number; next_month_high_php: number; test_coverage_pct: number | null}
  survival: {by_early_months?: {months: number; families: number; survival_y2_pct: number | null}[]}
}
type Surge = {preparedness_window_months: number[]}
type Watchlist = {
  origin_month: string
  target_month: string
  families: {family: string; months_with_sales: number; recorded_sale: boolean}[]
}
type LargeOrders = {
  window: {from: string; to: string}
  totals: {large_orders: number; large_order_php: number}
  products: {product: string; large_order_php: number; large_orders: number}[]
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const QUARTERS = ['January–March', 'April–June', 'July–September', 'October–December']
const monthName = (p: string) => `${MONTHS[Number(p.slice(5, 7)) - 1]} ${p.slice(0, 4)}`
const quarterName = (q: string) => `${QUARTERS[Number(q.slice(-1)) - 1]} ${q.slice(0, 4)}`
const n0 = (v: number) => Math.round(v).toLocaleString('en-PH')
const php = (v: number) => v >= 1e6 ? `₱${(v / 1e6).toFixed(1)}M` : `₱${n0(v)}`
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]!))
const UNAVAILABLE = '<p class="ps-note">Data unavailable right now.</p>'

export function installPlanningSummaryPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-inventory')
  if (!page || page.querySelector('#planningSummary')) return () => {}
  const panel = document.createElement('div')
  panel.id = 'planningSummary'
  panel.setAttribute('data-runtime-panel', '')
  const goTab = (label: string, action = label) =>
    `<button type="button" class="ps-action" data-ps-tab="${esc(label)}">${esc(action)} <span aria-hidden="true">→</span></button>`
  panel.innerHTML = `
    <section class="ps-section ps-outlook" aria-labelledby="planningSummaryTitle">
      <header class="ps-header">
        <h2 id="planningSummaryTitle">Next quarter at a glance</h2>
        <p>Estimates for staffing, cash planning and seasonal stock review.</p>
      </header>
      <div class="ps-grid">
        <article class="ps-card" id="psOrders" aria-labelledby="psOrdersT">
          <h3 id="psOrdersT">Delivery workload</h3>
          <div data-body><p class="ps-note">Loading delivery estimates…</p></div>
        </article>
        <article class="ps-card" id="psMoney" aria-labelledby="psMoneyT">
          <h3 id="psMoneyT">Routine sales value</h3>
          <div data-body><p class="ps-note">Loading the sales range…</p></div>
        </article>
        <article class="ps-card" id="psWhen" aria-labelledby="psWhenT">
          <h3 id="psWhenT">Seasonal risk window</h3>
          <div data-body><p class="ps-note">Loading seasonal context…</p></div>
          ${goTab('Seasonal plan', 'Open seasonal plan')}
        </article>
      </div>
    </section>
    <section class="ps-section" aria-labelledby="psStockTitle">
      <header class="ps-header"><h2 id="psStockTitle">What to stock</h2></header>
      <div class="ps-grid">
        <article class="ps-card" id="psStock" aria-labelledby="psStockEstimateTitle">
          <h3 id="psStockEstimateTitle">Estimated stock value</h3>
          <div data-body aria-live="polite"><p class="ps-note">Loading stock estimates…</p></div>
          ${goTab('Stock review', 'Review stock estimates')}
        </article>
        <article class="ps-card" id="psWatchlist" aria-labelledby="psWatchlistTitle">
          <h3 id="psWatchlistTitle">Medicine watchlist</h3>
          <div data-body><p class="ps-note">Loading the historical watchlist…</p></div>
          ${goTab('Medicine watchlist', 'Open medicine watchlist')}
        </article>
        <article class="ps-card" id="psNew" aria-labelledby="psNewTitle">
          <h3 id="psNewTitle">New-product sales patterns</h3>
          <div data-body><p class="ps-note">Loading historical evidence…</p></div>
        </article>
      </div>
    </section>
    <section class="ps-section" aria-labelledby="psLargeTitle">
      <header class="ps-header"><h2 id="psLargeTitle">Large-order history</h2></header>
      <div class="ps-grid">
        <article class="ps-card" id="psLargeOrders">
          <div data-body><p class="ps-note">Loading recorded large orders…</p></div>
          <details>
            <summary>What to record for large orders</summary>
            <p>Record the <strong>expected amount</strong> and <strong>delivery month</strong> for each tender or purchase order.</p>
          </details>
        </article>
      </div>
    </section>`
  const anchor = page.querySelector('#stockPolicy') ?? page.querySelector('.planning-task-tabs')
  if (anchor) anchor.before(panel); else page.prepend(panel)

  const body = (id: string) => panel.querySelector<HTMLElement>(`#${id} [data-body]`)!
  const set = (id: string, html: string) => { body(id).innerHTML = html }
  const onStockPolicy = (event: Event) => {
    const state = (event as CustomEvent<StockPolicyState>).detail
    if (state.status === 'loading') {
      set('psStock', '<p class="ps-note">Loading stock estimates…</p>')
      return
    }
    if (state.status !== 'ready' || !Number.isFinite(state.data.totals.order_up_to_php)) {
      set('psStock', UNAVAILABLE)
      return
    }
    const {totals, lead_days, origin_period} = state.data
    set('psStock', totals.families > 0
      ? `<p class="ps-value">${php(totals.order_up_to_php)}</p>
        <p>${n0(totals.families)} ${totals.families === 1 ? 'family' : 'families'} · ${n0(lead_days)}-day lead time</p>
        <p class="ps-note">${monthName(origin_period)} · Draft target at sales value</p>`
      : '<p class="ps-note">No families qualified for a stock estimate.</p>')
  }
  page.addEventListener(STOCK_POLICY_STATE_EVENT, onStockPolicy)
  let routine = '<p class="ps-note">Loading the sales range…</p>'
  let government = ''
  const showMoney = () => set('psMoney', routine + government)

  let disposed = false, loaded = false
  const controller = new AbortController(), signal = controller.signal
  const load = () => {
    if (loaded) return; loaded = true
    getJson<Receipts>('/api/sales/receipt-forecast', {signal}).then(r => { if (disposed) return
      const q = r.quarter.next, m = r.month.next
      set('psOrders', `<p class="ps-value">${n0(q.forecast)} <span>deliveries</span></p>
        <p><strong>${quarterName(q.period)}</strong> · Estimated range ${n0(q.low)}–${n0(q.high)}</p>
        <details><summary>Monthly estimate and past error</summary>
          <p>${monthName(m.period)}: about ${n0(m.forecast)} deliveries (${n0(m.low)}–${n0(m.high)}).</p>
          <p class="ps-note">Past error was about 10% for quarters and 14% for months.</p>
        </details>`)
    }).catch(() => { if (!disposed) set('psOrders', UNAVAILABLE) })

    getJson<Quarterly>('/api/sales/quarterly-range', {signal}).then(r => { if (disposed) return
      const n = r.routine.next
      routine = `<p class="ps-value">${php(n.low_php)}–${php(n.high_php)}</p><p><strong>${quarterName(n.quarter)}</strong> · Estimated range</p>`
      showMoney()
    }).catch(() => { if (!disposed) { routine = UNAVAILABLE; showMoney() } })

    getJson<Breakdowns>('/api/sales/diagnostic-breakdowns', {signal}).then(d => { if (disposed) return
      const g = d.government_range
      government = g
        ? `<details><summary>Separate government-order scenario</summary><p>Up to ${php(g.next_month_high_php)} in ${monthName(g.next_month)} if a large order arrives.</p></details>`
        : '<p class="ps-note">Government-order scenario unavailable.</p>'
      showMoney()

      const rows = (d.survival?.by_early_months ?? []).filter(r => r.families > 0 && r.survival_y2_pct !== null)
      const low = rows.find(r => r.months === 1), high = rows.filter(r => r.months >= 4)
      const highN = high.reduce((n, r) => n + r.families, 0), highSurv = highN ? high.reduce((n, r) => n + r.families * r.survival_y2_pct!, 0) / highN : null
      set('psNew', low && highSurv !== null ? `<p><strong>${highSurv.toFixed(1)}%</strong> of ${n0(highN)} families sold in year two after selling in 4–6 of their first 6 months.</p>
        <p><strong>${low.survival_y2_pct!.toFixed(1)}%</strong> of ${n0(low.families)} families sold in year two after selling in only 1 of their first 6 months.</p>
        <p class="ps-note">Recorded sales · Families with a full second year of history</p>` : UNAVAILABLE)
    }).catch(() => {
      if (disposed) return
      government = '<p class="ps-note">Government-order scenario unavailable.</p>'
      showMoney()
      set('psNew', UNAVAILABLE)
    })

    getJson<Surge>('/api/sales/surge-preparedness', {signal}).then(s => { if (disposed) return
      const w = [...s.preparedness_window_months].sort((a, b) => a - b)
      set('psWhen', w.length ? `<p class="ps-value">${MONTHS[w[0] - 1]}–${MONTHS[w.at(-1)! - 1]}</p>
        <p>Historical DOH and PAGASA records inform seasonal stock review.</p>
        <details><summary>How to use this window</summary><p class="ps-note">Use it to review seasonal medicines. Disease and weather signals are separate from the sales forecast.</p></details>` : UNAVAILABLE)
    }).catch(() => { if (!disposed) set('psWhen', UNAVAILABLE) })

    getJson<Watchlist>('/api/sales/medicine-watchlist', {signal}).then(w => { if (disposed) return
      set('psWatchlist', w.families.length ? `<p><strong>${monthName(w.target_month)} replay</strong> · Ranked through ${monthName(w.origin_month)}</p>
        <ol class="ps-data-list">${w.families.slice(0, 3).map(f => `<li><strong>${esc(f.family)}</strong>
          <span>${n0(f.months_with_sales)}/6 prior months · ${f.recorded_sale ? 'Sold again' : 'No sale recorded'}</span></li>`).join('')}</ol>`
        : '<p class="ps-note">No families in the historical watchlist.</p>')
    }).catch(() => { if (!disposed) set('psWatchlist', UNAVAILABLE) })

    getJson<LargeOrders>('/api/sales/large-order-products', {signal}).then(d => { if (disposed) return
      const t = d.totals
      set('psLargeOrders', `<p class="ps-value">${php(t.large_order_php)} <span>in recorded large orders</span></p>
        <p><strong>${n0(t.large_orders)} orders</strong> · ${monthName(d.window.from)}–${monthName(d.window.to)}</p>
        ${d.products.length ? `<h3>Top products by large-order value</h3>
          <ol class="ps-data-list">${d.products.slice(0, 3).map(p => `<li><strong>${esc(p.product)}</strong>
            <span>${php(p.large_order_php)} · ${n0(p.large_orders)} ${p.large_orders === 1 ? 'order' : 'orders'}</span></li>`).join('')}</ol>`
          : '<p class="ps-note">No products qualified for the large-order ranking.</p>'}`)
    }).catch(() => { if (!disposed) set('psLargeOrders', UNAVAILABLE) })
  }

  const onClick = (event: Event) => {
    const link = (event.target as HTMLElement).closest?.('[data-ps-tab]')
    if (link) {
      event.preventDefault()
      const label = link.getAttribute('data-ps-tab')
      if (label === 'Seasonal plan' && root.querySelector('#page-seasonal-outlook')) {
        root.querySelector<HTMLElement>('[data-dashboard-page="seasonal-outlook"]')?.click()
        return
      }
      const tab = [...page.querySelectorAll<HTMLButtonElement>('.planning-task-tabs [role="tab"]')].find(b => b.textContent?.trim() === label)
      tab?.click(); tab?.focus()
    }
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement).closest?.('[data-dashboard-page="inventory"]')) load()
  }
  panel.addEventListener('click', onClick)
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); page.removeEventListener(STOCK_POLICY_STATE_EVENT, onStockPolicy); panel.removeEventListener('click', onClick); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
