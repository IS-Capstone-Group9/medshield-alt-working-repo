import { getJson } from './api-client'
import { monthLabel } from './panel-kit'

/**
 * Sales Analysis → Investigate changes: Actionable Exploratory Anomaly Inspector (2026 Minimalist v3).
 * Unifies live /api/sales/sales-streams (₱500k+ big-bid spikes), /api/sales/large-order-products
 * (top bid-driven medicines), and /api/sales/margin-drivers (missing-cost cohort shifts)
 * into one click-to-inspect exploratory panel. Fails closed if sales-streams is unavailable.
 */

type StreamMonth = {
  period: string
  base_php: number
  large_php: number
  large_documents: number
  total_php: number
}

type StreamPayload = {
  threshold_php: number
  months: StreamMonth[]
  totals: {
    base_php: number
    large_php: number
    total_php: number
    large_documents: number
  }
  source: { dataset_id: string; fact_version: number }
}

type LargeProductsPayload = {
  totals: {
    large_orders: number
    large_order_php: number
    months_with_large_order: number
    months: number
    top_products_share_pct: number
  }
  products: Array<{ product: string; large_order_php: number; large_orders: number }>
}

type MarginDriversPayload = {
  years: Array<{
    year: number
    margin_coverage_pct: number | null
    coverage?: { cohort_shift_flag?: boolean }
  }>
}

const SVG_NS = 'http://www.w3.org/2000/svg'

const fmtCompactPhp = (v: number) =>
  v >= 1e9 ? `₱${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `₱${(v / 1e6).toFixed(1)}M` : `₱${Math.round(v).toLocaleString('en-US')}`

const STYLE = `
#exploratoryAnomalyPanel { margin-top: 20px; overflow: hidden; }
#exploratoryAnomalyPanel > .ms-eap-head {
  display: flex; justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap;
  background: #0f2a44; color: #ffffff;
  width: calc(100% + 40px); box-sizing: border-box;
  margin: -20px -20px 16px !important; padding: 16px 20px;
}
#exploratoryAnomalyPanel .ms-eap-title { margin: 0 0 3px; font-size: 14.5px; font-weight: 700; letter-spacing: -0.015em; color: #ffffff !important; line-height: 1.35; }
#exploratoryAnomalyPanel .ms-eap-sub { margin: 0; font-size: 12px; color: #d5e4ef; line-height: 1.4; }
#exploratoryAnomalyPanel .ms-eap-pill {
  padding: 5px 12px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.24);
  color: #e2ecf6; font-size: 11.5px; font-weight: 600; white-space: nowrap;
}
.ms-eap-status { margin: 10px 0 0; font-size: 12.5px; color: #475569; }
.ms-eap-status[hidden] { display: none; }
.ms-eap-main { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(260px, 1fr); border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; background: #ffffff; }
.ms-eap-chart-pane { padding: 16px 18px 14px; border-right: 1px solid #e2e8f0; min-width: 0; }
.ms-eap-kicker { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
.ms-eap-kicker-lbl { font-size: 12.5px; font-weight: 600; color: #0f172a; }
.ms-eap-legend { display: flex; gap: 12px; flex-wrap: wrap; font-size: 11.5px; color: #64748b; }
.ms-eap-leg-item { display: inline-flex; align-items: center; gap: 5px; }
.ms-eap-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
.ms-eap-svg { width: 100%; height: auto; max-height: 205px; display: block; overflow: visible; }
.ms-eap-pt { cursor: pointer; transition: opacity .14s; outline: none; }
.ms-eap-pt:hover { opacity: 0.85; }
.ms-eap-pt:focus-visible { stroke: #0f2a44; stroke-width: 2.5; }
.ms-eap-axis { display: flex; justify-content: space-between; padding: 6px 2px 0; font-size: 11px; color: #64748b; font-variant-numeric: tabular-nums; }
.ms-eap-inspect { padding: 16px 18px 14px; background: #fafbfd; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
.ms-eap-tag { display: inline-block; font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; padding: 2px 9px; border-radius: 999px; background: #fffbeb; border: 1px solid #fde68a; color: #b45309; width: fit-content; }
.ms-eap-tag.routine { background: #eff6ff; border-color: #bfdbfe; color: #1e40af; }
.ms-eap-insp-title { margin: 8px 0 2px; font-size: 16.5px; font-weight: 700; color: #0f172a; letter-spacing: -0.015em; }
.ms-eap-insp-sub { margin: 0 0 12px; font-size: 12px; color: #64748b; }
.ms-eap-rows { margin: 0; padding: 0; list-style: none; }
.ms-eap-row { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 8px 0; border-top: 1px solid #e2e8f0; font-size: 12.5px; }
.ms-eap-rlbl { color: #64748b; font-weight: 500; flex-shrink: 0; }
.ms-eap-rval { color: #0f172a; font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.ms-eap-action { margin: 10px 0 0; padding-top: 10px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #0f2a44; line-height: 1.45; }
.ms-eap-action strong { color: #0d7045; }
.ms-eap-findings { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 16px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
.ms-eap-find { padding: 0 16px; border-left: 1px solid #e2e8f0; }
.ms-eap-find:first-child { padding-left: 0; border-left: 0; }
.ms-eap-find:last-child { padding-right: 0; }
.ms-eap-fhead { display: flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 700; color: #0f172a; }
.ms-eap-fbody { margin: 4px 0 6px; font-size: 12px; color: #475569; line-height: 1.45; }
.ms-eap-faction { font-size: 11.5px; font-weight: 600; color: #0f2a44; }
.ms-eap-foot { margin: 14px 0 0; padding-top: 10px; border-top: 1px solid #f1f5f9; font-size: 11.5px; color: #64748b; }
@media (max-width: 860px) {
  #exploratoryAnomalyPanel > .ms-eap-head { padding: 14px 16px; }
  .ms-eap-main { grid-template-columns: 1fr; }
  .ms-eap-chart-pane { border-right: 0; border-bottom: 1px solid #e2e8f0; }
  .ms-eap-findings { grid-template-columns: 1fr; gap: 12px; }
  .ms-eap-find { border-left: 0; border-top: 1px solid #e2e8f0; padding: 12px 0 0; }
  .ms-eap-find:first-child { border-top: 0; padding-top: 0; }
}
`

export function installExploratoryAnomalyPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-revenue')
  if (!page) return () => {}

  const panel = document.createElement('section')
  panel.id = 'exploratoryAnomalyPanel'
  panel.className = 'chart-card'
  panel.setAttribute('data-runtime-panel', '')
  panel.dataset.summaryLayout = 'done'

  panel.innerHTML = `<style>${STYLE}</style>
    <header class="ms-eap-head">
      <div>
        <h2 class="ms-eap-title">Unusual Orders &amp; Data Anomalies</h2>
        <p class="ms-eap-sub" data-summary-keep>What caused each spike — and what to do differently when planning stock</p>
      </div>
      <span class="ms-eap-pill">Exploratory · Live Gold</span>
    </header>
    <p id="eapStatus" class="ms-eap-status" role="status">Open Investigate changes to load anomaly scan.</p>
    <div id="eapBody" hidden>
      <div class="ms-eap-main">
        <div class="ms-eap-chart-pane">
          <div class="ms-eap-kicker">
            <span class="ms-eap-kicker-lbl">Click any dot to inspect that month</span>
            <span class="ms-eap-legend">
              <span class="ms-eap-leg-item"><span class="ms-eap-dot" style="background:#475d78;"></span>Everyday (&lt; ₱500k)</span>
              <span class="ms-eap-leg-item"><span class="ms-eap-dot" style="background:#d97706;"></span>Big Bid (₱500k+)</span>
            </span>
          </div>
          <svg id="eapSvg" class="ms-eap-svg" viewBox="0 0 520 190" role="img" aria-label="Monthly routine orders versus big-bid anomalies"></svg>
          <div id="eapAxis" class="ms-eap-axis"></div>
        </div>
        <div id="eapInspect" class="ms-eap-inspect" aria-live="polite"></div>
      </div>
      <div id="eapFindings" class="ms-eap-findings"></div>
      <p id="eapFoot" class="ms-eap-foot"></p>
    </div>`

  const place = () => {
    const host = page.querySelector<HTMLElement>('#salesOutputPanel-diagnostics')
    if (host && panel.parentElement !== host) host.append(panel)
    else if (!panel.isConnected) page.append(panel)
  }
  place()

  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  let disposed = false
  let loaded = false
  let loading = false
  let controller: AbortController | null = null
  let streamData: StreamPayload | null = null
  let productsData: LargeProductsPayload | null = null
  let marginData: MarginDriversPayload | null = null
  let selectedPeriod = ''

  const clearBody = (msg: string) => {
    streamData = null
    q('eapStatus').textContent = msg
    q('eapStatus').hidden = false
    q('eapBody').hidden = true
    panel.querySelector<SVGSVGElement>('#eapSvg')?.replaceChildren()
    q('eapAxis').replaceChildren()
    q('eapInspect').replaceChildren()
    q('eapFindings').replaceChildren()
  }

  const renderInspect = () => {
    if (!streamData) return
    const months = streamData.months
    const chosen = months.find((m) => m.period === selectedPeriod) ?? months[months.length - 1]
    if (!chosen) return

    const isBig = chosen.large_documents > 0 && chosen.large_php > 0
    const routinePct = chosen.total_php > 0 ? Math.round((chosen.base_php / chosen.total_php) * 100) : 100
    const topItems =
      productsData && productsData.products.length
        ? productsData.products.slice(0, 3).map((p) => p.product).join(', ')
        : 'Unavailable'

    const totalBigShare =
      streamData.totals.total_php > 0
        ? ((streamData.totals.large_php / streamData.totals.total_php) * 100).toFixed(1)
        : '0.0'

    q('eapInspect').innerHTML = `
      <div>
        <span class="ms-eap-tag${isBig ? '' : ' routine'}">${isBig ? 'Selected Anomaly · Big Bid' : 'Routine Month · Normal'}</span>
        <h3 class="ms-eap-insp-title">${monthLabel(chosen.period)}</h3>
        <p class="ms-eap-insp-sub">${isBig ? `${chosen.large_documents} delivery receipt${chosen.large_documents === 1 ? '' : 's'} ≥ ${fmtCompactPhp(streamData.threshold_php)}` : 'No ₱500k+ bid deliveries in this month'}</p>
        <ul class="ms-eap-rows">
          <li class="ms-eap-row">
            <span class="ms-eap-rlbl">${isBig ? 'Big-bid sales' : 'Everyday sales'}</span>
            <span class="ms-eap-rval">${fmtCompactPhp(isBig ? chosen.large_php : chosen.base_php)}</span>
          </li>
          <li class="ms-eap-row">
            <span class="ms-eap-rlbl">Everyday share</span>
            <span class="ms-eap-rval">${fmtCompactPhp(chosen.base_php)} (${routinePct}%)</span>
          </li>
          <li class="ms-eap-row">
            <span class="ms-eap-rlbl">Top bid items</span>
            <span class="ms-eap-rval">${topItems}</span>
          </li>
          <li class="ms-eap-row">
            <span class="ms-eap-rlbl">All-period big bids</span>
            <span class="ms-eap-rval">${fmtCompactPhp(streamData.totals.large_php)} (${totalBigShare}% · ${streamData.totals.large_documents} orders)</span>
          </li>
        </ul>
      </div>
      <p class="ms-eap-action"><strong>What to do:</strong> ${
        isBig
          ? 'Keep ₱500k+ bids out of monthly safety stock. Pre-position bid items only for confirmed tenders.'
          : 'This month reflects steady everyday pharmacy demand and safely informs the routine baseline.'
      }</p>`
  }

  const renderChart = () => {
    const svg = panel.querySelector<SVGSVGElement>('#eapSvg')!
    svg.replaceChildren()
    if (!streamData || !streamData.months.length) return

    const months = streamData.months.filter((m) => m.period >= '2020-01')
    const list = months.length >= 6 ? months : streamData.months
    const maxLarge = Math.max(...list.map((m) => m.large_php), streamData.threshold_php, 1)
    const maxBase = Math.max(...list.map((m) => m.base_php), 1)
    const thresholdY = 104

    // Baseline & threshold line
    const baseLine = document.createElementNS(SVG_NS, 'line')
    baseLine.setAttribute('x1', '0')
    baseLine.setAttribute('y1', '174')
    baseLine.setAttribute('x2', '520')
    baseLine.setAttribute('y2', '174')
    baseLine.setAttribute('stroke', '#e2e8f0')
    baseLine.setAttribute('stroke-width', '1')
    svg.append(baseLine)

    const threshLine = document.createElementNS(SVG_NS, 'line')
    threshLine.setAttribute('x1', '0')
    threshLine.setAttribute('y1', String(thresholdY))
    threshLine.setAttribute('x2', '520')
    threshLine.setAttribute('y2', String(thresholdY))
    threshLine.setAttribute('stroke', '#d97706')
    threshLine.setAttribute('stroke-width', '1.3')
    threshLine.setAttribute('stroke-dasharray', '5 4')
    svg.append(threshLine)

    const labelBg = document.createElementNS(SVG_NS, 'rect')
    labelBg.setAttribute('x', '0')
    labelBg.setAttribute('y', String(thresholdY - 12))
    labelBg.setAttribute('width', '132')
    labelBg.setAttribute('height', '22')
    labelBg.setAttribute('rx', '5')
    labelBg.setAttribute('fill', '#fffbeb')
    labelBg.setAttribute('stroke', '#fde68a')
    svg.append(labelBg)

    const labelTxt = document.createElementNS(SVG_NS, 'text')
    labelTxt.setAttribute('x', '8')
    labelTxt.setAttribute('y', String(thresholdY + 3))
    labelTxt.setAttribute('font-size', '11')
    labelTxt.setAttribute('font-weight', '600')
    labelTxt.setAttribute('fill', '#b45309')
    labelTxt.textContent = '₱500k Big-Order Line'
    svg.append(labelTxt)

    const n = list.length
    let selectedHalo: SVGGElement | null = null

    list.forEach((m, i) => {
      const x = n === 1 ? 260 : 12 + (i / (n - 1)) * 496
      const isBig = m.large_documents > 0 && m.large_php > 0
      const y = isBig
        ? 86 - (m.large_php / maxLarge) * 62
        : 162 - (m.base_php / maxBase) * 42
      const isSel = m.period === selectedPeriod

      const circle = document.createElementNS(SVG_NS, 'circle')
      circle.setAttribute('cx', x.toFixed(1))
      circle.setAttribute('cy', y.toFixed(1))
      circle.setAttribute('r', isSel ? '6' : isBig ? '4.8' : '3.8')
      circle.setAttribute('fill', isBig ? '#d97706' : '#475d78')
      circle.setAttribute('class', 'ms-eap-pt')
      circle.setAttribute('data-period', m.period)
      circle.setAttribute('role', 'button')
      circle.setAttribute('tabindex', '0')
      circle.setAttribute('aria-pressed', String(isSel))
      circle.setAttribute(
        'aria-label',
        `${monthLabel(m.period)}: ${isBig ? `${fmtCompactPhp(m.large_php)} in ${m.large_documents} big orders` : `routine ${fmtCompactPhp(m.base_php)}`}`,
      )
      if (isSel) {
        circle.setAttribute('stroke', '#0f2a44')
        circle.setAttribute('stroke-width', '2.2')
        const g = document.createElementNS(SVG_NS, 'g')
        const ring = document.createElementNS(SVG_NS, 'circle')
        ring.setAttribute('cx', x.toFixed(1))
        ring.setAttribute('cy', y.toFixed(1))
        ring.setAttribute('r', '10.5')
        ring.setAttribute('fill', isBig ? '#f59e0b' : '#1e3a5f')
        ring.setAttribute('opacity', '0.2')
        ring.setAttribute('pointer-events', 'none')
        g.append(ring, circle)
        selectedHalo = g
      } else {
        svg.append(circle)
      }
    })
    if (selectedHalo) svg.append(selectedHalo)

    const years = Array.from(new Set(list.map((m) => m.period.slice(0, 4))))
    const axis = q('eapAxis')
    axis.replaceChildren(
      ...years.map((yr) => {
        const s = document.createElement('span')
        s.textContent = yr
        return s
      }),
    )
  }

  const renderFindings = () => {
    if (!streamData) return
    const routineShare =
      streamData.totals.total_php > 0
        ? ((streamData.totals.base_php / streamData.totals.total_php) * 100).toFixed(1)
        : '0.0'
    const topShareText = productsData
      ? `Top ${productsData.products.length} products carry ${Math.round(productsData.totals.top_products_share_pct)}% of all ₱500k+ order value.`
      : `${streamData.totals.large_documents} big orders account for ${fmtCompactPhp(streamData.totals.large_php)} across recorded months.`

    const flaggedYears = (marginData?.years ?? [])
      .filter((y) => y.coverage?.cohort_shift_flag)
      .map((y) => String(y.year))
    const costBody = flaggedYears.length
      ? `Cost-coverage shifts flagged in ${flaggedYears.join(', ')} — verify margin changes against coverage.`
      : 'Cost coverage is checked yearly so missing costs never distort margin comparisons.'

    q('eapFindings').innerHTML = `
      <div class="ms-eap-find">
        <div class="ms-eap-fhead"><span class="ms-eap-dot" style="background:#d97706;"></span>1. Big-Bid Concentration</div>
        <p class="ms-eap-fbody">${topShareText}</p>
        <div class="ms-eap-faction">→ Plan tender buffer separately</div>
      </div>
      <div class="ms-eap-find">
        <div class="ms-eap-fhead"><span class="ms-eap-dot" style="background:#c0392b;"></span>2. Cost-Coverage Flags</div>
        <p class="ms-eap-fbody">${costBody}</p>
        <div class="ms-eap-faction">→ Don't misread margin shifts</div>
      </div>
      <div class="ms-eap-find">
        <div class="ms-eap-fhead"><span class="ms-eap-dot" style="background:#0f2a44;"></span>3. Routine Baseline Protected</div>
        <p class="ms-eap-fbody">Everyday orders (${routineShare}% of sales) stay clean once lump-sum bids are separated.</p>
        <div class="ms-eap-faction">→ Feeds quarterly workload forecast</div>
      </div>`

    q('eapFoot').textContent = `Exploratory screen on recorded Gold history (dataset ${streamData.source.dataset_id.slice(0, 12)}… v${streamData.source.fact_version}) · Descriptive discovery only — not a forecast or purchase order.`
  }

  const selectMonth = (period: string) => {
    selectedPeriod = period
    renderChart()
    renderInspect()
  }

  const load = async () => {
    if (loaded || loading || disposed) return
    loading = true
    controller?.abort()
    controller = new AbortController()
    q('eapStatus').textContent = 'Loading anomaly scan…'
    q('eapStatus').hidden = false
    const opts = { signal: controller.signal }
    try {
      const [streams, prods, margins] = await Promise.all([
        getJson<StreamPayload>('/api/sales/sales-streams', opts),
        getJson<LargeProductsPayload>('/api/sales/large-order-products', opts).catch(() => null),
        getJson<MarginDriversPayload>('/api/sales/margin-drivers', opts).catch(() => null),
      ])
      if (disposed) return
      streamData = streams
      productsData = prods
      marginData = margins
      // Default to largest big-bid month so the first impression immediately explains a real spike
      const recent = streams.months.filter((m) => m.period >= '2020-01')
      const pool = recent.length ? recent : streams.months
      const biggest = [...pool].sort((a, b) => b.large_php - a.large_php)[0]
      selectedPeriod = biggest?.period ?? pool[pool.length - 1]?.period ?? ''

      place()
      renderChart()
      renderInspect()
      renderFindings()
      q('eapBody').hidden = false
      q('eapStatus').hidden = true
      loaded = true
    } catch {
      if (!disposed && !controller.signal.aborted) {
        clearBody('Exploratory anomaly scan is currently unavailable. No substitute values are shown.')
      }
    } finally {
      loading = false
    }
  }

  panel.addEventListener('click', (e) => {
    const pt = (e.target as Element)?.closest?.('[data-period]') as SVGCircleElement | null
    const period = pt?.getAttribute('data-period')
    if (period) selectMonth(period)
  })
  panel.addEventListener('keydown', (e) => {
    if (!['Enter', ' '].includes(e.key)) return
    const pt = (e.target as Element)?.closest?.('[data-period]') as SVGCircleElement | null
    const period = pt?.getAttribute('data-period')
    if (period) {
      e.preventDefault()
      selectMonth(period)
    }
  })

  const onSalesTab = (event: Event) => {
    place()
    const name = (event as CustomEvent<{ name?: string }>).detail?.name
    if (name === 'diagnostics') void load()
  }
  const onNav = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    const navPage = (event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page')
    if (navPage === 'revenue' && page.dataset.salesOutput === 'diagnostics') {
      place()
      void load()
    }
  }
  root.addEventListener('medshield:sales-output-change', onSalesTab)
  root.addEventListener('click', onNav)
  root.addEventListener('keydown', onNav)
  if (page.classList.contains('active') && page.dataset.salesOutput === 'diagnostics') void load()

  return () => {
    disposed = true
    controller?.abort()
    root.removeEventListener('medshield:sales-output-change', onSalesTab)
    root.removeEventListener('click', onNav)
    root.removeEventListener('keydown', onNav)
    panel.remove()
  }
}
