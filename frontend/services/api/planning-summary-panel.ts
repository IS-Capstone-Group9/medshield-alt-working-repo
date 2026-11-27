import {getJson} from './api-client'

/**
 * Prescriptive Planning: "Next quarter at a glance" in plain language. Every figure comes live from an existing
 * gateway route (receipt forecast, quarterly range, diagnostic breakdowns, surge calendar). A failed route shows its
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
      <div class="ps-grid ps-stock-grid">
        <article class="ps-card">
          <p>Review stock estimates and medicines to check against current inventory.</p>
          <div class="ps-actions">
            ${goTab('Stock review', 'Review stock estimates')}
            ${goTab('Medicine watchlist', 'Open medicine watchlist')}
          </div>
        </article>
        <details class="ps-card" id="psNew">
          <summary>New-product sales patterns</summary>
          <div data-body><p class="ps-note">Loading historical evidence…</p></div>
        </details>
      </div>
    </section>
    <section class="ps-section" aria-labelledby="psImproveTitle">
      <header class="ps-header"><h2 id="psImproveTitle">What would make this better</h2></header>
      <div class="ps-grid">
        <details class="ps-card" id="psData">
          <summary>What to record for large orders</summary>
          <div data-body>
            <p>Record the <strong>expected amount</strong> and <strong>delivery month</strong> for each tender or purchase order.</p>
            <p class="ps-note">In the November 2026 study, using both fields reduced historical forecast error from about 50% to 21% in the best case. Using only the month left about 46% error.</p>
          </div>
        </details>
      </div>
    </section>`
  const anchor = page.querySelector('#stockPolicy') ?? page.querySelector('.planning-task-tabs')
  if (anchor) anchor.before(panel); else page.prepend(panel)

  const body = (id: string) => panel.querySelector<HTMLElement>(`#${id} [data-body]`)!
  const set = (id: string, html: string) => { body(id).innerHTML = html }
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

      const rows = (d.survival.by_early_months ?? []).filter(r => r.families > 0 && r.survival_y2_pct !== null)
      const low = rows.find(r => r.months === 1), high = rows.filter(r => r.months >= 4)
      const highN = high.reduce((n, r) => n + r.families, 0), highSurv = highN ? high.reduce((n, r) => n + r.families * r.survival_y2_pct!, 0) / highN : null
      set('psNew', low && highSurv !== null ? `<p><strong>Sold in 4 or more of its first 6 months:</strong> about ${Math.round(highSurv / 10)} in 10 still sold a year later.</p>
        <p><strong>Sold in only 1 month:</strong> about ${Math.max(1, Math.round(low.survival_y2_pct! / 10))} in 10 still sold.</p>
        <p class="ps-note">Historical pattern for products first sold since 2020. Use it to review new items alongside current inventory.</p>` : UNAVAILABLE)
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
  }

  const onClick = (event: Event) => {
    const link = (event.target as HTMLElement).closest?.('[data-ps-tab]')
    if (link) {
      event.preventDefault()
      const label = link.getAttribute('data-ps-tab')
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
  return () => { disposed = true; controller.abort(); panel.removeEventListener('click', onClick); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
