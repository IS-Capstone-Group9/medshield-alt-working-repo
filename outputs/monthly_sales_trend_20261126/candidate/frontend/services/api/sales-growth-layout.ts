/**
 * Sales Diagnostics layout. The compact header (scope, period, approval, Filters, Exports) applies to every Sales
 * Diagnostics tab; the Growth section layout applies only while the Growth tab is showing. Every change is undone when the
 * user leaves its scope. It rearranges existing elements and never recalculates values:
 * - a compact header with the selected scope, period, approval status, Filters and Exports;
 * - Year-over-year change, Yearly gross margin, Gross margin drivers, then Sales and order breakdowns, all shown on
 *   entry with plain section headings instead of accordion toggles;
 * - metric definitions moved after the breakdowns as a compact action.
 */
export function installSalesGrowthLayout(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-revenue')
  const content = page?.parentElement
  if (!page || !content) return () => {}
  const restore: Array<() => void> = []
  let header: HTMLElement | null = null
  let cleanupFilters = () => {}
  let on = false, headerOn = false, frame = 0

  const growthPanel = () => page.querySelector<HTMLElement>('[data-sales-output-panel="growth"]')
  const isActive = () => page.classList.contains('active') && growthPanel()?.hidden === false
  const headerActive = () => page.classList.contains('active')
  const tabName = () => page.querySelector<HTMLElement>('[data-sales-output-tab][aria-selected="true"]')?.textContent?.trim() || ''

  const move = (node: Element | null, place: (node: Element) => void) => {
    if (!node?.parentElement) return
    const parent = node.parentElement, next = node.nextSibling
    place(node)
    restore.push(() => { if (node.isConnected) parent.insertBefore(node, next && next.parentNode === parent ? next : null) })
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
    const scopeText = view === 'seasonality' ? 'Historical fit · Full qualifying history'
      : view === 'external' ? 'Historical study · Study controls below'
      : view === 'so1' ? 'Recorded deliveries · All buyers' : period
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

  // Header and Filters button apply to every Sales Diagnostics tab; the Exports hub and section layout are Growth only.
  const arrangeHeader = () => updateHeader()
  const arrangeSections = () => {
    const panel = growthPanel()
    if (!panel) return
    const definitions = page.querySelector('#salesSupportingEvidence')
    const hub = page.querySelector(':scope > .analytics-output-hub')
    if (header && hub && definitions) {
      // Keep the menu in its hub so its existing delegated actions still receive keyboard and pointer clicks.
      const help = hub.querySelector('.analytics-output-hub__help')
      if (help) move(help, node => definitions.append(node))
      move(hub, node => header!.querySelector('#salesGrowthExports')!.append(node))
      const exportsLabel = hub.querySelector('.analytics-output-hub__menu > summary')
      if (exportsLabel) {
        const previous = exportsLabel.textContent
        exportsLabel.textContent = 'Exports'
        restore.push(() => { exportsLabel.textContent = previous })
      }
    }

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
    if (definitions && definitions.parentElement !== panel) {
      move(definitions, node => panel.append(node))
      const label = definitions.querySelector('[data-metric-definitions] > summary')
      if (label) {
        const previous = label.textContent
        label.textContent = 'Metric definitions'
        restore.push(() => { label.textContent = previous })
      }
    }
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
  }
  const enter = () => {
    on = true
    content.dataset.salesGrowth = 'active'
    const marginNote = page.querySelector('#salesGrossMargin')?.closest('.kpi-card')?.querySelector('.kpi-sub')
    if (marginNote) {
      const previous = marginNote.textContent
      marginNote.textContent = 'Selected period · ' + previous
      restore.push(() => { marginNote.textContent = previous })
    }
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
  observer.observe(root, { attributes: true, attributeFilter: ['data-financial-publication'] })
  content.addEventListener('change', sync)
  sync()
  return () => {
    observer.disconnect(); cancelAnimationFrame(frame)
    content.removeEventListener('change', sync)
    cleanupFilters()
    if (on) leave()
    if (headerOn) leaveHeader()
    header?.remove()
  }
}
