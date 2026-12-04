import { PH_PROVINCE_SHAPES, PH_REGION_MAP_VIEWBOX } from './ph-region-map-paths'

export interface MapProvinceRecord {
  region: string
  region_code: string
  province: string
  hospitals_2026: number
  primary_hc_2026: number
  item_budget_php: number
  weather_season?: {
    wettest_3mo_window: string
    rain_prepare_by: string
    latest_month: string
    temp_anomaly_c: number | null
    dengue_watch: boolean
  } | null
}

type MapMode = 'demand' | 'season'

const SVG_NS = 'http://www.w3.org/2000/svg'

const fmtCompactPhp = (v: number) =>
  v >= 1e9 ? `₱${(v / 1e9).toFixed(2)}B` : v >= 1e6 ? `₱${(v / 1e6).toFixed(1)}M` : `₱${Math.round(v).toLocaleString('en-US')}`

const shortRegion = (code: string) =>
  code === 'IV-A' ? 'Region IV-A · CALABARZON' : code === 'IV-B' ? 'Region IV-B · MIMAROPA' : code === 'V' ? 'Region V · Bicol' : code

const DEMAND_RAMP = ['#dce8f5', '#b4cde6', '#7ba4cd', '#3d6ea3', '#1e3a5f', '#0f2a44']

const demandColor = (value: number, min: number, max: number) => {
  if (max <= min) return DEMAND_RAMP[3]
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)))
  const idx = Math.min(DEMAND_RAMP.length - 1, Math.floor(t * DEMAND_RAMP.length))
  return DEMAND_RAMP[idx]
}

const seasonColor = (windowStr: string | undefined) => {
  if (!windowStr) return '#cbd5e1'
  if (windowStr.includes('Jun') || windowStr.includes('Jul')) return '#0284c7'
  if (windowStr.includes('Nov')) return '#0d7045'
  return '#1e3a5f'
}

export const REGIONAL_MAP_STYLE = `
.ms-rmc-map-wrap { padding: 20px 0; border-bottom: 1px solid #e2e8f0; }
.ms-rmc-map-bar { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.ms-rmc-map-seg { display: inline-flex; padding: 3px; border-radius: 999px; background: #f1f5f9; border: 1px solid #e2e8f0; gap: 2px; }
.ms-rmc-map-seg button { border: 0; background: transparent; color: #475569; font-size: 12px; font-weight: 600; padding: 5px 12px; border-radius: 999px; cursor: pointer; transition: background .15s, color .15s; white-space: nowrap; }
.ms-rmc-map-seg button[aria-pressed="true"] { background: #0f2a44; color: #ffffff; }
.ms-rmc-map-grid { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(250px, 1fr); border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; background: #ffffff; }
.ms-rmc-map-canvas { position: relative; background: #fafbfd; padding: 14px 16px 12px; display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
.ms-rmc-map-svg { width: 100%; height: auto; max-height: 360px; display: block; }
.ms-rmc-prov-path { stroke: #ffffff; stroke-width: 1.1; stroke-linejoin: round; cursor: pointer; transition: opacity .15s, stroke .15s, stroke-width .15s; outline: none; }
.ms-rmc-prov-path:hover:not(.is-dim) { opacity: 0.88; }
.ms-rmc-prov-path:focus-visible { stroke: #f59e0b; stroke-width: 2.6; }
.ms-rmc-prov-path.is-selected { stroke: #f59e0b; stroke-width: 2.5; }
.ms-rmc-prov-path.is-dim { fill: #eef2f6 !important; opacity: 0.5; cursor: default; }
.ms-rmc-watch-dot { fill: #f59e0b; stroke: #ffffff; stroke-width: 1.4; pointer-events: none; }
.ms-rmc-map-legend { display: flex; align-items: center; flex-wrap: wrap; gap: 10px 14px; margin-top: 8px; padding-top: 8px; border-top: 1px solid #eef2f6; font-size: 11.5px; color: #475569; }
.ms-rmc-leg-grad { display: inline-flex; align-items: center; gap: 6px; }
.ms-rmc-leg-bar { width: 72px; height: 8px; border-radius: 999px; background: linear-gradient(90deg, #dce8f5 0%, #3d6ea3 55%, #0f2a44 100%); display: inline-block; }
.ms-rmc-leg-item { display: inline-flex; align-items: center; gap: 5px; }
.ms-rmc-leg-swatch { width: 9px; height: 9px; border-radius: 50%; display: inline-block; }
.ms-rmc-map-detail { border-left: 1px solid #e2e8f0; padding: 18px 20px; display: flex; flex-direction: column; justify-content: space-between; background: #ffffff; min-width: 0; }
.ms-rmc-det-name { margin: 0; font-size: 19px; font-weight: 700; color: #0f172a; letter-spacing: -0.02em; line-height: 1.2; }
.ms-rmc-det-reg { margin: 3px 0 14px; font-size: 12px; color: #64748b; }
.ms-rmc-det-rows { margin: 0; padding: 0; list-style: none; }
.ms-rmc-det-row { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding: 10px 0; border-top: 1px solid #e2e8f0; }
.ms-rmc-det-lbl { font-size: 12.5px; color: #475569; font-weight: 500; }
.ms-rmc-det-val-wrap { text-align: right; }
.ms-rmc-det-val { font-size: 14.5px; font-weight: 700; color: #0f172a; font-variant-numeric: tabular-nums; line-height: 1.25; }
.ms-rmc-det-sub { font-size: 11px; color: #64748b; margin-top: 2px; font-variant-numeric: tabular-nums; }
.ms-rmc-det-pill { display: inline-block; font-size: 11px; font-weight: 600; padding: 2px 9px; border-radius: 999px; background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
.ms-rmc-det-pill.ok { background: #e8eff6; color: #0f2a44; border-color: #cbd9e6; }
.ms-rmc-det-hint { margin: 12px 0 0; font-size: 11.5px; color: #64748b; }
@media (max-width: 860px) {
  .ms-rmc-map-grid { grid-template-columns: 1fr; }
  .ms-rmc-map-detail { border-left: 0; border-top: 1px solid #e2e8f0; padding: 16px; }
  .ms-rmc-map-svg { max-height: 290px; }
}
`

export interface RegionalMarketMapController {
  element: HTMLElement
  update: (provinces: MapProvinceRecord[]) => void
  selectProvince: (province: string) => void
  clear: () => void
}

export function createRegionalMarketMap(
  onSelectProvince?: (province: string) => void,
): RegionalMarketMapController {
  const wrap = document.createElement('div')
  wrap.className = 'ms-rmc-map-wrap'
  wrap.id = 'rmcRegionalMap'

  wrap.innerHTML = `
    <div class="ms-rmc-map-bar">
      <div>
        <h3 class="ms-rmc-sec-title">16-Province Regional Map</h3>
        <p class="ms-rmc-sec-sub" style="margin-bottom:0;">CALABARZON, MIMAROPA &amp; Bicol · Click a province for details</p>
      </div>
      <div class="ms-rmc-map-seg" role="group" aria-label="Regional map layer">
        <button type="button" data-map-mode="demand" aria-pressed="true">Public Demand</button>
        <button type="button" data-map-mode="season" aria-pressed="false">Wet Season</button>
      </div>
    </div>
    <div class="ms-rmc-map-grid">
      <div class="ms-rmc-map-canvas">
        <svg class="ms-rmc-map-svg" viewBox="${PH_REGION_MAP_VIEWBOX}" role="img" aria-label="16-province map of CALABARZON, MIMAROPA, and Bicol"></svg>
        <div class="ms-rmc-map-legend" data-map-legend></div>
      </div>
      <div class="ms-rmc-map-detail" aria-live="polite" data-map-detail></div>
    </div>`

  const svg = wrap.querySelector<SVGSVGElement>('svg')!
  const legendEl = wrap.querySelector<HTMLElement>('[data-map-legend]')!
  const detailEl = wrap.querySelector<HTMLElement>('[data-map-detail]')!
  const modeBtns = Array.from(wrap.querySelectorAll<HTMLButtonElement>('[data-map-mode]'))

  let mode: MapMode = 'demand'
  let rows: MapProvinceRecord[] = []
  let selectedProvince = 'Quezon'

  const renderLegend = () => {
    if (mode === 'demand') {
      legendEl.innerHTML = `
        <span class="ms-rmc-leg-grad"><span>Lower</span><span class="ms-rmc-leg-bar" aria-hidden="true"></span><span>Higher ₱</span></span>
        <span class="ms-rmc-leg-item"><span class="ms-rmc-leg-swatch" style="background:#f59e0b;"></span>Dengue watch (+0.5 °C+)</span>`
    } else {
      legendEl.innerHTML = `
        <span class="ms-rmc-leg-item"><span class="ms-rmc-leg-swatch" style="background:#0284c7;"></span>Habagat (Jun–Sep)</span>
        <span class="ms-rmc-leg-item"><span class="ms-rmc-leg-swatch" style="background:#1e3a5f;"></span>Central (Oct–Dec)</span>
        <span class="ms-rmc-leg-item"><span class="ms-rmc-leg-swatch" style="background:#0d7045;"></span>Bicol East (Nov–Jan)</span>
        <span class="ms-rmc-leg-item"><span class="ms-rmc-leg-swatch" style="background:#f59e0b;"></span>Dengue watch</span>`
    }
  }

  const renderDetail = () => {
    if (!rows.length) {
      detailEl.innerHTML = ''
      return
    }
    const rankIdx = rows.findIndex((r) => r.province === selectedProvince)
    const p = rankIdx >= 0 ? rows[rankIdx] : rows[0]
    const rank = (rankIdx >= 0 ? rankIdx : 0) + 1
    const facilitiesTotal = p.hospitals_2026 + p.primary_hc_2026
    const ws = p.weather_season
    const wetTitle = ws ? ws.wettest_3mo_window : '–'
    const wetSub = ws ? `Prepare by ${ws.rain_prepare_by} · NASA POWER` : 'Weather context unavailable'
    const anomText =
      ws && ws.temp_anomaly_c !== null
        ? `${ws.latest_month} ${ws.temp_anomaly_c >= 0 ? '+' : ''}${ws.temp_anomaly_c.toFixed(1)} °C anomaly`
        : 'Latest month'
    const watchHtml = ws?.dengue_watch
      ? `<span class="ms-rmc-det-pill">Dengue watch</span><div class="ms-rmc-det-sub">${anomText}</div>`
      : `<span class="ms-rmc-det-pill ok">Normal</span><div class="ms-rmc-det-sub">${anomText}</div>`

    detailEl.innerHTML = `
      <div>
        <h4 class="ms-rmc-det-name">${p.province}</h4>
        <p class="ms-rmc-det-reg">${shortRegion(p.region_code)}</p>
        <ul class="ms-rmc-det-rows">
          <li class="ms-rmc-det-row">
            <span class="ms-rmc-det-lbl">Public medical spend</span>
            <div class="ms-rmc-det-val-wrap">
              <div class="ms-rmc-det-val">${fmtCompactPhp(p.item_budget_php)}</div>
              <div class="ms-rmc-det-sub">Rank #${rank} of ${rows.length} · PhilGEPS</div>
            </div>
          </li>
          <li class="ms-rmc-det-row">
            <span class="ms-rmc-det-lbl">Health facilities</span>
            <div class="ms-rmc-det-val-wrap">
              <div class="ms-rmc-det-val">${facilitiesTotal.toLocaleString('en-US')}</div>
              <div class="ms-rmc-det-sub">${p.hospitals_2026} hospitals · ${p.primary_hc_2026} clinics</div>
            </div>
          </li>
          <li class="ms-rmc-det-row">
            <span class="ms-rmc-det-lbl">Wettest season</span>
            <div class="ms-rmc-det-val-wrap">
              <div class="ms-rmc-det-val">${wetTitle}</div>
              <div class="ms-rmc-det-sub">${wetSub}</div>
            </div>
          </li>
          <li class="ms-rmc-det-row">
            <span class="ms-rmc-det-lbl">Current watch</span>
            <div class="ms-rmc-det-val-wrap">${watchHtml}</div>
          </li>
        </ul>
      </div>
      <p class="ms-rmc-det-hint">Click any province on the map to inspect.</p>`
  }

  const renderSvg = () => {
    svg.replaceChildren()
    const byName = new Map(rows.map((r) => [r.province, r]))
    const budgets = rows.map((r) => r.item_budget_php)
    const minB = budgets.length ? Math.min(...budgets) : 0
    const maxB = budgets.length ? Math.max(...budgets) : 1

    const pathsGroup = document.createElementNS(SVG_NS, 'g')
    const dotsGroup = document.createElementNS(SVG_NS, 'g')
    let selectedNode: SVGPathElement | null = null

    for (const shape of PH_PROVINCE_SHAPES) {
      const rec = byName.get(shape.province)
      const path = document.createElementNS(SVG_NS, 'path')
      path.setAttribute('d', shape.d)
      path.setAttribute('data-province', shape.province)
      path.setAttribute('data-region-code', shape.regionCode)

      const isSelected = Boolean(rec && shape.province === selectedProvince)
      const cls = ['ms-rmc-prov-path']
      if (!rec) cls.push('is-dim')
      if (isSelected) cls.push('is-selected')
      path.setAttribute('class', cls.join(' '))

      if (rec) {
        const fill =
          mode === 'demand'
            ? demandColor(rec.item_budget_php, minB, maxB)
            : seasonColor(rec.weather_season?.wettest_3mo_window)
        path.setAttribute('fill', fill)
        path.setAttribute('role', 'button')
        path.setAttribute('tabindex', '0')
        path.setAttribute('aria-pressed', String(isSelected))
        path.setAttribute(
          'aria-label',
          `${rec.province} (${rec.region_code}): ${fmtCompactPhp(rec.item_budget_php)} public spend${rec.weather_season ? `, wettest ${rec.weather_season.wettest_3mo_window}` : ''}`,
        )
        const title = document.createElementNS(SVG_NS, 'title')
        title.textContent = `${rec.province} · ${fmtCompactPhp(rec.item_budget_php)}${rec.weather_season ? ` · ${rec.weather_season.wettest_3mo_window}` : ''}`
        path.append(title)

        if (rec.weather_season?.dengue_watch) {
          const dot = document.createElementNS(SVG_NS, 'circle')
          dot.setAttribute('class', 'ms-rmc-watch-dot')
          dot.setAttribute('cx', String(shape.cx))
          dot.setAttribute('cy', String(shape.cy))
          dot.setAttribute('r', '4.2')
          dotsGroup.append(dot)
        }
      } else {
        path.setAttribute('aria-hidden', 'true')
      }

      if (isSelected) {
        selectedNode = path
      } else {
        pathsGroup.append(path)
      }
    }

    // Append selected province last so its amber outline renders cleanly above neighbors
    if (selectedNode) pathsGroup.append(selectedNode)
    svg.append(pathsGroup, dotsGroup)
  }

  const paintAll = () => {
    renderLegend()
    renderSvg()
    renderDetail()
  }

  const pickProvince = (province: string, notify: boolean) => {
    if (!rows.some((r) => r.province === province)) return
    selectedProvince = province
    renderSvg()
    renderDetail()
    if (notify) onSelectProvince?.(province)
  }

  wrap.addEventListener('click', (e) => {
    const modeBtn = (e.target as HTMLElement)?.closest<HTMLButtonElement>('[data-map-mode]')
    if (modeBtn) {
      const next = modeBtn.dataset.mapMode as MapMode
      if (next !== mode) {
        mode = next
        modeBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mapMode === mode)))
        paintAll()
      }
      return
    }
    const provEl = (e.target as Element)?.closest?.('[data-province]') as SVGPathElement | null
    if (provEl && !provEl.classList.contains('is-dim')) {
      const name = provEl.getAttribute('data-province')
      if (name) pickProvince(name, true)
    }
  })

  wrap.addEventListener('keydown', (e) => {
    if (!['Enter', ' '].includes(e.key)) return
    const provEl = (e.target as Element)?.closest?.('[data-province]') as SVGPathElement | null
    if (provEl && !provEl.classList.contains('is-dim')) {
      e.preventDefault()
      const name = provEl.getAttribute('data-province')
      if (name) pickProvince(name, true)
    }
  })

  return {
    element: wrap,
    update(nextRows: MapProvinceRecord[]) {
      rows = nextRows
      if (!rows.some((r) => r.province === selectedProvince)) {
        selectedProvince = rows.some((r) => r.province === 'Quezon')
          ? 'Quezon'
          : (rows[0]?.province ?? '')
      }
      paintAll()
    },
    selectProvince(province: string) {
      pickProvince(province, false)
    },
    clear() {
      rows = []
      svg.replaceChildren()
      legendEl.replaceChildren()
      detailEl.replaceChildren()
    },
  }
}
