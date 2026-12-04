/**
 * Sliding pill indicator and directional panel entrance animations for
 * MedShield's segmented task tabs and segmented pill controls.
 *
 * Uses a GPU-composited `<span class="ms-tab-indicator">` inside each
 * `[role="tablist"]` (and supported segmented toggle groups) so switching tabs
 * glides smoothly from the previous tab to the next instead of snapping.
 */

const TABLIST_SELECTOR = '[role="tablist"]'
const SEGMENTED_GROUP_SELECTOR = '.ovm-seg, .forecast-outlook-nav'
const ANIMATED_CLASS = 'ms-tab-animated'
const INDICATOR_CLASS = 'ms-tab-indicator'
const ENTER_FORWARD_CLASS = 'ms-tab-enter-forward'
const ENTER_BACKWARD_CLASS = 'ms-tab-enter-backward'
const SLIDE_DURATION_MS = 320

interface TrackedControl {
  dispose: () => void
  sync: (animate: boolean) => void
}

interface BoxGeometry {
  left: number
  top: number
  width: number
  height: number
}

function prefersReducedMotion(): boolean {
  try {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

function getButtons(container: HTMLElement, mode: 'tablist' | 'group'): HTMLButtonElement[] {
  const selector = mode === 'tablist' ? ':scope > button[role="tab"]' : ':scope > button'
  return Array.from(container.querySelectorAll<HTMLButtonElement>(selector))
}

function getActiveIndex(buttons: HTMLButtonElement[], mode: 'tablist' | 'group'): number {
  const attr = mode === 'tablist' ? 'aria-selected' : 'aria-pressed'
  return buttons.findIndex((button) => button.getAttribute(attr) === 'true')
}

function getControlledPanels(
  root: HTMLElement,
  container: HTMLElement,
  activeButton: HTMLButtonElement,
): HTMLElement[] {
  const controlsId = activeButton.getAttribute('aria-controls')
  if (controlsId) {
    const target = root.querySelector<HTMLElement>(`#${CSS.escape(controlsId)}`)
    if (target && !target.hidden) return [target]
  }

  // Overview tabs toggle visibility via #page-overview[data-overview-tab="..."] rather than aria-controls.
  if (container.classList.contains('overview-task-tabs')) {
    const page = container.closest<HTMLElement>('#page-overview')
    if (page) {
      return Array.from(page.children).filter((child): child is HTMLElement => {
        if (!(child instanceof HTMLElement)) return false
        if (child === container) return false
        if (
          child.classList.contains('dashboard-page-toolbar') ||
          child.classList.contains('analytics-output-hub')
        ) {
          return false
        }
        return child.offsetParent !== null && !child.hidden
      })
    }
  }

  return []
}

function animatePanelEntrance(
  panels: HTMLElement[],
  direction: 'forward' | 'backward',
  timers: Set<number>,
) {
  if (prefersReducedMotion() || panels.length === 0) return
  const enterClass = direction === 'forward' ? ENTER_FORWARD_CLASS : ENTER_BACKWARD_CLASS

  for (const panel of panels) {
    panel.classList.remove(ENTER_FORWARD_CLASS, ENTER_BACKWARD_CLASS)
    // Restart animation cleanly if user clicks rapidly between tabs.
    void panel.offsetWidth
    panel.classList.add(enterClass)

    const cleanup = () => {
      panel.classList.remove(ENTER_FORWARD_CLASS, ENTER_BACKWARD_CLASS)
      panel.removeEventListener('animationend', onEnd)
      window.clearTimeout(fallbackTimer)
      timers.delete(fallbackTimer)
    }
    const onEnd = (event: AnimationEvent) => {
      if (event.target === panel) cleanup()
    }
    panel.addEventListener('animationend', onEnd)
    const fallbackTimer = window.setTimeout(cleanup, 360)
    timers.add(fallbackTimer)
  }
}

function attachControl(
  root: HTMLElement,
  container: HTMLElement,
  mode: 'tablist' | 'group',
): TrackedControl {
  const indicator = document.createElement('span')
  indicator.className = INDICATOR_CLASS
  indicator.setAttribute('aria-hidden', 'true')
  container.prepend(indicator)

  let positioned = false
  let lastActiveIndex = -1
  let lastRect: BoxGeometry | null = null
  let lastAnimatedAt = 0
  let rafId = 0
  const timers = new Set<number>()

  const applyGeometry = (button: HTMLButtonElement, animate: boolean) => {
    if (!indicator.isConnected) container.prepend(indicator)

    const left = button.offsetLeft
    const top = button.offsetTop
    const width = button.offsetWidth
    const height = button.offsetHeight

    if (width <= 0 || height <= 0) {
      positioned = false
      lastRect = null
      container.classList.remove(ANIMATED_CLASS)
      return
    }

    // Skip redundant layout syncs (e.g., synthetic resize events dispatched by Chart.js panels)
    // so an in-flight sliding transition is never interrupted or cancelled.
    if (
      !animate &&
      positioned &&
      lastRect &&
      lastRect.left === left &&
      lastRect.top === top &&
      lastRect.width === width &&
      lastRect.height === height
    ) {
      return
    }

    // If a scrollbar appeared/disappeared mid-slide, keep the transition active while adjusting width.
    const inFlightSlide = positioned && performance.now() - lastAnimatedAt < SLIDE_DURATION_MS
    const shouldAnimate = (animate || inFlightSlide) && positioned && !prefersReducedMotion()

    if (!shouldAnimate) {
      indicator.style.transition = 'none'
    } else {
      indicator.style.transition = ''
      if (animate) lastAnimatedAt = performance.now()
    }

    indicator.style.width = `${width}px`
    indicator.style.height = `${height}px`
    indicator.style.transform = `translate3d(${left}px, ${top}px, 0)`
    container.classList.add(ANIMATED_CLASS)
    positioned = true
    lastRect = { left, top, width, height }

    if (!shouldAnimate) {
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        indicator.style.transition = ''
      })
    }
  }

  const sync = (animate: boolean) => {
    const buttons = getButtons(container, mode)
    const activeIndex = getActiveIndex(buttons, mode)
    if (activeIndex < 0) {
      positioned = false
      lastRect = null
      container.classList.remove(ANIMATED_CLASS)
      return
    }

    const activeButton = buttons[activeIndex]
    const indexChanged = lastActiveIndex >= 0 && lastActiveIndex !== activeIndex
    const direction: 'forward' | 'backward' = activeIndex > lastActiveIndex ? 'forward' : 'backward'
    const wasPositioned = positioned

    applyGeometry(activeButton, animate && indexChanged)
    lastActiveIndex = activeIndex

    if (mode === 'tablist' && animate && indexChanged && wasPositioned) {
      const panels = getControlledPanels(root, container, activeButton)
      animatePanelEntrance(panels, direction, timers)
    }
  }

  const attrName = mode === 'tablist' ? 'aria-selected' : 'aria-pressed'
  const attrObserver = new MutationObserver(() => {
    sync(true)
  })
  attrObserver.observe(container, {
    attributes: true,
    attributeFilter: [attrName],
    subtree: true,
    childList: true,
  })

  let resizeObserver: ResizeObserver | null = null
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      sync(false)
    })
    resizeObserver.observe(container)
  }

  sync(false)

  return {
    sync,
    dispose: () => {
      cancelAnimationFrame(rafId)
      for (const timer of timers) window.clearTimeout(timer)
      timers.clear()
      attrObserver.disconnect()
      resizeObserver?.disconnect()
      container.classList.remove(ANIMATED_CLASS)
      indicator.remove()
    },
  }
}

export function installTabAnimations(root: HTMLElement): () => void {
  const tracked = new Map<HTMLElement, TrackedControl>()

  const scan = () => {
    for (const el of root.querySelectorAll<HTMLElement>(TABLIST_SELECTOR)) {
      if (!tracked.has(el)) {
        tracked.set(el, attachControl(root, el, 'tablist'))
      }
    }
    for (const el of root.querySelectorAll<HTMLElement>(SEGMENTED_GROUP_SELECTOR)) {
      if (!tracked.has(el)) {
        tracked.set(el, attachControl(root, el, 'group'))
      }
    }
    // Prune disconnected elements
    for (const [el, control] of tracked.entries()) {
      if (!el.isConnected) {
        control.dispose()
        tracked.delete(el)
      }
    }
  }

  // Ignore synthetic `window.dispatchEvent(new Event('resize'))` calls fired by
  // Chart.js workspace tab switchers; ResizeObserver handles real layout changes.
  const onWindowResize = (event: Event) => {
    if (!event.isTrusted) return
    for (const control of tracked.values()) control.sync(false)
  }

  // Catch any tablists or segmented controls mounted lazily after initial setup.
  const domObserver = new MutationObserver(() => {
    scan()
  })
  domObserver.observe(root, { childList: true, subtree: true })
  window.addEventListener('resize', onWindowResize)

  scan()

  return () => {
    domObserver.disconnect()
    window.removeEventListener('resize', onWindowResize)
    for (const control of tracked.values()) control.dispose()
    tracked.clear()
  }
}
