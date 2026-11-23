import {getJson} from './api-client'

/**
 * Prescriptive Planning: "Next quarter at a glance" in plain language. Every figure comes live from an existing
 * gateway route (receipt forecast, quarterly range, diagnostic breakdowns, surge calendar). A failed route shows its
 * own unavailable line; no substitute values are used. Nothing here is a purchase approval (decisions 017, 031, 032).
 */
type Next = {period: string; forecast: number; low: number; high: number}
type Receipts = {month: {next: Next}; quarter: {next: Next}}
type Quarterly = {routine: {next: {quarter: string; low_php: number; high_php: number}}}
type Option = {window_months: number; percentile: number; holdout: {coverage_pct: number; mean_unused_php: number}; next_month_php: number}
type Breakdowns = {
  government_range?: {next_month: string; next_month_low_php: number; next_month_high_php: number; test_coverage_pct: number | null}
  large_orders: {tradeoff: {options: Option[]}}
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
const READY_LABEL: Record<number, string> = {50: 'A typical month', 75: 'A busier-than-usual month', 90: 'A big month', 100: 'The biggest month of the past year'}
const UNAVAILABLE = 'Unavailable right now. No substitute figure is shown.'

const STYLE = `
  .ps-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:var(--space-3);margin:var(--space-3) 0}
  .ps-card{border:1px solid var(--border);border-radius:10px;padding:var(--space-3) var(--space-4);background:var(--surface,transparent)}
  .ps-card h3{font-size:14px;margin:0 0 var(--space-1)}
  .ps-q{font-size:12px;color:var(--text-muted);margin:0 0 var(--space-2)}
  .ps-big{font-size:20px;font-weight:700;margin:0 0 var(--space-1);overflow-wrap:anywhere}
  .ps-card p{margin:var(--space-1) 0;line-height:1.5;font-size:13px}
  .ps-card table{width:100%;border-collapse:collapse;font-size:12px;margin-top:var(--space-2)}
  .ps-card th,.ps-card td{padding:4px 6px;border-bottom:1px solid var(--border);text-align:left}
  .ps-card td.num,.ps-card th.num{text-align:right}
  .ps-note{font-size:12px;color:var(--text-muted)}
  #planningSummary > h2{margin-bottom:var(--space-1)}`

const card = (id: string, title: string, question: string) =>
  `<article class="ps-card" id="${id}" aria-labelledby="${id}T"><h3 id="${id}T">${title}</h3><p class="ps-q">${question}</p><div data-body><p>Loading…</p></div></article>`

export function installPlanningSummaryPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-inventory')
  if (!page || page.querySelector('#planningSummary')) return () => {}
  const panel = document.createElement('section')
  panel.id = 'planningSummary'; panel.className = 'chart-card'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style>
    <h2 class="chart-title">Next quarter at a glance</h2>
    <p class="ps-note">Based on past sales records. These are planning guides, not purchase approvals.</p>
    <div class="ps-grid">
      ${card('psOrders', '1. Orders coming', 'How busy will we be?')}
      ${card('psMoney', '2. Money to have ready', 'How much cash or credit should we prepare?')}
      ${card('psWhen', '3. When to prepare', 'Which months need extra attention?')}
    </div>
    <h2 class="chart-title">How ready do you want to be for big orders?</h2>
    <div class="ps-grid">${card('psReady', '4. Big-order readiness', 'Being ready more often means more money sitting idle. You choose.')}</div>
    <h2 class="chart-title">What to stock</h2>
    <div class="ps-grid">
      ${card('psWatch', '5. Products to watch', 'What should we have on hand first?')}
      ${card('psNew', '6. New products', 'Should we keep stocking a new item?')}
    </div>
    <h2 class="chart-title">What would make this better</h2>
    <div class="ps-grid">${card('psData', '7. The one thing to ask the client for', 'What information would improve planning the most?')}</div>`
  const anchor = page.querySelector('.planning-task-tabs') ?? page.querySelector('#stockPolicy')
  if (anchor) anchor.before(panel); else page.prepend(panel)

  const body = (id: string) => panel.querySelector<HTMLElement>(`#${id} [data-body]`)!
  const set = (id: string, html: string) => { body(id).innerHTML = html }
  const goTab = (label: string) => `<p><a href="#" data-ps-tab="${esc(label)}">Open ${esc(label)} below</a></p>`

  set('psData', `<p class="ps-big">Record big orders when they are issued</p>
    <p>For each tender or purchase order, write down the <strong>expected amount</strong> and <strong>delivery month</strong>.</p>
    <p>Past records show this would cut the money forecast error from about <strong>50% to about 21%</strong>. Knowing only the month barely helps (about 46%).</p>
    <p class="ps-note">From the pipeline-value study (23 Nov 2026), a best-case estimate on past months.</p>`)
  set('psWatch', `<p>A list of product families likely to sell next month, ranked from past sales (it passed its test: right far more often than chance).</p>${goTab('Medicine watchlist')}
    <p class="ps-note">Shows past months only; confirm current stock before buying.</p>`)

  let disposed = false, loaded = false
  const controller = new AbortController(), signal = controller.signal
  const load = () => {
    if (loaded) return; loaded = true
    getJson<Receipts>('/api/sales/receipt-forecast', {signal}).then(r => { if (disposed) return
      const q = r.quarter.next, m = r.month.next
      set('psOrders', `<p class="ps-big">About ${n0(q.forecast)} deliveries</p>
        <p>in ${quarterName(q.period)} (likely ${n0(q.low)}–${n0(q.high)}).</p>
        <p>${monthName(m.period)}: about ${n0(m.forecast)} (${n0(m.low)}–${n0(m.high)}).</p>
        <p class="ps-note">Use for staff, order processing and delivery schedules. Past error: about 10% a quarter, 14% a month.</p>`)
    }).catch(() => { if (!disposed) set('psOrders', `<p>${UNAVAILABLE}</p>`) })

    const money: string[] = []
    const showMoney = () => set('psMoney', money.join('') + '<p class="ps-note">Ranges, not exact amounts: big orders make peso sales hard to predict.</p>')
    getJson<Quarterly>('/api/sales/quarterly-range', {signal}).then(r => { if (disposed) return
      const n = r.routine.next
      money.unshift(`<p class="ps-big">${php(n.low_php)} – ${php(n.high_php)}</p><p>Regular sales expected in ${quarterName(n.quarter)}.</p>`); showMoney()
    }).catch(() => { if (!disposed) { money.unshift(`<p>Regular sales range: ${UNAVAILABLE}</p>`); showMoney() } })

    getJson<Breakdowns>('/api/sales/diagnostic-breakdowns', {signal}).then(d => { if (disposed) return
      const g = d.government_range
      money.push(g ? `<p><strong>Plus, if a Government big order comes:</strong> up to ${php(g.next_month_high_php)} in ${monthName(g.next_month)}.</p>` : `<p>Government big-order range: ${UNAVAILABLE}</p>`); showMoney()

      const opts = d.large_orders.tradeoff.options.filter(o => o.window_months === 12).sort((a, b) => a.percentile - b.percentile)
      set('psReady', opts.length ? `<table><thead><tr><th>Be ready for</th><th class="num">Months it was enough</th><th class="num">Amount next month</th><th class="num">Idle money (average)</th></tr></thead><tbody>
        ${opts.map(o => `<tr><td>${READY_LABEL[o.percentile] ?? `${o.percentile}% level`}</td><td class="num">${Math.round(o.holdout.coverage_pct / 10)} in 10</td><td class="num">${php(o.next_month_php)}</td><td class="num">${php(o.holdout.mean_unused_php)}</td></tr>`).join('')}
        </tbody></table><p class="ps-note">"Months it was enough" is from 2024–2026. No level is set as the default: it depends on how costly running short is for MedShield.</p>` : `<p>${UNAVAILABLE}</p>`)

      const rows = (d.survival.by_early_months ?? []).filter(r => r.families > 0 && r.survival_y2_pct !== null)
      const low = rows.find(r => r.months === 1), high = rows.filter(r => r.months >= 4)
      const highN = high.reduce((n, r) => n + r.families, 0), highSurv = highN ? high.reduce((n, r) => n + r.families * r.survival_y2_pct!, 0) / highN : null
      set('psNew', low && highSurv !== null ? `<p><strong>Sold in 4 or more of its first 6 months:</strong> about ${Math.round(highSurv / 10)} in 10 still sell a year later. Keep stocking.</p>
        <p><strong>Sold in only 1 month:</strong> about ${Math.max(1, Math.round(low.survival_y2_pct! / 10))} in 10 still sell. Stock to order.</p>
        <p class="ps-note">From products first sold since 2020. A guide for review, not a prediction for one product.</p>` : `<p>${UNAVAILABLE}</p>`)
    }).catch(() => { if (!disposed) { money.push(`<p>Government big-order range: ${UNAVAILABLE}</p>`); showMoney(); set('psReady', `<p>${UNAVAILABLE}</p>`); set('psNew', `<p>${UNAVAILABLE}</p>`) } })

    getJson<Surge>('/api/sales/surge-preparedness', {signal}).then(s => { if (disposed) return
      const w = [...s.preparedness_window_months].sort((a, b) => a - b)
      set('psWhen', w.length ? `<p class="ps-big">${MONTHS[w[0] - 1]} to ${MONTHS[w.at(-1)! - 1]}</p>
        <p>Main risk window for dengue, other seasonal illness and typhoons, from DOH and PAGASA records.</p>
        <p>Check stock of seasonal medicines before it starts.</p>${goTab('Seasonal plan')}
        <p class="ps-note">A reminder to prepare. Illness and weather do not change the sales forecast.</p>` : `<p>${UNAVAILABLE}</p>`)
    }).catch(() => { if (!disposed) set('psWhen', `<p>${UNAVAILABLE}</p>`) })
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
