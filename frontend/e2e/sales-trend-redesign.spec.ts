import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

async function open(page: Page, width = 1440) {
  await page.setViewportSize({ width, height: 1050 })
  await page.clock.setFixedTime(new Date('2026-11-26T04:00:00Z'))
  await mountDashboardHarness(page)
  await page.evaluate(() => { const app = window as any; app.showPage('revenue'); app.setDescriptiveGranularity('yearly') })
  await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Yearly net sales')
}
const series = (page: Page) => page.evaluate(() => {
  const chart = (window as any).Chart.getChart('salesMonthlyChart')
  return { type: chart.data.datasets[0].type, values: chart.data.datasets[0].data }
})

for (const width of [1440, 824, 390, 320]) {
  test(`approved Sales trend controls, context and disclosures fit at ${width}px`, async ({ page }, info) => {
    await open(page, width)
    const interval = page.locator('#salesTrendInterval')
    await expect(interval).toBeVisible()
    await expect(interval.locator('[aria-pressed="true"]')).toHaveText('Yearly')
    await expect(page.locator('#salesMonthlyMeasure button')).toHaveText(['Net sales', 'Gross profit'])
    for (const index of [0, 1, 2]) await expect(page.locator('#page-revenue .kpi-grid > .kpi-card').nth(index).locator('.kpi-sub').first()).toContainText('Jan 2017–Sep 2026')
    const [tabsBox, kpiBox, chartBox] = await Promise.all([
      page.locator('#page-revenue .sales-output-nav').boundingBox(),
      page.locator('#page-revenue .kpi-grid').boundingBox(),
      page.locator('#salesMonthlyPerformance').boundingBox(),
    ])
    expect(tabsBox!.y + tabsBox!.height).toBeLessThanOrEqual(kpiBox!.y)
    expect(kpiBox!.y + kpiBox!.height).toBeLessThanOrEqual(chartBox!.y)
    await expect(page.locator('[data-sales-metric-period]')).toBeVisible()
    const { period, revenueCard } = await page.locator('[data-sales-metric-period]').evaluate(node => {
      const period = node.getBoundingClientRect(), card = node.closest('.kpi-card')!.getBoundingClientRect()
      return { period: { width: period.width, height: period.height, y: period.y }, revenueCard: { y: card.y, height: card.height } }
    })
    expect(period.width).toBeGreaterThan(100)
    expect(period.height).toBeGreaterThanOrEqual(16)
    expect(period.y + period.height).toBeLessThanOrEqual(revenueCard.y + revenueCard.height)
    await expect(page.locator('#salesNetRevenue')).toHaveText(/^₱[\d,.]+[MB]$/)
    await expect(page.locator('#salesNetRevenue')).toHaveAttribute('title', /^₱[\d,]+\.\d{2}$/)
    await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison')).toHaveCount(1)
    await expect(page.locator('#salesMonthlyPerformance [data-sales-matched-rate]')).toHaveText(/\+?[\d.]+%/)
    await expect(page.locator('#salesMonthlyChanges')).toHaveCount(0)
    await expect(page.locator('#salesMovementChart')).toBeVisible()
    await expect(page.locator('#salesTrendEvidence')).not.toHaveAttribute('open')
    await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
    await expect(page.locator('#salesTrendEvidence #salesBreakdownDetails')).toHaveCount(1)
    expect((await page.locator('#salesMovementChart').boundingBox())!.width).toBeGreaterThan(150)
    await page.evaluate(() => (window as any).buildCharts())
    await expect(page.locator('#salesMovementChart')).toBeVisible()
    await interval.locator('[data-interval="monthly"]').press('Enter')
    await expect(page.locator('#chartGranularitySelect')).toHaveValue('monthly')
    await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly net sales')
    await expect(interval.locator('[data-interval="monthly"]')).toBeFocused()
    const [monthlyTabsBox, monthlyKpiBox, monthlyChartBox] = await Promise.all([
      page.locator('#page-revenue .sales-output-nav').boundingBox(),
      page.locator('#page-revenue .kpi-grid').boundingBox(),
      page.locator('#salesMonthlyPerformance').boundingBox(),
    ])
    expect(monthlyTabsBox!.y + monthlyTabsBox!.height).toBeLessThanOrEqual(monthlyKpiBox!.y)
    expect(monthlyKpiBox!.y + monthlyKpiBox!.height).toBeLessThanOrEqual(monthlyChartBox!.y)
    const monthly = await series(page)
    expect(monthly.values.length).toBeGreaterThan(24)
    expect(monthly.type).toBe('bar')
    await expect(page.locator('#salesMovementChart')).toBeVisible()
    await page.locator('#salesMonthlyMeasure [data-m="profit"]').press('Enter')
    await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly gross profit')
    await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison h3')).toHaveText('Net sales · Matching recorded periods')
    await interval.locator('[data-interval="yearly"]').press('Enter')
    await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Yearly gross profit')
    await expect(page.locator('#salesMovementChart')).toBeVisible()
    expect((await series(page)).type).toBe('line')
    expect(await page.evaluate(() => (window as any).Chart.getChart('salesMonthlyChart').scales.x.ticks.map((tick: any) => tick.label))).toContain('2026 YTD')
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    const controls = await page.locator('#salesMonthlyPerformance .sales-trend-controls button').evaluateAll(nodes => nodes.map(node => {
      const r = node.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
    }))
    controls.forEach((a, i) => controls.slice(i + 1).forEach(b => expect(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1).toBe(true)))
    await page.locator('#salesMonthlyMeasure [data-m="net"]').click()
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.screenshot({ path: info.outputPath(`sales-trend-${width}.png`), fullPage: true })
  })
}

test('matching-month comparison uses only real pairs, keeps zero-baseline rate unavailable, and clears empty source', async ({ page }) => {
  await open(page)
  const patch = async (monthly: Array<{ period: string; revenue: number; income: number; margin_revenue_basis: number }>) => page.evaluate(monthly => {
    const app = window as any
    const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
    app.setOverviewSectorData({ daily: monthly.map(row => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' })), source: { release }, observations: { start: '2024-01-01', end: '2025-03-31' } })
    app.applyDatasetPatch({ release, monthly, year_summary: [] }); app.buildCharts()
  }, monthly)
  await patch([
    { period: '2024-01', revenue: 100, income: 50, margin_revenue_basis: 100 },
    { period: '2024-03', revenue: 300, income: 150, margin_revenue_basis: 300 },
    { period: '2025-01', revenue: 200, income: 100, margin_revenue_basis: 200 },
    { period: '2025-02', revenue: 900, income: 450, margin_revenue_basis: 900 },
    { period: '2025-03', revenue: 500, income: 250, margin_revenue_basis: 500 },
  ])
  const comparison = page.locator('#salesMonthlyPerformance .sales-trend-comparison')
  await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('+₱300')
  await expect(comparison.locator('[data-sales-matched-value]')).toHaveAttribute('title', '₱300.00')
  await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('+75.0%')
  await expect(comparison.locator('[data-sales-matched-scope]')).toHaveText('Jan 2025–Mar 2025 vs Jan 2024–Mar 2024 · 2 matched months')
  await patch([
    { period: '2024-01', revenue: 0, income: 0, margin_revenue_basis: 0 },
    { period: '2025-01', revenue: 10, income: 5, margin_revenue_basis: 10 },
  ])
  await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('+₱10')
  await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('Growth rate unavailable')
  await patch([])
  await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('Unavailable')
  await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('Growth rate unavailable')
  await expect(comparison.locator('[data-sales-matched-scope]')).toContainText('No matching recorded periods')
  await expect(page.locator('#salesMonthlyUnavailable')).toBeVisible()
  await expect(page.locator('#salesNetRevenue')).toHaveText('Unavailable')
})

test('definitions, export actions, Growth navigation and custom-date contexts retain their scope', async ({ page }) => {
  await open(page)
  await page.locator('#salesTrendEvidence > summary').press('Enter')
  await page.locator('#salesTrendEvidence [data-metric-definitions] > summary').press('Enter')
  await expect(page.locator('#salesTrendEvidence [data-metric-definitions]')).toHaveJSProperty('open', true)
  await page.locator('#salesMonthlyPerformance .sales-trend-comparison button').press('Enter')
  await expect(page.locator('[data-sales-output-panel="growth"]')).toBeVisible()
  await expect(page.locator('#growthChart')).toBeVisible()
  await expect(page.locator('#salesMonthlyPerformance')).toBeHidden()
  await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison')).toHaveCount(1)
  await expect(page.locator('[data-sales-output-panel="growth"] #salesSupportingEvidence')).toHaveCount(1)
  const download = page.waitForEvent('download')
  await page.locator('#salesGrowthExports .analytics-output-hub__menu > summary').click()
  await page.getByRole('button', { name: 'Export Growth CSV', exact: true }).click()
  expect((await download).suggestedFilename()).toMatch(/\.csv$/)
  await page.locator('[data-sales-output-tab="trend"]').click()
  await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  await page.evaluate(() => {
    const app = window as any
    app.setCustomDateRange('2025-01-15', '2025-02-15'); app.setDescriptivePeriod('custom'); app.setDescriptiveGranularity('monthly')
  })
  await expect(page.locator('#salesMonthlyChartSub')).toContainText('15 Jan 2025–15 Feb 2025')
  await expect(page.locator('#salesNetRevenue').locator('..').locator('.kpi-sub').first()).toContainText('15 Jan 2025–15 Feb 2025')
})
