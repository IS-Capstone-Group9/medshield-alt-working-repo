import {getJson} from './api-client'
import {PANEL_CSS, esc, monthLabel, onPageOpen, peso, pesoShort} from './panel-kit'

type Track = {period: string; delivered_by_day20_php: number; usual_share_by_day20: number; mean6_php: number; estimate_php: number; actual_php: number}
export type ReadinessData = {latest_period: string; next_period: string; day20: {track: Track[]; wape_pct: number | null; reference_wape_pct: number | null; weight: number}
  government_range: {for_period: string; p10_php: number; p90_php: number; months_with_large_order: number; window_months: number; recent: {period: string; government_large_php: number}[]}
  registered: {day20_wape_pct: number; reference_wape_pct: number; day20_bias_pct: number; range_coverage_pct: number[]}; source: {dataset_id: string}}

const SHORT_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const shortMonth = (p: string) => SHORT_MON[Number(p.slice(5, 7)) - 1] ?? p

/** Compute clean rounded Y-axis ticks (3 intervals) in millions or raw pesos. */
function niceTicks(maxVal: number): {top: number; ticks: number[]; format: (v: number) => string} {
  const safeMax = Math.max(maxVal, 1)
  if (safeMax >= 1e6) {
    const rawStep = safeMax / 1e6 / 3
    const niceSteps = [0.5, 1, 2, 3, 4, 5, 10, 15, 20, 25, 50, 100]
    const stepM = niceSteps.find(s => s >= rawStep) ?? Math.ceil(rawStep / 10) * 10
    const top = stepM * 3 * 1e6
    return {
      top,
      ticks: [0, stepM * 1e6, stepM * 2e6, top],
      format: v => (v === 0 ? '₱0' : `₱${Number.isInteger(v / 1e6) ? v / 1e6 : (v / 1e6).toFixed(1)}M`),
    }
  }
  const rawStep = safeMax / 1e3 / 3
  const stepK = Math.max(1, Math.ceil(rawStep / 50) * 50)
  const top = stepK * 3 * 1e3
  return {
    top,
    ticks: [0, stepK * 1e3, stepK * 2e3, top],
    format: v => (v === 0 ? '₱0' : `₱${Math.round(v / 1e3)}k`),
  }
}

function buildSalesChartSvg(track: Track[]): string {
  if (!track.length) return ''
  const left = 54, right = 14, top = 14, bottom = 30
  const vbW = 1024, vbH = 235
  const W = vbW - left - right
  const H = vbH - top - bottom
  const maxRaw = Math.max(1, ...track.flatMap(t => [t.actual_php, t.estimate_php, t.mean6_php]))
  const {top: maxY, ticks, format} = niceTicks(maxRaw)
  const y = (v: number) => top + H - (Math.max(0, v) / maxY) * H
  const step = W / track.length
  const cx = (i: number) => left + step * (i + 0.5)
  const barW = Math.min(36, Math.max(14, step * 0.44))

  const grid = ticks.map(val => {
    const yy = y(val).toFixed(1)
    return `<line x1="${left}" y1="${yy}" x2="${left + W}" y2="${yy}" stroke="${val === 0 ? '#cbd5e1' : '#f1f5f9'}" stroke-width="1"/>`
      + `<text x="${left - 12}" y="${(y(val) + 4).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="12">${format(val)}</text>`
  }).join('')

  const bars = track.map((t, i) => {
    const yy = y(t.actual_php)
    const h = Math.max(0, y(0) - yy)
    const isLatest = i === track.length - 1
    return `<rect x="${(cx(i) - barW / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="${isLatest ? '#94a3b8' : '#d8e1eb'}"/>`
  }).join('')

  const meanPts = track.map((t, i) => `${cx(i).toFixed(1)},${y(t.mean6_php).toFixed(1)}`).join(' ')
  const estPts = track.map((t, i) => `${cx(i).toFixed(1)},${y(t.estimate_php).toFixed(1)}`).join(' ')
  const dots = track.map((t, i) =>
    `<circle cx="${cx(i).toFixed(1)}" cy="${y(t.estimate_php).toFixed(1)}" r="4.5" fill="#0b7a8c" stroke="#ffffff" stroke-width="2"/>`,
  ).join('')

  const labels = track.map((t, i) => {
    const isLatest = i === track.length - 1
    return `<text x="${cx(i).toFixed(1)}" y="${(top + H + 22).toFixed(1)}" text-anchor="middle" fill="${isLatest ? '#0f2a44' : '#64748b'}" font-weight="${isLatest ? '600' : '400'}" font-size="12">${esc(shortMonth(t.period))}</text>`
  }).join('')

  const items = track.map((t, i) => {
    const label = `${monthLabel(t.period)} — Final sales: ${peso(t.actual_php)} | Day-20 estimate: ${peso(t.estimate_php)} | 6-month average: ${peso(t.mean6_php)}`
    return `<g class="rd-hit" role="listitem" tabindex="0" aria-label="${esc(label)}">`
      + `<title>${esc(label)}</title>`
      + `<rect x="${(left + step * i).toFixed(1)}" y="${top}" width="${step.toFixed(1)}" height="${(H + bottom).toFixed(1)}" fill="transparent"/>`
      + `</g>`
  }).join('')

  return `<svg class="rd-svg" viewBox="0 0 ${vbW} ${vbH}" aria-hidden="false">`
    + grid
    + bars
    + `<polyline points="${meanPts}" fill="none" stroke="#d97706" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/>`
    + `<polyline points="${estPts}" fill="none" stroke="#0b7a8c" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`
    + dots
    + labels
    + items
    + `</svg>`
}

function buildGovChartSvg(recent: {period: string; government_large_php: number}[], p90: number): string {
  if (!recent.length) return ''
  const left = 54, right = 14, top = 12, bottom = 28
  const vbW = 1024, vbH = 148
  const W = vbW - left - right
  const H = vbH - top - bottom
  const maxRaw = Math.max(1, p90, ...recent.map(r => r.government_large_php))
  const {top: maxY, ticks, format} = niceTicks(maxRaw)
  const y = (v: number) => top + H - (Math.max(0, v) / maxY) * H
  const step = W / recent.length
  const cx = (i: number) => left + step * (i + 0.5)
  const barW = Math.min(36, Math.max(14, step * 0.44))

  const grid = ticks.map(val => {
    const yy = y(val).toFixed(1)
    return `<line x1="${left}" y1="${yy}" x2="${left + W}" y2="${yy}" stroke="${val === 0 ? '#cbd5e1' : '#f1f5f9'}" stroke-width="1"/>`
      + `<text x="${left - 12}" y="${(y(val) + 4).toFixed(1)}" text-anchor="end" fill="#64748b" font-size="12">${format(val)}</text>`
  }).join('')

  const bars = recent.map((r, i) => {
    const tip = r.government_large_php > 0
      ? `${monthLabel(r.period)} — Government large orders: ${peso(r.government_large_php)}`
      : `${monthLabel(r.period)} — No government large orders (₱0)`
    const yy = y(r.government_large_php)
    const h = Math.max(0, y(0) - yy)
    if (h > 0.5) {
      return `<g class="rd-hit"><title>${esc(tip)}</title><rect x="${(cx(i) - barW / 2).toFixed(1)}" y="${yy.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="#1e4e79"/></g>`
    }
    return `<g class="rd-hit"><title>${esc(tip)}</title><rect x="${(cx(i) - 8).toFixed(1)}" y="${(y(0) - 2).toFixed(1)}" width="16" height="2" rx="1" fill="#cbd5e1"/></g>`
  }).join('')

  const yp = y(p90).toFixed(1)
  const p90Line = `<line x1="${left}" y1="${yp}" x2="${left + W}" y2="${yp}" stroke="#0f766e" stroke-width="1.75" stroke-dasharray="5 5"/>`

  const labels = recent.map((r, i) => {
    const isLatest = i === recent.length - 1
    return `<text x="${cx(i).toFixed(1)}" y="${(top + H + 21).toFixed(1)}" text-anchor="middle" fill="${isLatest ? '#0f2a44' : '#64748b'}" font-weight="${isLatest ? '600' : '400'}" font-size="12">${esc(shortMonth(r.period))}</text>`
  }).join('')

  return `<svg class="rd-svg" viewBox="0 0 ${vbW} ${vbH}" aria-hidden="true">${grid}${bars}${p90Line}${labels}</svg>`
}

/** Forecast page: day-20 month-end estimate track record and government large-order readiness range (both passed tests). */
export function installReadinessPanel(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#page-forecast')
  if (!host) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card'; panel.id = 'readinessPanel'
  panel.innerHTML = `<style>${PANEL_CSS('readinessPanel')}
    #readinessPanel{padding:0!important;overflow:hidden;border:1px solid var(--ms-card-border,#d5dee9);border-radius:var(--ms-card-radius,12px);background:var(--ms-card-bg,#fff);box-shadow:0 1px 3px rgb(15 42 68 / 5%)}
    #readinessPanel .rd-head{background:var(--ms-navy,#0f2a44);color:#fff;padding:18px 24px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
    #readinessPanel .rd-head h2{margin:0;color:#fff!important;font-size:17px;font-weight:600;letter-spacing:-0.015em;line-height:1.25}
    #readinessPanel .rd-sub{margin:3px 0 0;color:#cbd8e6;font-size:13px;line-height:1.4}
    #readinessPanel .rd-badge{display:inline-flex;align-items:center;padding:4px 11px;border-radius:999px;font-size:12px;font-weight:500;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.24);color:#e2ecf5;white-space:nowrap}
    #readinessPanel #readinessStatus{margin:0;padding:18px 24px;font-size:13px;color:var(--text-secondary)}
    #readinessPanel .pk-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;margin:0;border-bottom:1px solid #e6edf4}
    #readinessPanel .pk-card{padding:22px 24px;border:0;border-radius:0;background:transparent;min-width:0}
    #readinessPanel .pk-card+.pk-card{border-left:1px solid #e6edf4}
    #readinessPanel .pk-card span{display:block;font-size:12.5px;font-weight:500;color:#64748b}
    #readinessPanel .pk-card strong{display:block;font-size:28px;font-weight:700;letter-spacing:-0.025em;line-height:1.15;margin-top:6px;color:#0f2a44;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
    #readinessPanel .pk-card small{display:block;font-size:13px;color:#64748b;margin-top:6px;line-height:1.4;font-variant-numeric:tabular-nums}
    #readinessPanel .rd-good{color:#0f766e;font-weight:600}
    #readinessPanel .rd-strong{color:#334155;font-weight:500}
    #readinessPanel .rd-sec{padding:24px 24px 20px}
    #readinessPanel .rd-sec+.rd-sec{border-top:1px solid #e6edf4}
    #readinessPanel .rd-sec-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}
    #readinessPanel .rd-sec-title-group{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
    #readinessPanel .rd-sec-head h3{margin:0;font-size:15px;font-weight:600;color:#0f2a44;letter-spacing:-0.01em}
    #readinessPanel .rd-hint{font-size:12.5px;color:#64748b}
    #readinessPanel .rd-legend{display:flex;flex-wrap:wrap;align-items:center;gap:16px;font-size:12.5px;color:#475569}
    #readinessPanel .rd-legend span{display:inline-flex;align-items:center;gap:6px}
    #readinessPanel .rd-sw-bar{display:inline-block;width:11px;height:11px;border-radius:3px;background:#cbd5e1}
    #readinessPanel .rd-sw-line{display:inline-block;width:15px;height:3px;border-radius:2px;background:#0b7a8c;position:relative}
    #readinessPanel .rd-sw-line::after{content:"";position:absolute;left:4.5px;top:-2px;width:6px;height:6px;border-radius:50%;background:#0b7a8c;border:1.5px solid #fff}
    #readinessPanel .rd-sw-dash{display:inline-block;width:15px;height:0;border-top:2px dashed #d97706}
    #readinessPanel .rd-bound{font-size:12.5px;font-weight:500;color:#0f766e}
    #readinessPanel .rd-svg-wrap{width:100%;overflow:hidden}
    #readinessPanel .rd-svg{display:block;width:100%;height:auto;overflow:visible}
    #readinessPanel .rd-hit{cursor:default}
    #readinessPanel .rd-hit:focus-visible rect{fill:rgba(11,122,140,0.08)}
    #readinessPanel .rd-foot{background:#f8fafc;border-top:1px solid #e6edf4;padding:12px 24px;display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
    #readinessPanel .rd-calc{margin:0;flex:1 1 240px}
    #readinessPanel .rd-calc summary{padding:2px 0;font-size:12.5px;font-weight:500;color:#334155}
    #readinessPanel .rd-calc p{margin:8px 0 2px;font-size:12.5px;color:#475569;max-width:78ch;line-height:1.55}
    #readinessPanel .rd-src{margin:2px 0 0;font-size:12px;color:#64748b;text-align:right;flex:0 1 auto}
    @media(max-width:720px){
      #readinessPanel .rd-head{padding:16px}
      #readinessPanel .pk-cards{grid-template-columns:1fr}
      #readinessPanel .pk-card{padding:16px}
      #readinessPanel .pk-card+.pk-card{border-left:0;border-top:1px solid #e6edf4}
      #readinessPanel .pk-card strong{font-size:24px}
      #readinessPanel .rd-sec{padding:18px 16px 16px}
      #readinessPanel .rd-foot{padding:12px 16px}
      #readinessPanel .rd-src{text-align:left}
    }</style>
    <header class="rd-head">
      <div>
        <h2 class="chart-title">Month-End Sales &amp; Large Order Planning</h2>
        <p class="rd-sub">Early month-end sales check (on day 20) and typical monthly government orders</p>
      </div>
      <span class="rd-badge">Candidate</span>
    </header>
    <p id="readinessStatus" role="status">Open Sales Forecasts to load this summary.</p>
    <div id="readinessBody" hidden>
      <div class="pk-cards" id="readinessCards"></div>
      <div class="rd-sec">
        <div class="rd-sec-head">
          <div class="rd-sec-title-group">
            <h3>How Close the Day-20 Estimate Was</h3>
            <span class="rd-hint" id="readinessTrackSpan"></span>
          </div>
          <div class="rd-legend" aria-hidden="true">
            <span><i class="rd-sw-bar"></i>Final sales</span>
            <span><i class="rd-sw-line"></i>Day-20 estimate</span>
            <span><i class="rd-sw-dash"></i>6-month average</span>
          </div>
        </div>
        <div class="rd-svg-wrap" id="readinessTrack" role="list" aria-label="Day-20 estimate compared to final monthly sales"></div>
      </div>
      <div class="rd-sec">
        <div class="rd-sec-head">
          <div class="rd-sec-title-group">
            <h3>Monthly Government Large Orders</h3>
            <span class="rd-hint">Orders ₱500K+ · bigger orders can still happen</span>
          </div>
          <span class="rd-bound" id="readinessGovBound"></span>
        </div>
        <div class="rd-svg-wrap" id="readinessGovBars" role="img"></div>
      </div>
      <footer class="rd-foot">
        <details class="rd-calc"><summary>How this is calculated</summary><p><strong>Day-20 estimate:</strong> Blends sales already delivered by the 20th of the month (75% weight, scaled by how much of a month is usually delivered by day 20) with the 6-month average (25% weight). In past tests (Jan 2024 – Sep 2026), its average miss was 28.8% compared to 41.8% for the 6-month average.<br/><strong>Government large orders:</strong> Looks at the last 24 months of government orders worth ₱500,000 or more (including months with none). Most months (9 out of 10) stay at or below the dashed line, though bigger orders can still happen — use this as a starting point for preparation, not a strict limit.</p></details>
        <p class="rd-src" id="readinessSource"></p>
      </footer>
    </div>`
  ;(host.querySelector<HTMLElement>('#forecastOutlook') ?? host).append(panel)
  const el = (id: string) => panel.querySelector<HTMLElement>('#readiness' + id)!
  let loaded = false, disposed = false, controller: AbortController | null = null
  const render = (v: ReadinessData) => {
    const first = v.day20.track[0], last = v.day20.track.at(-1), g = v.government_range
    const card = (label: string, value: string, noteHtml: string) =>
      `<div class="pk-card"><span>${esc(label)}</span><strong>${esc(value)}</strong><small>${noteHtml}</small></div>`
    let difference = ''
    if (last && last.actual_php > 0) {
      const pctDiff = Math.round(Math.abs(100 * (last.estimate_php - last.actual_php) / last.actual_php))
      difference = pctDiff === 0
        ? ' (exact match)'
        : ` (${pctDiff}% ${last.estimate_php >= last.actual_php ? 'higher' : 'lower'})`
    }
    let errorNote = `Across ${v.day20.track.length} past months`
    if (v.day20.wape_pct !== null && v.day20.reference_wape_pct !== null) {
      const diff = v.day20.reference_wape_pct - v.day20.wape_pct
      const refTxt = `6-month average (${v.day20.reference_wape_pct.toFixed(1)}%)`
      errorNote = Math.abs(diff) < 0.05
        ? `Same as ${refTxt}`
        : diff > 0
          ? `<span class="rd-good">Closer</span> than ${refTxt}`
          : `Higher than ${refTxt}`
    } else if (v.day20.reference_wape_pct !== null) {
      errorNote = `6-month average: ${v.day20.reference_wape_pct.toFixed(1)}%`
    }

    el('Cards').innerHTML = (last ? card(`${monthLabel(last.period)} day-20 estimate`, pesoShort(last.estimate_php), `Final sales: <span class="rd-strong">${esc(pesoShort(last.actual_php))}</span>${esc(difference)}`) : '')
      + card('Average estimate miss', v.day20.wape_pct === null ? 'Unavailable' : `${v.day20.wape_pct.toFixed(1)}%`, errorNote)
      + card(`Expected ${monthLabel(g.for_period)} large orders`, `${pesoShort(g.p10_php)}–${pesoShort(g.p90_php)}`, `Occurred in ${g.months_with_large_order} of the last ${g.window_months} months`)

    el('TrackSpan').textContent = first && last ? `${monthLabel(first.period)} – ${monthLabel(last.period)}` : ''
    el('Track').innerHTML = buildSalesChartSvg(v.day20.track)

    el('GovBound').textContent = `Usual high: ${pesoShort(g.p90_php)}`
    el('GovBars').innerHTML = buildGovChartSvg(g.recent, g.p90_php)
    el('GovBars').setAttribute('aria-label', `Monthly government large orders: ${g.recent.map(r => `${monthLabel(r.period)} ${pesoShort(r.government_large_php)}`).join(', ')}. The dashed line marks the usual high of ${peso(g.p90_php)}.`)

    el('Source').textContent = `Verified sales data (${v.source.dataset_id.slice(0, 12)}…) · Latest ${monthLabel(v.latest_period)} · Planning only, not purchase orders`
    el('Body').hidden = false; el('Status').hidden = true
  }
  const load = async () => {
    if (disposed || loaded) return
    loaded = true; controller = new AbortController(); el('Status').hidden = false; el('Status').textContent = 'Loading readiness outputs…'
    try { const v = await getJson<ReadinessData>('/api/sales/readiness', {signal: controller.signal}); if (!disposed) render(v) }
    catch { if (disposed || controller.signal.aborted) return; loaded = false; el('Body').hidden = true; el('Status').textContent = 'Readiness outputs unavailable (Gold sales could not be verified). No substitute values were used.' }
  }
  const off = onPageOpen(root, host, 'forecast', () => void load())
  return () => { disposed = true; controller?.abort(); off(); panel.remove() }
}
