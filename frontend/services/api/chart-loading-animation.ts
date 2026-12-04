/**
 * Navy Pulse Bars loading animation for MedShield charts and analytical panels.
 *
 * 1. For Chart.js canvas containers (`.chart-wrap`, `.forecast-chart-wrap`,
 *    `.ovm-chart-wrap`, etc.), displays centered Navy Pulse Bars while a
 *    visible canvas has no Chart.js instance yet, then fades the chart in
 *    smoothly once rendered.
 * 2. For panel loading states (`[data-loading="true"]`, `[aria-busy="true"]`
 *    on chart/analytics panels, or `[role="status"]` loading text), prepends
 *    compact Navy Pulse Bars without altering the existing status text.
 *
 * Never obscures explicit unavailable, error, or empty states.
 */

const CANVAS_WRAP_SELECTOR = '.chart-wrap, .forecast-chart-wrap, .ovm-chart-wrap'
const KPI_VALUE_SELECTOR =
  '.pp-kpi > dd:not(.pp-note), .kpi-value, .ovm-kpi-value, .ovm-kpi-val, .ps-metric-val, .commercial-metrics dd, .pp-study-val'
const LOADER_CLASS = 'ms-chart-loader'
const INLINE_LOADER_CLASS = 'ms-chart-loader-inline'
const KPI_LOADER_CLASS = 'ms-kpi-loader'
const HOST_CLASS = 'ms-chart-loading-host'
const REVEAL_CLASS = 'ms-chart-reveal'
const KPI_REVEAL_CLASS = 'ms-kpi-reveal'
const UNAVAILABLE_PATTERN = /\b(unavailable|failed|error|no data|no records|not available|unable to load|cannot load)\b/i
const LOADING_TEXT_PATTERN = /^\s*loading\b/i
const POLL_INTERVAL_MS = 180

type ChartLookup = {
  getChart?: (canvas: HTMLCanvasElement) => unknown
}

function getChartInstance(canvas: HTMLCanvasElement): unknown {
  const ChartCtor = (window as unknown as { Chart?: ChartLookup }).Chart
  try {
    return ChartCtor?.getChart?.(canvas) ?? null
  } catch {
    return null
  }
}

function prefersReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

function createPulseBarsMarkup(label?: string): string {
  const bars = `
    <span class="ms-chart-loader-bars" aria-hidden="true">
      <span class="ms-chart-loader-bar"></span>
      <span class="ms-chart-loader-bar"></span>
      <span class="ms-chart-loader-bar"></span>
      <span class="ms-chart-loader-bar"></span>
      <span class="ms-chart-loader-bar"></span>
    </span>`
  return label ? `${bars}<span class="ms-chart-loader-label">${label}</span>` : bars
}

function cardShowsUnavailableOrEmpty(wrap: HTMLElement): boolean {
  const card = wrap.closest<HTMLElement>('.chart-card, .pp-card, section, article') ?? wrap.parentElement
  if (!card) return false

  const blockers = card.querySelectorAll<HTMLElement>(
    '[role="alert"], .chart-empty, .empty-state, .unavailable-state, [data-chart-empty], [data-unavailable]',
  )
  for (const el of blockers) {
    if (!el.hidden && el.offsetParent !== null && (el.textContent?.trim().length ?? 0) > 0) {
      return true
    }
  }

  const statuses = card.querySelectorAll<HTMLElement>('[role="status"], .chart-status, .forecast-error, .cf-status')
  for (const el of statuses) {
    if (!el.hidden && el.offsetParent !== null && UNAVAILABLE_PATTERN.test(el.textContent ?? '')) {
      return true
    }
  }

  return false
}

function triggerReveal(target: HTMLElement, timers: Set<number>, className = REVEAL_CLASS) {
  if (prefersReducedMotion()) return
  target.classList.remove(className)
  void target.offsetWidth
  target.classList.add(className)
  const cleanup = () => {
    target.classList.remove(className)
    target.removeEventListener('animationend', onEnd)
    window.clearTimeout(timer)
    timers.delete(timer)
  }
  const onEnd = (event: AnimationEvent) => {
    if (event.target === target) cleanup()
  }
  target.addEventListener('animationend', onEnd)
  const timer = window.setTimeout(cleanup, 360)
  timers.add(timer)
}

function isStatusElementLoading(el: HTMLElement): boolean {
  if (el.hidden || el.offsetParent === null) return false
  if (el.closest('.dashboard-loading-overlay, .sidebar, .topbar, .analytics-output-hub')) return false
  if (el.dataset.loading === 'true') return true
  const text = el.textContent ?? ''
  if (text.length > 90) return false
  return LOADING_TEXT_PATTERN.test(text) && !UNAVAILABLE_PATTERN.test(text)
}

export function installChartLoadingAnimations(root: HTMLElement): () => void {
  const activeCanvasLoaders = new Map<HTMLElement, HTMLDivElement>()
  const activeInlineLoaders = new Map<HTMLElement, HTMLSpanElement>()
  const activeKpiLoaders = new Map<HTMLElement, HTMLSpanElement>()
  const revealTimers = new Set<number>()
  let pollTimer: number | null = null
  let rafSync = 0
  let disposed = false

  const removeCanvasLoader = (wrap: HTMLElement, revealCanvas: boolean) => {
    const overlay = activeCanvasLoaders.get(wrap)
    if (!overlay) return
    overlay.remove()
    wrap.classList.remove(HOST_CLASS)
    activeCanvasLoaders.delete(wrap)
    if (revealCanvas) {
      const canvas = wrap.querySelector<HTMLCanvasElement>('canvas')
      if (canvas) triggerReveal(canvas, revealTimers)
    }
  }

  const removeInlineLoader = (statusEl: HTMLElement) => {
    const badge = activeInlineLoaders.get(statusEl)
    if (!badge) return
    badge.remove()
    activeInlineLoaders.delete(statusEl)
  }

  const removeKpiLoader = (kpiEl: HTMLElement, revealValue: boolean) => {
    const badge = activeKpiLoaders.get(kpiEl)
    if (!badge) return
    badge.remove()
    kpiEl.classList.remove('ms-kpi-is-loading')
    activeKpiLoaders.delete(kpiEl)
    if (revealValue) triggerReveal(kpiEl, revealTimers, KPI_REVEAL_CLASS)
  }

  const syncAll = () => {
    if (disposed) return
    const sourceUnavailable = root.dataset.sourceState === 'unavailable'

    // 1. Canvas chart containers
    const wraps = root.querySelectorAll<HTMLElement>(CANVAS_WRAP_SELECTOR)
    const seenWraps = new Set<HTMLElement>()

    for (const wrap of wraps) {
      seenWraps.add(wrap)
      const canvas = wrap.querySelector<HTMLCanvasElement>('canvas')
      if (!canvas) {
        removeCanvasLoader(wrap, false)
        continue
      }

      const hasChart = Boolean(getChartInstance(canvas))
      const visible = !wrap.hidden && wrap.offsetParent !== null && wrap.offsetHeight >= 60
      const blocked = sourceUnavailable || cardShowsUnavailableOrEmpty(wrap)

      if (hasChart) {
        removeCanvasLoader(wrap, true)
      } else if (!visible || blocked) {
        removeCanvasLoader(wrap, false)
      } else if (!activeCanvasLoaders.has(wrap)) {
        const overlay = document.createElement('div')
        overlay.className = LOADER_CLASS
        overlay.setAttribute('aria-hidden', 'true')
        overlay.innerHTML = createPulseBarsMarkup('Loading chart…')
        wrap.classList.add(HOST_CLASS)
        wrap.append(overlay)
        activeCanvasLoaders.set(wrap, overlay)
      }
    }

    for (const wrap of Array.from(activeCanvasLoaders.keys())) {
      if (!wrap.isConnected || !seenWraps.has(wrap)) {
        removeCanvasLoader(wrap, false)
      }
    }

    // 2. Inline status / panel loading messages (non-canvas SVG & Gold panels)
    const statusNodes = root.querySelectorAll<HTMLElement>(
      '[data-loading="true"], [role="status"], .cf-status, .forecast-error',
    )
    const seenStatuses = new Set<HTMLElement>()

    for (const el of statusNodes) {
      seenStatuses.add(el)
      if (sourceUnavailable || !isStatusElementLoading(el)) {
        removeInlineLoader(el)
        continue
      }
      if (!activeInlineLoaders.has(el)) {
        const badge = document.createElement('span')
        badge.className = INLINE_LOADER_CLASS
        badge.setAttribute('aria-hidden', 'true')
        badge.innerHTML = createPulseBarsMarkup()
        el.prepend(badge)
        activeInlineLoaders.set(el, badge)
      } else {
        const badge = activeInlineLoaders.get(el)!
        if (!badge.isConnected) el.prepend(badge)
      }
    }

    for (const el of Array.from(activeInlineLoaders.keys())) {
      if (!el.isConnected || !seenStatuses.has(el)) {
        removeInlineLoader(el)
      }
    }

    // 3. KPI stat tile values (Option 2: Mini Navy Pulse Bars + reveal when real value arrives)
    const kpiNodes = root.querySelectorAll<HTMLElement>(KPI_VALUE_SELECTOR)
    const seenKpis = new Set<HTMLElement>()

    for (const el of kpiNodes) {
      seenKpis.add(el)
      const text = (el.textContent ?? '').trim()
      const visible = !el.hidden && el.offsetParent !== null
      const isLoadingValue = !sourceUnavailable && visible && LOADING_TEXT_PATTERN.test(text)

      if (isLoadingValue) {
        if (!activeKpiLoaders.has(el)) {
          const badge = document.createElement('span')
          badge.className = KPI_LOADER_CLASS
          badge.setAttribute('aria-hidden', 'true')
          badge.innerHTML = createPulseBarsMarkup()
          el.classList.add('ms-kpi-is-loading')
          el.prepend(badge)
          activeKpiLoaders.set(el, badge)
        } else {
          const badge = activeKpiLoaders.get(el)!
          if (!badge.isConnected) el.prepend(badge)
        }
      } else if (activeKpiLoaders.has(el)) {
        const hasRealValue = Boolean(text) && !UNAVAILABLE_PATTERN.test(text) && !LOADING_TEXT_PATTERN.test(text)
        removeKpiLoader(el, hasRealValue)
      }
    }

    for (const el of Array.from(activeKpiLoaders.keys())) {
      if (!el.isConnected || !seenKpis.has(el)) {
        removeKpiLoader(el, false)
      }
    }

    // Keep lightweight polling active ONLY while at least one canvas loader is waiting on Chart.js
    if (activeCanvasLoaders.size > 0 && pollTimer === null) {
      pollTimer = window.setInterval(syncAll, POLL_INTERVAL_MS)
    } else if (activeCanvasLoaders.size === 0 && pollTimer !== null) {
      window.clearInterval(pollTimer)
      pollTimer = null
    }
  }

  const scheduleSync = () => {
    if (disposed || rafSync) return
    rafSync = requestAnimationFrame(() => {
      rafSync = 0
      syncAll()
    })
  }

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (
        m.target instanceof HTMLElement &&
        (m.target.classList.contains(LOADER_CLASS) ||
          m.target.classList.contains(INLINE_LOADER_CLASS) ||
          m.target.classList.contains(KPI_LOADER_CLASS))
      ) {
        continue
      }
      scheduleSync()
      return
    }
  })

  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['hidden', 'class', 'data-loading', 'aria-busy', 'data-source-state', 'style'],
  })

  root.addEventListener('medshield:source-ready', scheduleSync)
  root.addEventListener('medshield:source-error', scheduleSync)
  root.addEventListener('medshield:sales-output-change', scheduleSync)
  window.addEventListener('medshield:overview-tab', scheduleSync)

  syncAll()

  return () => {
    disposed = true
    cancelAnimationFrame(rafSync)
    if (pollTimer !== null) {
      window.clearInterval(pollTimer)
      pollTimer = null
    }
    for (const timer of revealTimers) window.clearTimeout(timer)
    revealTimers.clear()
    observer.disconnect()
    root.removeEventListener('medshield:source-ready', scheduleSync)
    root.removeEventListener('medshield:source-error', scheduleSync)
    root.removeEventListener('medshield:sales-output-change', scheduleSync)
    window.removeEventListener('medshield:overview-tab', scheduleSync)
    for (const wrap of Array.from(activeCanvasLoaders.keys())) removeCanvasLoader(wrap, false)
    for (const el of Array.from(activeInlineLoaders.keys())) removeInlineLoader(el)
    for (const el of Array.from(activeKpiLoaders.keys())) removeKpiLoader(el, false)
  }
}
