import { getJson } from './api-client'
import { installSeasonalAnalyticalCharts } from './seasonal-analytical-charts'

const installations = new WeakMap<HTMLElement, () => void>()

/**
 * Consolidate disease- and weather-informed planning panels under the dedicated
 * Seasonal & Health Outlook page (#page-seasonal-outlook) without copying live
 * DOM nodes, preserving all existing panel IDs, fetchers, and CSV exports.
 *
 * Decision 017 / 033: disease and weather inform planning, never sales forecasts.
 */
export function installSeasonalOutlookWorkspace(root: HTMLElement) {
  installations.get(root)?.()
  const page = root.querySelector<HTMLElement>('#page-seasonal-outlook')
  if (!page) return () => {}

  const surge = root.querySelector<HTMLElement>('#surgePrep')
  const medicineOutlook = root.querySelector<HTMLElement>('#medicineOutlook')
  const regionalMarket = root.querySelector<HTMLElement>('#regionalMarketContext')
  const earlyWarning = root.querySelector<HTMLElement>('#ewWarning')
  const externalHost = root.querySelector<HTMLElement>('#salesOutputPanel-external')

  if (!surge && !regionalMarket && !earlyWarning) return () => {}

  const moves: Array<{ node: HTMLElement; marker: Comment }> = []
  const move = (node: HTMLElement | null, parent: HTMLElement) => {
    if (!node) return
    const marker = document.createComment('seasonal outlook position')
    node.before(marker)
    moves.push({ node, marker })
    parent.append(node)
  }

  const tabs = document.createElement('div')
  tabs.className = 'dashboard-task-tabs seasonal-task-tabs'
  tabs.setAttribute('role', 'tablist')
  tabs.setAttribute('aria-label', 'Seasonal and health planning views')

  const tabSpecs: Array<{
    name: string
    label: string
    salesOutputTrigger?: 'external'
  }> = [
    { name: 'preparedness', label: 'Seasonal preparedness' },
    { name: 'market', label: 'Regional health market' },
    {
      name: 'signals',
      label: 'Disease & weather signals',
      salesOutputTrigger: externalHost ? 'external' : undefined,
    },
  ]

  const panels = tabSpecs.map(({ name }) => {
    const panel = document.createElement('section')
    panel.id = 'seasonalPanel-' + name
    panel.className = 'seasonal-task-panel'
    panel.setAttribute('role', 'tabpanel')
    panel.setAttribute('aria-labelledby', 'seasonalTab-' + name)
    panel.tabIndex = 0
    return panel
  })

  const buttons = tabSpecs.map(({ label }, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.id = panels[index].getAttribute('aria-labelledby')!
    button.textContent = label
    button.setAttribute('role', 'tab')
    button.setAttribute('aria-controls', panels[index].id)
    tabs.append(button)
    return button
  })

  const evidenceLine = document.createElement('p')
  evidenceLine.id = 'seasonalEvidenceLine'
  evidenceLine.className = 'planning-meta seasonal-evidence-line'
  evidenceLine.setAttribute('role', 'status')
  evidenceLine.style.cssText = 'margin:0 0 var(--space-3);padding:var(--space-2) var(--space-3);border-left:3px solid var(--accent,#1e3a5f);background:var(--bg-elevated,#f0f4f8);border-radius:var(--radius-sm,6px);font-size:var(--text-sm,13px);color:var(--text-secondary,#4a6080);'
  evidenceLine.textContent = 'Loading Track 2 literature evidence…'

  const hub = page.querySelector(':scope > .analytics-output-hub')
  if (hub) hub.after(tabs)
  else page.prepend(tabs)
  tabs.after(evidenceLine)
  page.append(...panels)

  const evidenceController = new AbortController()
  void getJson<{ evidence_line_summary?: string }>('/api/planning/disease-evidence', { signal: evidenceController.signal })
    .then((data) => {
      if (disposed || evidenceController.signal.aborted) return
      if (typeof data?.evidence_line_summary === 'string' && data.evidence_line_summary.trim()) {
        evidenceLine.textContent = data.evidence_line_summary.trim()
      } else {
        evidenceLine.textContent = 'Literature benchmark evidence unavailable — no substitute values shown.'
      }
    })
    .catch(() => {
      if (disposed || evidenceController.signal.aborted) return
      evidenceLine.textContent = 'Literature benchmark evidence unavailable — no substitute values shown.'
    })

  const panelByName = (name: string) =>
    panels[tabSpecs.findIndex((spec) => spec.name === name)]

  move(surge, panelByName('preparedness'))
  move(medicineOutlook, panelByName('preparedness'))
  const disposeCharts = installSeasonalAnalyticalCharts(panelByName('preparedness'))
  move(regionalMarket, panelByName('market'))
  move(earlyWarning, panelByName('signals'))
  if (externalHost) {
    externalHost.hidden = false
    move(externalHost, panelByName('signals'))
  }

  let selected = 0
  let frame = 0
  let disposed = false

  const select = (index: number, focus = false) => {
    selected = index
    panels.forEach((panel, i) => {
      panel.hidden = i !== index
    })
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === index))
      button.tabIndex = i === index ? 0 : -1
    })
    const trigger = tabSpecs[index]?.salesOutputTrigger
    if (trigger) {
      root.dispatchEvent(
        new CustomEvent('medshield:sales-output-change', { detail: { name: trigger } })
      )
    }
    if (focus) buttons[index].focus()
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => window.dispatchEvent(new Event('resize')))
  }

  const click = (event: Event) => {
    const index = buttons.indexOf(event.target as HTMLButtonElement)
    if (index >= 0) select(index)
  }

  const keydown = (event: KeyboardEvent) => {
    if (
      !buttons.includes(event.target as HTMLButtonElement) ||
      !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)
    ) {
      return
    }
    event.preventDefault()
    const count = buttons.length
    select(
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? count - 1
          : (selected + (event.key === 'ArrowRight' ? 1 : count - 1)) % count,
      true
    )
  }

  tabs.addEventListener('click', click)
  tabs.addEventListener('keydown', keydown)
  page.classList.add('seasonal-workspace')
  select(0)

  const dispose = () => {
    if (disposed) return
    disposed = true
    disposeCharts()
    evidenceController.abort()
    cancelAnimationFrame(frame)
    tabs.removeEventListener('click', click)
    tabs.removeEventListener('keydown', keydown)
    moves.forEach(({ node, marker }) => marker.replaceWith(node))
    panels.forEach((panel) => panel.remove())
    evidenceLine.remove()
    tabs.remove()
    page.classList.remove('seasonal-workspace')
    if (installations.get(root) === dispose) installations.delete(root)
  }

  installations.set(root, dispose)
  return dispose
}
