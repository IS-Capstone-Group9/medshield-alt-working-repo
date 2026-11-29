/** Presentation only: retain renderer-owned nodes, IDs, controls and export listeners. */
export function installSalesAnalysisLayout(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-revenue')
  if (!page) return () => {}
  const homes = new Map<Element, { parent: Node; next: ChildNode | null }>()
  let interval = ''
  const disclose = (id: string, label: string, output = 'trend') => {
    let details = page.querySelector<HTMLDetailsElement>('#' + id)
    if (!details) {
      details = document.createElement('details')
      details.id = id; details.className = 'sales-trend-disclosure'
      const summary = document.createElement('summary'); summary.textContent = label
      details.append(summary)
      page.querySelector('[data-sales-output-panel="' + output + '"]')!.append(details)
      details.addEventListener('toggle', () => {
        if (details!.open) details!.querySelectorAll('canvas').forEach(canvas => (window as any).Chart?.getChart(canvas)?.resize())
      })
    }
    return details
  }
  const keepIn = (node: Element, target: Element) => {
    if (target.contains(node)) return
    if (!homes.has(node) && node.parentNode) homes.set(node, { parent: node.parentNode, next: node.nextSibling })
    target.append(node)
  }
  const returnHome = (node: Element) => {
    const home = homes.get(node)
    if (home) home.parent.insertBefore(node, home.next?.parentNode === home.parent ? home.next : null)
  }

  const arrangeTrend = () => {
    const panel = page.querySelector('[data-sales-output-panel="trend"]')
    if (!panel) return
    const movement = page.querySelector('#salesMovementCard')
    if (movement) {
      const details = disclose('salesMonthlyChanges', 'View monthly net sales changes')
      keepIn(movement, details)
      const nextInterval = page.dataset.salesInterval ?? 'daily'
      if (nextInterval !== interval) { interval = nextInterval; details.open = interval !== 'yearly' }
      const title = movement.querySelector('.chart-title')
      if (title && title.textContent !== 'Monthly net sales change') title.textContent = 'Monthly net sales change'
    }
    const supporting = [page.querySelector('#salesSupportingEvidence'), page.querySelector('#salesBreakdownDetails')].filter((node): node is Element => Boolean(node))
    if (page.dataset.salesOutput === 'trend') {
      const details = disclose('salesTrendEvidence', 'Definitions, coverage & source details')
      supporting.forEach(node => keepIn(node, details))
    } else {
      supporting.filter(node => node.closest('#salesTrendEvidence')).forEach(returnHome)
    }
  }

  const collectDetails = (card: HTMLElement) => {
    const children = [...card.children]
    const supporting = children.filter(child => child.matches('details, .table-responsive-wrap, .so1-scroll, .area-scroll'))
    let details = card.querySelector<HTMLDetailsElement>(':scope > .sales-card-details, :scope > .summary-layout-details')
    if (!supporting.length) return
    if (!details) {
      details = document.createElement('details')
      details.className = 'sales-card-details'
      const summary = document.createElement('summary'); summary.textContent = 'Details'
      details.append(summary); card.append(details)
    }
    details.classList.add('sales-card-details')
    const summary = details.querySelector(':scope > summary')
    if (summary && !summary.textContent?.startsWith('Details')) summary.textContent = 'Details'
    supporting.filter(child => child !== details).forEach(child => details!.append(child))
  }

  const scan = () => {
    arrangeTrend()
    const evidence = page.querySelector('#salesSupportingEvidence')
    if (evidence && page.dataset.salesOutput === 'seasonality') keepIn(evidence, disclose('salesSeasonalityNotes', 'Definitions & source notes', 'seasonality'))
    else if (evidence?.closest('#salesSeasonalityNotes')) returnHome(evidence)
    const breakdowns = page.querySelector('#salesBreakdownDetails')
    const decomposition = page.querySelector('#dcWhyContext')
    const investigation = page.querySelector('#salesOutputPanel-diagnostics')
    if (investigation && page.dataset.salesOutput === 'diagnostics') {
      let studies = investigation.querySelector<HTMLDetailsElement>('#salesAdditionalStudies')
      if (!studies) {
        studies = document.createElement('details')
        studies.id = 'salesAdditionalStudies'
        studies.className = 'sales-trend-disclosure investigation-disclosure'
        const summary = document.createElement('summary')
        summary.innerHTML = '<span class="investigation-disclosure-title">Additional studies &amp; comparison notes</span><span class="investigation-disclosure-hint">Price, volume &amp; buyers · Comparison rules</span>'
        studies.append(summary)
        investigation.append(studies)
        studies.addEventListener('toggle', () => {
          if (studies!.open) studies!.querySelectorAll('canvas').forEach(canvas => (window as any).Chart?.getChart(canvas)?.resize())
        })
      }
      if (decomposition) keepIn(decomposition, studies)
      if (breakdowns?.closest('#salesAdditionalStudies')) returnHome(breakdowns)
      if (!studies.querySelector('#salesGrowthBreakdownShortcut')) {
        const shortcut = document.createElement('div')
        shortcut.id = 'salesGrowthBreakdownShortcut'
        shortcut.className = 'sales-study-shortcut'
        shortcut.innerHTML = '<span>Looking for order-size or growth-source breakdown tables?</span><button type="button" class="btn btn-secondary">Open Growth &amp; margin</button>'
        shortcut.querySelector('button')!.addEventListener('click', () => {
          page.querySelector<HTMLButtonElement>('.sales-output-nav button[data-sales-output-tab="growth"]')?.click()
        })
        studies.append(shortcut)
      }
      if (evidence) {
        let notes = studies.querySelector<HTMLDetailsElement>('#salesInvestigationNotes')
        if (!notes) {
          notes = document.createElement('details')
          notes.id = 'salesInvestigationNotes'
          notes.className = 'sales-trend-disclosure'
          const summary = document.createElement('summary')
          summary.textContent = 'How we compare sales · Itemized sales only'
          notes.append(summary)
          studies.append(notes)
        }
        keepIn(evidence, notes)
      }
    } else {
      if (decomposition?.closest('#salesAdditionalStudies')) returnHome(decomposition)
      if (breakdowns?.closest('#salesAdditionalStudies') || (breakdowns && investigation?.contains(breakdowns))) returnHome(breakdowns)
      if (evidence?.closest('#salesInvestigationNotes')) returnHome(evidence)
      page.querySelector('#salesAdditionalStudies')?.remove()
    }
    const snapshot = page.querySelector('#salesMarginSnapshot')
    const marginMethod = page.querySelector('#salesMarginMethod')
    if (snapshot && marginMethod && !marginMethod.contains(snapshot)) marginMethod.querySelector('summary')?.after(snapshot)
    page.querySelectorAll<HTMLElement>('[data-sales-output-panel] .chart-card:not(#salesSupportingEvidence):not(.investigation-contrib-card):not(.investigation-empty):not(#diagnosticDateForm)').forEach(collectDetails)
  }
  let frame = 0
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; scan() })
  }
  const observer = new MutationObserver(schedule)
  observer.observe(page, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-sales-output', 'data-sales-interval'] })
  scan()
  return () => {
    observer.disconnect(); cancelAnimationFrame(frame)
    for (const node of homes.keys()) if (node.closest('.sales-trend-disclosure, #salesOutputPanel-diagnostics')) returnHome(node)
    page.querySelectorAll('.sales-trend-disclosure').forEach(node => node.remove())
  }
}
