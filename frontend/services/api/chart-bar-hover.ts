import type { Chart, Plugin } from 'chart.js'

interface BarElementLike {
  horizontal?: boolean
  x: number
  y: number
  base: number
  width: number
  height: number
  draw: (ctx: CanvasRenderingContext2D) => void
}

function prefersReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

function getHoveredBars(chart: Chart): Array<{ element: BarElementLike }> {
  const active = chart.getActiveElements?.() ?? []
  const bars: Array<{ element: BarElementLike }> = []
  for (const item of active) {
    const meta = chart.getDatasetMeta(item.datasetIndex)
    if (!meta || meta.type !== 'bar' || meta.hidden) continue
    const el = item.element as unknown as BarElementLike | undefined
    if (el && typeof el.draw === 'function') {
      bars.push({ element: el })
    }
  }
  return bars
}

/**
 * Global Chart.js plugin: when hovering any bar in a bar/stacked-bar chart,
 * gently dims non-hovered bars and pops the hovered bar outward with a subtle
 * depth shadow (matching MedShield's donut hover interaction).
 */
export const chartBarHover: Plugin = {
  id: 'medshieldBarHover',

  afterEvent(chart) {
    const canvas = chart.canvas
    if (!canvas) return
    const hovered = getHoveredBars(chart)
    canvas.style.cursor = hovered.length > 0 ? 'pointer' : ''
  },

  beforeDatasetsDraw(chart) {
    const hovered = getHoveredBars(chart)
    if (hovered.length === 0) return
    const ctx = chart.ctx
    ctx.save()
    ctx.globalAlpha = 0.42
  },

  afterDatasetsDraw(chart) {
    const hovered = getHoveredBars(chart)
    if (hovered.length === 0) return
    const ctx = chart.ctx
    // Balance the ctx.save() from beforeDatasetsDraw
    ctx.restore()

    const reduced = prefersReducedMotion()
    for (const { element } of hovered) {
      const isHorizontal = Boolean(element.horizontal)
      const cx = isHorizontal ? (element.x + element.base) / 2 : element.x
      const cy = isHorizontal ? element.y : (element.y + element.base) / 2
      const sx = reduced ? 1 : isHorizontal ? 1.018 : 1.12
      const sy = reduced ? 1 : isHorizontal ? 1.18 : 1.018

      ctx.save()
      ctx.globalAlpha = 1
      if (!reduced) {
        ctx.shadowColor = 'rgba(15, 42, 68, 0.24)'
        ctx.shadowBlur = 10
        ctx.shadowOffsetX = 0
        ctx.shadowOffsetY = 3
        if (Number.isFinite(cx) && Number.isFinite(cy)) {
          ctx.translate(cx, cy)
          ctx.scale(sx, sy)
          ctx.translate(-cx, -cy)
        }
      }
      element.draw(ctx)
      ctx.restore()
    }
  },
}
