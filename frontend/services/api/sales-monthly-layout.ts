import { createPerformanceChart, type PerformancePayload } from './performance-chart'

/** Use Overview's performance card for the monthly Sales trend only. */
export function installSalesMonthlyLayout(root: HTMLElement) {
  const page = root.querySelector<HTMLElement>('#page-revenue')
  if (!page) return () => {}
  let performance: ReturnType<typeof createPerformanceChart> | null = null
  let signature = ''
  const onMonthly = (event: Event) => {
    const data = (event as CustomEvent<PerformancePayload>).detail
    if (!data.active) {
      delete page.dataset.salesMonthly
      signature = ''
      performance?.destroy()
      return
    }
    const legacy = page.querySelector('#revenueDetailChart')?.closest('.chart-card')
    if (!legacy) return
    const nextSignature = JSON.stringify(data)
    if (signature === nextSignature && performance?.element.isConnected) return
    signature = nextSignature
    performance ??= createPerformanceChart('salesMonthly')
    const anchor = legacy.closest('.sales-feature-pair') ?? legacy
    if (!performance.element.isConnected) anchor.before(performance.element)
    page.dataset.salesMonthly = 'true'
    performance.render(data)
  }
  window.addEventListener('medshield:sales-monthly', onMonthly)
  return () => {
    window.removeEventListener('medshield:sales-monthly', onMonthly)
    performance?.destroy(); delete page.dataset.salesMonthly
  }
}
