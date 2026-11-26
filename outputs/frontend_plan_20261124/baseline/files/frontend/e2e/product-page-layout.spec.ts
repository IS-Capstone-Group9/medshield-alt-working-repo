import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Synthetic harness data: layout, labels and interaction only, never live evidence.
async function openProducts(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 })
  await mountDashboardHarness(page)
  if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="products"]').click()
  await expect(page.locator('#page-products .pp-kpi dd').first()).toHaveText(/^₱[\d,.]+/)
}
const fits = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
const chartData = (page: Page, id: string) => page.evaluate(canvasId => {
  const chart = (window as any).Chart.getChart(canvasId)
  return chart ? { labels: chart.data.labels, colors: chart.data.datasets[0].backgroundColor } : null
}, id)

test('header shows scope, cutoff and status; Filters starts closed and returns focus', async ({ page }) => {
  await openProducts(page, 1440)
  const header = page.locator('#productPageHeader')
  await expect(header.getByRole('heading', { level: 1 })).toHaveText('Product Prioritization')
  await expect(header.locator('#productScopeText')).toContainText('2026 data through Sep 2026')
  await expect(header.locator('#productScopeText')).toContainText('All categories')
  await expect(header.locator('#productPublicationStatus')).toHaveText(/Approval pending|Sales approved/)
  const filters = header.getByRole('button', { name: 'Filters' })
  await expect(filters).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#filterBar')).toBeHidden()
  await filters.click()
  await expect(page.locator('#productFilterGroup #productCategorySelect')).toBeVisible()
  await expect(page.locator('#productFilterGroup #productCohortSelect')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#filterBar')).toBeHidden()
  await expect(filters).toBeFocused()
})

test('three views, four figures and sales comparison use the selected source', async ({ page }, info) => {
  await openProducts(page, 1440)
  const p = page.locator('#page-products')
  await expect(p.getByRole('tab')).toHaveText(['Sales overview', 'Product explorer', 'Planning studies'])
  await expect(p.locator('.pp-tag:text-is("Blue")')).toHaveCount(0)
  await expect(p.locator('.pp-kpi dt')).toHaveText(['Net sales', 'Gross margin', 'Sales with cost records', 'Recorded product names'])
  await expect(p.locator('.pp-kpi').nth(1)).toContainText('Sales with paired cost records')
  await expect(p.locator('.pp-kpi dd').nth(1)).toHaveText('Unavailable')
  await expect.poll(async () => (await chartData(page, 'productBarChart'))?.labels.length).toBe(6)
  const bars = await chartData(page, 'productBarChart')
  expect(bars!.colors[0]).toBe('#0F2A44')
  expect(new Set(bars!.colors.slice(1))).toEqual(new Set(['#5B7FA6']))
  await expect(p.locator('#productAbcDonutChart')).toBeHidden()
  await expect(p.locator('#productAbcShareChart')).toBeVisible()
  await expect(p.locator('#productSpreadFinding')).toContainText('of positive sales')
  await expect(p.locator('#productAbcShareValues')).not.toHaveAttribute('open', '')
  await expect(p.locator('#productSalesGroupKey li')).toHaveCount(3)
  const [rank, spread] = [await p.locator('#productAnalyticalLayout > .chart-card').first().boundingBox(), await p.locator('#productAbcShareCard').boundingBox()]
  expect(rank!.width / (rank!.width + spread!.width)).toBeGreaterThan(0.55)
  await expect(p.locator('#ppReviewList li')).toHaveCount(3)
  await expect(p.locator('#caCatalogStatus')).not.toContainText('reopen')
  await expect(p.locator('#ppPlanningList li')).toHaveCount(4)
  await expect(p.locator('#ppPlanningList')).toContainText('Candidate mapping')
  await page.locator('#page-products').screenshot({ path: info.outputPath('products-1440.png') })
})

test('category filter updates results; export keeps the full selected cohort', async ({ page }) => {
  await openProducts(page, 1440)
  await page.locator('#productFiltersButton').click()
  const category = page.locator('#productFilterGroup #productCategorySelect')
  await category.selectOption('Medical')
  await expect(page.locator('#productAbcShareScope')).toContainText('Medical')
  await expect(page.locator('#productScopeText')).toContainText('Medical')
  await category.selectOption('All')
  await page.locator('#productFilterGroup #productCohortSelect').selectOption('all')
  await page.keyboard.press('Escape')
  await page.locator('#page-products').getByRole('tab', {name:'Product explorer'}).click()
  await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  const download = page.waitForEvent('download')
  await page.locator('#productPageHeader [data-analytics-native-output="#productPriorityExport"]').click()
  const rows = readFileSync(await (await download).path(), 'utf8').trim().split(/\r?\n/)
  // The chart previews six names; the export carries every selected name.
  expect(rows.length - 1).toBeGreaterThan(6)
})

test('tabs and supporting details work by keyboard without resetting the selected view', async ({ page }) => {
  await openProducts(page, 1440)
  const p = page.locator('#page-products')
  await p.getByRole('tab', {name:'Sales overview'}).focus()
  await page.keyboard.press('ArrowRight')
  await expect(p.getByRole('tab', {name:'Product explorer'})).toBeFocused()
  await expect(p.locator('#productTable')).toBeVisible()
  await expect(p.locator('#aiDemand')).toBeVisible()
  for (const [id, label] of [['#productConcentrationDetails', 'More sales concentration details']]) {
    const summary = p.locator(`${id} > summary`)
    await expect(summary).toContainText(label)
    await summary.focus(); await page.keyboard.press('Enter')
    await expect(p.locator(id)).toHaveAttribute('open', '')
    await page.keyboard.press('Enter')
    await expect(p.locator(id)).not.toHaveAttribute('open', '')
  }
  await expect(p.locator('#paretoCurveChart')).toBeAttached()
  await p.getByRole('tab', {name:'Planning studies'}).click()
  await expect(p.locator('#ppPlanningList li')).toHaveCount(4)
  await p.locator('#ppStudyEvidence > summary').press('Enter')
  await expect(p.locator('#familyAbc')).toBeVisible()
  await p.locator('#productResearchDetails > summary').press('Enter')
  await expect(p.locator('#productResearchDetails')).toHaveAttribute('open', '')
  await p.getByRole('tab', {name:'Sales overview'}).click()
  await p.getByRole('button', {name:'View sales evidence'}).click()
  await expect(p.locator('#productCommercialReviewTable')).toBeVisible()
})

test('phone width stacks cards in reading order without sideways scroll', async ({ page }, info) => {
  await openProducts(page, 390)
  const p = page.locator('#page-products')
  const [rank, spread] = [await p.locator('#productAnalyticalLayout > .chart-card').first().boundingBox(), await p.locator('#productAbcShareCard').boundingBox()]
  expect(spread!.y).toBeGreaterThan(rank!.y + rank!.height - 1)
  await expect(p.locator('#ppReview')).toBeVisible()
  await expect(p.locator('#caCatalogContext')).toBeHidden()
  await expect(p.locator('#productSalesGroupKey')).toBeVisible()
  await fits(page)
  await page.locator('#page-products').screenshot({ path: info.outputPath('products-390.png') })
  for (const name of ['Product explorer', 'Planning studies']) {
    await p.getByRole('tab', {name}).click()
    if (name === 'Product explorer') {
      await expect(p.locator('#productTable tbody tr')).toHaveCount(5)
      await p.locator('#productTable tbody tr').first().getByText('View evidence', {exact:true}).click()
      await expect(p.locator('#productTable tbody tr').first()).toContainText('Sales group')
    }
    await fits(page)
    await page.locator('#page-products').screenshot({path:info.outputPath(`products-${name.replaceAll(' ','-')}-390.png`)})
  }
})

test('chart count and search leave the full sales-group population unchanged', async ({page}) => {
  await openProducts(page, 1440)
  const population = (await page.locator('#productSpreadFinding').textContent())!
  await page.locator('#productChartCountSelect').selectOption('3')
  await expect.poll(async () => (await chartData(page, 'productBarChart'))?.labels.length).toBe(3)
  await expect(page.locator('#productSpreadFinding')).toHaveText(population)
  await page.locator('#page-products').getByRole('tab', {name:'Product explorer'}).click()
  await page.locator('#productTableSearch').fill('no-matching-product')
  await expect(page.locator('#productTableStatus')).toContainText('No product names match')
  await page.locator('#productTableSearch').fill('FIXTURE PRODUCT 1')
  await expect(page.locator('#productTable tbody tr')).not.toHaveCount(0)
  await page.locator('#page-products').getByRole('tab', {name:'Sales overview'}).click()
  await expect(page.locator('#productSpreadFinding')).toHaveText(population)
})

test('source loss clears displayed values and shares instead of retaining prior products', async ({page}) => {
  await openProducts(page, 1440)
  await page.evaluate(() => (window as any).setSalesSectorsData(null, 'Source unavailable'))
  await expect(page.locator('.pp-kpi dd').first()).toHaveText('Unavailable')
  await expect(page.locator('.pp-kpi dd').last()).toHaveText('Unavailable')
  await expect(page.locator('#productSpreadFinding')).toBeHidden()
  await expect(page.locator('#productAbcShareChart')).toBeHidden()
  await expect(page.locator('#productAbcShareStatus')).toContainText('unavailable')
})

for (const width of [320, 580, 1024]) {
  test(`all Product views and expanded evidence fit at ${width}px`, async ({page}) => {
    await openProducts(page, width)
    await fits(page)
    await page.locator('#page-products').getByRole('tab', {name:'Product explorer'}).click()
    await page.locator('#productTable tbody tr').first().getByText('View evidence', {exact:true}).click()
    await fits(page)
    await page.locator('#page-products').getByRole('tab', {name:'Planning studies'}).click()
    await fits(page)
  })
}
