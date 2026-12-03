/** Keep one shared filter scope while giving each analytical question its own panel. */
export function installSalesOutputSections(root: Element) {
  const page = root.querySelector<HTMLElement>('#page-revenue')
  if (!page) return
  let container = page.querySelector<HTMLElement>('#salesOutputSections')
  if (!container) {
    container = document.createElement('section')
    container.id = 'salesOutputSections'
    container.innerHTML = '<div class="sales-output-nav" role="tablist" aria-label="Sales analytical outputs"></div><p id="salesOutputScope" class="chart-subtitle"></p>'
    const navigation = container.querySelector('.sales-output-nav')!
    const visibleDefinitions = [
      ['trend', 'Sales trend'],
      ['growth', 'Growth & margin'],
      ['seasonality', 'Seasonality'],
      ['diagnostics', 'Investigate changes'],
    ] as const
    const hiddenHosts = [
      ['external', 'Disease & weather'],
      ['so1', 'Territory baseline'],
    ] as const
    const activate = (name: string, focus = false) => {
      page.dataset.salesOutput = name
      const scope = container!.querySelector<HTMLElement>('#salesOutputScope')!
      scope.hidden = true
      page.dataset.salesView = name
      for (const button of container!.querySelectorAll<HTMLButtonElement>('[data-sales-output-tab]')) {
        const selected = button.dataset.salesOutputTab === name
        button.setAttribute('aria-selected', String(selected))
        button.tabIndex = selected ? 0 : -1
        if (selected && focus) button.focus()
      }
      for (const panel of container!.querySelectorAll<HTMLElement>('[data-sales-output-panel]')) {
        panel.hidden = panel.dataset.salesOutputPanel !== name
        if (!panel.hidden) requestAnimationFrame(() => {
          panel.querySelectorAll('canvas').forEach(canvas => {
            const chart = (window as any).Chart?.getChart(canvas)
            if (chart?.canvas?.isConnected) chart.resize()
          })
        })
      }
      root.dispatchEvent(new CustomEvent('medshield:sales-output-change',{detail:{name}}))
    }
    visibleDefinitions.forEach(([name, label]) => {
      const button = document.createElement('button')
      button.type = 'button'; button.id = 'salesOutputTab-' + name
      button.dataset.salesOutputTab = name; button.textContent = label
      button.setAttribute('role', 'tab'); button.setAttribute('aria-controls', 'salesOutputPanel-' + name)
      button.addEventListener('click', () => activate(name))
      button.addEventListener('keydown', event => {
        const current = visibleDefinitions.findIndex(([key]) => key === name)
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? visibleDefinitions.length - 1
          : event.key === 'ArrowRight' ? (current + 1) % visibleDefinitions.length
          : event.key === 'ArrowLeft' ? (current + visibleDefinitions.length - 1) % visibleDefinitions.length : -1
        if (next < 0) return
        event.preventDefault(); activate(visibleDefinitions[next][0], true)
      })
      navigation.append(button)
      const panel = document.createElement('section')
      panel.id = 'salesOutputPanel-' + name; panel.dataset.salesOutputPanel = name
      panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', button.id)
      panel.tabIndex = 0
      container!.append(panel)
    })
    // Host panels mounted at startup and relocated into Sales by Area by installAreaWorkspace.
    hiddenHosts.forEach(([name]) => {
      const panel = document.createElement('section')
      panel.id = 'salesOutputPanel-' + name; panel.dataset.salesOutputPanel = name
      panel.hidden = true
      container!.append(panel)
    })
    const first = page.querySelector('#revenueDetailChart')?.closest('.chart-card')
    if (first) first.before(container)
    else page.append(container)
    activate('trend')
  }
  const panel = (name: string) => container!.querySelector<HTMLElement>('[data-sales-output-panel="' + name + '"]')!
  const move = (node: Element | null | undefined, name: string) => {
    if (node && !panel(name).contains(node)) panel(name).append(node)
  }
  const kpiGrid = page.querySelector<HTMLElement>(':scope > .kpi-grid')
  if (kpiGrid) panel('trend').prepend(kpiGrid)
  move(root.querySelector('#revenueDetailChart')?.closest('.chart-card'), 'trend')
  move(root.querySelector('#salesMovementCard'), 'trend')
  move(root.querySelector('#growthChart')?.closest('.chart-card'), 'growth')
  move(root.querySelector('#marginChart')?.closest('.chart-grid-2'), 'growth')
  move(root.querySelector('[data-sales-growth-detail]'), 'growth')
  page.querySelector('#quantityTrendChart')?.closest('.chart-card')?.remove()
  move(root.querySelector('#descriptiveStlPanel'), 'seasonality')
  move(root.querySelector('#salesDiagnosticInvestigation'), 'diagnostics')
  move(root.querySelector('#exploratoryAnomalyPanel'), 'diagnostics')
  root.querySelectorAll('.dss-insight-card').forEach(card => {
    const badge = card.querySelector('.insight-badge')?.textContent?.trim()
    if (badge === 'DSS Executive Takeaway') card.remove()
    if (badge === 'Seasonality Pattern Recognition') card.remove()
  })
  const deepDive = page.querySelector('[data-sales-diagnostics-deep-dive]')
  if (deepDive && !deepDive.children.length) deepDive.remove()
  for (const [name, chart, heading] of [
    ['trend', '#revenueDetailChart', 'Compare the same periods'],
    ['growth', '#growthChart', 'Latest matched sales change'],
  ]) {
    const section = panel(name)
    if (section.querySelector('.sales-feature-pair')) continue
    const card = (name === 'growth' ? section.querySelector('[data-sales-growth-detail]') : null)
      ?? section.querySelector(chart)?.closest('.chart-card')
    if (!card) continue
    const pair = document.createElement('div')
    pair.className = 'sales-feature-pair'
    const insight = document.createElement('aside')
    insight.className = 'chart-card sales-feature-insight'
    insight.innerHTML = '<h3>' + heading + '</h3><p class="sales-feature-value" data-sales-matched-value>Unavailable</p><p data-sales-matched-scope></p>'
    if (name === 'trend') {
      const rate = document.createElement('p')
      rate.dataset.salesMatchedRate = ''
      insight.querySelector('[data-sales-matched-value]')!.after(rate)
      const button = document.createElement('button')
      button.className = 'btn btn-secondary'
      button.type = 'button'
      button.textContent = 'Explore growth & margin'
      button.onclick = () => {
        const tab = page.querySelector<HTMLButtonElement>('#salesOutputTab-growth')
        tab?.click()
        tab?.focus()
      }
      insight.append(button)
    } else {
      const margins = document.createElement('div')
      margins.id = 'salesGrowthMarginHighlights'
      insight.append(margins)
    }
    const anchor = name === 'growth' ? section.querySelector('#marginChart')?.closest('.chart-grid-2') : null
    ;(anchor ?? card).before(pair)
    pair.append(card, insight)
  }
}
