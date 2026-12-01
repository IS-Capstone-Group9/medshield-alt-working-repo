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

const fmtAxisPhp = (v: number) => {
  if (v <= 0) return '₱0'
  if (v >= 1e9) return `₱${Number((v / 1e9).toFixed(1))}B`
  if (v >= 1e6) return `₱${Number((v / 1e6).toFixed(1))}M`
  if (v >= 1e3) return `₱${Math.round(v / 1e3)}k`
  return `₱${Math.round(v)}`
}

const niceCeiling = (value: number) => {
  if (!Number.isFinite(value) || value <= 0) return 1_000_000
  const exp = Math.pow(10, Math.floor(Math.log10(value)))
  const norm = value / exp
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
  const step = steps.find((s) => norm <= s) ?? 10
  return step * exp
}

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
.ms-eap-svg { width: 100%; height: auto; max-height: 255px; display: block; overflow: visible; }
.ms-eap-pt { cursor: pointer; transition: opacity .14s; outline: none; }
.ms-eap-pt:hover { opacity: 0.85; }
.ms-eap-pt:focus-visible { stroke: #0f2a44; stroke-width: 2.5; }
.ms-eap-axis[hidden] { display: none; }
.ms-eap-inspect { padding: 16px 18px 14px; background: #fafbfd; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
.ms-eap-tag { display: inline-block; font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; padding: 2px 9px; border-radius: 999px; background: #fffbeb; border: 1px solid #fde68a; color: #b45309; width: fit-content; }
.ms-eap-tag.routine { background: #eff6ff; border-color: #bfdbfe; color: #1e40af; }
.ms-eap-insp-title { margin: 8px 0 2px; font-size: 16.5px; font-weight: 700; color: #0f172a; letter-spacing: -0.015em; }
.ms-eap-insp-sub { margin: 0 0 12px; font-size: 12px; color: #64748b; }
.ms-eap-rows { margin: 0; padding: 0; list-style: none; }
.ms-eap-row { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 8px 0; border-top: 1px solid #e2e8f0; font-size: 12.5px; }
.ms-eap-rlbl { color: #64748b; font-weight: 500; flex-shrink: 0; }
.ms-eap-rval { color: #0f172a; font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
.ms-eap-action-box { margin: 10px 0 0; padding-top: 10px; border-top: 1px solid #e2e8f0; display: flex; flex-direction: column; gap: 10px; }
.ms-eap-action { margin: 0; font-size: 12px; color: #0f2a44; line-height: 1.45; }
.ms-eap-action strong { color: #0d7045; }
.ms-eap-build-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 7px;
  width: 100%; padding: 9px 14px; border-radius: 8px;
  background: #0f2a44; color: #ffffff; border: 1px solid #0f2a44;
  font-size: 12.5px; font-weight: 700; cursor: pointer;
  transition: background 0.15s ease;
}
.ms-eap-build-btn:hover { background: #173a5c; }
.ms-eap-build-btn:focus-visible { outline: 2px solid #2f6db5; outline-offset: 2px; }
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
          <svg id="eapSvg" class="ms-eap-svg" viewBox="0 0 560 245" role="img" aria-label="Scatter chart of monthly sales in Philippine pesos by recorded month, separating everyday orders under ₱500k from big-bid orders of ₱500k or more"></svg>
          <div id="eapAxis" class="ms-eap-axis" hidden></div>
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
      <div class="ms-eap-action-box">
        <p class="ms-eap-action"><strong>What to do:</strong> ${
          isBig
            ? 'Keep ₱500k+ bids out of monthly safety stock. Pre-position bid items only for confirmed tenders.'
            : 'This month reflects steady everyday pharmacy demand and safely informs the routine baseline.'
        }</p>
        <button type="button" id="eapBuildScenario" class="ms-eap-build-btn" data-build-period="${chosen.period}">
          <span>Build this Scenario</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>`
  }

  const renderChart = () => {
    const svg = panel.querySelector<SVGSVGElement>('#eapSvg')!
    svg.replaceChildren()
    if (!streamData || !streamData.months.length) return

    const months = streamData.months.filter((m) => m.period >= '2020-01')
    const list = months.length >= 6 ? months : streamData.months
    const thresholdPhp = Math.max(streamData.threshold_php || 500_000, 1)
    const maxLarge = niceCeiling(Math.max(...list.map((m) => m.large_php), thresholdPhp * 2))
    const maxBase = niceCeiling(Math.max(...list.map((m) => m.base_php), 1))

    const padL = 68
    const padR = 544
    const padT = 18
    const thresholdY = 122
    const baseTop = 138
    const axisBottom = 196
    const plotW = padR - padL

    const svgEl = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>, text?: string) => {
      const node = document.createElementNS(SVG_NS, tag)
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
      if (text !== undefined) node.textContent = text
      return node
    }

    // Horizontal gridlines & Y-axis ticks (upper big-bid scale: thresholdPhp..maxLarge; lower everyday scale: 0..maxBase)
    const midLarge = (maxLarge + thresholdPhp) / 2
    const midLargeY = padT + (thresholdY - padT) / 2
    const yTicks: Array<{ y: number; label: string; grid?: boolean; accent?: boolean }> = [
      { y: padT, label: fmtAxisPhp(maxLarge), grid: true },
      { y: midLargeY, label: fmtAxisPhp(midLarge), grid: true },
      { y: thresholdY, label: fmtAxisPhp(thresholdPhp), accent: true },
      { y: baseTop, label: fmtAxisPhp(maxBase), grid: true },
      { y: axisBottom, label: '₱0' },
    ]

    for (const tick of yTicks) {
      if (tick.grid) {
        svg.append(
          svgEl('line', {
            x1: String(padL),
            y1: tick.y.toFixed(1),
            x2: String(padR),
            y2: tick.y.toFixed(1),
            stroke: '#e2e8f0',
            'stroke-width': '1',
          }),
        )
      }
      svg.append(
        svgEl('line', {
          x1: String(padL - 5),
          y1: tick.y.toFixed(1),
          x2: String(padL),
          y2: tick.y.toFixed(1),
          stroke: tick.accent ? '#d97706' : '#475569',
          'stroke-width': '1.2',
        }),
      )
      svg.append(
        svgEl(
          'text',
          {
            x: String(padL - 8),
            y: (tick.y + 3.5).toFixed(1),
            'text-anchor': 'end',
            'font-size': '10.5',
            'font-weight': tick.accent ? '600' : '500',
            fill: tick.accent ? '#b45309' : '#475569',
            'data-axis-tick': 'y',
          },
          tick.label,
        ),
      )
    }

    // Y-axis spine (with subtle scale-break indicator between upper big-bid band and lower everyday band)
    svg.append(
      svgEl('line', {
        x1: String(padL),
        y1: String(padT),
        x2: String(padL),
        y2: String(thresholdY + 4),
        stroke: '#334155',
        'stroke-width': '1.25',
        'data-axis-line': 'y',
      }),
    )
    svg.append(
      svgEl('line', {
        x1: String(padL),
        y1: String(baseTop - 3),
        x2: String(padL),
        y2: String(axisBottom),
        stroke: '#334155',
        'stroke-width': '1.25',
      }),
    )
    // Scale-break slashes on Y-axis spine
    const breakMid = (thresholdY + baseTop) / 2
    svg.append(
      svgEl('line', {
        x1: String(padL - 4),
        y1: String(breakMid - 1),
        x2: String(padL + 4),
        y2: String(breakMid - 5),
        stroke: '#64748b',
        'stroke-width': '1.2',
      }),
    )
    svg.append(
      svgEl('line', {
        x1: String(padL - 4),
        y1: String(breakMid + 4),
        x2: String(padL + 4),
        y2: String(breakMid),
        stroke: '#64748b',
        'stroke-width': '1.2',
      }),
    )

    // X-axis spine
    svg.append(
      svgEl('line', {
        x1: String(padL),
        y1: String(axisBottom),
        x2: String(padR),
        y2: String(axisBottom),
        stroke: '#334155',
        'stroke-width': '1.25',
        'data-axis-line': 'x',
      }),
    )

    // Y-axis and X-axis titles
    const yMid = (padT + axisBottom) / 2
    svg.append(
      svgEl(
        'text',
        {
          x: '14',
          y: yMid.toFixed(1),
          transform: `rotate(-90 14 ${yMid.toFixed(1)})`,
          'text-anchor': 'middle',
          'font-size': '11',
          'font-weight': '600',
          fill: '#1e293b',
          'data-axis-title': 'y',
        },
        'Monthly sales (₱)',
      ),
    )
    svg.append(
      svgEl(
        'text',
        {
          x: String((padL + padR) / 2),
          y: '236',
          'text-anchor': 'middle',
          'font-size': '11',
          'font-weight': '600',
          fill: '#1e293b',
          'data-axis-title': 'x',
        },
        'Recorded month',
      ),
    )

    // Threshold divider line
    svg.append(
      svgEl('line', {
        x1: String(padL),
        y1: String(thresholdY),
        x2: String(padR),
        y2: String(thresholdY),
        stroke: '#d97706',
        'stroke-width': '1.3',
        'stroke-dasharray': '5 4',
      }),
    )
    svg.append(
      svgEl('rect', {
        x: String(padL + 8),
        y: String(thresholdY - 11),
        width: '132',
        height: '20',
        rx: '5',
        fill: '#fffbeb',
        stroke: '#fde68a',
      }),
    )
    svg.append(
      svgEl(
        'text',
        {
          x: String(padL + 16),
          y: String(thresholdY + 3),
          'font-size': '10.5',
          'font-weight': '600',
          fill: '#b45309',
        },
        '₱500k Big-Order Line',
      ),
    )

    const n = list.length
    const xAt = (i: number) => (n === 1 ? padL + plotW / 2 : padL + 10 + (i / (n - 1)) * (plotW - 20))

    // X-axis year ticks aligned with first plotted month of each year
    const seenYears = new Set<string>()
    let lastTickX = -Infinity
    list.forEach((m, i) => {
      const yr = m.period.slice(0, 4)
      if (seenYears.has(yr)) return
      seenYears.add(yr)
      const tx = xAt(i)
      if (tx - lastTickX < 34) return
      lastTickX = tx
      svg.append(
        svgEl('line', {
          x1: tx.toFixed(1),
          y1: String(axisBottom),
          x2: tx.toFixed(1),
          y2: String(axisBottom + 5),
          stroke: '#475569',
          'stroke-width': '1.2',
        }),
      )
      svg.append(
        svgEl(
          'text',
          {
            x: tx.toFixed(1),
            y: String(axisBottom + 18),
            'text-anchor': 'middle',
            'font-size': '10.5',
            'font-weight': '500',
            fill: '#475569',
            'data-axis-tick': 'x',
          },
          yr,
        ),
      )
    })

    let selectedHalo: SVGGElement | null = null
    const largeRange = Math.max(maxLarge - thresholdPhp, 1)

    list.forEach((m, i) => {
      const x = xAt(i)
      const isBig = m.large_documents > 0 && m.large_php > 0
      const largeRatio = Math.min(1, Math.max(0, (m.large_php - thresholdPhp) / largeRange))
      const baseRatio = Math.min(1, Math.max(0, m.base_php / maxBase))
      const y = isBig
        ? thresholdY - 6 - largeRatio * (thresholdY - 6 - padT)
        : axisBottom - baseRatio * (axisBottom - baseTop)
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
    q('eapAxis').replaceChildren()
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

  const openScenarioForSelected = () => {
    if (!streamData) return
    const months = streamData.months
    const chosen = months.find((m) => m.period === selectedPeriod) ?? months[months.length - 1]
    if (!chosen) return
    const isBig = chosen.large_documents > 0 && chosen.large_php > 0
    const detail = {
      period: chosen.period,
      label: monthLabel(chosen.period),
      isBig,
      base_php: chosen.base_php,
      large_php: chosen.large_php,
      total_php: chosen.total_php,
      large_documents: chosen.large_documents,
      threshold_php: streamData.threshold_php,
      basis: isBig ? 'tender' : 'routine',
    }
    ;(window as unknown as { __medshieldPendingAnomalyScenario?: typeof detail }).__medshieldPendingAnomalyScenario = detail
    const navBtn = root.querySelector<HTMLElement>('[data-dashboard-page="inventory"]')
    if (navBtn) navBtn.click()
    else (window as unknown as { showPage?: (id: string) => void }).showPage?.('inventory')
    const scenarioTab =
      root.querySelector<HTMLButtonElement>('#planningTask-2') ??
      Array.from(root.querySelectorAll<HTMLButtonElement>('#page-inventory [role="tab"]')).find((b) => /scenario/i.test(b.textContent || ''))
    scenarioTab?.click()
    const builder = root.querySelector<HTMLDetailsElement>('#planningScenarioBuilder')
    if (builder) builder.open = true
    window.dispatchEvent(new CustomEvent('medshield:build-anomaly-scenario', { detail }))
    root.querySelector<HTMLElement>('#planAnomalyBanner, [data-planning]')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }

  panel.addEventListener('click', (e) => {
    const target = e.target as Element | null
    if (target?.closest?.('#eapBuildScenario')) {
      openScenarioForSelected()
      return
    }
    const pt = target?.closest?.('[data-period]') as SVGCircleElement | null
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
