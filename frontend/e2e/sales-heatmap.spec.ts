import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { mountDashboardHarness } from './helpers/dashboard-harness'

test('Sales Analysis shows the six financial and historical views without requesting quantities', async ({ page }) => {
  const quantityRequests: string[] = []
  page.on('request', request => {
    if (/heatmap|product-quantit/i.test(new URL(request.url()).pathname)) quantityRequests.push(request.url())
  })
  await mountDashboardHarness(page)
  await page.locator('[data-dashboard-page="revenue"]').click()
  await expect(page.locator('#salesOutputSections [role="tab"]')).toHaveText([
    'Sales trend', 'Growth & margin', 'Seasonality', 'Disease & weather', 'Investigate changes', 'Territory baseline',
  ])
  await expect(page.locator('#quantityTrendChart, #heatmapProduct')).toHaveCount(0)
  expect(quantityRequests).toEqual([])
  const trend = page.getByRole('tabpanel', { name: 'Sales trend', exact: true })
  await trend.getByRole('button', { name: 'Explore growth & margin' }).click()
  await expect(page.getByRole('tabpanel', { name: 'Growth & margin', exact: true })).toBeVisible()
  await expect(page.locator('#salesOutputPanel-growth [data-sales-matched-value]')).toHaveText(/^\+₱/)
})

test('Territory baseline overlays only matched prior months and shows the mapping basis on mobile', async ({ page }) => {
  const evidence = JSON.parse(await readFile('../outputs/final_qa_panels_20261031/regional/actual-response.json', 'utf8'))
  const areas = JSON.parse(await readFile('../outputs/all_area_acceptance_20261102/all-nine-final-browser/all-delivery-areas-live-al-3b8e9--native-CSV-acceptance-1440-chromium/validated-api.json', 'utf8'))
  await mountDashboardHarness(page, { '/api/sales/regional-source-review': evidence, '/api/sales/delivery-area-review': areas })
  await page.locator('[data-dashboard-page="revenue"]').click()
  await page.getByRole('tab', { name: 'Territory baseline', exact: true }).click()
  await expect(page.locator('#salesGrowthFilters')).toBeHidden()
  await expect(page.locator('#deliveryAreaTakeaway')).toContainText('in both 2025 and 2026')
  await expect(page.locator('#deliveryAreaChanges dt')).toHaveText(['QUEZON sales rose', 'BATANGAS sales fell'])
  await expect(page.locator('#deliveryAreaChanges > [data-direction="up"] strong')).toHaveText(/^\+₱/)
  await expect(page.locator('#deliveryAreaSelection')).toContainText('Jan–Sep 2026 vs Jan–Sep 2025')
  await page.getByText('Optional regional summary and historical regional experiments', { exact: true }).click()
  await expect(page.locator('#regionalYear')).toHaveValue('2026')
  await expect(page.locator('#regionalChange')).toHaveText('+₱124,708.29')
  await expect(page.locator('#regionalCoverage')).toContainText('4.12%')
  await expect(page.locator('#regionalChartScope')).toContainText('matching recorded months')
  const values = await page.locator('#regionalChart').evaluate(canvas => {
    const chart = (window as any).Chart.getChart(canvas)
    return { labels: chart.data.labels, series: chart.data.datasets.map((set: {data: number[]}) => set.data) }
  })
  expect(values.labels).toHaveLength(9)
  expect(values.series[0][5]).toBe(2019509.72)
  expect(values.series[1][5]).toBe(613772.71)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await expect(page.locator('#deliveryAreaChart')).toBeVisible()
  await expect(page.locator('#regionalChart')).toBeVisible()
})

test('Territory baseline filters the chart, details and CSV by month and keeps regional review on its own period', async ({ page }, info) => {
  const areas = JSON.parse(await readFile('../outputs/all_area_acceptance_20261102/all-nine-final-browser/all-delivery-areas-live-al-3b8e9--native-CSV-acceptance-1440-chromium/validated-api.json', 'utf8'))
  const board = JSON.parse(await readFile('../outputs/wp2_regional_product_priority_20261030/live-final/board.json', 'utf8'))
  const history = JSON.parse(await readFile('../outputs/so1_financial_scope_20261027/test-views.json', 'utf8'))['COMPANY|all']
  await page.setViewportSize({ width: 1440, height: 1000 })
  await mountDashboardHarness(page, { '/api/sales/delivery-area-review': areas, '/api/sales/regional-decision-board': board, '/api/sales/so1': history })
  await page.locator('[data-dashboard-page="revenue"]').click()
  await page.getByRole('tab', { name: 'Territory baseline', exact: true }).click()
  await expect(page.locator('[data-board-sales]')).toContainText('₱5.78M')
  await expect(page.locator('#so1MissingSummary')).toHaveText('10 months unavailable')
  await expect(page.locator('#so1MonthlyChart')).toBeVisible()
  const screenshotStyle = '.topbar { visibility: hidden !important }'
  await page.locator('#page-revenue').screenshot({ path: info.outputPath('territory-baseline-desktop.png'), style: screenshotStyle })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.locator('#page-revenue').screenshot({ path: info.outputPath('territory-baseline-mobile.png'), style: screenshotStyle })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.getByText('View top products', { exact: true }).click()
  await expect(page.locator('[data-board-products] li').first()).toContainText('KZIDINE')
  const selectPeriod = page.getByRole('combobox', { name: 'Sales period', exact: true })
  await selectPeriod.selectOption('month')
  await page.getByRole('combobox', { name: 'Month', exact: true }).selectOption('6')
  await expect(page.locator('#deliveryAreaChartPeriod')).toHaveText('Jun 2026 vs Jun 2025')
  await expect(page.locator('#deliveryAreaTakeaway')).toContainText('1 of 1 selected month')
  const values = await page.locator('#deliveryAreaChart').evaluate(canvas => {
    const chart = (window as any).Chart.getChart(canvas)
    return { type: chart.config.type, labels: chart.data.labels, values: chart.data.datasets[0].data }
  })
  expect(values).toEqual({
    type: 'bar', labels: ['2026', '2025'],
    values: ['2026-06', '2025-06'].map(period => Number(areas.area_months.find((row: {area:string;period:string}) => row.area === 'QUEZON' && row.period === period).net_sales_php)),
  })
  await page.getByRole('combobox', { name: 'Month', exact: true }).selectOption('10')
  await expect(page.locator('#deliveryAreaTakeaway')).toContainText('No months with records')
  await expect(page.locator('#deliveryAreaChanges dd')).toHaveCount(0)
  await selectPeriod.selectOption('range')
  await page.getByRole('combobox', { name: 'From month', exact: true }).selectOption('6')
  await page.getByRole('combobox', { name: 'To month', exact: true }).selectOption('8')
  await expect(page.locator('#deliveryAreaChartPeriod')).toHaveText('Jun–Aug 2026')
  await expect(page.locator('#deliveryAreaTakeaway')).toContainText('3 of 3 selected months')
  await page.locator('.delivery-area-review > .sales-card-details > summary').click()
  await page.getByText('Monthly observations and coverage', { exact: true }).click()
  await expect(page.locator('#deliveryAreaMonths tbody tr')).toHaveCount(6)
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export area monthly CSV' }).click()
  const csv = await readFile((await (await downloading).path())!, 'utf8')
  expect(csv).toContain('"QUEZON","2026-06"')
  expect(csv).toContain('"BATANGAS","2026-08"')
  expect(csv).not.toContain('"2026-09"')
  await expect(page.locator('[data-board-period]')).toHaveText('Jan–Sep · 2026 vs 2025')
  await page.getByRole('button', { name: 'Bicol', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Bicol', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-board-product-status]')).toContainText('unavailable')
  await selectPeriod.selectOption('history')
  await expect(page.locator('#deliveryAreaBase')).toBeHidden()
  await expect(page.locator('#deliveryAreaChartPeriod')).toHaveText('Full recorded history')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
