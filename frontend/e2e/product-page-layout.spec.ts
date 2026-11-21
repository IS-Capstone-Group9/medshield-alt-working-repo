import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Synthetic harness data: layout, labels and interaction only, never live evidence.
async function openProducts(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 })
  await mountDashboardHarness(page)
  if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="products"]').click()
  await expect(page.locator('#page-products .pp-kpi dd').first()).toHaveText(/^₱[\d,]+/)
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

test('four sections, six-bar ranking and colour-coded donut from live values', async ({ page }, info) => {
  await openProducts(page, 1440)
  const p = page.locator('#page-products')
  await expect(p.locator('.pp-section h2')).toHaveText(['Sales overview', 'Sales review', 'Sales breakdowns', 'Planning evidence'])
  await expect(p.locator('.pp-tag:text-is("Blue")')).toHaveCount(0)
  await expect(p.locator('.pp-kpi dt')).toHaveText(['Net sales', 'Gross margin', 'Margin record coverage'])
  await expect(p.locator('.pp-kpi').nth(1)).toContainText('Sales with recorded costs')
  await expect(p.locator('.pp-kpi dd').nth(1)).toHaveText('Unavailable')
  await expect.poll(async () => (await chartData(page, 'productBarChart'))?.labels.length).toBe(6)
  const bars = await chartData(page, 'productBarChart')
  expect(bars!.colors[0]).toBe('#0F2A44')
  expect(new Set(bars!.colors.slice(1))).toEqual(new Set(['#5B7FA6']))
  const donut = await chartData(page, 'productAbcDonutChart')
  expect(donut!.colors).toEqual(['#0F2A44', '#0F8A84', '#7A8794'])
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
  await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  const download = page.waitForEvent('download')
  await page.locator('#productPageHeader [data-analytics-native-output="#productPriorityExport"]').click()
  const rows = readFileSync(await (await download).path(), 'utf8').trim().split(/\r?\n/)
  // The chart previews six names; the export carries every selected name.
  expect(rows.length - 1).toBeGreaterThan(6)
})

test('every detail view opens by keyboard with one named action', async ({ page }) => {
  await openProducts(page, 1440)
  const p = page.locator('#page-products')
  for (const [id, label] of [['#productLookupDetails', 'Search products and exact sales'], ['#productConcentrationDetails', 'Sales concentration details'], ['#productResearchDetails', 'ABC research & methods']]) {
    const summary = p.locator(`${id} > summary`)
    await expect(summary).toContainText(label)
    await summary.focus(); await page.keyboard.press('Enter')
    await expect(p.locator(id)).toHaveAttribute('open', '')
    await page.keyboard.press('Enter')
    await expect(p.locator(id)).not.toHaveAttribute('open', '')
  }
  await expect(p.locator('#paretoCurveChart')).toBeAttached()
  for (const name of ['View sales evidence', 'View products by area', 'View ingredient sales', 'View planning studies']) {
    await p.getByRole('button', { name }).focus(); await page.keyboard.press('Enter')
    // The label switches to "Hide …" and focus stays on the same button.
    const opened = p.getByRole('button', { name: name.replace(/^View/, 'Hide') })
    await expect(opened).toHaveAttribute('aria-expanded', 'true')
    await expect(opened).toBeFocused()
  }
  await expect(p.locator('#productCommercialReviewTable')).toBeVisible()
  await expect(p.locator('#familyAbc')).toBeVisible()
  await expect(p.locator('#caCatalogDetails > summary')).toHaveText('Browse catalog')
})

test('phone width stacks cards in reading order without sideways scroll', async ({ page }, info) => {
  await openProducts(page, 390)
  const p = page.locator('#page-products')
  const [rank, spread] = [await p.locator('#productAnalyticalLayout > .chart-card').first().boundingBox(), await p.locator('#productAbcShareCard').boundingBox()]
  expect(spread!.y).toBeGreaterThan(rank!.y + rank!.height - 1)
  const [review, catalog] = [await p.locator('#ppReview').boundingBox(), await p.locator('#caCatalogContext').boundingBox()]
  expect(catalog!.y).toBeGreaterThan(review!.y + review!.height - 1)
  await expect(p.locator('#productSalesGroupKey')).toBeVisible()
  await fits(page)
  await page.locator('#page-products').screenshot({ path: info.outputPath('products-390.png') })
})
