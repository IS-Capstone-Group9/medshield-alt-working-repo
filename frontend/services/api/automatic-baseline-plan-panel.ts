import { getJson } from './api-client'
import { monthLabel } from './panel-kit'

/**
 * Inventory Planning → Stock review: Forecast-linked Automatic Baseline Plan (SO4, Decision 041).
 * Synthesizes four live Gold-backed gateway endpoints without requiring manual planner guesses:
 *  - /api/sales/quarterly-range (routine sales baseline range)
 *  - /api/sales/receipt-forecast (next-quarter routine delivery workload & drift bias)
 *  - /api/sales/prescriptive-policy?lead_days=14 (sales_led_family_policy_v2 + G05 crosswalk)
 *  - /api/sales/readiness (Government large-order monthly P10–P90 cash/stock readiness)
 * Strictly candidate planning context; fails closed on required source outage; authorizes no purchase.
 */

interface QuarterlyRangePayload {
  latest_period: string
  routine: {
    next: { quarter: string; point_php: number; low_php: number; high_php: number }
    covered: number
    test_quarters: unknown[]
    wape_pct: number
  }
}

interface ReceiptForecastPayload {
  latest_period: string
  quarter: {
    next: { period: string; forecast: number; low: number; high: number }
    backtest: { wape_pct: number; covered: number; scored: number }
    reliability?: { windows: Array<{ window: string; bias_pct: number; scored: number }> }
  }
}

interface PolicyPayload {
  policy_version: string
  origin_period: string
  lead_days: number
  totals: {
    families: number
    monthly_demand_php: number
    safety_stock_php: number
    order_up_to_php: number
    cost_covered_families: number
    safety_stock_cost_php: number | null
    order_up_to_cost_php: number | null
  }
  backtest: {
    family_months: number
    cycle_service: number
    pooled_target: number
    fill_rate: number | null
    uniform_rule: { months_of_cover: number; stock_saving: number } | null
  }
  validation_crosswalk?: {
    transferable_claims: string[]
  }
  mapping: { sha256: string }
  source?: { dataset_id?: string }
}

interface ReadinessPayload {
  government_range: {
    for_period: string
    p10_php: number
    p90_php: number
    months_with_large_order: number
    window_months: number
  }
}

const QUARTER_LABELS = ['Jan – Mar', 'Apr – Jun', 'Jul – Sep', 'Oct – Dec']
const qLabel = (q: string) => `${QUARTER_LABELS[Number(q.slice(-1)) - 1] ?? q} ${q.slice(0, 4)}`
const fmtM = (v: number) => `₱${(v / 1e6).toFixed(1)}M`
const fmtExact = (v: number) => `₱${Math.round(v).toLocaleString('en-PH')}`
const csvCell = (value: string | number) => {
  const s = String(value)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

const STYLE = `
#automaticBaselinePlan { margin-bottom: 16px; }
#automaticBaselinePlan .abp-card { background: #fff; border: 1px solid var(--ms-card-border, #d5dee9); border-radius: var(--ms-card-radius, 12px); overflow: hidden; box-shadow: 0 1px 3px rgb(15 42 68 / 5%); }
#automaticBaselinePlan .abp-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; background: var(--ms-navy, #0f2a44); color: #fff; padding: 14px 20px; }
#automaticBaselinePlan .abp-head-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
#automaticBaselinePlan .abp-head h2 { margin: 0; font-size: 16.5px; line-height: 1.3; font-weight: 700; color: #fff; }
#automaticBaselinePlan .abp-badge { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; background: rgba(245, 158, 11, .18); border: 1px solid rgba(245, 158, 11, .42); color: #fde68a; }
#automaticBaselinePlan .abp-export { background: rgba(255, 255, 255, .12); color: #fff; border: 1px solid rgba(255, 255, 255, .28); border-radius: 8px; padding: 6px 12px; font-size: 12.5px; font-weight: 600; cursor: pointer; }
#automaticBaselinePlan .abp-export:hover:not(:disabled) { background: rgba(255, 255, 255, .22); }
#automaticBaselinePlan .abp-export:disabled { opacity: .45; cursor: not-allowed; }
#automaticBaselinePlan .abp-status { margin: 0; padding: 16px 20px; font-size: 13.5px; color: #526477; }
#automaticBaselinePlan .abp-status[hidden] { display: none; }
#automaticBaselinePlan .abp-cols { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 0; }
#automaticBaselinePlan .abp-col { padding: 18px 20px; min-width: 0; display: flex; flex-direction: column; gap: 6px; }
#automaticBaselinePlan .abp-col + .abp-col { border-left: 1px solid #e2e8f0; }
#automaticBaselinePlan .abp-col dt { margin: 0; font-size: 12.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .03em; color: #526477; }
#automaticBaselinePlan .abp-col dd { margin: 0; display: flex; flex-direction: column; gap: 6px; }
#automaticBaselinePlan .abp-hero { font-size: clamp(22px, 2.2vw, 28px); line-height: 1.15; font-weight: 800; letter-spacing: -.02em; color: #0f2a44; font-variant-numeric: tabular-nums; }
#automaticBaselinePlan .abp-sub { font-size: 13px; color: #334155; font-variant-numeric: tabular-nums; line-height: 1.4; }
#automaticBaselinePlan .abp-proof { font-size: 12px; font-weight: 600; color: #1f6146; line-height: 1.35; }
#automaticBaselinePlan .abp-proof--warn { color: #92400e; }
#automaticBaselinePlan .abp-proof--muted { color: #526477; font-weight: 500; }
#automaticBaselinePlan .abp-foot { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px 18px; flex-wrap: wrap; padding: 12px 20px; background: #f8fafc; border-top: 1px solid #e2e8f0; }
#automaticBaselinePlan .abp-tip { margin: 0; font-size: 13px; color: #334155; line-height: 1.45; }
#automaticBaselinePlan .abp-tip strong { color: #0f2a44; }
#automaticBaselinePlan .abp-method { margin: 0; font-size: 12.5px; color: #526477; }
#automaticBaselinePlan .abp-method > summary { cursor: pointer; font-weight: 600; color: #0f2a44; list-style: none; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
#automaticBaselinePlan .abp-method > summary::-webkit-details-marker { display: none; }
#automaticBaselinePlan .abp-method > summary::before { content: '▸'; font-size: 11px; transition: transform .15s; }
#automaticBaselinePlan .abp-method[open] > summary::before { transform: rotate(90deg); }
#automaticBaselinePlan .abp-method[open] { width: 100%; }
#automaticBaselinePlan .abp-method p { margin: 8px 0 0; font-size: 12px; line-height: 1.5; color: #475569; max-width: 96ch; }
@media (max-width: 900px) {
  #automaticBaselinePlan .abp-cols { grid-template-columns: minmax(0, 1fr); }
  #automaticBaselinePlan .abp-col + .abp-col { border-left: 0; border-top: 1px solid #e2e8f0; }
  #automaticBaselinePlan .abp-col { padding: 15px 16px; }
  #automaticBaselinePlan .abp-head, #automaticBaselinePlan .abp-foot { padding: 12px 16px; }
}
`

export function installAutomaticBaselinePlan(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-inventory')
  const stock = page?.querySelector<HTMLElement>('#stockPolicy')
  if (!page || !stock) return () => {}

  const section = document.createElement('section')
  section.id = 'automaticBaselinePlan'
  section.setAttribute('data-runtime-panel', '')
  section.innerHTML = `<style>${STYLE}</style>
    <div class="abp-card">
      <div class="abp-head">
        <div class="abp-head-left">
          <h2 id="abpTitle">Automatic Baseline Plan</h2>
          <span class="abp-badge">Forecast-linked · Planning only</span>
        </div>
        <button type="button" class="abp-export" id="abpExport" disabled>Export CSV</button>
      </div>
      <p class="abp-status" id="abpStatus" role="status">Open Inventory Planning to generate the forecast-linked baseline plan.</p>
      <dl class="abp-cols" id="abpCols" hidden>
        <div class="abp-col"><dt>1. Routine Demand &amp; Workload (SO3)</dt><dd id="abpDemand">–</dd></div>
        <div class="abp-col"><dt>2. A-Class Family Stock Target (SO4 v2)</dt><dd id="abpStock">–</dd></div>
        <div class="abp-col"><dt>3. Government Large-Order Reserve</dt><dd id="abpReserve">–</dd></div>
      </dl>
      <div class="abp-foot" id="abpFoot" hidden>
        <p class="abp-tip" id="abpSummary"></p>
        <details class="abp-method" id="abpMethod"><summary>Method &amp; provenance</summary><p id="abpMethodText"></p></details>
      </div>
    </div>`

  stock.prepend(section)

  const q = <T extends HTMLElement = HTMLElement>(id: string) => section.querySelector<T>('#' + id)!
  const span = (cls: string, text: string) => Object.assign(document.createElement('span'), { className: cls, textContent: text })
  const exportBtn = q<HTMLButtonElement>('abpExport')
  const controller = new AbortController()
  let disposed = false
  let loaded = false
  let loading = false
  let csvRows: Array<[string, string, string]> = []

  const exportCsv = () => {
    if (!csvRows.length) return
    const lines = [['section', 'metric', 'value'], ...csvRows].map((r) => r.map(csvCell).join(','))
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = Object.assign(document.createElement('a'), { href: url, download: 'medshield-automatic-baseline-plan.csv' })
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  exportBtn.addEventListener('click', exportCsv)

  const render = (
    qr: QuarterlyRangePayload,
    rf: ReceiptForecastPayload,
    pol: PolicyPayload,
    rd: ReadinessPayload | null,
  ) => {
    const n = qr.routine.next
    const rq = rf.quarter.next
    if (n.quarter !== rq.period) throw new Error('Quarterly range and receipt forecast cover different quarters')

    q('abpTitle').textContent = `Automatic Baseline Plan · ${qLabel(n.quarter)}`

    // Column 1: Routine Demand & Workload
    const lastWin = rf.quarter.reliability?.windows.at(-1)
    const ranLow = Boolean(lastWin && lastWin.bias_pct <= -5)
    q('abpDemand').replaceChildren(
      span('abp-hero', `${fmtM(n.point_php)} · ${Math.round(rq.forecast)} orders`),
      span('abp-sub', `Range: ${fmtM(n.low_php)} – ${fmtM(n.high_php)} routine sales · ${Math.round(rq.low)} – ${Math.round(rq.high)} receipts`),
      span(
        ranLow ? 'abp-proof abp-proof--warn' : 'abp-proof',
        ranLow
          ? `Recent drift (${lastWin!.window}: ${lastWin!.bias_pct.toFixed(1)}% bias) — plan toward the upper end`
          : `✓ ${rf.quarter.backtest.wape_pct.toFixed(1)}% receipt WAPE · ${qr.routine.covered}/${qr.routine.test_quarters.length} quarters covered`,
      ),
    )

    // Column 2: A-Class Family Stock Target (v2)
    const t = pol.totals
    const costText = t.order_up_to_cost_php !== null
      ? `Est. TP cost: ${fmtM(t.order_up_to_cost_php)} (${t.cost_covered_families}/${t.families} families)`
      : `TP cost unavailable for some families`
    const hasMatchedReplay = (pol.validation_crosswalk?.transferable_claims?.length ?? 0) > 0
    const savingPct = pol.backtest.uniform_rule ? Math.round(pol.backtest.uniform_rule.stock_saving * 100) : null
    q('abpStock').replaceChildren(
      span('abp-hero', fmtM(t.order_up_to_php)),
      span('abp-sub', `${t.families} A-class families (safety buffer ${fmtM(t.safety_stock_php)}, ${pol.lead_days}d lead) · ${costText}`),
      span(
        'abp-proof',
        hasMatchedReplay
          ? `✓ Matched v2 replay: ${(pol.backtest.cycle_service * 100).toFixed(1)}% service${savingPct !== null ? ` · ${savingPct}% less stock vs uniform` : ''}`
          : `Retrospective v2 backtest: ${(pol.backtest.cycle_service * 100).toFixed(1)}% cycle service`,
      ),
    )

    // Column 3: Government Large-Order Reserve
    if (rd) {
      const gr = rd.government_range
      q('abpReserve').replaceChildren(
        span('abp-hero', `Up to ${fmtM(gr.p90_php)}`),
        span('abp-sub', `Monthly Government P10–P90 (${fmtM(gr.p10_php)} – ${fmtM(gr.p90_php)}) for ${monthLabel(gr.for_period)}`),
        span('abp-proof abp-proof--muted', `Seen in ${gr.months_with_large_order} of ${gr.window_months} past months · keep separate from routine stock`),
      )
    } else {
      q('abpReserve').replaceChildren(
        span('abp-hero', 'Unavailable'),
        span('abp-sub', 'Government large-order readiness range could not be loaded.'),
        span('abp-proof abp-proof--muted', 'Keep large orders separate from routine stock buffers.'),
      )
    }

    // Combined envelope synthesis
    const routineCost = t.order_up_to_cost_php
    const reserveP90 = rd?.government_range.p90_php ?? null
    const envelope = routineCost !== null && reserveP90 !== null
      ? `Combined planning envelope: ${fmtM(routineCost)} routine A-class TP stock + up to ${fmtM(reserveP90)} separate monthly Government readiness reserve = ${fmtM(routineCost + reserveP90)} working-capital reference.`
      : `Routine A-class stock target is ${fmtM(t.order_up_to_php)} sales value (${t.families} families at ${pol.lead_days}-day assumed lead time), paired with ${Math.round(rq.forecast)} expected routine receipts.`
    q('abpSummary').innerHTML = `<strong>Baseline plan (no manual input required):</strong> ${envelope}`

    q('abpMethodText').textContent = `Generated automatically from Gold sales through ${monthLabel(qr.latest_period)} (policy ${pol.policy_version}, origin ${pol.origin_period}, mapping ${pol.mapping.sha256.slice(0, 8)}…). Routine sales and receipt forecasts use mean_6 / mean_2 (Decisions 017, 031, 032); family stock levels use error-quantile safety stock at assumed ${pol.lead_days}-day lead time (Decision 019); Government large orders stay isolated in the readiness reserve. Planning reference only — not an approved forecast or purchase order (Decision 041).`

    csvRows = [
      ['provenance', 'quarter', n.quarter],
      ['provenance', 'latest_sales_period', qr.latest_period],
      ['provenance', 'policy_version', pol.policy_version],
      ['provenance', 'mapping_sha256', pol.mapping.sha256],
      ['provenance', 'procurement_approved', 'false'],
      ['routine_demand_so3', 'routine_sales_point_php', fmtExact(n.point_php)],
      ['routine_demand_so3', 'routine_sales_low_php', fmtExact(n.low_php)],
      ['routine_demand_so3', 'routine_sales_high_php', fmtExact(n.high_php)],
      ['routine_demand_so3', 'routine_receipts_point', rq.forecast.toFixed(1)],
      ['routine_demand_so3', 'routine_receipts_low', rq.low.toFixed(1)],
      ['routine_demand_so3', 'routine_receipts_high', rq.high.toFixed(1)],
      ['stock_policy_so4', 'a_class_families', String(t.families)],
      ['stock_policy_so4', 'assumed_lead_days', String(pol.lead_days)],
      ['stock_policy_so4', 'order_up_to_sales_php', fmtExact(t.order_up_to_php)],
      ['stock_policy_so4', 'safety_stock_sales_php', fmtExact(t.safety_stock_php)],
      ['stock_policy_so4', 'order_up_to_tp_cost_php', routineCost !== null ? fmtExact(routineCost) : 'unavailable'],
      ['large_order_reserve', 'government_p10_php', rd ? fmtExact(rd.government_range.p10_php) : 'unavailable'],
      ['large_order_reserve', 'government_p90_php', rd ? fmtExact(rd.government_range.p90_php) : 'unavailable'],
    ]

    exportBtn.disabled = false
    q('abpStatus').hidden = true
    q('abpCols').hidden = false
    q('abpFoot').hidden = false
  }

  const load = () => {
    if (loaded || loading) return
    loading = true
    q('abpStatus').textContent = 'Generating forecast-linked baseline plan from Databricks Gold…'
    q('abpStatus').hidden = false
    const opts = { signal: controller.signal }
    Promise.all([
      getJson<QuarterlyRangePayload>('/api/sales/quarterly-range', opts),
      getJson<ReceiptForecastPayload>('/api/sales/receipt-forecast', opts),
      getJson<PolicyPayload>('/api/sales/prescriptive-policy?lead_days=14', opts),
      getJson<ReadinessPayload>('/api/sales/readiness', opts).catch(() => null),
    ])
      .then(([qr, rf, pol, rd]) => {
        if (disposed) return
        render(qr, rf, pol, rd)
        loaded = true
      })
      .catch(() => {
        if (disposed || controller.signal.aborted) return
        q('abpCols').hidden = true
        q('abpFoot').hidden = true
        exportBtn.disabled = true
        q('abpStatus').hidden = false
        q('abpStatus').textContent = 'Automatic baseline plan unavailable: a required Gold source did not load. No substitute values are used.'
      })
      .finally(() => {
        loading = false
      })
  }

  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    const nav = (event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page')
    if (nav === 'inventory') load()
  }
  root.addEventListener('click', activate)
  root.addEventListener('keydown', activate)
  if (page.classList.contains('active')) load()

  return () => {
    disposed = true
    controller.abort()
    exportBtn.removeEventListener('click', exportCsv)
    root.removeEventListener('click', activate)
    root.removeEventListener('keydown', activate)
    section.remove()
  }
}
