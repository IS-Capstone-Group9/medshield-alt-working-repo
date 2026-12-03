import { getJson } from './api-client'

/**
 * Sales Analysis → Growth & Margin: Medicine Price Inflation Benchmark (PSA 06.1.1).
 * External diagnostic benchmark (decision 040); compares recorded sales against
 * inflation-adjusted value in constant 2021 pesos without modifying any Gold KPI or forecast.
 */

interface AnnualCpi {
  region: string
  region_code: string
  year: number
  months_covered: number
  avg_medicines_cpi: number
  avg_all_items_cpi: number
  yoy_medicines_pct: number | null
  deflator_vs_2021: number | null
}

interface CpiSummary {
  region_code: string
  latest_month: string
  medicines_cum_change_vs_2021_01_pct: number | null
}

interface Payload {
  medicines_cpi_summary: CpiSummary[]
  medicines_cpi_annual: AnnualCpi[]
  source: { psa_cpi_period: string; cpi_sha256: string }
}

interface MarginDriverYear {
  year: number
  months: number
  net_php: number
}

interface MarginDriversPayload {
  years: MarginDriverYear[]
}

interface YearRow {
  year: number
  cpiMonths: number
  avgCpi: number
  cpiYoy: number | null
  deflator: number | null
  nom: number | null
  real: number | null
  salesMonths: number | null
  isPartial: boolean
  nomYoy: number | null
  realYoy: number | null
  isBaseYear: boolean
}

const fmtPesoM = (v: number) => `₱${(v / 1e6).toFixed(1)}M`
const fmtShortM = (v: number) => `${(v / 1e6).toFixed(1)}`
const fmtSignedPct = (v: number | null) =>
  v === null || !Number.isFinite(v) ? '–' : `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}%`

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
function fmtMonthLabel(ym?: string) {
  if (!ym) return 'latest available month'
  const m = /^(\d{4})-(\d{2})$/.exec(ym.trim())
  if (!m) return ym
  const idx = Number(m[2]) - 1
  return idx >= 0 && idx < 12 ? `${MONTHS_SHORT[idx]} ${m[1]}` : ym
}

function niceCeiling(maxVal: number): { max: number; step: number } {
  if (maxVal <= 0) return { max: 40e6, step: 10e6 }
  const maxM = maxVal / 1e6
  const rawStep = maxM / 4
  const niceSteps = [5, 10, 20, 25, 40, 50, 100, 200, 250, 500]
  const stepM = niceSteps.find((s) => s >= rawStep) ?? Math.ceil(rawStep / 100) * 100
  const ceilingM = Math.max(stepM * 4, Math.ceil(maxM / stepM) * stepM)
  return { max: ceilingM * 1e6, step: stepM * 1e6 }
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  text?: string,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v))
  if (text !== undefined) node.textContent = text
  return node
}

const STYLE = `
#growthInflationContext {
  margin-top: 20px;
  background: #ffffff;
  border: 1px solid #d5dee9;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(15, 42, 68, 0.05);
  font-variant-numeric: tabular-nums;
}
#growthInflationContext .gic-header {
  background: #0f2a44;
  padding: 16px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}
#growthInflationContext .gic-header-left {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
#growthInflationContext .gic-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.015em;
  line-height: 1.25;
}
#growthInflationContext .gic-subtitle {
  margin: 0;
  font-size: 12.5px;
  font-weight: 400;
  color: #c8dceb;
  line-height: 1.35;
}
#growthInflationContext .gic-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 11px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.11);
  border: 1px solid rgba(255, 255, 255, 0.22);
  color: #e6f1f8;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
}
#growthInflationContext .gic-badge-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #fbbf24;
  flex-shrink: 0;
}
#growthInflationContext .gic-status {
  margin: 0;
  padding: 18px 22px;
  font-size: 13px;
  color: #475d72;
  line-height: 1.5;
}
#growthInflationContext .gic-status[data-state="error"] {
  color: #991b1b;
  background: #fef2f2;
}
#growthInflationContext .gic-kpi-strip {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  border-bottom: 1px solid #e6edf4;
  background: #ffffff;
}
#growthInflationContext .gic-kpi {
  padding: 18px 22px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}
#growthInflationContext .gic-kpi + .gic-kpi {
  border-left: 1px solid #e6edf4;
}
#growthInflationContext .gic-kpi-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.055em;
  color: #64748b;
}
#growthInflationContext .gic-kpi-row {
  display: flex;
  align-items: baseline;
  gap: 9px;
  flex-wrap: wrap;
}
#growthInflationContext .gic-kpi-value {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: #0f2a44;
}
#growthInflationContext .gic-kpi-value.accent {
  color: #126da1;
}
#growthInflationContext .gic-kpi-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: #f1f5f9;
  color: #334155;
  border: 1px solid #cbd5e1;
}
#growthInflationContext .gic-kpi-pill.up {
  background: #e8eff6;
  color: #0f2a44;
  border-color: #cbd9e6;
}
#growthInflationContext .gic-kpi-pill.down {
  background: #f8fafc;
  color: #475569;
  border-color: #cbd5e1;
}
#growthInflationContext .gic-kpi-sub {
  font-size: 12.5px;
  color: #475d72;
  line-height: 1.4;
}
#growthInflationContext .gic-region-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}
#growthInflationContext .gic-chip {
  font-size: 11.5px;
  font-weight: 600;
  color: #334e68;
  background: #f4f8fb;
  border: 1px solid #dce6f0;
  border-radius: 6px;
  padding: 2px 8px;
}
#growthInflationContext .gic-main {
  display: grid;
  grid-template-columns: 1.12fr 1fr;
  gap: 24px;
  padding: 22px;
  align-items: stretch;
}
#growthInflationContext .gic-main.is-single {
  grid-template-columns: 1fr;
}
#growthInflationContext .gic-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
#growthInflationContext .gic-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
#growthInflationContext .gic-panel-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  color: #0f2a44;
  letter-spacing: -0.01em;
}
#growthInflationContext .gic-panel-meta {
  font-size: 12px;
  color: #64748b;
  font-weight: 500;
}
#growthInflationContext .gic-legend {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 12px;
  font-weight: 500;
  color: #475d72;
  flex-wrap: wrap;
}
#growthInflationContext .gic-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
#growthInflationContext .gic-swatch {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  display: inline-block;
}
#growthInflationContext .gic-swatch.nom { background: #0f2a44; }
#growthInflationContext .gic-swatch.real { background: #2b8cbe; }
#growthInflationContext .gic-chart-wrap {
  background: #fafcfe;
  border: 1px solid #e6edf4;
  border-radius: 10px;
  padding: 14px 12px 10px;
  flex: 1;
  display: flex;
  align-items: center;
  min-width: 0;
}
#growthInflationContext .gic-chart-wrap svg {
  display: block;
  width: 100%;
  height: auto;
}
#growthInflationContext .gic-table-card {
  border: 1px solid #e6edf4;
  border-radius: 10px;
  overflow: hidden;
  background: #ffffff;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
#growthInflationContext .gic-scroll {
  overflow-x: auto;
  max-width: 100%;
  flex: 1;
}
#growthInflationContext table.gic-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
#growthInflationContext table.gic-table thead th {
  background: #f8fafc;
  color: #64748b;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid #e6edf4;
  white-space: nowrap;
}
#growthInflationContext table.gic-table thead th.num,
#growthInflationContext table.gic-table tbody td.num {
  text-align: right;
}
#growthInflationContext table.gic-table tbody td {
  padding: 10px 12px;
  border-bottom: 1px solid #f1f5f9;
  color: #0f2a44;
  white-space: nowrap;
  vertical-align: middle;
}
#growthInflationContext table.gic-table tbody tr:last-child td {
  border-bottom: none;
}
#growthInflationContext table.gic-table tbody tr.is-ytd {
  background: #fcfdff;
}
#growthInflationContext .gic-yr-cell {
  font-weight: 700;
  color: #0f2a44;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
#growthInflationContext .gic-ytd-tag {
  font-size: 10.5px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 5px;
  background: #f1f5f9;
  color: #334155;
  border: 1px solid #cbd5e1;
}
#growthInflationContext .gic-val-nom { font-weight: 700; color: #0f2a44; }
#growthInflationContext .gic-val-real { font-weight: 600; color: #126da1; }
#growthInflationContext .gic-val-cpi { color: #475d72; font-weight: 500; }
#growthInflationContext .gic-delta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  min-width: 66px;
}
#growthInflationContext .gic-delta.up {
  background: #e8eff6;
  color: #0f2a44;
  border: 1px solid #cbd9e6;
}
#growthInflationContext .gic-delta.down {
  background: #f8fafc;
  color: #475569;
  border: 1px solid #cbd5e1;
}
#growthInflationContext .gic-delta.muted {
  background: #f1f5f9;
  color: #475569;
  border: 1px solid #e2e8f0;
  font-weight: 600;
}
#growthInflationContext .gic-footer {
  background: #f8fafc;
  border-top: 1px solid #e6edf4;
  padding: 12px 22px;
  font-size: 12px;
  color: #526f82;
}
#growthInflationContext .gic-footer-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}
#growthInflationContext .gic-tech-toggle {
  background: none;
  border: none;
  padding: 2px 0;
  font: inherit;
  font-weight: 600;
  color: #126da1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}
#growthInflationContext .gic-tech-toggle:hover {
  text-decoration: underline;
}
#growthInflationContext .gic-tech-toggle:focus-visible {
  outline: 2px solid #126da1;
  outline-offset: 2px;
  border-radius: 4px;
}
#growthInflationContext .gic-tech-panel {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #e2e8f0;
}
#growthInflationContext .gic-tech-note {
  margin: 0 0 10px;
  font-size: 11.5px;
  color: #475d72;
  line-height: 1.5;
}
#growthInflationContext table.gic-tech-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  overflow: hidden;
}
#growthInflationContext table.gic-tech-table th,
#growthInflationContext table.gic-tech-table td {
  padding: 7px 10px;
  border-bottom: 1px solid #f1f5f9;
  text-align: left;
  white-space: nowrap;
}
#growthInflationContext table.gic-tech-table th {
  background: #f1f5f9;
  color: #475569;
  font-size: 11px;
  font-weight: 600;
}
#growthInflationContext table.gic-tech-table th.num,
#growthInflationContext table.gic-tech-table td.num {
  text-align: right;
}
#growthInflationContext table.gic-tech-table tbody tr:last-child td {
  border-bottom: none;
}

@media (max-width: 980px) {
  #growthInflationContext .gic-kpi-strip {
    grid-template-columns: 1fr;
  }
  #growthInflationContext .gic-kpi + .gic-kpi {
    border-left: none;
    border-top: 1px solid #e6edf4;
  }
  #growthInflationContext .gic-main {
    grid-template-columns: 1fr;
    gap: 20px;
    padding: 18px;
  }
}

@media (max-width: 600px) {
  #growthInflationContext .gic-header {
    padding: 14px 16px;
  }
  #growthInflationContext .gic-kpi {
    padding: 15px 16px;
  }
  #growthInflationContext .gic-kpi-value {
    font-size: 24px;
  }
  #growthInflationContext .gic-main {
    padding: 16px;
  }
  #growthInflationContext .gic-footer {
    padding: 12px 16px;
  }
}

:root[data-theme="dark"] #growthInflationContext {
  background: #111f2b;
  border-color: #294253;
}
:root[data-theme="dark"] #growthInflationContext .gic-kpi-strip,
:root[data-theme="dark"] #growthInflationContext .gic-table-card,
:root[data-theme="dark"] #growthInflationContext table.gic-tech-table {
  background: #111f2b;
  border-color: #294253;
}
:root[data-theme="dark"] #growthInflationContext .gic-kpi + .gic-kpi,
:root[data-theme="dark"] #growthInflationContext .gic-footer,
:root[data-theme="dark"] #growthInflationContext .gic-tech-panel {
  border-color: #294253;
}
:root[data-theme="dark"] #growthInflationContext .gic-kpi-value,
:root[data-theme="dark"] #growthInflationContext .gic-panel-title,
:root[data-theme="dark"] #growthInflationContext .gic-yr-cell,
:root[data-theme="dark"] #growthInflationContext .gic-val-nom,
:root[data-theme="dark"] #growthInflationContext table.gic-table tbody td {
  color: #edf6fb;
}
:root[data-theme="dark"] #growthInflationContext .gic-kpi-value.accent,
:root[data-theme="dark"] #growthInflationContext .gic-val-real,
:root[data-theme="dark"] #growthInflationContext .gic-tech-toggle {
  color: #6fbce4;
}
:root[data-theme="dark"] #growthInflationContext .gic-kpi-sub,
:root[data-theme="dark"] #growthInflationContext .gic-val-cpi,
:root[data-theme="dark"] #growthInflationContext .gic-legend,
:root[data-theme="dark"] #growthInflationContext .gic-tech-note {
  color: #bdd1dc;
}
:root[data-theme="dark"] #growthInflationContext .gic-kpi-label,
:root[data-theme="dark"] #growthInflationContext .gic-panel-meta,
:root[data-theme="dark"] #growthInflationContext .gic-footer {
  color: #8eaaba;
}
:root[data-theme="dark"] #growthInflationContext .gic-chart-wrap,
:root[data-theme="dark"] #growthInflationContext .gic-footer,
:root[data-theme="dark"] #growthInflationContext table.gic-table thead th,
:root[data-theme="dark"] #growthInflationContext table.gic-tech-table th,
:root[data-theme="dark"] #growthInflationContext table.gic-table tbody tr.is-ytd {
  background: #162838;
  border-color: #294253;
}
:root[data-theme="dark"] #growthInflationContext .gic-chip {
  background: #162838;
  border-color: #294253;
  color: #bdd1dc;
}
:root[data-theme="dark"] #growthInflationContext table.gic-table tbody td,
:root[data-theme="dark"] #growthInflationContext table.gic-tech-table td {
  border-bottom-color: #1f3547;
}
`

function buildGroupedChart(rows: YearRow[]): SVGSVGElement {
  const chartRows = rows.filter((r) => r.nom !== null)
  const maxVal = chartRows.reduce((m, r) => Math.max(m, r.nom ?? 0, r.real ?? 0), 0)
  const { max, step } = niceCeiling(maxVal)
  const count = Math.max(chartRows.length, 1)

  const padL = 56
  const padR = 20
  const padT = 30
  const plotH = 190
  const baseY = padT + plotH
  const viewH = 264
  const slotW = count <= 4 ? 110 : 84
  const hasPartial = chartRows.some((r) => r.isPartial)
  const extraGap = hasPartial ? 18 : 0
  const viewW = Math.max(540, padL + padR + count * slotW + extraGap)

  const svg = svgEl('svg', {
    viewBox: `0 0 ${viewW} ${viewH}`,
    width: '100%',
    role: 'img',
    'aria-label': 'Grouped column chart comparing recorded sales and inflation-adjusted real sales by year',
  })

  const defs = svgEl('defs')
  const makePattern = (id: string, fill: string) => {
    const p = svgEl('pattern', {
      id,
      width: 6,
      height: 6,
      patternTransform: 'rotate(45 0 0)',
      patternUnits: 'userSpaceOnUse',
    })
    p.append(
      svgEl('rect', { width: 6, height: 6, fill, 'fill-opacity': '0.72' }),
      svgEl('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#ffffff', 'stroke-opacity': '0.34', 'stroke-width': 2 }),
    )
    return p
  }
  defs.append(makePattern('gicYtdNavy', '#0f2a44'), makePattern('gicYtdBlue', '#2b8cbe'))
  svg.append(defs)

  // Horizontal gridlines & Y-axis labels
  const gridG = svgEl('g', {
    'font-family': 'Inter, system-ui, sans-serif',
    'font-size': 11,
    fill: '#64748b',
    'text-anchor': 'end',
  })
  const ticks = Math.max(1, Math.round(max / step))
  for (let i = 0; i <= ticks; i++) {
    const val = i * step
    const y = baseY - (val / max) * plotH
    gridG.append(
      svgEl('line', {
        x1: padL,
        y1: y.toFixed(1),
        x2: viewW - padR,
        y2: y.toFixed(1),
        stroke: i === 0 ? '#cbd5e1' : '#e6edf4',
        'stroke-width': 1,
      }),
      svgEl('text', { x: padL - 8, y: (y + 4).toFixed(1) }, `₱${Math.round(val / 1e6)}M`),
    )
  }
  svg.append(gridG)

  const usableW = viewW - padL - padR - extraGap
  const colStep = usableW / count
  const barW = Math.min(26, Math.max(16, Math.floor((colStep - 24) / 2)))
  const pairGap = 4

  let dividerDrawn = false
  chartRows.forEach((r, idx) => {
    const shift = r.isPartial && hasPartial ? extraGap : 0
    const centerX = padL + idx * colStep + colStep / 2 + shift

    if (r.isPartial && !dividerDrawn && idx > 0) {
      dividerDrawn = true
      const divX = padL + idx * colStep + extraGap / 2
      svg.append(
        svgEl('line', {
          x1: divX.toFixed(1),
          y1: 20,
          x2: divX.toFixed(1),
          y2: baseY + 4,
          stroke: '#cbd5e1',
          'stroke-width': 1.25,
          'stroke-dasharray': '4 4',
        }),
        svgEl(
          'text',
          {
            x: centerX.toFixed(1),
            y: 19,
            'font-family': 'Inter, system-ui, sans-serif',
            'font-size': 10,
            'font-weight': 700,
            fill: '#b45309',
            'text-anchor': 'middle',
          },
          'PARTIAL YEAR',
        ),
      )
    }

    const nomVal = r.nom ?? 0
    const realVal = r.real ?? 0
    const nomH = Math.max(2, (nomVal / max) * plotH)
    const realH = Math.max(2, (realVal / max) * plotH)
    const xNom = centerX - barW - pairGap / 2
    const xReal = centerX + pairGap / 2
    const yNom = baseY - nomH
    const yReal = baseY - realH

    const g = svgEl('g')
    const nomRect = svgEl('rect', {
      x: xNom.toFixed(1),
      y: yNom.toFixed(1),
      width: barW,
      height: nomH.toFixed(1),
      rx: 4,
      fill: r.isPartial ? 'url(#gicYtdNavy)' : '#0f2a44',
      ...(r.isPartial ? { stroke: '#0f2a44', 'stroke-width': 1 } : {}),
    })
    nomRect.append(svgEl('title', {}, `${r.year} Recorded sales: ${fmtPesoM(nomVal)}`))

    const realRect = svgEl('rect', {
      x: xReal.toFixed(1),
      y: yReal.toFixed(1),
      width: barW,
      height: realH.toFixed(1),
      rx: 4,
      fill: r.isPartial ? 'url(#gicYtdBlue)' : '#2b8cbe',
      ...(r.isPartial ? { stroke: '#126da1', 'stroke-width': 1 } : {}),
    })
    realRect.append(svgEl('title', {}, `${r.year} Real sales (2021 ₱): ${fmtPesoM(realVal)}`))

    g.append(
      nomRect,
      realRect,
      svgEl(
        'text',
        {
          x: (xNom + barW / 2).toFixed(1),
          y: Math.max(14, yNom - 6).toFixed(1),
          'font-family': 'Inter, system-ui, sans-serif',
          'font-size': 10.5,
          'font-weight': 700,
          fill: '#0f2a44',
          'text-anchor': 'middle',
        },
        fmtShortM(nomVal),
      ),
      svgEl(
        'text',
        {
          x: (xReal + barW / 2).toFixed(1),
          y: Math.max(14, yReal - 6).toFixed(1),
          'font-family': 'Inter, system-ui, sans-serif',
          'font-size': 10.5,
          'font-weight': 600,
          fill: '#126da1',
          'text-anchor': 'middle',
        },
        fmtShortM(realVal),
      ),
      svgEl(
        'text',
        {
          x: centerX.toFixed(1),
          y: baseY + 21,
          'font-family': 'Inter, system-ui, sans-serif',
          'font-size': 12,
          'font-weight': r.isPartial || idx === chartRows.length - 1 ? 700 : 600,
          fill: '#334155',
          'text-anchor': 'middle',
        },
        String(r.year),
      ),
    )

    if (r.isPartial && r.salesMonths !== null) {
      g.append(
        svgEl(
          'text',
          {
            x: centerX.toFixed(1),
            y: baseY + 35,
            'font-family': 'Inter, system-ui, sans-serif',
            'font-size': 10.5,
            'font-weight': 600,
            fill: '#b45309',
            'text-anchor': 'middle',
          },
          `YTD (${r.salesMonths} mo)`,
        ),
      )
    }

    svg.append(g)
  })

  return svg
}

export function installGrowthInflationContext(root: HTMLElement) {
  const growth = root.querySelector<HTMLElement>('#salesOutputPanel-growth')
  const revenuePage = root.querySelector<HTMLElement>('#page-revenue')
  if (!growth) return () => {}

  const section = document.createElement('section')
  section.id = 'growthInflationContext'
  section.className = 'gic-card'
  section.setAttribute('data-runtime-panel', '')
  section.dataset.summaryLayout = 'done'
  section.setAttribute('aria-labelledby', 'gicTitle')
  section.innerHTML = `<style>${STYLE}</style>
    <header class="gic-header">
      <div class="gic-header-left">
        <h3 id="gicTitle" class="gic-title">Medicine Price Inflation Benchmark</h3>
        <p id="gicSubtitle" class="gic-subtitle">Recorded sales vs. inflation-adjusted value in 2021 pesos (PSA 2021–2026)</p>
      </div>
      <span class="gic-badge"><span class="gic-badge-dot" aria-hidden="true"></span>Diagnostic context · Not Gold sales</span>
    </header>
    <p id="gicStatus" class="gic-status" role="status">Loading official Philippine medicine inflation benchmark…</p>
    <div id="gicBody" hidden>
      <div id="gicKpis" class="gic-kpi-strip"></div>
      <div id="gicMain" class="gic-main">
        <div id="gicChartCol" class="gic-col">
          <div class="gic-panel-head">
            <h4 class="gic-panel-title">Recorded vs. Inflation-Adjusted Sales</h4>
            <div class="gic-legend" aria-label="Chart legend">
              <span class="gic-legend-item"><span class="gic-swatch nom" aria-hidden="true"></span>Recorded (₱)</span>
              <span class="gic-legend-item"><span class="gic-swatch real" aria-hidden="true"></span>Real value (2021 ₱)</span>
            </div>
          </div>
          <div id="gicChartWrap" class="gic-chart-wrap"></div>
        </div>
        <div class="gic-col">
          <div class="gic-panel-head">
            <h4 class="gic-panel-title">Annual Comparison</h4>
            <span class="gic-panel-meta">CALABARZON CPI basis</span>
          </div>
          <div class="gic-table-card">
            <div class="gic-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Annual medicine inflation and real sales comparison">
              <table id="gicTable" class="gic-table"></table>
            </div>
          </div>
        </div>
      </div>
      <footer class="gic-footer">
        <div class="gic-footer-row">
          <span id="gicFooterText">Source: PSA OpenSTAT Medicines CPI (2021–2026) · Partial YTD rows are not compared to full years · Gold sales &amp; forecasts unchanged.</span>
          <button type="button" id="gicTechToggle" class="gic-tech-toggle" aria-expanded="false" aria-controls="gicTechPanel">Technical CPI details ▸</button>
        </div>
        <div id="gicTechPanel" class="gic-tech-panel" hidden>
          <p id="gicTechNote" class="gic-tech-note"></p>
          <div class="gic-scroll table-responsive-wrap" tabindex="0" role="region" aria-label="Technical PSA Medicines CPI index and deflator audit table">
            <table id="gicTechTable" class="gic-tech-table"></table>
          </div>
        </div>
      </footer>
    </div>`

  growth.append(section)

  const q = <T extends HTMLElement = HTMLElement>(id: string) => section.querySelector<T>('#' + id)!
  const techToggle = q<HTMLButtonElement>('gicTechToggle')
  const techPanel = q<HTMLElement>('gicTechPanel')
  techToggle.addEventListener('click', () => {
    const open = techToggle.getAttribute('aria-expanded') !== 'true'
    techToggle.setAttribute('aria-expanded', String(open))
    techToggle.textContent = open ? 'Technical CPI details ▾' : 'Technical CPI details ▸'
    techPanel.hidden = !open
  })

  let loaded = false
  let loading = false
  let disposed = false
  const controller = new AbortController()

  const renderKpi = (
    label: string,
    value: string,
    sub: string,
    opts?: { accent?: boolean; pill?: { text: string; tone?: 'neutral' | 'up' | 'down' }; chips?: string[] },
  ) => {
    const kpi = el('div', 'gic-kpi')
    kpi.append(el('div', 'gic-kpi-label', label))
    const row = el('div', 'gic-kpi-row')
    row.append(el('span', opts?.accent ? 'gic-kpi-value accent' : 'gic-kpi-value', value))
    if (opts?.pill) {
      const toneClass = opts.pill.tone === 'up' ? ' up' : opts.pill.tone === 'down' ? ' down' : ''
      row.append(el('span', `gic-kpi-pill${toneClass}`, opts.pill.text))
    }
    kpi.append(row, el('div', 'gic-kpi-sub', sub))
    if (opts?.chips?.length) {
      const wrap = el('div', 'gic-region-chips')
      for (const c of opts.chips) wrap.append(el('span', 'gic-chip', c))
      kpi.append(wrap)
    }
    return kpi
  }

  const load = () => {
    if (loaded || loading || disposed) return
    loading = true
    const status = q('gicStatus')
    status.dataset.state = 'loading'
    status.textContent = 'Loading official Philippine medicine inflation benchmark…'
    status.hidden = false

    Promise.all([
      getJson<Payload>('/api/external/regional-market-context?region=ALL&medical_scope=strict', { signal: controller.signal }),
      getJson<MarginDriversPayload>('/api/sales/margin-drivers', { signal: controller.signal }).catch(() => null),
    ])
      .then(([d, md]) => {
        if (disposed) return
        const iva = d.medicines_cpi_summary.find((c) => c.region_code === 'IV-A')
        const ivb = d.medicines_cpi_summary.find((c) => c.region_code === 'IV-B')
        const v = d.medicines_cpi_summary.find((c) => c.region_code === 'V')
        const fmtCum = (x?: CpiSummary) =>
          x && x.medicines_cum_change_vs_2021_01_pct !== null ? `+${x.medicines_cum_change_vs_2021_01_pct.toFixed(1)}%` : '–'

        const salesByYear = new Map<number, MarginDriverYear>((md?.years ?? []).map((y) => [y.year, y]))
        const cpiRows = d.medicines_cpi_annual.filter((r) => r.region_code === 'IV-A').sort((a, b) => a.year - b.year)
        const hasSales = cpiRows.some((r) => salesByYear.has(r.year))

        let prevFull: { year: number; nom: number; real: number } | null = null
        const rows: YearRow[] = cpiRows.map((r, idx) => {
          const s = salesByYear.get(r.year)
          const nom = s ? s.net_php : null
          const real = nom !== null && r.deflator_vs_2021 && r.deflator_vs_2021 > 0 ? nom / r.deflator_vs_2021 : null
          const isFull = s ? s.months === 12 : false
          const isPartial = s ? s.months < 12 : r.months_covered < 12
          let nomYoy: number | null = null
          let realYoy: number | null = null
          if (isFull && nom !== null && real !== null && prevFull && prevFull.year === r.year - 1 && prevFull.nom > 0 && prevFull.real > 0) {
            nomYoy = ((nom / prevFull.nom) - 1) * 100
            realYoy = ((real / prevFull.real) - 1) * 100
          }
          if (isFull && nom !== null && real !== null) {
            prevFull = { year: r.year, nom, real }
          }
          return {
            year: r.year,
            cpiMonths: r.months_covered,
            avgCpi: r.avg_medicines_cpi,
            cpiYoy: r.yoy_medicines_pct,
            deflator: r.deflator_vs_2021,
            nom,
            real,
            salesMonths: s ? s.months : null,
            isPartial,
            nomYoy,
            realYoy,
            isBaseYear: idx === 0,
          }
        })

        // 1. Subtitle year span
        const minYr = rows[0]?.year ?? 2021
        const maxYr = rows[rows.length - 1]?.year ?? 2026
        q('gicSubtitle').textContent = hasSales
          ? `Recorded sales vs. inflation-adjusted value in 2021 pesos (PSA ${minYr}–${maxYr})`
          : `Official Philippine medicine price inflation benchmark (PSA ${minYr}–${maxYr})`

        // 2. KPI Strip
        const kpis = q('gicKpis')
        kpis.replaceChildren()
        const regionChips: string[] = []
        if (ivb && ivb.medicines_cum_change_vs_2021_01_pct !== null) regionChips.push(`MIMAROPA ${fmtCum(ivb)}`)
        if (v && v.medicines_cum_change_vs_2021_01_pct !== null) regionChips.push(`Bicol ${fmtCum(v)}`)

        kpis.append(
          renderKpi(
            'CALABARZON Medicine Inflation',
            fmtCum(iva),
            `Jan 2021 – ${fmtMonthLabel(iva?.latest_month)} · Primary territory`,
            { chips: regionChips },
          ),
        )

        const fullSalesRows = rows.filter((r) => !r.isPartial && r.nom !== null && r.real !== null && r.nom > 0)
        const firstFull = fullSalesRows[0]
        const lastFull = fullSalesRows.length >= 2 ? fullSalesRows[fullSalesRows.length - 1] : null

        if (hasSales && firstFull && lastFull && firstFull.nom && lastFull.nom && firstFull.real && lastFull.real) {
          const nomChg = ((lastFull.nom / firstFull.nom) - 1) * 100
          const realChg = ((lastFull.real / firstFull.real) - 1) * 100
          const span = `${firstFull.year}–${lastFull.year}`
          const realPill =
            Math.abs(realChg) < 1
              ? { text: 'Flat in real value', tone: 'neutral' as const }
              : realChg > 0
                ? { text: 'Real growth', tone: 'up' as const }
                : { text: 'Real decline', tone: 'down' as const }
          const deflLabel = lastFull.deflator ? `${lastFull.deflator.toFixed(2)}× price level` : '2021 base'

          kpis.append(
            renderKpi(
              `Recorded Sales Growth (${span})`,
              fmtSignedPct(nomChg),
              `${fmtPesoM(firstFull.nom)} → ${fmtPesoM(lastFull.nom)} · Full years before inflation`,
            ),
            renderKpi(
              `Real Sales Growth (${span})`,
              fmtSignedPct(realChg),
              `${fmtPesoM(firstFull.real)} → ${fmtPesoM(lastFull.real)} · In 2021 pesos (${deflLabel})`,
              { accent: true, pill: realPill },
            ),
          )
        } else {
          const latestRow = rows[rows.length - 1]
          const deflText = latestRow?.deflator ? `${latestRow.deflator.toFixed(2)}×` : '–'
          const eqText = latestRow?.deflator ? `₱${latestRow.deflator.toFixed(2)}M` : '–'
          kpis.append(
            renderKpi(
              `Price Level vs 2021 (${latestRow?.year ?? maxYr})`,
              deflText,
              'CALABARZON Medicines CPI deflator',
            ),
            renderKpi(
              '₱1.00M (2021) Equals Today',
              eqText,
              'Same basket cost after medicine price inflation',
              { accent: true },
            ),
          )
        }

        // 3. Chart + Simplified Annual Table
        const mainGrid = q('gicMain')
        const chartCol = q('gicChartCol')
        const chartWrap = q('gicChartWrap')
        chartWrap.replaceChildren()
        if (hasSales) {
          chartCol.hidden = false
          mainGrid.classList.remove('is-single')
          chartWrap.append(buildGroupedChart(rows))
        } else {
          chartCol.hidden = true
          mainGrid.classList.add('is-single')
        }

        const tb = q<HTMLTableElement>('gicTable')
        tb.replaceChildren()
        const head = tb.createTHead().insertRow()
        const cols: Array<[string, boolean]> = hasSales
          ? [
              ['Year', false],
              ['Price Rise', true],
              ['Recorded', true],
              ['Real (2021 ₱)', true],
              ['Real YoY', true],
            ]
          : [
              ['Year', false],
              ['Months', true],
              ['Medicine CPI', true],
              ['Price Rise', true],
              ['Price Level vs 2021', true],
              ['₱1.00M (2021) Equals', true],
            ]
        for (const [label, isNum] of cols) {
          const th = document.createElement('th')
          th.scope = 'col'
          th.textContent = label
          th.classList.toggle('num', isNum)
          head.append(th)
        }

        const tbody = tb.createTBody()
        for (const r of rows) {
          const tr = tbody.insertRow()
          if (r.isPartial) tr.classList.add('is-ytd')

          if (hasSales) {
            const yrTd = tr.insertCell()
            const yrSpan = el('span', 'gic-yr-cell', String(r.year))
            if (r.isPartial && r.salesMonths !== null) {
              yrSpan.append(el('span', 'gic-ytd-tag', `YTD ${r.salesMonths}m`))
            }
            yrTd.append(yrSpan)

            const cpiTd = tr.insertCell()
            cpiTd.className = 'num gic-val-cpi'
            cpiTd.textContent = fmtSignedPct(r.cpiYoy)

            const nomTd = tr.insertCell()
            nomTd.className = 'num gic-val-nom'
            nomTd.textContent = r.nom !== null ? fmtPesoM(r.nom) : '–'

            const realTd = tr.insertCell()
            realTd.className = 'num gic-val-real'
            realTd.textContent = r.real !== null ? fmtPesoM(r.real) : '–'

            const yoyTd = tr.insertCell()
            yoyTd.className = 'num'
            if (r.isPartial) {
              yoyTd.append(el('span', 'gic-delta muted', 'Partial year'))
            } else if (r.isBaseYear || r.realYoy === null) {
              yoyTd.append(el('span', 'gic-delta muted', r.isBaseYear ? 'Base year' : '–'))
            } else {
              const cls = r.realYoy >= 0 ? 'gic-delta up' : 'gic-delta down'
              yoyTd.append(el('span', cls, fmtSignedPct(r.realYoy)))
            }
          } else {
            const yrTd = tr.insertCell()
            const yrSpan = el('span', 'gic-yr-cell', String(r.year))
            if (r.isPartial) yrSpan.append(el('span', 'gic-ytd-tag', `${r.cpiMonths}m`))
            yrTd.append(yrSpan)

            const vals: Array<[string, string]> = [
              [String(r.cpiMonths), 'num gic-val-cpi'],
              [r.avgCpi.toFixed(1), 'num gic-val-cpi'],
              [fmtSignedPct(r.cpiYoy), 'num gic-val-cpi'],
              [r.deflator !== null ? `${r.deflator.toFixed(2)}×` : '–', 'num gic-val-nom'],
              [r.deflator !== null ? `₱${r.deflator.toFixed(2)}M` : '–', 'num gic-val-real'],
            ]
            for (const [text, cls] of vals) {
              const td = tr.insertCell()
              td.className = cls
              td.textContent = text
            }
          }
        }

        // 4. Footer & Technical Audit Disclosure
        const partialRow = rows.find((r) => r.isPartial)
        const partialNote = partialRow
          ? `Partial ${partialRow.year} YTD is not compared to full years`
          : 'Full-year comparisons use constant 2021 pesos'
        q('gicFooterText').textContent = `Source: PSA OpenSTAT Medicines CPI (${minYr}–${maxYr}) · ${partialNote} · Gold sales & forecasts unchanged.`

        q('gicTechNote').textContent = `PSA OpenSTAT Medicines CPI (COICOP 06.1.1, 2018=100 · ${d.source.psa_cpi_period} · SHA-256 ${d.source.cpi_sha256.slice(0, 12)}…). Real (2021 ₱) = recorded net sales ÷ CALABARZON Medicines CPI deflator. External diagnostic benchmark only; Gold sales and forecasts are unchanged.`

        const techTable = q<HTMLTableElement>('gicTechTable')
        techTable.replaceChildren()
        const tHead = techTable.createTHead().insertRow()
        const techCols: Array<[string, boolean]> = [
          ['Year', false],
          ['CPI mo', true],
          ['Medicine CPI', true],
          ['CPI YoY', true],
          ['Deflator vs 2021', true],
          ...(hasSales ? ([['Nominal vs Real YoY', true]] as Array<[string, boolean]>) : []),
        ]
        for (const [label, isNum] of techCols) {
          const th = document.createElement('th')
          th.scope = 'col'
          th.textContent = label
          th.classList.toggle('num', isNum)
          tHead.append(th)
        }
        const tBody = techTable.createTBody()
        for (const r of rows) {
          const tr = tBody.insertRow()
          const yoyPair = r.isPartial
            ? `YTD (${r.salesMonths ?? r.cpiMonths} mo)`
            : r.nomYoy !== null && r.realYoy !== null
              ? `${fmtSignedPct(r.nomYoy)} / ${fmtSignedPct(r.realYoy)}`
              : '–'
          const vals = [
            String(r.year),
            String(r.cpiMonths),
            r.avgCpi.toFixed(1),
            fmtSignedPct(r.cpiYoy),
            r.deflator !== null ? `${r.deflator.toFixed(2)}×` : '–',
            ...(hasSales ? [yoyPair] : []),
          ]
          vals.forEach((val, idx) => {
            const td = tr.insertCell()
            td.textContent = val
            td.classList.toggle('num', idx > 0)
          })
        }

        status.hidden = true
        q('gicBody').hidden = false
        loaded = true
      })
      .catch(() => {
        if (!disposed && !controller.signal.aborted) {
          status.dataset.state = 'error'
          status.textContent = 'Official medicine inflation benchmark is unavailable. No substitute values are used.'
          status.hidden = false
          q('gicBody').hidden = true
        }
      })
      .finally(() => { loading = false })
  }

  const isVisible = () =>
    (!revenuePage || revenuePage.classList.contains('active')) && growth.hidden === false

  const maybeLoad = () => {
    if (!loaded && !loading && isVisible()) load()
  }

  const observer = new MutationObserver(maybeLoad)
  observer.observe(growth, { attributes: true, attributeFilter: ['hidden', 'class'] })
  if (revenuePage) observer.observe(revenuePage, { attributes: true, attributeFilter: ['class', 'hidden'] })
  maybeLoad()

  return () => {
    disposed = true
    observer.disconnect()
    controller.abort()
    section.remove()
  }
}
