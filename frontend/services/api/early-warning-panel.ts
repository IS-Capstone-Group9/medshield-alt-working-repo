import Chart from 'chart.js/auto'
import {getJson} from './api-client'
import {monthLabel} from './panel-kit'

type Disease = {month: string; dii: number | null; normal_dii: number | null; ratio: number | null}
type Point = {month: string; rsi: number | null; rain_mm: number | null; dengue_dii: number | null; leptospirosis_dii: number | null}
type Territory = {territory: string; rain_month: string; rsi: number | null; rsi_threshold: number | null;
  disease: {Dengue: Disease; Leptospirosis: Disease}; series: Point[]
  temperature?: {month: string; mean_c: number; normal_c: number | null; anomaly_c: number | null; watch_dengue_from: string | null} | null
  climate?: {pagasa_type: string | null; observed_season: {years: number; peak_label: string; prepare_by: string; peak_share_pct: number} | null}}
type Enso = {month: string; season: string; oni: number; phase: string; strength: string; context?: string} | null
type EarlyWarning = {latest_rain_month: string; latest_disease_month: string; territories: Territory[]; enso?: Enso}

const isReading = (value: number | null): value is number => value !== null && Number.isFinite(value)
const reading = (value: number | null, digits = 1) => isReading(value) ? value.toFixed(digits) : '–'
const rainfallStatus = (territory: Territory, period: string) =>
  territory.rain_month !== period || !isReading(territory.rsi) || !isReading(territory.rsi_threshold)
    ? 'Unavailable' : territory.rsi >= territory.rsi_threshold ? 'At or above threshold' : 'Below threshold'
const diseaseRatio = (disease: Disease, period: string) => disease.month === period ? disease.ratio : null
const vsNormal = (ratio: number | null) => !isReading(ratio) ? 'Unavailable' : ratio >= 1.25 ? 'Above normal' : ratio <= 0.8 ? 'Below normal' : 'Near normal'

const STYLE = `
.ew-panel {
  padding: 0 !important;
  border-radius: var(--ms-card-radius, 12px);
  border: 1px solid var(--ms-card-border, #d5dee9);
  background: var(--ms-card-bg, #ffffff);
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(15, 42, 68, 0.045);
}
.ew-panel .ew-header {
  background: var(--ms-navy, #0f2a44);
  color: #ffffff;
  padding: 16px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}
.ew-panel .ew-header .chart-title {
  margin: 0;
  font-size: 16.5px;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: #ffffff;
}
.ew-panel .ew-header-sub {
  margin: 3px 0 0;
  font-size: 12.5px;
  color: #d5e4ef;
}
.ew-panel .ew-header-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.ew-panel .ew-status-pill {
  margin: 0;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.11);
  color: #d5e4ef;
  font-size: 11.5px;
  font-weight: 500;
}
.ew-panel .ew-controls {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 4px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.22);
}
.ew-panel .ew-controls label {
  font-size: 12px;
  font-weight: 500;
  color: #b8cfe3;
  margin: 0;
}
.ew-panel .ew-controls select {
  min-height: 28px;
  border: 0;
  background: transparent;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  padding: 2px 4px;
  cursor: pointer;
}
.ew-panel .ew-controls select option {
  color: #0f1f30;
  background: #ffffff;
}
.ew-panel .ew-controls select:focus-visible {
  outline: 2px solid #93c5fd;
  outline-offset: 2px;
  border-radius: 4px;
}
.ew-panel .ew-body {
  padding: 20px 22px 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.ew-panel .ew-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border: 1px solid #e6edf4;
  border-radius: 10px;
  background: #ffffff;
  margin: 0;
  overflow: hidden;
}
.ew-panel .ew-metric-cell {
  padding: 15px 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ew-panel .ew-metric-cell + .ew-metric-cell {
  border-left: 1px solid #e6edf4;
}
.ew-panel .ew-metric-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.ew-panel dt {
  font-size: 12px;
  font-weight: 650;
  color: #607387;
  margin: 0;
}
.ew-panel dd {
  margin: 0;
  font-size: 26px;
  font-weight: 750;
  color: #0f1f30;
  letter-spacing: -0.02em;
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}
.ew-panel .ew-metric-meta {
  font-size: 12px;
  color: #607387;
  display: flex;
  align-items: center;
  gap: 5px;
}
.ew-panel .ew-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 650;
  white-space: nowrap;
}
.ew-panel .ew-pill-green { background: #e8eff6; color: #0f2a44; border: 1px solid #cbd9e6; }
.ew-panel .ew-pill-amber { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
.ew-panel .ew-pill-red   { background: #f8fafc; color: #334155; border: 1px solid #94a3b8; }
.ew-panel .ew-pill-slate { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
.ew-panel .ew-brief-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 12px;
  background: #f8fafc;
  border: 1px solid #e6edf4;
  border-radius: 10px;
  padding: 14px 16px;
  margin: 0;
}
.ew-panel .ew-brief-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.ew-panel .ew-brief-kicker {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #607387;
}
.ew-panel .ew-brief-main {
  font-size: 13.5px;
  font-weight: 700;
  color: #0f1f30;
}
.ew-panel .ew-brief-sub {
  font-size: 12px;
  color: #33485e;
  line-height: 1.4;
}
.ew-panel .ew-brief-tag {
  display: inline-block;
  padding: 1px 7px;
  border-radius: 5px;
  background: #e0f2fe;
  color: #0369a1;
  font-size: 11px;
  font-weight: 650;
  margin-left: 5px;
  vertical-align: middle;
}
.ew-panel .ew-charts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
.ew-panel .ew-chart-box {
  margin: 0;
  border: 1px solid #e6edf4;
  border-radius: 10px;
  padding: 15px 17px 14px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.ew-panel .ew-chart-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
.ew-panel .ew-chart-box figcaption {
  font-size: 14px;
  font-weight: 700;
  color: #0f1f30;
  margin: 0;
}
.ew-panel .ew-chart-sub {
  font-size: 12px;
  color: #607387;
  margin: 2px 0 0;
}
.ew-panel .ew-legend {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 11.5px;
  font-weight: 600;
  color: #33485e;
}
.ew-panel .ew-leg-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.ew-panel .ew-leg-swatch {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  display: inline-block;
}
.ew-panel .ew-leg-dash {
  width: 14px;
  height: 0;
  border-top: 2px dashed #d97706;
  display: inline-block;
}
.ew-panel .ew-chart {
  height: 210px;
  position: relative;
  min-width: 0;
}
.ew-panel .ew-footer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 12px;
  border-top: 1px solid #e6edf4;
}
.ew-panel .ew-footnote {
  margin: 0;
  font-size: 12px;
  color: #607387;
}
.ew-panel #ewWarningDetails {
  border: 1px solid #d5dee9;
  border-radius: 9px;
  padding: 10px 14px;
  background: #f8fafc;
  margin: 0;
}
.ew-panel #ewWarningDetails > summary {
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 650;
  color: #0f2a44;
}
.ew-panel .ew-scroll { overflow: auto; max-width: 100%; margin-top: 10px; }
.ew-panel th, .ew-panel td { padding: 8px 12px; font-size: 12px; white-space: nowrap; }
@media (max-width: 820px) {
  .ew-panel .ew-metrics,
  .ew-panel .ew-charts { grid-template-columns: 1fr; }
  .ew-panel .ew-metric-cell + .ew-metric-cell { border-left: 0; border-top: 1px solid #e6edf4; }
  .ew-panel .ew-header,
  .ew-panel .ew-body { padding: 14px 16px; }
}
`

/** Area Prioritization & Seasonal Outlook: recorded rain and disease indicators for seasonal planning (decision 017). */
export function installEarlyWarningPanel(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-territory')
  if (!page) return () => {}
  const panel = document.createElement('section')
  panel.className = 'chart-card ew-panel'
  panel.id = 'ewWarning'
  panel.setAttribute('data-runtime-panel', '')
  panel.dataset.summaryLayout = 'done'
  panel.innerHTML = `<style>${STYLE}</style>
    <header class="ew-header">
      <div>
        <h2 class="chart-title">Rain &amp; Disease Indicators</h2>
        <p class="ew-header-sub" data-summary-keep>Early seasonal risk monitor across active delivery provinces · Guides safety-stock timing</p>
      </div>
      <div class="ew-header-controls">
        <p id="ewStatus" class="ew-status-pill" role="status">Open Seasonal &amp; Health Outlook to load indicators.</p>
        <div class="ew-controls" data-summary-keep>
          <label for="ewTerritory">Area</label>
          <select id="ewTerritory" disabled></select>
        </div>
      </div>
    </header>
    <div class="ew-body">
      <dl class="ew-metrics">
        <div class="ew-metric-cell">
          <div class="ew-metric-top"><dt>Heavy rain watch</dt><span id="ewRainBadge" class="ew-pill ew-pill-slate">Pending</span></div>
          <dd id="ewFlagged">–</dd>
          <div class="ew-metric-meta"><span>NASA POWER rainfall ·</span><small id="ewRainPeriod"></small></div>
        </div>
        <div class="ew-metric-cell">
          <div class="ew-metric-top"><dt>Dengue above normal</dt><span id="ewDengueBadge" class="ew-pill ew-pill-slate">Pending</span></div>
          <dd id="ewDengue">–</dd>
          <div class="ew-metric-meta"><span>DOH surveillance ·</span><small class="ew-disease-period"></small></div>
        </div>
        <div class="ew-metric-cell">
          <div class="ew-metric-top"><dt>Leptospirosis above normal</dt><span id="ewLeptoBadge" class="ew-pill ew-pill-slate">Pending</span></div>
          <dd id="ewLepto">–</dd>
          <div class="ew-metric-meta"><span>DOH surveillance ·</span><small class="ew-disease-period"></small></div>
        </div>
      </dl>
      <div id="ewSeason" class="ew-brief-strip" data-summary-keep hidden></div>
      <div id="ewPlot" class="ew-charts" hidden>
        <figure class="ew-chart-box">
          <div class="ew-chart-head">
            <div>
              <figcaption>Rainfall Level</figcaption>
              <p class="ew-chart-sub">NASA POWER index (0–1 scale)</p>
            </div>
            <div class="ew-legend" aria-hidden="true">
              <span class="ew-leg-item"><span class="ew-leg-swatch" style="background:#3b6d9c"></span>Monthly index</span>
              <span class="ew-leg-item"><span class="ew-leg-dash"></span>Threshold</span>
            </div>
          </div>
          <div class="ew-chart"><canvas id="ewRainChart" role="img" aria-label="NASA POWER rainfall indicator, zero to one scale"></canvas></div>
        </figure>
        <figure class="ew-chart-box">
          <div class="ew-chart-head">
            <div>
              <figcaption>Reported Disease Cases</figcaption>
              <p class="ew-chart-sub">Independent scales · cases per 100,000 people</p>
            </div>
            <div class="ew-legend" aria-hidden="true">
              <span class="ew-leg-item"><span class="ew-leg-swatch" style="background:#0f2a44"></span>Dengue</span>
              <span class="ew-leg-item"><span class="ew-leg-swatch" style="background:#c26d18"></span>Leptospirosis (own scale)</span>
            </div>
          </div>
          <div class="ew-chart-stack">
            <div class="ew-chart-mini-head"><span>Dengue</span><span id="ewDenguePeak"></span></div>
            <div class="ew-chart ew-chart-half"><canvas id="ewChart" role="img" aria-label="Dengue cases per 100,000 people"></canvas></div>
            <div class="ew-chart-mini-head"><span>Leptospirosis (independent scale)</span><span id="ewLeptoPeak"></span></div>
            <div class="ew-chart ew-chart-half"><canvas id="ewLeptoChart" role="img" aria-label="Leptospirosis cases per 100,000 people on independent scale"></canvas></div>
          </div>
        </figure>
      </div>
      <div class="ew-footer-row">
        <p class="ew-footnote">Counts cover provinces with usable comparisons. Gaps mark months without published reports.</p>
      </div>
      <details id="ewWarningDetails" class="summary-layout-details">
        <summary>Province breakdown &amp; methodology</summary>
        <p id="ewFinding"></p>
        <div class="ew-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Rain and disease by territory"><table id="ewTable" class="product-table"></table></div>
        <p id="ewEnsoNote" class="chart-subtitle" hidden><span id="ewEnso"></span><span id="ewEnsoPeriod"></span></p>
        <p class="chart-subtitle">The NASA POWER rainfall indicator compares each month against the 75th percentile for the same calendar month since 2018. DOH cases are reported per 100,000 people and compared with the historical same-month median. Counts cover territories with a usable comparison. A province-month with no DOH report shows as unavailable, not zero. Albay is excluded until its DOH mapping and weather series are approved (decision 020).</p>
      </details>
    </div>`
  page.append(panel)
  const q = <T extends HTMLElement = HTMLElement>(id: string) => panel.querySelector<T>('#' + id)!
  const controller = new AbortController()
  let disposed = false, data: EarlyWarning | null = null, chart: { destroy(): void } | null = null, leptoChart: { destroy(): void } | null = null, rainChart: { destroy(): void } | null = null

  const setBadge = (id: string, elevated: number, total: number, zeroLabel: string) => {
    const el = q(id)
    if (!total) {
      el.className = 'ew-pill ew-pill-slate'
      el.textContent = 'Unavailable'
      return
    }
    if (elevated === 0) {
      el.className = 'ew-pill ew-pill-green'
      el.textContent = zeroLabel
    } else if (elevated === 1) {
      el.className = 'ew-pill ew-pill-amber'
      el.textContent = '1 area elevated'
    } else {
      el.className = 'ew-pill ew-pill-red'
      el.textContent = `${elevated} areas elevated`
    }
  }

  const addBriefTile = (container: HTMLElement, kicker: string, mainText: string, subText: string, tag?: string) => {
    const item = document.createElement('div')
    item.className = 'ew-brief-item'
    const k = document.createElement('span')
    k.className = 'ew-brief-kicker'
    k.textContent = kicker
    const m = document.createElement('span')
    m.className = 'ew-brief-main'
    m.textContent = mainText
    if (tag) {
      const badge = document.createElement('span')
      badge.className = 'ew-brief-tag'
      badge.textContent = tag
      m.append(badge)
    }
    const s = document.createElement('span')
    s.className = 'ew-brief-sub'
    s.textContent = subText
    item.append(k, m, s)
    container.append(item)
  }

  const renderChart = () => {
    const t = data?.territories.find(x => x.territory === q<HTMLSelectElement>('ewTerritory').value)
    if (!t) return
    const brief = q('ewSeason')
    brief.replaceChildren()
    const season = t.climate?.observed_season
    if (season) {
      const pagasa = t.climate?.pagasa_type ? ` · PAGASA ${t.climate.pagasa_type}` : ''
      addBriefTile(
        brief,
        `${t.territory} Rain Season`,
        `Wettest ${season.peak_label}`,
        `${season.peak_share_pct.toFixed(0)}% of annual rainfall (${season.years}-year baseline)${pagasa}`,
        `Prepare by ${season.prepare_by}`
      )
    }
    const tp = t.temperature
    if (tp && tp.anomaly_c !== null) {
      const sign = tp.anomaly_c >= 0 ? '+' : '−'
      const diff = `${sign}${Math.abs(tp.anomaly_c).toFixed(1)} °C vs normal`
      const watchNote = tp.watch_dengue_from
        ? `Warmer than usual — watch dengue trend from ${monthLabel(tp.watch_dengue_from)}`
        : `Recorded mean for ${monthLabel(tp.month)}`
      addBriefTile(brief, `Temperature · ${monthLabel(tp.month)}`, `${tp.mean_c.toFixed(1)} °C (${diff})`, watchNote)
    }
    const ensoCtx = data?.enso?.context
    if (ensoCtx) {
      const phaseLabel = data?.enso?.phase === 'El Nino' ? 'El Niño' : data?.enso?.phase === 'La Nina' ? 'La Niña' : 'ENSO'
      addBriefTile(brief, `Climate Watch · ${phaseLabel}`, 'Seasonal weather context', ensoCtx)
    }
    brief.hidden = brief.childElementCount === 0

    chart?.destroy()
    leptoChart?.destroy()
    rainChart?.destroy()
    const labels = t.series.map(p => monthLabel(p.month))
    const threshold = isReading(t.rsi_threshold) ? t.rsi_threshold : null
    const rainValues = t.series.map(p => p.rsi)
    const rainDatasets: Array<Record<string, unknown>> = [
      {
        type: 'bar',
        label: 'Rainfall indicator',
        data: rainValues,
        backgroundColor: rainValues.map(v => (threshold !== null && isReading(v) && v >= threshold) ? '#0f2a44' : 'rgba(59, 109, 156, 0.52)'),
        borderRadius: 4,
        borderSkipped: false,
      },
    ]
    if (threshold !== null) {
      rainDatasets.push({
        type: 'line',
        label: 'High-rain threshold',
        data: rainValues.map(() => threshold),
        borderColor: '#d97706',
        borderWidth: 1.5,
        borderDash: [5, 4],
        pointRadius: 0,
        fill: false,
      })
    }

    rainChart = new Chart(q<HTMLCanvasElement>('ewRainChart'), {
      type: 'bar',
      data: { labels, datasets: rainDatasets as never },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 6 } },
          y: { min: 0, max: 1, ticks: { stepSize: 0.2 }, grid: { color: '#eef2f6' } },
        },
      },
    })

    const dengueVals = t.series.map(p => p.dengue_dii)
    const leptoVals = t.series.map(p => p.leptospirosis_dii)
    const maxD = dengueVals.reduce<number | null>((m, v) => isReading(v) ? (m === null || v > m ? v : m) : m, null)
    const maxL = leptoVals.reduce<number | null>((m, v) => isReading(v) ? (m === null || v > m ? v : m) : m, null)
    q('ewDenguePeak').textContent = maxD !== null ? `Peak ${maxD.toFixed(1)} / 100k` : ''
    q('ewLeptoPeak').textContent = maxL !== null ? `Peak ${maxL.toFixed(2)} / 100k` : ''

    const dCanvas = q<HTMLCanvasElement>('ewChart')
    const dCtx = dCanvas.getContext('2d')
    const dGrad = dCtx ? dCtx.createLinearGradient(0, 0, 0, 110) : 'rgba(15, 42, 68, 0.10)'
    if (typeof dGrad !== 'string') {
      dGrad.addColorStop(0, 'rgba(15, 42, 68, 0.14)')
      dGrad.addColorStop(1, 'rgba(15, 42, 68, 0.0)')
    }
    chart = new Chart(dCanvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Dengue',
          data: dengueVals,
          borderColor: '#0f2a44',
          backgroundColor: dGrad,
          fill: true,
          borderWidth: 2,
          tension: 0.25,
          pointRadius: 2,
          spanGaps: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false } },
        scales: {
          x: { display: false },
          y: { min: 0, grid: { color: '#eef2f6' }, ticks: { maxTicksLimit: 4 } },
        },
      },
    })

    const lCanvas = q<HTMLCanvasElement>('ewLeptoChart')
    const lCtx = lCanvas.getContext('2d')
    const lGrad = lCtx ? lCtx.createLinearGradient(0, 0, 0, 110) : 'rgba(194, 109, 24, 0.12)'
    if (typeof lGrad !== 'string') {
      lGrad.addColorStop(0, 'rgba(194, 109, 24, 0.18)')
      lGrad.addColorStop(1, 'rgba(194, 109, 24, 0.0)')
    }
    leptoChart = new Chart(lCanvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Leptospirosis',
          data: leptoVals,
          borderColor: '#c26d18',
          backgroundColor: lGrad,
          fill: true,
          borderWidth: 2,
          tension: 0.25,
          pointRadius: 2,
          spanGaps: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 6 } },
          y: { min: 0, grid: { color: '#eef2f6' }, ticks: { maxTicksLimit: 4 } },
        },
      },
    })
  }

  const render = (d: EarlyWarning) => {
    if (!d.territories.length) throw new Error('No territory indicators')
    data = d
    const rows = d.territories.map(territory => ({ territory, rain: rainfallStatus(territory, d.latest_rain_month) }))
    const flagged = rows.filter(row => row.rain === 'At or above threshold')
    const below = rows.filter(row => row.rain === 'Below threshold').length
    const unknown = rows.length - flagged.length - below
    const compared = rows.length - unknown
    const diseaseStats = (disease: 'Dengue' | 'Leptospirosis') => {
      const ratios = d.territories.map(t => diseaseRatio(t.disease[disease], d.latest_disease_month)).filter(isReading)
      const elevated = ratios.filter(ratio => ratio >= 1.25).length
      return { text: ratios.length ? `${elevated} of ${ratios.length}` : '–', elevated, total: ratios.length }
    }
    const dengue = diseaseStats('Dengue')
    const lepto = diseaseStats('Leptospirosis')

    q('ewRainPeriod').textContent = monthLabel(d.latest_rain_month)
    panel.querySelectorAll('.ew-disease-period').forEach(el => { el.textContent = monthLabel(d.latest_disease_month) })
    q('ewFlagged').textContent = compared ? `${flagged.length} of ${compared}` : '–'
    q('ewDengue').textContent = dengue.text
    q('ewLepto').textContent = lepto.text
    setBadge('ewRainBadge', flagged.length, compared, 'All normal')
    setBadge('ewDengueBadge', dengue.elevated, dengue.total, 'All normal')
    setBadge('ewLeptoBadge', lepto.elevated, lepto.total, 'All normal')

    q('ewFinding').textContent = `Rainfall indicator: ${flagged.length} at or above threshold · ${below} below · ${unknown} unavailable. Seasonal planning context.`
    const sel = q<HTMLSelectElement>('ewTerritory')
    sel.replaceChildren(...rows.map(({ territory, rain }) => new Option(`${territory.territory} (${rain.toLowerCase()})`, territory.territory)))
    sel.value = (flagged[0] ?? rows[0]).territory.territory
    sel.disabled = false
    q('ewPlot').hidden = false
    renderChart()

    const tb = q<HTMLTableElement>('ewTable')
    tb.replaceChildren()
    const head = tb.createTHead().insertRow()
    for (const [l, n] of [
      ['Territory', false],
      [`Rain indicator ${monthLabel(d.latest_rain_month)}`, true],
      ['Historical threshold', true],
      ['Rain status', false],
      [`Dengue ${monthLabel(d.latest_disease_month)}`, true],
      ['Normal', true],
      ['Dengue comparison', false],
      [`Leptospirosis ${monthLabel(d.latest_disease_month)}`, true],
      ['Normal', true],
      ['Leptospirosis comparison', false],
    ] as const) {
      const th = document.createElement('th')
      th.scope = 'col'
      th.textContent = l
      th.classList.toggle('num', n)
      head.append(th)
    }
    const body = tb.createTBody()
    for (const { territory: t, rain } of rows) {
      const row = body.insertRow()
      const rainPeriodMatches = t.rain_month === d.latest_rain_month
      const values = [t.territory, reading(rainPeriodMatches ? t.rsi : null, 2), reading(rainPeriodMatches ? t.rsi_threshold : null, 2), rain]
      for (const disease of [t.disease.Dengue, t.disease.Leptospirosis]) {
        const periodMatches = disease.month === d.latest_disease_month
        values.push(reading(periodMatches ? disease.dii : null), reading(periodMatches ? disease.normal_dii : null), vsNormal(diseaseRatio(disease, d.latest_disease_month)))
      }
      values.forEach((value, index) => {
        const td = row.insertCell()
        td.textContent = value
        td.classList.toggle('num', [1, 2, 4, 5, 7, 8].includes(index))
      })
    }

    const e = d.enso
    if (e) {
      const label = e.phase === 'Neutral' ? 'Neutral' : `${e.strength ? e.strength.charAt(0).toUpperCase() + e.strength.slice(1) + ' ' : ''}${e.phase === 'El Nino' ? 'El Niño' : 'La Niña'}`
      q('ewEnso').textContent = `${label} (${e.oni > 0 ? '+' : ''}${e.oni.toFixed(1)})`
      q('ewEnsoPeriod').textContent = ` · NOAA Oceanic Niño Index · ${e.season} ${e.month.slice(0, 4)}`
      q('ewEnsoNote').hidden = false
    }
    q('ewStatus').textContent = `NASA POWER rainfall · ${monthLabel(d.latest_rain_month)} · DOH reported cases · ${monthLabel(d.latest_disease_month)}`
  }

  q('ewTerritory').addEventListener('change', renderChart)
  const load = () => {
    const el = q('ewStatus')
    if (el.dataset.loaded === 'true' || el.dataset.loading === 'true') return
    el.dataset.loading = 'true'
    el.textContent = 'Loading from Gold…'
    getJson<EarlyWarning>('/api/external/early-warning', { signal: controller.signal })
      .then(d => {
        if (disposed) return
        render(d)
        el.dataset.loaded = 'true'
      })
      .catch(() => {
        if (!disposed && !controller.signal.aborted) el.textContent = 'Rain and disease indicators unavailable. Reopen Seasonal & Health Outlook to retry.'
      })
      .finally(() => {
        delete el.dataset.loading
      })
  }
  const activate = (event: Event) => {
    if (event.type === 'keydown' && !['Enter', ' '].includes((event as KeyboardEvent).key)) return
    const navPage = (event.target as HTMLElement)?.closest?.('[data-dashboard-page]')?.getAttribute('data-dashboard-page')
    if (navPage === 'seasonal-outlook' || navPage === 'territory') load()
  }
  root.addEventListener('click', activate)
  root.addEventListener('keydown', activate)
  if (page.classList.contains('active') || root.querySelector('#page-seasonal-outlook')?.classList.contains('active')) load()
  return () => {
    disposed = true
    controller.abort()
    chart?.destroy()
    leptoChart?.destroy()
    rainChart?.destroy()
    root.removeEventListener('click', activate)
    root.removeEventListener('keydown', activate)
    panel.remove()
  }
}
