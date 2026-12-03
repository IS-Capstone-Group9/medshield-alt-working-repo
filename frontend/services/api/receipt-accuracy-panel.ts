import { getJson } from './api-client'
import { monthLabel } from './panel-kit'

type Point = { period: string; actual: number; forecast: number; low: number; high: number; covered: boolean }
type ReliabilityWindow = { window: string; scored: number; wape_pct: number; bias_pct: number; coverage_pct: number; covered: number; low_count: boolean }
type Series = {
  test: Point[]
  backtest: { wape_pct: number; bias_pct: number; coverage_pct: number; covered: number; scored: number }
  reliability?: { windows: ReliabilityWindow[]; note: string }
  next: { period: string; forecast: number; low: number; high: number }
}
type ReceiptForecast = {
  latest_period: string
  month: Series
  quarter: Series
  notes?: { method?: string; evidence?: string; limits?: string }
}

type Mode = 'month' | 'quarter'

const n0 = (v: number) => Math.round(v).toLocaleString('en-PH')
const pct1 = (v: number) => `${v.toFixed(1)}%`
const signedPct1 = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}%`
const signedInt = (v: number) => {
  const r = Math.round(v)
  return r > 0 ? `+${r}` : r < 0 ? `−${Math.abs(r)}` : '0'
}
const periodLabel = (period: string, mode: Mode) =>
  mode === 'quarter' ? `Q${period.slice(5)} ${period.slice(0, 4)}` : monthLabel(period)

const biasNote = (bias: number) => {
  if (Math.abs(bias) < 1) return 'Close to actual orders'
  return bias < 0 ? 'Slightly below actual orders' : 'Slightly above actual orders'
}

const STYLE = `
.rfa-card { margin-bottom: 16px; max-width: 100%; box-sizing: border-box; overflow-x: hidden; }
.rfa-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
.rfa-title { font-size: 17px; font-weight: 700; color: #0f2a44; margin: 0 0 3px 0; }
.rfa-sub { font-size: 13px; color: #64748b; margin: 0; }
.rfa-controls { display: inline-flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.rfa-toggle { display: inline-flex; background: #f1f5f9; border-radius: 8px; padding: 3px; gap: 2px; }
.rfa-toggle button { border: 0; background: transparent; color: #475569; font-size: 12.5px; font-weight: 600; padding: 6px 13px; border-radius: 6px; cursor: pointer; }
.rfa-toggle button[aria-pressed="true"] { background: #0f2a44; color: #ffffff; }
.rfa-toggle button:focus-visible { outline: 2px solid #0284c7; outline-offset: 2px; }
.rfa-status-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 8px; }
.rfa-status { font-size: 13px; color: #475569; margin: 0; }
.rfa-kpi-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-bottom: 16px; }
.rfa-kpi { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 13px 15px; min-width: 0; }
.rfa-kpi-label { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; color: #64748b; margin-bottom: 5px; }
.rfa-kpi-val { font-size: 22px; font-weight: 800; color: #0f2a44; line-height: 1.15; margin-bottom: 4px; font-variant-numeric: tabular-nums; }
.rfa-kpi-sub { font-size: 12px; color: #475569; line-height: 1.4; }
.rfa-chart-box { border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px 10px; background: #ffffff; max-width: 100%; overflow: hidden; }
.rfa-legend-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
.rfa-chart-heading { font-size: 13.5px; font-weight: 700; color: #0f2a44; margin: 0; }
.rfa-chart-range { font-weight: 500; color: #64748b; margin-left: 6px; font-size: 12.5px; }
.rfa-legend { display: flex; gap: 16px; flex-wrap: wrap; font-size: 12.5px; color: #334155; font-weight: 500; }
.rfa-legend-item { display: inline-flex; align-items: center; gap: 6px; }
.rfa-dot { width: 10px; height: 10px; border-radius: 3px; display: inline-block; }
.rfa-dot-actual { background: #0f2a44; }
.rfa-dot-pred { background: #3898d8; }
.rfa-svg-wrap { width: 100%; max-width: 100%; }
.rfa-svg-wrap svg { display: block; width: 100%; height: auto; }
.rfa-footer { margin-top: 12px; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; font-size: 12px; color: #64748b; }
.rfa-details { flex: 1 1 280px; min-width: 0; }
.rfa-details summary { cursor: pointer; color: #0f2a44; font-weight: 600; font-size: 12.5px; list-style: none; }
.rfa-details summary::-webkit-details-marker { display: none; }
.rfa-details summary::before { content: '▸ '; display: inline-block; }
.rfa-details[open] summary::before { content: '▾ '; }
.rfa-table-wrap { margin-top: 10px; overflow-x: auto; max-width: 100%; }
.rfa-table-wrap table { width: 100%; border-collapse: collapse; font-size: 12px; }
.rfa-table-wrap th, .rfa-table-wrap td { padding: 7px 10px; border-bottom: 1px solid #e2e8f0; text-align: left; white-space: nowrap; }
.rfa-table-wrap th.num, .rfa-table-wrap td.num { text-align: right; font-variant-numeric: tabular-nums; }
.rfa-subtable-title { font-size: 12px; font-weight: 700; color: #0f2a44; margin: 12px 0 4px 0; }
@media (max-width: 680px) {
  .rfa-kpi-grid { grid-template-columns: 1fr; }
}
`

function buildChartSvg(points: Point[], mode: Mode): string {
  const shown = points.slice(-6)
  const maxRaw = Math.max(...shown.flatMap(p => [p.actual, p.forecast]), 10)
  const step = maxRaw <= 100 ? 25 : maxRaw <= 200 ? 50 : maxRaw <= 500 ? 100 : Math.ceil(maxRaw / 4 / 50) * 50
  const axisMax = Math.max(step * 3, Math.ceil((maxRaw * 1.15) / step) * step)
  const ticks = [axisMax, Math.round((axisMax * 2) / 3), Math.round(axisMax / 3), 0]

  const width = 900
  const plotLeft = 46
  const plotRight = 886
  const plotTop = 20
  const plotBottom = 192
  const plotH = plotBottom - plotTop
  const plotW = plotRight - plotLeft
  const slotW = plotW / Math.max(shown.length, 1)
  const barW = Math.min(34, Math.max(18, Math.floor(slotW * 0.24)))
  const gap = 6
  const yOf = (v: number) => plotBottom - (Math.max(0, v) / axisMax) * plotH

  const gridLines = ticks.slice(0, -1).map(t => {
    const y = yOf(t).toFixed(1)
    return `<line x1="${plotLeft}" y1="${y}" x2="${plotRight}" y2="${y}" stroke="#f1f5f9" stroke-width="1" />`
  }).join('')

  const tickLabels = ticks.map(t => {
    const y = (yOf(t) + 4).toFixed(1)
    return `<text x="${plotLeft - 8}" y="${y}" font-size="11.5" fill="#94a3b8" text-anchor="end">${n0(t)}</text>`
  }).join('')

  const bars = shown.map((p, i) => {
    const cx = plotLeft + slotW * (i + 0.5)
    const ay = yOf(p.actual)
    const ah = Math.max(2, plotBottom - ay)
    const fy = yOf(p.forecast)
    const fh = Math.max(2, plotBottom - fy)
    const diff = signedInt(p.forecast - p.actual)
    const lbl = periodLabel(p.period, mode)
    const ax = cx - gap / 2 - barW
    const fx = cx + gap / 2
    return `
      <g>
        <rect x="${ax.toFixed(1)}" y="${ay.toFixed(1)}" width="${barW}" height="${ah.toFixed(1)}" rx="5" fill="#0f2a44" />
        <text x="${(ax + barW / 2).toFixed(1)}" y="${(ay - 7).toFixed(1)}" font-size="12" font-weight="700" fill="#0f2a44" text-anchor="middle">${n0(p.actual)}</text>
        <rect x="${fx.toFixed(1)}" y="${fy.toFixed(1)}" width="${barW}" height="${fh.toFixed(1)}" rx="5" fill="#3898d8" />
        <text x="${(fx + barW / 2).toFixed(1)}" y="${(fy - 7).toFixed(1)}" font-size="12" font-weight="600" fill="#0284c7" text-anchor="middle">${n0(p.forecast)}</text>
        <text x="${cx.toFixed(1)}" y="${plotBottom + 21}" font-size="12.5" font-weight="600" fill="#1e293b" text-anchor="middle">${lbl}</text>
        <text x="${cx.toFixed(1)}" y="${plotBottom + 38}" font-size="11.5" fill="#64748b" text-anchor="middle">${diff}</text>
      </g>`
  }).join('')

  const aria = `Predicted versus actual routine delivery receipts (${mode === 'month' ? 'monthly' : 'quarterly'}): ${shown.map(p => `${periodLabel(p.period, mode)} actual ${n0(p.actual)}, forecast ${n0(p.forecast)}`).join('; ')}`
  return `<svg viewBox="0 0 ${width} 246" role="img" aria-label="${aria.replace(/"/g, '&quot;')}" xmlns="http://www.w3.org/2000/svg">
    ${gridLines}
    <line x1="${plotLeft}" y1="${plotBottom}" x2="${plotRight}" y2="${plotBottom}" stroke="#cbd5e1" stroke-width="1.2" />
    ${tickLabels}
    ${bars}
  </svg>`
}

/**
 * Sales Forecasts -> Past accuracy: simple Predicted vs. actual card for routine delivery receipts
 * (Decisions 031 & 032). Mounts at the top of #forecastAccuracyPanel above peso accuracy.
 */
export function installReceiptAccuracyPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-forecast')
  const host = page?.querySelector<HTMLElement>('#forecastAccuracyPanel')
  if (!page || !host) return () => {}

  const panel = document.createElement('section')
  panel.id = 'rfAccuracyCard'
  panel.className = 'chart-card rfa-card'
  panel.setAttribute('data-runtime-panel', '')
  panel.setAttribute('data-summary-keep', '')
  panel.innerHTML = `<style>${STYLE}</style>
    <div class="rfa-top">
      <div>
        <h2 class="rfa-title">Routine orders: predicted vs. actual</h2>
        <p class="rfa-sub" id="rfaSub">Delivery receipts for routine orders (&lt; ₱500k) · 6-month average</p>
      </div>
      <div class="rfa-controls">
        <div class="rfa-toggle" role="group" aria-label="Receipt forecast horizon">
          <button type="button" data-rfa-mode="month" aria-pressed="true">Monthly</button>
          <button type="button" data-rfa-mode="quarter" aria-pressed="false">Quarterly</button>
        </div>
      </div>
    </div>
    <div class="rfa-status-row" id="rfaStatusRow">
      <p class="rfa-status" id="rfaStatus" role="status">Open Past accuracy to load receipt accuracy.</p>
      <button type="button" class="btn btn-secondary" id="rfaRetry" hidden>Retry</button>
    </div>
    <div id="rfaBody" data-summary-keep hidden>
      <div class="rfa-kpi-grid">
        <div class="rfa-kpi">
          <div class="rfa-kpi-label">Error rate (WAPE)</div>
          <div class="rfa-kpi-val" id="rfaWape">–</div>
          <div class="rfa-kpi-sub" id="rfaWapeSub">–</div>
        </div>
        <div class="rfa-kpi">
          <div class="rfa-kpi-label">80% range held</div>
          <div class="rfa-kpi-val" id="rfaCov">–</div>
          <div class="rfa-kpi-sub" id="rfaCovSub">–</div>
        </div>
        <div class="rfa-kpi">
          <div class="rfa-kpi-label">Direction (Bias)</div>
          <div class="rfa-kpi-val" id="rfaBias">–</div>
          <div class="rfa-kpi-sub" id="rfaBiasSub">–</div>
        </div>
      </div>
      <div class="rfa-chart-box">
        <div class="rfa-legend-row">
          <h3 class="rfa-chart-heading">Predicted vs. actual<span class="rfa-chart-range" id="rfaRange"></span></h3>
          <div class="rfa-legend" aria-hidden="true">
            <span class="rfa-legend-item"><span class="rfa-dot rfa-dot-actual"></span>Actual receipts</span>
            <span class="rfa-legend-item"><span class="rfa-dot rfa-dot-pred"></span><span id="rfaPredKey">6-month forecast</span></span>
          </div>
        </div>
        <div class="rfa-svg-wrap" id="rfaChart"></div>
      </div>
      <div class="rfa-footer">
        <details class="rfa-details" id="rfaDetails">
          <summary>View full table &amp; yearly error</summary>
          <div class="rfa-table-wrap" tabindex="0" role="region" aria-label="Tested receipt forecast periods">
            <table id="rfaPeriodsTable"></table>
          </div>
          <p class="rfa-subtable-title" id="rfaYearTitle" hidden>Past error by year</p>
          <div class="rfa-table-wrap" id="rfaYearWrap" tabindex="0" role="region" aria-label="Receipt forecast error by year" hidden>
            <table id="rfaYearTable"></table>
          </div>
        </details>
        <span>Past sales only · No weather/disease inputs</span>
      </div>
    </div>`

  host.prepend(panel)

  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const modeButtons = [...panel.querySelectorAll<HTMLButtonElement>('[data-rfa-mode]')]
  const controller = new AbortController()
  let disposed = false
  let mode: Mode = 'month'
  let payload: ReceiptForecast | null = null

  const render = () => {
    if (!payload) return
    const s = mode === 'month' ? payload.month : payload.quarter
    const other = mode === 'month' ? payload.quarter : payload.month
    const unitWord = mode === 'month' ? 'months' : 'quarters'
    const methodShort = mode === 'month' ? '6-month average' : '2-quarter average'
    const predLabel = mode === 'month' ? '6-month forecast' : '2-quarter forecast'

    q('rfaSub').textContent = `Delivery receipts for routine orders (< ₱500k) · ${methodShort}`
    q('rfaWape').textContent = pct1(s.backtest.wape_pct)
    q('rfaWapeSub').textContent = `Off ~${Math.round(s.backtest.wape_pct)} per 100 orders (${mode === 'month' ? 'quarterly' : 'monthly'}: ${pct1(other.backtest.wape_pct)})`
    q('rfaCov').textContent = pct1(s.backtest.coverage_pct)
    q('rfaCovSub').textContent = `${s.backtest.covered} of ${s.backtest.scored} tested ${unitWord} inside range`
    q('rfaBias').textContent = signedPct1(s.backtest.bias_pct)
    q('rfaBiasSub').textContent = biasNote(s.backtest.bias_pct)
    q('rfaPredKey').textContent = predLabel

    const shown = s.test.slice(-6)
    q('rfaRange').textContent = shown.length
      ? `${periodLabel(shown[0].period, mode)}–${periodLabel(shown[shown.length - 1].period, mode)}`
      : ''
    q('rfaChart').innerHTML = shown.length ? buildChartSvg(s.test, mode) : ''

    const ptTable = q<HTMLTableElement>('rfaPeriodsTable')
    ptTable.replaceChildren()
    const head = ptTable.createTHead().insertRow()
    ;['Period', 'Actual', 'Forecast', '80% range', 'Miss'].forEach((label, idx) => {
      const th = document.createElement('th')
      th.scope = 'col'
      th.textContent = label
      th.classList.toggle('num', idx > 0)
      head.append(th)
    })
    const tbody = ptTable.createTBody()
    for (const p of [...s.test].reverse()) {
      const tr = tbody.insertRow()
      ;[
        periodLabel(p.period, mode),
        n0(p.actual),
        p.forecast.toFixed(1),
        `${n0(p.low)}–${n0(p.high)}${p.covered ? '' : ' (outside)'}`,
        signedInt(p.forecast - p.actual),
      ].forEach((val, idx) => {
        const td = tr.insertCell()
        td.textContent = val
        td.classList.toggle('num', idx > 0)
      })
    }

    const windows = s.reliability?.windows ?? []
    const yrTable = q<HTMLTableElement>('rfaYearTable')
    yrTable.replaceChildren()
    if (windows.length) {
      const yh = yrTable.createTHead().insertRow()
      ;['Year', 'Error (WAPE)', 'Bias', 'Range held'].forEach((label, idx) => {
        const th = document.createElement('th')
        th.scope = 'col'
        th.textContent = label
        th.classList.toggle('num', idx > 0)
        yh.append(th)
      })
      const yb = yrTable.createTBody()
      for (const w of windows) {
        const tr = yb.insertRow()
        ;[
          w.window + (w.low_count ? ' (few periods)' : ''),
          pct1(w.wape_pct),
          signedPct1(w.bias_pct),
          `${w.covered} of ${w.scored} ${unitWord}`,
        ].forEach((val, idx) => {
          const td = tr.insertCell()
          td.textContent = val
          td.classList.toggle('num', idx > 0)
        })
      }
    }
    q('rfaYearTitle').hidden = !windows.length
    q('rfaYearWrap').hidden = !windows.length

    modeButtons.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.rfaMode === mode)))
    q('rfaStatusRow').hidden = true
    q('rfaBody').hidden = false
  }

  const load = (force = false) => {
    const status = q('rfaStatus')
    if ((!force && status.dataset.loaded === 'true') || status.dataset.loading === 'true') return
    status.dataset.loading = 'true'
    status.textContent = 'Loading receipt accuracy…'
    q('rfaStatusRow').hidden = false
    q<HTMLButtonElement>('rfaRetry').hidden = true
    getJson<ReceiptForecast>('/api/sales/receipt-forecast', { signal: controller.signal })
      .then(data => {
        if (disposed) return
        if (!data?.month?.test?.length || !data?.quarter?.test?.length) {
          throw new Error('Incomplete receipt forecast payload')
        }
        payload = data
        status.dataset.loaded = 'true'
        render()
      })
      .catch(() => {
        if (disposed || controller.signal.aborted) return
        payload = null
        q('rfaBody').hidden = true
        q('rfaStatusRow').hidden = false
        status.textContent = 'Receipt accuracy unavailable. No substitute figures shown.'
        q<HTMLButtonElement>('rfaRetry').hidden = false
      })
      .finally(() => {
        delete status.dataset.loading
      })
  }

  modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.rfaMode as Mode | undefined
      if (!next || next === mode) return
      mode = next
      modeButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.rfaMode === mode)))
      if (payload) render()
    })
  })
  q('rfaRetry').addEventListener('click', () => load(true))

  const onTab = (event: Event) => {
    const detail = (event as CustomEvent<{ task?: string }>).detail
    if (detail?.task === 'accuracy') load()
  }
  const onNav = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    if ((event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page') === 'forecast' && !host.hidden) {
      load()
    }
  }
  window.addEventListener('medshield:forecast-tab', onTab)
  root.addEventListener('click', onNav)
  root.addEventListener('keydown', onNav)
  if (page.classList.contains('active') && !host.hidden) load()

  return () => {
    disposed = true
    controller.abort()
    window.removeEventListener('medshield:forecast-tab', onTab)
    root.removeEventListener('click', onNav)
    root.removeEventListener('keydown', onNav)
    panel.remove()
  }
}
