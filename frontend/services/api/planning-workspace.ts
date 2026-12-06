const installations = new WeakMap<HTMLElement, () => void>()

/**
 * Inventory Planning task tabs: Stock review, Policy comparison, EOQ sensitivity, and Medicine watchlist.
 * Policy comparison serves the Gold-pinned SO4 FEFO replay (<= 5% expiry & B3 net value);
 * EOQ sensitivity serves the Gold-pinned client-input EOQ cadence sweep (Decision 068).
 * The manual scenario planner remains removed (Decision 069).
 */
export function installPlanningWorkspace(root: HTMLElement) {
  installations.get(root)?.()
  const page = root.querySelector<HTMLElement>('#page-inventory')
  const stock = page?.querySelector<HTMLElement>('#stockPolicy')
  const policyComparison = page?.querySelector<HTMLElement>('#so4PolicyComparison')
  const eoqSensitivity = page?.querySelector<HTMLElement>('#so4EoqSensitivity')
  const watchlist = page?.querySelector<HTMLElement>('#medicineWatchlist')
  const seasonal = page?.querySelector<HTMLElement>('#surgePrep')
  if (!page || !stock || !watchlist) return () => {}
  let disposed = false
  const previousTask = page.dataset.planningTask

  const style = document.createElement('style')
  style.textContent = `#page-inventory[data-planning-task="other"]>#planningSummary{display:none!important}
    #planningStockPurpose{font-size:13px;line-height:1.6}`
  page.append(style)
  const stockPurpose = document.createElement('p')
  stockPurpose.id = 'planningStockPurpose'
  stockPurpose.textContent = 'Review estimates from past sales. Amounts are in pesos; pack and unit references have their own review status.'
  stock.querySelector('h2')?.after(stockPurpose)

  // Without a Seasonal & Health page, the seasonal plan stays reachable as a third task.
  const hasSeasonalPage = Boolean(root.querySelector('#page-seasonal-outlook'))
  let seasonalTask: HTMLElement | null = null
  if (!hasSeasonalPage && seasonal) {
    seasonalTask = document.createElement('div')
    seasonalTask.id = 'planningSeasonalPanel'
    seasonal.before(seasonalTask)
    seasonalTask.append(seasonal)
  }

  const entries: Array<{panel: HTMLElement; label: string}> = [
    {panel: stock, label: 'Stock review'},
    ...(policyComparison ? [{panel: policyComparison, label: 'Policy comparison'}] : []),
    ...(eoqSensitivity ? [{panel: eoqSensitivity, label: 'EOQ sensitivity'}] : []),
    {panel: watchlist, label: 'Medicine watchlist'},
    ...(seasonalTask ? [{panel: seasonalTask, label: 'Seasonal plan'}] : []),
  ]
  const panels = entries.map(e => e.panel)
  const labels = entries.map(e => e.label)
  const previous = panels.map(panel => ({ role: panel.getAttribute('role'), label: panel.getAttribute('aria-labelledby'), tabIndex: panel.getAttribute('tabindex'), hidden: panel.hidden }))
  const tabs = document.createElement('div')
  tabs.className = 'planning-task-tabs'
  tabs.setAttribute('role', 'tablist')
  tabs.setAttribute('aria-label', 'Planning task')
  const buttons = panels.map((panel, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.id = 'planningTask-' + index
    button.setAttribute('role', 'tab')
    button.setAttribute('aria-controls', panel.id)
    button.textContent = labels[index]
    panel.setAttribute('role', 'tabpanel')
    panel.setAttribute('aria-labelledby', button.id)
    panel.tabIndex = 0
    tabs.append(button)
    return button
  })
  stock.before(tabs)
  const select = (index: number, focus = false) => {
    page.dataset.planningTask = index === 0 ? 'stock' : 'other'
    panels.forEach((panel, i) => { panel.hidden = i !== index })
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === index))
      button.tabIndex = i === index ? 0 : -1
    })
    if (focus) buttons[index].focus()
    window.dispatchEvent(new Event('resize'))
  }
  const click = (event: Event) => {
    const index = buttons.indexOf(event.target as HTMLButtonElement)
    if (index >= 0) select(index)
  }
  const keydown = (event: KeyboardEvent) => {
    const index = buttons.indexOf(event.target as HTMLButtonElement)
    if (index < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const step = event.key === 'ArrowRight' ? 1 : -1
    select(event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : (index + step + buttons.length) % buttons.length, true)
  }
  tabs.addEventListener('click', click)
  tabs.addEventListener('keydown', keydown)
  select(0)

  const dispose = () => {
    if (disposed) return
    disposed = true
    if (previousTask === undefined) delete page.dataset.planningTask
    else page.dataset.planningTask = previousTask
    tabs.removeEventListener('click', click)
    tabs.removeEventListener('keydown', keydown)
    tabs.remove()
    stockPurpose.remove()
    style.remove()
    panels.forEach((panel, i) => {
      panel.hidden = previous[i].hidden
      for (const [name, value] of [['role', previous[i].role], ['aria-labelledby', previous[i].label], ['tabindex', previous[i].tabIndex]]) {
        if (value === null) panel.removeAttribute(name!)
        else panel.setAttribute(name!, value!)
      }
    })
    if (seasonalTask && seasonal) seasonalTask.replaceWith(seasonal)
    if (installations.get(root) === dispose) installations.delete(root)
  }
  installations.set(root, dispose)
  return dispose
}
