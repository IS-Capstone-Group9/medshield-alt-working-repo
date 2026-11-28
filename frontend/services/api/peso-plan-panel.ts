import {getJson} from './api-client'
import {monthLabel} from './panel-kit'

/**
 * Forecast page: unified v4 "Next Quarter Outlook" hero card combining three gateway outputs
 * into a clean, non-technical 3-column ledger with visual range bars and collapsible technical details.
 * - Regular sales: registered quarterly range (/api/sales/quarterly-range, routine series).
 * - Orders to deliver: next-quarter routine receipts (/api/sales/receipt-forecast, decisions 031–032).
 * - Big order cash buffer: Government large-order monthly P10–P90 readiness range (/api/sales/readiness).
 * Every figure is read live from the gateway; if required sources fail, an explicit unavailable state is shown.
 */
type Range = {next: {quarter: string; point_php: number; low_php: number; high_php: number}; covered: number; test_quarters: unknown[]; wape_pct: number}
type QuarterlyRange = {latest_period: string; routine: Range}
type Receipts = {latest_period: string; quarter: {next: {period: string; forecast: number; low: number; high: number}; backtest: {wape_pct: number; covered: number; scored: number}
  reliability?: {windows: {window: string; bias_pct: number; scored: number}[]}}}
type LargeAll = {window: {from: string; to: string}; totals: {large_orders: number; large_order_php: number; months_with_large_order: number; months: number}}
type Readiness = {government_range: {for_period: string; p10_php: number; p90_php: number; months_with_large_order: number; window_months: number}}

const QUARTER = ['Jan – Mar', 'Apr – Jun', 'Jul – Sep', 'Oct – Dec']
const SHORT_MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const qName = (q: string) => `${QUARTER[Number(q.slice(-1)) - 1]} ${q.slice(0, 4)}`
const shortMon = (ym: string) => SHORT_MONTH[Number(ym.slice(5, 7)) - 1] ?? ym
const m = (v: number) => `₱${(v / 1e6).toFixed(1)}M`

const STYLE = `
.pp-plan .pp-card{background:#fff;border:1px solid var(--ms-card-border,#d5dee9);border-radius:var(--ms-card-radius,12px);overflow:hidden;box-shadow:0 1px 3px rgb(15 42 68 / 5%)}
.pp-plan .pp-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:var(--ms-navy,#0f2a44);color:#fff;padding:16px 24px}
.pp-plan .pp-head h2{margin:0;font-size:17.5px;line-height:1.3;font-weight:700;color:#fff}
.pp-plan .pp-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;background:rgba(245,158,11,.18);border:1px solid rgba(245,158,11,.42);color:#fde68a}
.pp-plan .pp-status{margin:0;padding:16px 24px;font-size:14px;color:var(--text-secondary,#526477)}
.pp-plan .pp-status[hidden]{display:none}
.pp-plan .pp-cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0}
.pp-plan .pp-col{padding:24px;min-width:0;display:flex;flex-direction:column;gap:10px}
.pp-plan .pp-col+.pp-col{border-left:1px solid #e2e8f0}
.pp-plan .pp-col dt{margin:0;font-size:14px;font-weight:600;color:#526477}
.pp-plan .pp-col dd{margin:0;display:flex;flex-direction:column;gap:10px}
.pp-plan .pp-hero{font-size:clamp(28px,2.7vw,36px);line-height:1.1;font-weight:800;letter-spacing:-.025em;color:#0f2a44;font-variant-numeric:tabular-nums}
.pp-plan .pp-unit{font-size:16px;font-weight:600;color:#526477;margin-left:5px}
.pp-plan .pp-track{position:relative;height:6px;border-radius:999px;background:#e2e8f0;margin:4px 0 2px}
.pp-plan .pp-track-fill{position:absolute;top:0;bottom:0;border-radius:999px;background:#94aec6}
.pp-plan .pp-track-dot{position:absolute;top:50%;width:12px;height:12px;border-radius:50%;background:#0f2a44;border:2px solid #fff;box-shadow:0 1px 3px rgba(15,42,68,.35);transform:translate(-50%,-50%)}
.pp-plan .pp-track--amber .pp-track-fill{left:0;right:0;background:linear-gradient(90deg,#e7a33e 0%,#f1c36d 100%)}
.pp-plan .pp-track-ends{display:flex;justify-content:space-between;font-size:12px;color:#526477;font-variant-numeric:tabular-nums;margin-top:-4px}
.pp-plan .pp-range{font-size:14px;font-weight:500;color:#334155;font-variant-numeric:tabular-nums}
.pp-plan .pp-proof{font-size:13px;font-weight:600;color:#1f6146}
.pp-plan .pp-proof--muted{color:#526477;font-weight:500}
.pp-plan .pp-foot{display:flex;align-items:flex-start;justify-content:space-between;gap:12px 20px;flex-wrap:wrap;padding:14px 24px;background:#f8fafc;border-top:1px solid #e2e8f0}
.pp-plan .pp-tip{margin:0;font-size:13.5px;color:#334155;line-height:1.45}
.pp-plan .pp-tip strong{color:#0f2a44}
.pp-plan .pp-method{margin:0;font-size:13px;color:#526477}
.pp-plan .pp-method>summary{cursor:pointer;font-weight:600;color:#0f2a44;list-style:none;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.pp-plan .pp-method>summary::-webkit-details-marker{display:none}
.pp-plan .pp-method>summary::before{content:'▸';font-size:11px;transition:transform .15s}
.pp-plan .pp-method[open]>summary::before{transform:rotate(90deg)}
.pp-plan .pp-method[open]{width:100%}
.pp-plan .pp-method p{margin:10px 0 0;font-size:12.5px;line-height:1.55;color:#475569;max-width:95ch}
@media (max-width:920px){
  .pp-plan .pp-cols{grid-template-columns:minmax(0,1fr)}
  .pp-plan .pp-col+.pp-col{border-left:0;border-top:1px solid #e2e8f0}
  .pp-plan .pp-col{padding:18px 20px}
  .pp-plan .pp-head,.pp-plan .pp-foot{padding:14px 20px}
}
`

function rangeTrack(low: number, point: number, high: number) {
  const max = Math.max(high, point, 1)
  const leftPct = Math.max(0, Math.min(92, (low / max) * 100))
  const rightPct = Math.max(leftPct + 6, Math.min(100, (high / max) * 100))
  const dotPct = Math.max(4, Math.min(96, (point / max) * 100))
  const track = document.createElement('div')
  track.className = 'pp-track'
  track.setAttribute('aria-hidden', 'true')
  const fill = document.createElement('span')
  fill.className = 'pp-track-fill'
  fill.style.left = `${leftPct.toFixed(1)}%`
  fill.style.width = `${(rightPct - leftPct).toFixed(1)}%`
  const dot = document.createElement('span')
  dot.className = 'pp-track-dot'
  dot.style.left = `${dotPct.toFixed(1)}%`
  track.append(fill, dot)
  return track
}

export function installPesoPlanPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'pp-plan'; panel.id = 'pesoPlan'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><div class="pp-card">
    <div class="pp-head"><h2 id="ppTitle">Next Quarter Outlook</h2><span class="pp-badge">Estimate</span></div>
    <p class="pp-status" id="ppStatus" role="status">Open Forecast to load the outlook.</p>
    <dl class="pp-cols" id="ppFigures" hidden>
      <div class="pp-col"><dt id="ppRoutineLabel">Regular sales</dt><dd id="ppRoutine">–</dd></div>
      <div class="pp-col"><dt id="ppDriverLabel">Orders to deliver</dt><dd id="ppDriver">–</dd></div>
      <div class="pp-col"><dt id="ppLargeLabel">Big order cash buffer</dt><dd id="ppLarge">–</dd></div>
    </dl>
    <div class="pp-foot" id="ppFoot" hidden>
      <p class="pp-tip" id="ppReading"></p>
      <details class="pp-method" id="ppMethod"><summary>Details &amp; method</summary><p id="ppMethodText"></p></details>
    </div></div>`
  const q = (id: string) => panel.querySelector<HTMLElement>('#' + id)!
  const span = (cls: string, text: string) => Object.assign(document.createElement('span'), {className: cls, textContent: text})
  const controller = new AbortController(); let disposed = false
  const place = () => { const slot = page.querySelector('#forecastQuarterlyView'); if (slot && panel.parentElement !== slot) slot.prepend(panel); else if (!panel.isConnected) page.prepend(panel) }
  place()

  const render = (r: QuarterlyRange, w: Receipts, g: Readiness | null, all: LargeAll | null = null) => {
    place()
    const n = r.routine.next, rq = w.quarter.next
    if (n.quarter !== rq.period) throw new Error('Routine range and receipts describe different quarters')
    q('ppTitle').textContent = `Next Quarter Outlook · ${qName(n.quarter)}`

    // Col 1 — Regular sales
    q('ppRoutineLabel').textContent = 'Regular sales'
    q('ppRoutine').replaceChildren(
      span('pp-hero', m(n.point_php)),
      rangeTrack(n.low_php, n.point_php, n.high_php),
      span('pp-range', `Range: ${m(n.low_php)} – ${m(n.high_php)}`),
      span('pp-proof', `✓ Held in ${r.routine.covered} of ${r.routine.test_quarters.length} past quarters`),
    )

    // Col 2 — Orders to deliver
    q('ppDriverLabel').textContent = 'Orders to deliver'
    const ordersHero = span('pp-hero', `${Math.round(rq.forecast)}`)
    ordersHero.append(span('pp-unit', 'orders'))
    q('ppDriver').replaceChildren(
      ordersHero,
      rangeTrack(rq.low, rq.forecast, rq.high),
      span('pp-range', `Range: ${Math.round(rq.low)} – ${Math.round(rq.high)} orders`),
      span('pp-proof', `✓ Usually within ${Math.round(w.quarter.backtest.wape_pct)}%`),
    )

    // Col 3 — Big order cash buffer
    if (g) {
      const gr = g.government_range
      q('ppLargeLabel').textContent = `Big order cash buffer (${shortMon(gr.for_period)})`
      const amberTrack = document.createElement('div')
      amberTrack.className = 'pp-track pp-track--amber'
      amberTrack.setAttribute('aria-hidden', 'true')
      amberTrack.append(span('pp-track-fill', ''))
      const ends = document.createElement('div')
      ends.className = 'pp-track-ends'
      ends.append(span('', m(gr.p10_php)), span('', `${m(gr.p90_php)}+`))
      q('ppLarge').replaceChildren(
        span('pp-hero', `Up to ${m(gr.p90_php)}`),
        amberTrack,
        ends,
        span('pp-proof pp-proof--muted', `Seen in ${gr.months_with_large_order} of ${gr.window_months} past months`),
      )
    } else {
      q('ppLargeLabel').textContent = 'Big order cash buffer'
      q('ppLarge').replaceChildren(
        span('pp-hero', 'Unavailable'),
        span('pp-proof pp-proof--muted', 'Large-order range could not be loaded.'),
      )
    }

    // Compact 1-line guidance tip + full technical provenance inside collapsible Details & method
    const lastW = w.quarter.reliability?.windows.at(-1)
    const ranLow = lastW && lastW.bias_pct <= -5
    q('ppReading').innerHTML = ranLow
      ? '<strong>Tip:</strong> Plan near the upper end while sales are growing.'
      : '<strong>Tip:</strong> Keep big orders as a separate cash buffer rather than regular sales.'

    const perReceipt = n.point_php / rq.forecast
    const allNote = all ? ` All buyers recorded ${all.totals.large_orders} large orders (${m(all.totals.large_order_php)}) in ${all.totals.months_with_large_order} of ${all.totals.months} months since ${monthLabel(all.window.from)}; only the Government range is tested.` : ''
    const driftNote = ranLow ? ` Latest year (${lastW!.window}) workload ran ${Math.abs(lastW!.bias_pct).toFixed(1)}% low over ${lastW!.scored} quarters.` : ''
    q('ppMethodText').textContent = `Recorded sales through ${monthLabel(r.latest_period)}. Regular sales exclude ₱500k+ receipts (most likely ${m(n.point_php)}, past error ${r.routine.wape_pct.toFixed(1)}%). Orders to deliver average the last two quarters of routine receipts (most likely ${rq.forecast.toFixed(1)}, derived ~₱${Math.round(perReceipt / 1000).toLocaleString('en-PH')}k/receipt, past error ${w.quarter.backtest.wape_pct.toFixed(1)}%).${driftNote} Cash buffer uses the Government large-order P10–P90 (${g ? `${m(g.government_range.p10_php)}–${m(g.government_range.p90_php)}` : 'unavailable'}) over ${g?.government_range.window_months ?? 24} months.${allNote} Planning estimates only — not approved forecasts or stock purchase orders.`

    q('ppStatus').hidden = true
    q('ppFigures').hidden = false
    q('ppFoot').hidden = false
  }

  const load = () => {
    const s = q('ppStatus'); if (s.dataset.loaded === 'true' || s.dataset.loading === 'true') return
    s.dataset.loading = 'true'; s.hidden = false; s.textContent = 'Loading outlook from warehouse…'
    const opts = {signal: controller.signal}
    Promise.all([getJson<QuarterlyRange>('/api/sales/quarterly-range', opts), getJson<Receipts>('/api/sales/receipt-forecast', opts),
      getJson<Readiness>('/api/sales/readiness', opts).catch(() => null), getJson<LargeAll>('/api/sales/large-order-products', opts).catch(() => null)])
      .then(([r, w, g, all]) => { if (disposed) return; render(r, w, g, all); s.dataset.loaded = 'true' })
      .catch(() => {
        if (disposed || controller.signal.aborted) return
        q('ppFigures').hidden = true; q('ppFoot').hidden = true
        s.hidden = false
        s.textContent = 'Quarterly outlook unavailable: a required source did not load. Reopen Forecast to retry.'
      })
      .finally(() => { delete s.dataset.loading })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'forecast') load()
  }
  root.addEventListener('click', activate); root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()
  return () => { disposed = true; controller.abort(); root.removeEventListener('click', activate); root.removeEventListener('keydown', activate); panel.remove() }
}
