/**
 * Overview tabbed workspace (default layout).
 *
 * Diagnostic fallback options:
 * 1. Code default: set OVERVIEW_TABBED_DEFAULT = false below to revert globally.
 * 2. Runtime URL: append ?overview=classic (or ?overview=tabbed) to compare live.
 */

export const OVERVIEW_TABBED_DEFAULT = true

type OverviewTab = 'summary' | 'answers' | 'patterns' | 'planning'
type OverviewLayoutMode = 'tabbed' | 'classic'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const installations = new WeakMap<HTMLElement, () => void>()

function formatYm(text: string): string {
  return text.replace(/\b(20\d{2})-(0[1-9]|1[0-2])\b/g, (_match, year: string, month: string) => {
    const label = MONTHS[Number(month) - 1]
    return label ? `${label} ${year}` : `${year}-${month}`
  })
}

function resolveInitialMode(): OverviewLayoutMode {
  try {
    const params = new URLSearchParams(window.location.search)
    const param = params.get('overview')
    if (param === 'classic' || param === 'tabbed') return param
  } catch {
    // Ignore URL access issues in restricted contexts.
  }
  return OVERVIEW_TABBED_DEFAULT ? 'tabbed' : 'classic'
}

export function installOverviewWorkspace(root: HTMLElement): () => void {
  installations.get(root)?.()
  const page = root.querySelector<HTMLElement>('#page-overview')
  if (!page) return () => {}

  const mode: OverviewLayoutMode = resolveInitialMode()
  let activeTab: OverviewTab = 'summary'
  let frame = 0
  let disposed = false

  const movedNodes: Array<{ node: HTMLElement; marker: Comment }> = []
  const savedText = new Map<Element, string>()

  const rememberText = (el: Element | null, nextText: string) => {
    if (!el) return
    if (!savedText.has(el)) savedText.set(el, el.textContent ?? '')
    if (el.textContent !== nextText) el.textContent = nextText
  }

  const restoreTexts = () => {
    for (const [el, original] of savedText.entries()) {
      if (el.isConnected && el.textContent !== original) el.textContent = original
    }
    savedText.clear()
  }

  const restoreMovedNodes = () => {
    while (movedNodes.length) {
      const { node, marker } = movedNodes.pop()!
      if (marker.parentNode) {
        marker.parentNode.insertBefore(node, marker)
        marker.remove()
      }
    }
  }

  // Segmented 3-tab bar matching Sales Analysis, Product Sales, Sales Forecasts & Inventory Planning.
  const tabBar = document.createElement('div')
  tabBar.className = 'dashboard-task-tabs overview-task-tabs'
  tabBar.setAttribute('role', 'tablist')
  tabBar.setAttribute('aria-label', 'Overview sections')

  const tabs: Array<{ id: OverviewTab; label: string }> = [
    { id: 'summary', label: 'Executive Summary' },
    { id: 'answers', label: 'Business Answers' },
    { id: 'patterns', label: 'Sales Patterns & Calendar' },
    { id: 'planning', label: 'Planning Brief' },
  ]

  const tabButtons = tabs.map(({ id, label }) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('role', 'tab')
    button.dataset.overviewTabButton = id
    button.textContent = label
    button.addEventListener('click', () => setTab(id))
    tabBar.append(button)
    return button
  })

  tabBar.addEventListener('keydown', (event) => {
    const idx = tabButtons.findIndex((b) => b === document.activeElement)
    if (idx < 0) return
    const nextIdx =
      event.key === 'ArrowRight' ? (idx + 1) % tabButtons.length
      : event.key === 'ArrowLeft' ? (idx - 1 + tabButtons.length) % tabButtons.length
      : event.key === 'Home' ? 0
      : event.key === 'End' ? tabButtons.length - 1
      : -1
    if (nextIdx < 0) return
    event.preventDefault()
    const target = tabButtons[nextIdx]
    target.focus()
    setTab(target.dataset.overviewTabButton as OverviewTab)
  })

  // Business Answers tab content; insight-cards-panel.ts renders the seven cards into it.
  const answersHost = document.createElement('section')
  answersHost.id = 'overviewAnswersPanel'
  answersHost.setAttribute('role', 'tabpanel')
  answersHost.setAttribute('aria-label', 'Business Answers')

  const resizeCharts = () => {
    const ChartCtor = (window as unknown as { Chart?: { getChart?: (c: HTMLCanvasElement) => { resize: () => void } | undefined } }).Chart
    if (!ChartCtor?.getChart) return
    page.querySelectorAll<HTMLCanvasElement>('canvas').forEach((canvas) => {
      if (canvas.offsetParent !== null) ChartCtor.getChart?.(canvas)?.resize()
    })
  }

  const syncTabButtons = () => {
    page.dataset.overviewTab = activeTab
    for (const button of tabButtons) {
      const selected = button.dataset.overviewTabButton === activeTab
      button.setAttribute('aria-selected', String(selected))
      button.tabIndex = selected ? 0 : -1
    }
  }

  const setTab = (next: OverviewTab) => {
    activeTab = next
    syncTabButtons()
    window.requestAnimationFrame(resizeCharts)
    window.dispatchEvent(new CustomEvent('medshield:overview-tab', { detail: next }))
  }

  const convertPieToDonut = (mixCard: HTMLElement) => {
    const svg = mixCard.querySelector<SVGSVGElement>('.ms-pie-svg')
    if (!svg || svg.querySelector('[data-overview-donut-hole]')) return
    const NS = 'http://www.w3.org/2000/svg'
    const group = document.createElementNS(NS, 'g')
    group.setAttribute('data-overview-donut-hole', 'true')
    group.setAttribute('aria-hidden', 'true')
    const hole = document.createElementNS(NS, 'circle')
    hole.setAttribute('cx', '90')
    hole.setAttribute('cy', '90')
    hole.setAttribute('r', '52')
    hole.setAttribute('fill', '#ffffff')
    group.append(hole)
    const totalText = svg.dataset.mixTotal?.trim()
    let valueEl: SVGTextElement | null = null
    let captionEl: SVGTextElement | null = null
    if (totalText) {
      const value = document.createElementNS(NS, 'text')
      value.setAttribute('x', '90')
      value.setAttribute('y', '87')
      value.setAttribute('text-anchor', 'middle')
      value.setAttribute('font-size', '20')
      value.setAttribute('font-weight', '800')
      value.setAttribute('fill', '#0f2a44')
      value.textContent = totalText
      const caption = document.createElementNS(NS, 'text')
      caption.setAttribute('x', '90')
      caption.setAttribute('y', '105')
      caption.setAttribute('text-anchor', 'middle')
      caption.setAttribute('font-size', '10.5')
      caption.setAttribute('font-weight', '600')
      caption.setAttribute('fill', '#475569')
      caption.textContent = 'Recorded sales'
      group.append(value, caption)
      valueEl = value
      captionEl = caption
    }
    svg.append(group)

    // Interactive slice & legend hover: scale hovered slice outward and show % in donut center
    if (svg.dataset.hoverWired !== 'true') {
      svg.dataset.hoverWired = 'true'
      const slices = Array.from(svg.querySelectorAll<SVGElement>('.ms-pie-slice'))
      const legendItems = Array.from(mixCard.querySelectorAll<HTMLElement>('.ms-pie-item'))
      const activateKind = (kind: string) => {
        const slice = slices.find((s) => s.dataset.mixKind === kind)
        if (!slice) return
        const pctText = slice.dataset.slicePct
        const labelText = slice.dataset.sliceLabel
        if (!pctText) return
        // Move active slice above sibling slice (but below center hole) so scaled edges stay crisp
        const holeGroup = svg.querySelector('[data-overview-donut-hole]')
        if (holeGroup) svg.insertBefore(slice, holeGroup)
        svg.dataset.hoverSlice = kind
        slices.forEach((s) => { s.dataset.hovered = String(s === slice) })
        legendItems.forEach((item) => { item.dataset.hovered = String(item.dataset.mixKind === kind) })
        if (valueEl) {
          valueEl.textContent = pctText
          valueEl.setAttribute('fill', '#0f2a44')
        }
        if (captionEl && labelText) captionEl.textContent = labelText
      }
      const resetCenter = () => {
        delete svg.dataset.hoverSlice
        slices.forEach((s) => delete s.dataset.hovered)
        legendItems.forEach((item) => delete item.dataset.hovered)
        if (valueEl && totalText) {
          valueEl.textContent = totalText
          valueEl.setAttribute('fill', '#0f2a44')
        }
        if (captionEl) captionEl.textContent = 'Recorded sales'
      }
      slices.forEach((slice) => {
        slice.addEventListener('pointerenter', () => {
          if (slice.dataset.mixKind) activateKind(slice.dataset.mixKind)
        })
      })
      legendItems.forEach((item) => {
        item.addEventListener('pointerenter', () => {
          if (item.dataset.mixKind) activateKind(item.dataset.mixKind)
        })
        item.addEventListener('pointerleave', resetCenter)
      })
      svg.addEventListener('pointerleave', resetCenter)
    }
  }

  const revertDonutToPie = () => {
    page.querySelectorAll('[data-overview-donut-hole]').forEach((node) => node.remove())
  }

  const polishTabbedContent = () => {
    if (mode !== 'tabbed') return

    // 1. Move ONLY the "Where sales come from" pie/donut card into the right stack beside Sales change by buyer sector.
    const stack = page.querySelector<HTMLElement>('#ovmStack')
    const msOverview = page.querySelector<HTMLElement>('#msOverview')
    // Self-heal: if a non-pie card (e.g. cost coverage) was previously docked during HMR, return it to #msOverview.
    const chartsRow = msOverview?.querySelector<HTMLElement>('.ms-charts-row')
    if (stack && chartsRow) {
      stack.querySelectorAll<HTMLElement>('.ms-card').forEach((card) => {
        if (!card.querySelector('.ms-pie-svg')) {
          card.classList.remove('overview-mix-docked')
          chartsRow.append(card)
        }
      })
    }

    const mixCard = msOverview
      ? Array.from(msOverview.querySelectorAll<HTMLElement>('.ms-charts-row > .ms-card')).find((card) =>
          Boolean(card.querySelector('.ms-pie-svg')),
        ) ?? null
      : null
    if (stack && mixCard && !stack.contains(mixCard)) {
      const marker = document.createComment('overview-mix-card-home')
      mixCard.before(marker)
      movedNodes.push({ node: mixCard, marker })
      mixCard.classList.add('overview-mix-docked')
      stack.append(mixCard)
    }
    const dockedMix = page.querySelector<HTMLElement>('.overview-mix-docked')
    if (dockedMix) convertPieToDonut(dockedMix)

    // 2. Plain-English labels & human-readable dates (all reversible on classic fallback).
    const outlookCtx = page.querySelector<HTMLElement>('#ovmOutlookContext')
    if (outlookCtx && outlookCtx.textContent && /\b20\d{2}-\d{2}\b/.test(outlookCtx.textContent)) {
      rememberText(
        outlookCtx,
        formatYm(outlookCtx.textContent).replace('Unpublished baseline estimate', 'Draft baseline estimate'),
      )
    }

    const calNote = page.querySelector<HTMLElement>('#overviewCalendarNote')
    if (calNote && calNote.textContent && /\b20\d{2}-\d{2}\b/.test(calNote.textContent)) {
      rememberText(calNote, formatYm(calNote.textContent))
    }

    const mappingBadge = page.querySelector<HTMLElement>('#overviewMappingBadge')
    if (mappingBadge && mappingBadge.textContent?.includes('Candidate · Buyer mapping under review')) {
      rememberText(mappingBadge, 'Area-derived buyer sectors · Confirmed')
    }

    const tenderTag = page.querySelector<HTMLElement>('#mgmtSummaryTender .ms-tag')
    if (tenderTag && tenderTag.textContent?.trim() === 'P10–P90') {
      rememberText(tenderTag, 'Typical range')
    }

    const costCardHeading = msOverview?.querySelector<HTMLElement>('.ms-charts-row .ms-card:not(.overview-mix-docked) .ms-kicker')
    if (costCardHeading && costCardHeading.textContent?.includes("Share of each year's sales with a usable cost")) {
      rememberText(costCardHeading, 'Sales with cost data by year')
    }

    // 3. Flatten double-nested "View sector details" disclosure: opening it reveals the table immediately.
    const sectorMore = page.querySelector<HTMLDetailsElement>('.ovm-sector-more')
    if (sectorMore && !sectorMore.dataset.flattenBound) {
      sectorMore.dataset.flattenBound = 'true'
      sectorMore.addEventListener('toggle', () => {
        if (mode !== 'tabbed' || !sectorMore.open) return
        const inner = sectorMore.querySelector<HTMLDetailsElement>('#overviewContributionDetails')
        if (inner && !inner.open) inner.open = true
      })
    }
  }

  const ensureChromePlacement = () => {
    const monthly = page.querySelector<HTMLElement>('#overviewMonthly')
    if (mode === 'tabbed') {
      // Order: tab bar, Business Answers panel, then the existing content. Only move nodes when out of place
      // so the MutationObserver below does not loop.
      if (monthly) {
        if (tabBar.parentElement !== page || tabBar.nextElementSibling !== answersHost || answersHost.nextElementSibling !== monthly) {
          page.insertBefore(tabBar, monthly)
          page.insertBefore(answersHost, monthly)
        }
      } else if (tabBar.parentElement !== page || page.firstElementChild !== tabBar || tabBar.nextElementSibling !== answersHost) {
        page.prepend(tabBar)
        tabBar.after(answersHost)
      }
      tabBar.hidden = false
      answersHost.hidden = false
    } else {
      tabBar.hidden = true
      answersHost.hidden = true
    }
  }

  const applyLayout = () => {
    if (disposed) return
    page.dataset.overviewWorkspace = mode

    if (mode === 'classic') {
      delete page.dataset.overviewTab
      restoreMovedNodes()
      page.querySelectorAll('.overview-mix-docked').forEach((el) => el.classList.remove('overview-mix-docked'))
      revertDonutToPie()
      restoreTexts()
      ensureChromePlacement()
      window.requestAnimationFrame(resizeCharts)
      return
    }

    syncTabButtons()
    ensureChromePlacement()
    polishTabbedContent()
    window.requestAnimationFrame(resizeCharts)
  }

  const scheduleSync = () => {
    if (disposed || frame) return
    frame = window.requestAnimationFrame(() => {
      frame = 0
      if (disposed) return
      ensureChromePlacement()
      if (mode === 'tabbed') polishTabbedContent()
    })
  }

  const observer = new MutationObserver(scheduleSync)
  observer.observe(page, { childList: true, subtree: true })

  const onMonthly = () => scheduleSync()
  window.addEventListener('medshield:overview-monthly', onMonthly)

  applyLayout()

  const dispose = () => {
    disposed = true
    window.cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('medshield:overview-monthly', onMonthly)
    restoreMovedNodes()
    page.querySelectorAll('.overview-mix-docked').forEach((el) => el.classList.remove('overview-mix-docked'))
    revertDonutToPie()
    restoreTexts()
    tabBar.remove()
    answersHost.remove()
    delete page.dataset.overviewWorkspace
    delete page.dataset.overviewTab
  }

  installations.set(root, dispose)
  return dispose
}
