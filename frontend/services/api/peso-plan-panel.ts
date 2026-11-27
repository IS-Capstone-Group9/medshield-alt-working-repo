import {getJson} from './api-client'
import {monthLabel} from './panel-kit'

/**
 * Forecast page: one "Peso plan" card that combines three already-tested gateway outputs into a planner reading.
 * - Routine pesos: registered quarterly range (/api/sales/quarterly-range, routine series).
 * - Workload: next-quarter routine receipts (/api/sales/receipt-forecast, decisions 031–032).
 * - Large orders: Government large-order monthly P10–P90 readiness range (/api/sales/readiness).
 * Value per receipt is derived here (routine point ÷ receipt point) and labelled as derived. No new model, no new claim:
 * every part keeps its own source; if the routine range or receipts fail, the card shows unavailable with no substitute.
 */
type Range = {next: {quarter: string; point_php: number; low_php: number; high_php: number}; covered: number; test_quarters: unknown[]; wape_pct: number}
type QuarterlyRange = {latest_period: string; routine: Range}
type Receipts = {latest_period: string; quarter: {next: {period: string; forecast: number; low: number; high: number}; backtest: {wape_pct: number; covered: number; scored: number}
  reliability?: {windows: {window: string; bias_pct: number; scored: number}[]}}}
type LargeAll = {window: {from: string; to: string}; totals: {large_orders: number; large_order_php: number; months_with_large_order: number; months: number}}
type Readiness = {government_range: {for_period: string; p10_php: number; p90_php: number; months_with_large_order: number; window_months: number}}

const QUARTER = ['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec']
const qName = (q: string) => `${QUARTER[Number(q.slice(-1)) - 1]} ${q.slice(0, 4)}`
const m = (v: number) => `₱${(v / 1e6).toFixed(1)}M`
const STYLE = `.pp-plan dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:var(--space-3,12px);margin:var(--space-3,12px) 0}
  .pp-plan dt{font-size:12px;color:var(--text-secondary)}.pp-plan dd{margin:var(--space-1,4px) 0;font-size:20px;font-weight:600}
  .pp-plan dd small{display:block;font-size:12px;font-weight:400;color:var(--text-secondary)}.pp-plan .pp-reading{font-size:14px;margin:0}`

export function installPesoPlanPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  if (!page) return () => {}
  const panel = document.createElement('section'); panel.className = 'pp-plan'; panel.id = 'pesoPlan'; panel.setAttribute('data-runtime-panel', '')
  panel.innerHTML = `<style>${STYLE}</style><div class="chart-card">
    <div class="forecast-heading"><h2 class="chart-title">Peso plan</h2><span class="forecast-candidate">Planning figure</span></div>
    <p class="chart-subtitle">Plan routine sales as a range, keep cash ready for large orders, and read pesos through workload</p>
    <p id="ppStatus" role="status">Open Forecast to load the peso plan.</p>
    <dl id="ppFigures" hidden>
      <div><dt id="ppRoutineLabel">Routine sales</dt><dd id="ppRoutine">–</dd></div>
      <div><dt id="ppLargeLabel">Large-order readiness</dt><dd id="ppLarge">–</dd></div>
      <div><dt id="ppDriverLabel">Workload behind the pesos</dt><dd id="ppDriver">–</dd></div>
    </dl>
    <p class="pp-reading" id="ppReading" hidden></p>
    <details class="chart-method" id="ppMethod" hidden><summary>How this plan is built</summary><p id="ppMethodText"></p></details></div>`
  const q = (id: string) => panel.querySelector<HTMLElement>('#' + id)!
  const small = (t: string) => Object.assign(document.createElement('small'), {textContent: t})
  const controller = new AbortController(); let disposed = false
  const place = () => { const slot = page.querySelector('#forecastQuarterlyView'); if (slot && panel.parentElement !== slot) slot.prepend(panel); else if (!panel.isConnected) page.prepend(panel) }
  place()

  const render = (r: QuarterlyRange, w: Receipts, g: Readiness | null, all: LargeAll | null = null) => {
    place()
    const n = r.routine.next, rq = w.quarter.next
    if (n.quarter !== rq.period) throw new Error('Routine range and receipts describe different quarters')
    q('ppRoutineLabel').textContent = `Routine sales · ${qName(n.quarter)}`
    q('ppRoutine').replaceChildren(`${m(n.low_php)}–${m(n.high_php)}`, small(`Most likely ${m(n.point_php)} · 80% range held ${r.routine.covered} of ${r.routine.test_quarters.length} past quarters`))
    if (g) {
      const gr = g.government_range
      q('ppLargeLabel').textContent = `Government large-order readiness · ${monthLabel(gr.for_period)}`
      q('ppLarge').replaceChildren(`Keep up to ${m(gr.p90_php)} ready`, small(`Government large orders came in ${gr.months_with_large_order} of the last ${gr.window_months} months; P10–P90 ${m(gr.p10_php)}–${m(gr.p90_php)} a month`),
        ...(all ? [small(`All buyers: ${all.totals.large_orders} large orders worth ${m(all.totals.large_order_php)} in ${all.totals.months_with_large_order} of ${all.totals.months} months since ${monthLabel(all.window.from)}; only the Government range is tested, so hospital and private orders have no readiness figure.`)] : []))
    } else q('ppLarge').replaceChildren('Unavailable', small('Large-order range could not be loaded; no estimate is substituted.'))
    const perReceipt = n.point_php / rq.forecast
    q('ppDriverLabel').textContent = `Workload behind the pesos · ${qName(rq.period)}`
    q('ppDriver').replaceChildren(`${Math.round(rq.low)}–${Math.round(rq.high)} receipts`, small(`About ₱${Math.round(perReceipt / 1000).toLocaleString('en-PH')}k per routine receipt (derived) · receipts past error ${w.quarter.backtest.wape_pct.toFixed(1)}%`))
    // Recommendation 12: an explicit drift warning when the latest yearly window ran low by 5% or more.
    const lastW = w.quarter.reliability?.windows.at(-1)
    const drift = lastW && lastW.bias_pct <= -5 ? `Recent forecasts ran low (${lastW.window} workload bias ${lastW.bias_pct.toFixed(1)}% over ${lastW.scored} quarters): while growth continues, plan toward the upper end of each range. ` : ''
    q('ppReading').textContent = drift + `Budget routine sales within ${m(n.low_php)}–${m(n.high_php)}; plan near the upper end for critical items. Large orders are not forecast: their timing follows no calendar, so hold readiness instead of counting them as sales. A peso change with steady receipts means bigger orders, not more orders.`
    q('ppMethodText').textContent = `Routine sales exclude delivery receipts of ₱500,000 or more and use the registered quarterly range (past error ${r.routine.wape_pct.toFixed(1)}%). Workload is the mean of the last two quarters of routine receipts (decisions 031–032). Readiness is the Government large-order P10–P90 over ${g?.government_range.window_months ?? 24} months, a sales-value readiness aid, not a cash-flow forecast. Value per receipt is routine point ÷ receipt point, shown only to explain pesos. Recorded sales through ${monthLabel(r.latest_period)}; figures are retrospective planning estimates, not approved forecasts or purchase amounts.`
    for (const id of ['ppFigures', 'ppReading', 'ppMethod']) q(id).hidden = false
    q('ppStatus').textContent = `Recorded sales through ${monthLabel(r.latest_period)}`
  }
  const load = () => {
    const s = q('ppStatus'); if (s.dataset.loaded === 'true' || s.dataset.loading === 'true') return
    s.dataset.loading = 'true'; s.textContent = 'Loading from the warehouse…'
    const opts = {signal: controller.signal}
    Promise.all([getJson<QuarterlyRange>('/api/sales/quarterly-range', opts), getJson<Receipts>('/api/sales/receipt-forecast', opts),
      getJson<Readiness>('/api/sales/readiness', opts).catch(() => null), getJson<LargeAll>('/api/sales/large-order-products', opts).catch(() => null)])
      .then(([r, w, g, all]) => { if (disposed) return; render(r, w, g, all); s.dataset.loaded = 'true' })
      .catch(() => {
        if (disposed || controller.signal.aborted) return
        for (const id of ['ppFigures', 'ppReading', 'ppMethod']) q(id).hidden = true
        s.textContent = 'Peso plan unavailable: a required source did not load. No estimate is substituted. Reopen Forecast to retry.'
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
