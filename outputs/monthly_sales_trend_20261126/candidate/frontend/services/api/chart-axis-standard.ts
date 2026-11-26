import type {Chart, Plugin} from 'chart.js'

/**
 * Shared axis standard for every Cartesian chart (line, bar, area, scatter, combinations):
 * dark-slate axis lines and tick marks above light gridlines, a distinct zero line on signed
 * value axes, axis titles and units where they can be read from the chart itself, and fewer
 * ticks on narrow charts. Pie, donut and radar charts have no x/y scales and are untouched.
 * Data, chart types, labels, tooltips and gaps are never changed.
 */
export const AXIS_COLOR = '#334155'
export const ZERO_COLOR = '#475569'
const NARROW_PX = 520

type AnyScale = Record<string, any>

const compactPeso = (value: number) => {
  const abs = Math.abs(value), sign = value < 0 ? '−' : ''
  const short = abs >= 1e9 ? `${+(abs / 1e9).toFixed(1)}B` : abs >= 1e6 ? `${+(abs / 1e6).toFixed(1)}M` : abs >= 1e3 ? `${+(abs / 1e3).toFixed(1)}K` : `${+abs.toFixed(0)}`
  return `${sign}₱${short}`
}

/** What a category axis measures, judged from its labels. Unknown label shapes get no title. */
export function categoryTitle(labels: unknown[]): string | null {
  const text = labels.map(String).filter(Boolean)
  if (!text.length) return null
  const all = (pattern: RegExp) => text.every(label => pattern.test(label))
  if (all(/^\d{4}-\d{2}-\d{2}/)) return 'Date'
  if (all(/^\d{4}-\d{2}$/) || all(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\b/)) return 'Month'
  if (all(/^\d{4}(?!-)(\b|\s|$)/)) return 'Year'
  if (all(/^(Q[1-4]\s*\d{4}|\d{4}\s*Q[1-4])/)) return 'Quarter'
  return null
}

/** A value-axis title taken from the datasets on that axis when they all share one label with a unit, e.g. "Net sales (₱)". */
export function valueTitle(chart: Chart, axisId: string, indexAxis: string): string | null {
  const key = indexAxis === 'y' ? 'xAxisID' : 'yAxisID'
  const fallback = indexAxis === 'y' ? 'x' : 'y'
  const labels = new Set(chart.data.datasets
    .filter(dataset => !(dataset as AnyScale).hidden && ((dataset as AnyScale)[key] ?? fallback) === axisId)
    .map(dataset => String(dataset.label ?? '').trim()))
  if (labels.size !== 1) return null
  const [label] = [...labels]
  return /\((₱|%|units?|[a-z ]+)\)$/i.test(label) ? label : null
}

function tickFormatter(title: string) {
  if (/₱/.test(title)) return (value: number | string) => compactPeso(Number(value))
  if (/%/.test(title)) return (value: number | string) => `${+Number(value).toFixed(1)}%`
  if (/\bunits?\b/i.test(title)) return (value: number | string) => `${Number(value).toLocaleString('en-PH')}${Math.abs(Number(value)) === 1 ? ' unit' : ' units'}`
  return null
}

function standardize(chart: Chart) {
  const options = chart.config.options as AnyScale | undefined
  const scales = options?.scales as Record<string, AnyScale> | undefined
  if (!scales) return
  const indexAxis = options?.indexAxis === 'y' ? 'y' : 'x'
  // Judge by screen width: half-width desktop cards keep their full labels.
  const narrow = (typeof window === 'undefined' ? chart.width : window.innerWidth) < NARROW_PX
  for (const [id, scale] of Object.entries(scales)) {
    if (!scale || scale.display === false) continue
    const type = String(scale.type ?? (id.startsWith('r') ? 'radialLinear' : ''))
    if (type === 'radialLinear') continue
    const axis = scale.axis ?? (id.startsWith('y') ? 'y' : id.startsWith('x') ? 'x' : scale.position === 'left' || scale.position === 'right' ? 'y' : 'x')
    scale.border = {...scale.border, display: true, color: AXIS_COLOR, width: 1.25}
    scale.grid = {...scale.grid, drawTicks: true, tickColor: AXIS_COLOR, tickLength: scale.grid?.tickLength ?? 5}
    scale.ticks = {...scale.ticks, color: scale.ticks?.color ?? '#3f5466'}
    const categorical = axis === indexAxis
    if (!scale.title?.text) {
      const text = categorical ? categoryTitle(chart.data.labels ?? []) : valueTitle(chart, id, indexAxis)
      if (text) scale.title = {...scale.title, display: true, text}
    } else if (scale.title.display === false && scale.title.text) scale.title = {...scale.title, display: true}
    if (scale.title?.display) scale.title = {...scale.title, color: scale.title.color ?? AXIS_COLOR, font: {weight: 600, size: 12, ...scale.title.font}}
    if (!categorical && !scale.ticks.callback && scale.title?.text) {
      const format = tickFormatter(String(scale.title.text))
      if (format) scale.ticks.callback = format
    }
    // Narrow charts get fewer labels; an existing smaller limit is kept.
    const base = scale.ticks.__msBaseLimit ?? scale.ticks.maxTicksLimit ?? (categorical ? 12 : 8)
    Object.defineProperty(scale.ticks, '__msBaseLimit', {value: base, enumerable: false, configurable: true, writable: true})
    // A fixed step already sets round values (and keeps ₱0), so a limit would only distort it.
    if (scale.ticks.stepSize == null && (scale.ticks.autoSkip !== false || !categorical)) scale.ticks.maxTicksLimit = narrow ? Math.min(base, 5) : base
  }
}

/** Zero reference drawn across the plot whenever a value axis spans negative and positive values. */
function drawZero(chart: Chart) {
  const {ctx, chartArea, scales} = chart
  if (!chartArea) return
  for (const scale of Object.values(scales) as AnyScale[]) {
    if (scale.type === 'radialLinear' || typeof scale.getPixelForValue !== 'function' || !(scale.min < 0 && scale.max > 0)) continue
    if (scale.options?.type !== 'linear' && scale.type !== 'linear') continue
    const pixel = scale.getPixelForValue(0)
    ctx.save()
    ctx.strokeStyle = ZERO_COLOR; ctx.lineWidth = 1.5; ctx.setLineDash([])
    ctx.beginPath()
    if (scale.isHorizontal()) { ctx.moveTo(pixel, chartArea.top); ctx.lineTo(pixel, chartArea.bottom) }
    else { ctx.moveTo(chartArea.left, pixel); ctx.lineTo(chartArea.right, pixel) }
    ctx.stroke(); ctx.restore()
  }
}

export const chartAxisStandard: Plugin = {
  id: 'medshieldAxisStandard',
  beforeUpdate: chart => standardize(chart),
  beforeDatasetsDraw: chart => drawZero(chart),
}
