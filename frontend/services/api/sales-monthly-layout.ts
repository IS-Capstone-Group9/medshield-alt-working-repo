import { createPerformanceChart, type PerformancePayload } from './performance-chart'

/** Share Overview's monthly/yearly performance card; retain the existing event and DOM IDs. */
export function installSalesMonthlyLayout(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-revenue')
  if (!page) return () => {}
  let performance: ReturnType<typeof createPerformanceChart> | null = null
  let signature = ''
  let restoreComparison = () => {}
  const syncComparisonMeasureNote = () => {
    const note = performance?.element.querySelector<HTMLElement>('.sales-trend-comparison-note')
    if (!note) return
    const profitActive = performance?.element.querySelector<HTMLButtonElement>('#salesMonthlyMeasure button[data-m="profit"]')?.getAttribute('aria-pressed') === 'true'
    note.hidden = !profitActive
  }
  const buildControls = () => {
    const controls = document.createElement('div')
    controls.className = 'sales-trend-controls'
    controls.innerHTML = '<div class="sales-trend-field"><span>Interval</span><div id="salesTrendInterval" class="ovm-seg" role="group" aria-label="Sales trend interval"><button type="button" data-interval="yearly" aria-pressed="false">Yearly</button><button type="button" data-interval="monthly" aria-pressed="false">Monthly</button></div></div><div class="sales-trend-field"><span>Measure</span></div>'
    const measure = performance!.element.querySelector('#salesMonthlyMeasure')!
    measure.addEventListener('click', () => requestAnimationFrame(syncComparisonMeasureNote))
    controls.lastElementChild!.append(measure)
    controls.addEventListener('click', event => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-interval]')
      const select = root.querySelector<HTMLSelectElement>('#chartGranularitySelect')
      if (!button || !select || select.disabled) return
      select.value = button.dataset.interval!
      select.dispatchEvent(new Event('change', { bubbles: true }))
    })
    performance!.element.querySelector('.ovm-cardhead')!.append(controls)
  }
  const placeComparison = (legacy: Element) => {
    const comparison = legacy.closest('.sales-feature-pair')?.querySelector<HTMLElement>('.sales-feature-insight')
    if (!comparison) return
    const parent = comparison.parentNode!, next = comparison.nextSibling
    comparison.classList.add('sales-trend-comparison')
    const heading = comparison.querySelector('h3')!
    heading.textContent = 'Net sales · Matching recorded periods'
    let note = comparison.querySelector<HTMLElement>('.sales-trend-comparison-note')
    if (!note) {
      note = document.createElement('p')
      note.className = 'sales-trend-comparison-note'
      note.textContent = 'Always compares net sales, even when Gross profit is selected above.'
      note.hidden = true
      heading.after(note)
    }
    performance!.element.append(comparison)
    syncComparisonMeasureNote()
    restoreComparison = () => {
      comparison.classList.remove('sales-trend-comparison')
      comparison.querySelector('h3')!.textContent = 'Compare the same periods'
      comparison.querySelector('.sales-trend-comparison-note')?.remove()
      parent.insertBefore(comparison, next && next.parentNode === parent ? next : null)
      restoreComparison = () => {}
    }
  }
  const onMonthly = (event: Event) => {
    const data = (event as CustomEvent<PerformancePayload>).detail
    if (!data.active) {
      delete page.dataset.salesMonthly
      delete page.dataset.salesInterval
      signature = ''
      restoreComparison()
      performance?.destroy()
      return
    }
    const legacy = page.querySelector('#revenueDetailChart')?.closest('.chart-card')
    if (!legacy) return
    const nextSignature = JSON.stringify(data)
    if (signature === nextSignature && performance?.element.isConnected) return
    signature = nextSignature
    if (!performance) {
      performance = createPerformanceChart('salesMonthly', ['net', 'profit'], { metricTitle: true })
      buildControls()
    }
    const anchor = legacy.closest('.sales-feature-pair') ?? legacy
    if (!performance.element.isConnected) anchor.before(performance.element)
    page.dataset.salesMonthly = 'true'
    page.dataset.salesInterval = data.interval ?? 'monthly'
    placeComparison(legacy)
    for (const button of performance.element.querySelectorAll<HTMLButtonElement>('[data-interval]')) button.setAttribute('aria-pressed', String(button.dataset.interval === data.interval))
    performance.render(data)
  }
  window.addEventListener('medshield:sales-monthly', onMonthly)
  return () => {
    window.removeEventListener('medshield:sales-monthly', onMonthly)
    restoreComparison(); performance?.destroy(); delete page.dataset.salesMonthly; delete page.dataset.salesInterval
  }
}
