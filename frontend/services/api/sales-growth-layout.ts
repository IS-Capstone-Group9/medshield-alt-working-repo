type GrowthSummary = {
  interval: 'yearly' | 'monthly' | 'daily'
  selectionLabel: string
  comparison: { period: string; current: number; previous: number; delta: number; rate: number | null; scopeLabel: string } | null
  margin: { rate: number; period: string; label: string; recordedMonths: number } | null
}

/**
 * Sales Diagnostics layout. The compact header (scope, period, approval, Filters, Exports) applies to every Sales
 * Diagnostics tab; the Growth section layout applies only while the Growth tab is showing. Every change is undone when the
 * user leaves its scope. It rearranges existing elements and never recalculates values:
 * - a shared compact header with the selected scope, period, approval status, Filters and Exports;
 * - latest comparable sales and separately scoped gross margin headline figures;
 * - full-width sales-change bars and gross-margin line, followed by supporting disclosures.
 */
export function installSalesGrowthLayout(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-revenue')
  const content = page?.parentElement
  if (!page || !content) return () => {}
  const restore: Array<() => void> = []
  const headerRestore: Array<() => void> = []
  let header: HTMLElement | null = null
  let cleanupFilters = () => {}
  let on = false, headerOn = false, frame = 0
  let summary: GrowthSummary | null = null

  const growthPanel = () => page.querySelector<HTMLElement>('[data-sales-output-panel="growth"]')
  const isActive = () => page.classList.contains('active') && growthPanel()?.hidden === false
  const headerActive = () => page.classList.contains('active')
  const tabName = () => page.querySelector<HTMLElement>('[data-sales-output-tab][aria-selected="true"]')?.textContent?.trim() || ''

  const move = (node: Element | null, place: (node: Element) => void, undo = restore) => {
    if (!node?.parentElement) return
    const parent = node.parentElement, next = node.nextSibling
    place(node)
    undo.push(() => { if (node.isConnected) parent.insertBefore(node, next && next.parentNode === parent ? next : null) })
  }

  const disclosure = (id: string, label: string, panel: HTMLElement) => {
    let details = panel.querySelector<HTMLDetailsElement>('#' + id)
    if (!details) {
      details = document.createElement('details'); details.id = id; details.className = 'growth-more'
      const title = document.createElement('summary'); title.textContent = label
      details.append(title); panel.append(details)
      details.addEventListener('toggle', () => {
        if (details!.open) details!.querySelectorAll('canvas').forEach(canvas => (window as any).Chart?.getChart(canvas)?.resize())
      })
      restore.push(() => details!.remove())
    }
    return details
  }

  const renderSummary = (panel: HTMLElement) => {
    let overview = panel.querySelector<HTMLElement>('#salesGrowthOverview')
    if (!overview) {
      overview = document.createElement('section'); overview.id = 'salesGrowthOverview'
      overview.setAttribute('aria-label', 'Latest sales comparison and gross margin')
      overview.innerHTML = '<div class="growth-overview-head"><div><h2>Latest sales comparison</h2><p id="growthComparisonScope"></p></div><div class="growth-view"><span>View</span><div class="ovm-seg" role="group" aria-label="Growth interval"><button type="button" data-growth-interval="yearly" aria-pressed="false">Yearly</button><button type="button" data-growth-interval="monthly" aria-pressed="false">Monthly</button></div></div></div>'
        + '<div class="growth-month-range" id="growthMonthRange"><span id="growthSelectionScope"></span><div role="group" aria-label="Monthly date range"><button type="button" data-growth-period="12" aria-pressed="false">Last 12 months</button><button type="button" data-growth-period="all" aria-pressed="false">All history</button></div></div>'
        + '<div class="growth-summary-kpis"><div class="growth-summary-kpi"><h3>Net sales</h3><strong id="growthCurrentValue">Unavailable</strong><p>Recorded sales in the matching periods</p></div><div class="growth-summary-kpi" id="growthChangeCard"><h3>Sales growth</h3><strong id="growthRateValue">Unavailable</strong><p id="growthChangeValue"></p><p>Compared with the same periods last year</p></div><div class="growth-summary-kpi"><h3>Gross margin</h3><strong id="growthMarginValue">Unavailable</strong><p id="growthMarginPlain"></p><p id="growthMarginScope"></p><small>Sales with usable cost records. Before operating expenses.</small></div></div>'
      overview.addEventListener('click', event => {
        const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-growth-interval], button[data-growth-period]')
        if (!button) return
        const select = content.querySelector<HTMLSelectElement>(button.dataset.growthInterval ? '#chartGranularitySelect' : '#descriptivePeriodSelect')
        if (!select || select.disabled) return
        select.value = button.dataset.growthInterval ?? button.dataset.growthPeriod!
        select.dispatchEvent(new Event('change', { bubbles: true }))
      })
      panel.prepend(overview)
      restore.push(() => overview!.remove())
    }
    const state = root.dataset.sourceState
    const data = state && state !== 'ready' ? null : summary
    const current = data?.comparison, margin = data?.margin
    const exact = (value: number | null | undefined) => value == null ? 'Unavailable' : value.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 })
    const short = (value: number | null | undefined) => {
      if (value == null) return 'Unavailable'
      const amount = Math.abs(value), sign = value < 0 ? '−' : ''
      return amount >= 1e9 ? `${sign}₱${(amount / 1e9).toFixed(2)}B` : amount >= 1e6 ? `${sign}₱${(amount / 1e6).toFixed(2)}M` : amount >= 1e3 ? `${sign}₱${(amount / 1e3).toFixed(2)}K` : exact(value)
    }
    const text = (id: string, value: string, title?: string) => {
      const node = overview!.querySelector<HTMLElement>('#' + id)!
      if (node.textContent !== value) node.textContent = value
      if (title && node.title !== title) node.title = title
    }
    text('growthComparisonScope', state === 'unavailable' ? 'Sales comparison unavailable. Check the source status.' : state === 'loading' ? 'Loading sales comparison…' : current?.scopeLabel ?? 'No matching recorded periods in this selection.')
    text('growthSelectionScope', data?.selectionLabel ?? 'Selected date range')
    text('growthCurrentValue', short(current?.current), exact(current?.current))
    text('growthRateValue', current?.rate == null ? 'Unavailable' : `${current.rate > 0 ? '+' : ''}${current.rate.toFixed(1)}%`)
    text('growthChangeValue', current ? `${current.delta > 0 ? '+' : ''}${short(current.delta)} in sales` : 'Sales change unavailable', exact(current?.delta))
    text('growthMarginValue', margin ? margin.rate.toFixed(1) + '%' : 'Unavailable')
    text('growthMarginPlain', margin ? margin.rate >= 0
      ? `About ₱${Math.round(margin.rate)} left from each ₱100 of sales`
      : `Product costs exceed sales by about ₱${Math.round(Math.abs(margin.rate))} per ₱100`
      : 'No usable cost comparison for this period')
    const unit = data?.interval === 'daily' ? 'day' : 'month'
    text('growthMarginScope', margin ? `${margin.label} · ${margin.recordedMonths} recorded ${unit}${margin.recordedMonths === 1 ? '' : 's'}` : '')
    overview.querySelector<HTMLElement>('#growthChangeCard')!.dataset.direction = current ? current.delta < 0 ? 'negative' : 'positive' : 'unavailable'
    const interval = summary?.interval ?? page.dataset.salesInterval ?? 'daily'
    const period = content.querySelector<HTMLSelectElement>('#descriptivePeriodSelect')?.value
    for (const button of overview.querySelectorAll<HTMLButtonElement>('[data-growth-interval]')) button.setAttribute('aria-pressed', String(button.dataset.growthInterval === interval))
    for (const button of overview.querySelectorAll<HTMLButtonElement>('[data-growth-period]')) button.setAttribute('aria-pressed', String(button.dataset.growthPeriod === period))
    const range = overview.querySelector<HTMLElement>('#growthMonthRange')!
    if (range.hidden !== (interval !== 'monthly')) range.hidden = interval !== 'monthly'
  }

  const buildHeader = () => {
    const filters = content.querySelector<HTMLElement>('#filterBar')
    if (!filters) return null
    const el = document.createElement('header'); el.id = 'salesGrowthHeader'; el.className = 'sales-growth-header'
    el.innerHTML = '<div class="sales-growth-header__text"><h2 id="salesGrowthTitle">Sales diagnostics</h2><p id="salesGrowthScope" aria-live="polite"></p></div>'
      + '<div class="sales-growth-header__actions"><p id="salesGrowthApproval" class="sales-growth-approval"></p>'
      + '<button type="button" id="salesGrowthFilters" class="sales-growth-filters" aria-controls="filterBar" aria-expanded="false"><svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" width="14" height="14"><path d="M1.5 2.5h13l-5 6v4.5l-3 1.5v-6z" fill="currentColor"/></svg><span>Filters</span></button>'
      + '<div id="salesGrowthExports" class="sales-growth-exports"></div></div>'
    filters.before(el)
    const button = el.querySelector<HTMLButtonElement>('#salesGrowthFilters')!
    const setOpen = (open: boolean) => { button.setAttribute('aria-expanded', String(open)); filters.dataset.growthCollapsed = String(!open) }
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true'
      setOpen(open)
      if (open) [...filters.querySelectorAll<HTMLElement>('select, input, button')].find(control => !(control as HTMLButtonElement).disabled && control.getClientRects().length)?.focus()
    })
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !headerOn || button.getAttribute('aria-expanded') !== 'true') return
      setOpen(false); button.focus()
    }
    filters.addEventListener('keydown', onEscape)
    cleanupFilters = () => filters.removeEventListener('keydown', onEscape)
    return el
  }

  const updateHeader = () => {
    if (!header) return
    const view = page.dataset.salesView
    const fixed = view === 'seasonality' || view === 'external' || view === 'so1'
    const period = (content.querySelector('#dashboardFilterSummary')?.textContent || '').split(' · ')[0].trim()
    const approved = root.querySelector<HTMLElement>('.medshield-root')?.dataset.financialPublication === 'approved'
      || root.dataset.financialPublication === 'approved'
    const scopeLine = header.querySelector('#salesGrowthScope')!
    const title = header.querySelector('#salesGrowthTitle')!, name = tabName()
    const titleText = !name || name === 'Sales trend' ? 'Sales performance' : name
    if (title.textContent !== titleText) title.textContent = titleText
    const selected = page.querySelector<HTMLElement>('[data-sales-output-panel]:not([hidden])')?.dataset.salesOutputPanel
    const pilotYear = page.querySelector<HTMLSelectElement>('#historicalContextYear')?.value
    const scopeText = selected === 'external' ? 'Quezon · All buyers · ' + (pilotYear === 'all' || !pilotYear ? '2017–2025' : pilotYear) + ' · Separate study controls'
      : selected === 'so1' ? 'Recorded deliveries · All buyers · Separate area and year controls'
      : selected === 'seasonality' ? 'Full qualifying history · Independent of date filters'
      : period
    if (scopeLine.textContent !== scopeText) scopeLine.textContent = scopeText
    const filters = header.querySelector<HTMLButtonElement>('#salesGrowthFilters')!
    if (fixed && !filters.hidden) {
      filters.setAttribute('aria-expanded', 'false')
      const filterBar = content.querySelector<HTMLElement>('#filterBar')
      if (filterBar) filterBar.dataset.growthCollapsed = 'true'
    }
    if (filters.hidden !== fixed) filters.hidden = fixed
    const approval = header.querySelector<HTMLElement>('#salesGrowthApproval')!
    approval.dataset.state = approved ? 'approved' : 'pending'
    const status = approved ? 'Sales approved' : 'Approval pending'
    if (approval.textContent !== status) approval.textContent = status
  }

  // Keep Filters and Exports in the same place on every Sales tab.
  const arrangeHeader = () => {
    const definitions = page.querySelector('#salesSupportingEvidence')
    const hub = page.querySelector(':scope > .analytics-output-hub')
    if (header && hub && definitions) {
      // Keep the menu in its hub so its existing delegated actions still receive keyboard and pointer clicks.
      const help = hub.querySelector('.analytics-output-hub__help')
      if (help) move(help, node => definitions.append(node), headerRestore)
      move(hub, node => header!.querySelector('#salesGrowthExports')!.append(node), headerRestore)
      const exportsLabel = hub.querySelector('.analytics-output-hub__menu > summary')
      if (exportsLabel) {
        const previous = exportsLabel.textContent
        exportsLabel.textContent = 'Exports'
        headerRestore.push(() => { exportsLabel.textContent = previous })
      }
    }
    updateHeader()
  }
  const arrangeSections = () => {
    const panel = growthPanel()
    if (!panel) return
    renderSummary(panel)
    const definitions = page.querySelector('#salesSupportingEvidence')

    const original = page.querySelector<HTMLDetailsElement>('#salesBreakdownDetails')
    if (original && !panel.querySelector('#salesGrowthBreakdowns')) {
      const section = document.createElement('section')
      section.id = 'salesGrowthBreakdowns'
      section.setAttribute('aria-labelledby', 'salesGrowthBreakdownTitle')
      section.innerHTML = '<h2 id="salesGrowthBreakdownTitle">Sales and order breakdowns</h2><div class="sales-growth-breakdown-grid"></div>'
      panel.append(section)
      const wasHidden = original.hidden
      original.hidden = true
      restore.push(() => { original.hidden = wasHidden; section.remove() })
      original.querySelectorAll(':scope > section').forEach(card => move(card, node => section.lastElementChild!.append(node)))
    }
    const marginMore = disclosure('growthMarginMore', 'What changed in margins?', panel)
    const drivers = panel.querySelector('#mdMarginDrivers')
    if (drivers && !marginMore.contains(drivers)) move(drivers, node => marginMore.append(node))
    const ordersMore = disclosure('growthOrdersMore', 'Where did sales growth come from?', panel)
    const breakdowns = panel.querySelector('#salesGrowthBreakdowns')
    if (breakdowns && !ordersMore.contains(breakdowns)) move(breakdowns, node => ordersMore.append(node))
    const evidenceMore = disclosure('growthEvidenceMore', 'Definitions, exact values & source notes', panel)
    if (definitions && !evidenceMore.contains(definitions)) {
      move(definitions, node => evidenceMore.append(node))
      const label = definitions.querySelector('[data-metric-definitions] > summary')
      if (label) {
        const previous = label.textContent
        label.textContent = 'Metric definitions'
        restore.push(() => { label.textContent = previous })
      }
    }
    page.querySelector('#marginChart')?.setAttribute('aria-label', 'Line chart showing gross margin over time; exact values are available in Details')
    updateHeader()
  }

  const enterHeader = () => {
    headerOn = true
    content.dataset.salesHeader = 'active'
    header ??= buildHeader()
    const filters = content.querySelector<HTMLElement>('#filterBar')
    if (filters && header) { filters.dataset.growthCollapsed = 'true'; header.querySelector('#salesGrowthFilters')!.setAttribute('aria-expanded', 'false') }
    arrangeHeader()
  }
  const leaveHeader = () => {
    headerOn = false
    delete content.dataset.salesHeader
    const filters = content.querySelector<HTMLElement>('#filterBar')
    if (filters) delete filters.dataset.growthCollapsed
    while (headerRestore.length) headerRestore.pop()!()
  }
  const enter = () => {
    on = true
    content.dataset.salesGrowth = 'active'
    arrangeSections()
  }
  const leave = () => {
    on = false
    delete content.dataset.salesGrowth
    while (restore.length) restore.pop()!()
  }

  const sync = () => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const shown = headerActive()
      if (shown && !headerOn) enterHeader()
      else if (!shown && headerOn) { if (on) leave(); leaveHeader() }
      else if (shown) arrangeHeader()
      const active = shown && isActive()
      if (active && !on) enter()
      else if (!active && on) leave()
      else if (active) arrangeSections()
    })
  }
  // Sections are created lazily by other modules, so re-check after DOM and tab changes.
  const observer = new MutationObserver(sync)
  observer.observe(page, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] })
  const filterSummary = content.querySelector('#dashboardFilterSummary')
  if (filterSummary) observer.observe(filterSummary, { childList: true, characterData: true, subtree: true })
  observer.observe(root, { attributes: true, attributeFilter: ['data-financial-publication', 'data-source-state'] })
  const onSummary = (event: Event) => { summary = (event as CustomEvent<GrowthSummary>).detail; sync() }
  window.addEventListener('medshield:sales-growth-summary', onSummary)
  content.addEventListener('change', sync)
  sync()
  return () => {
    observer.disconnect(); cancelAnimationFrame(frame)
    content.removeEventListener('change', sync)
    window.removeEventListener('medshield:sales-growth-summary', onSummary)
    cleanupFilters()
    if (on) leave()
    if (headerOn) leaveHeader()
    header?.remove()
  }
}
