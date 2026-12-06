import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Synthetic harness data: layout, labels and interaction only, never live evidence.
async function openProducts(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 })
  await mountDashboardHarness(page)
  if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="products"]').click()
  await expect(page.locator('#page-products .pp-kpi dd:not(.pp-note)').first()).toHaveText(/^₱[\d,.]+/)
}
const fits = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
async function preview(page: Page, path: string) {
  await page.evaluate(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.querySelector('.content')?.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  })
  await expect(page.locator('#productPageHeader')).toBeInViewport()
  await page.screenshot({ path })
}
const chartData = (page: Page, id: string) => page.evaluate(canvasId => {
  const chart = (window as any).Chart.getChart(canvasId)
  return chart ? { labels: chart.data.labels, colors: chart.data.datasets[0].backgroundColor } : null
}, id)

test('header shows scope, cutoff and status; Filters starts closed and returns focus', async ({ page }) => {
  await openProducts(page, 1440)
  const header = page.locator('#productPageHeader')
  await expect(page.locator('#topbar-title')).toHaveText('Product Sales')
  await expect(page.locator('#topbar-sub')).toContainText('Compare product sales')
  await expect(header.locator('h1')).toHaveCount(0)
  await expect(header.locator('#productScopeText')).toContainText(' – 30 Sep 2026')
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
  await expect(p.getByRole('tab')).toHaveText(['Sales summary', 'Find a product', 'Planning studies'])
  await expect(p.locator('#ppView-overview > .pp-intro h2')).toHaveText('Which products bring in sales?')
  await expect(p.locator('.pp-tag:text-is("Blue")')).toHaveCount(0)
  await expect(p.locator('.pp-kpi dt')).toHaveText(['Net sales', 'Gross margin', 'Records with costs', 'Recorded product names'])
  await expect(p.locator('.pp-kpi').nth(1)).toContainText('A margin needs matching sales and cost figures.')
  await expect(p.locator('.pp-kpi dd:not(.pp-note)').nth(1)).toHaveText('Unavailable')
  await expect.poll(async () => (await chartData(page, 'productBarChart'))?.labels.length).toBe(6)
  const bars = await chartData(page, 'productBarChart')
  expect(bars!.colors[0]).toBe('#0F2A44')
  expect(new Set(bars!.colors.slice(1))).toEqual(new Set(['#5B7FA6']))
  await expect(p.locator('#productAbcDonutChart')).toBeHidden()
  await expect(p.locator('#productAbcShareChart')).toBeVisible()
  await expect(p.locator('#productSpreadFinding')).toContainText('of sales before adjustments')
  await expect(p.locator('#productAbcShareValues')).not.toHaveAttribute('open', '')
  await expect(p.locator('#productSalesGroupKey li')).toHaveCount(3)
  const [rank, spread] = [await p.locator('#productAnalyticalLayout > .chart-card').first().boundingBox(), await p.locator('#productAbcShareCard').boundingBox()]
  expect(rank!.width / (rank!.width + spread!.width)).toBeGreaterThan(0.55)
  await expect(p.locator('#ppReviewList li')).toHaveCount(3)
  await expect(p.locator('#caCatalogStatus')).not.toContainText('reopen')
  await expect(p.locator('#ppPlanningList li')).toHaveCount(4)
  await expect(p.locator('#ppPlanningList')).toContainText('Product links need review')
  await page.locator('#page-products').screenshot({ path: info.outputPath('products-1440.png') })
})

test('plain explanations stay closed until requested and preserve the purchase boundary', async ({ page }) => {
  await openProducts(page, 1440)
  const guide = page.locator('#productReadingGuide')
  await expect(guide).not.toHaveAttribute('open', '')
  await guide.locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(guide).toContainText('It is not net profit.')
  await expect(guide).toContainText('These groups do not set buying priority.')
  await expect(guide).toContainText('Results that still need review')
  await page.keyboard.press('Enter')
  await expect(guide).not.toHaveAttribute('open', '')
  await page.getByRole('tab', { name: 'Find a product', exact: true }).click()
  await expect(page.locator('#ppView-explorer > .pp-intro')).toContainText('Search the names in your sales records')
  await expect(page.locator('#productTable thead th')).toHaveText(['Rank', 'Product name', 'Net sales (₱)', 'Sales share (%)', 'Sales group', 'Details'])
  await page.getByRole('tab', { name: 'Planning studies', exact: true }).click()
  await expect(page.locator('#ppView-studies > .pp-intro')).toContainText('These studies do not approve stock purchases.')
  await expect(page.locator('#ppPlanning')).toContainText('Before ordering, check current stock, supplier lead times and expiry dates.')
})

test('category filter updates results; export keeps the full selected cohort', async ({ page }) => {
  await openProducts(page, 1440)
  const explorer = page.locator('#page-products').getByRole('tab', { name: 'Find a product', exact: true })
  await explorer.click()
  await page.locator('#productFiltersButton').click()
  const category = page.locator('#productFilterGroup #productCategorySelect')
  await category.selectOption('Medical')
  await expect(page.locator('#productAbcShareScope')).toContainText('Medical')
  await expect(page.locator('#productScopeText')).toContainText('Medical')
  await expect(explorer).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#productTable')).toBeVisible()
  await category.selectOption('All')
  await page.locator('#productFilterGroup #productCohortSelect').selectOption('all')
  await page.keyboard.press('Escape')
  await page.locator('#page-products').getByRole('tab', {name:'Find a product'}).click()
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
  await p.getByRole('tab', {name:'Sales summary'}).focus()
  await page.keyboard.press('ArrowRight')
  await expect(p.getByRole('tab', {name:'Find a product'})).toBeFocused()
  await expect(p.locator('#productTable')).toBeVisible()
  await expect(p.locator('#aiDemand')).toBeVisible()
  for (const [id, label] of [['#productConcentrationDetails', 'More about sales groups']]) {
    const summary = p.locator(`${id} > summary`)
    await expect(summary).toContainText(label)
    await summary.focus(); await page.keyboard.press('Enter')
    await expect(p.locator(id)).toHaveAttribute('open', '')
    await page.keyboard.press('Enter')
    await expect(p.locator(id)).not.toHaveAttribute('open', '')
  }
  await expect(p.locator('#paretoCurveChart')).toBeAttached()
  await p.getByRole('tab', {name:'Find a product'}).focus()
  await page.keyboard.press('End')
  await expect(p.getByRole('tab', {name:'Planning studies'})).toBeFocused()
  await expect(p.getByRole('tab', {name:'Planning studies'})).toHaveAttribute('aria-selected', 'true')
  await expect(p.locator('#ppPlanningList li')).toHaveCount(4)
  await expect(p.locator('#familyAbc')).toBeHidden()
  await p.locator('#ppStudyEvidence > summary').press('Enter')
  await expect(p.locator('#familyAbc')).toBeVisible()
  await p.locator('#productResearchDetails > summary').press('Enter')
  await expect(p.locator('#productResearchDetails')).toHaveAttribute('open', '')
  await p.getByRole('tab', {name:'Planning studies'}).focus()
  await page.keyboard.press('Home')
  await expect(p.getByRole('tab', {name:'Sales summary'})).toBeFocused()
  await expect(p.locator('#productCommercialDetails > summary')).toBeVisible()
  await p.locator('#productCommercialDetails > summary').press('Enter')
  await expect(p.locator('#productCommercialReviewTable')).toBeVisible()
})

test('phone width stacks cards in reading order without sideways scroll', async ({ page }, info) => {
  await openProducts(page, 390)
  const p = page.locator('#page-products')
  const [rank, spread] = [await p.locator('#productAnalyticalLayout > .chart-card').first().boundingBox(), await p.locator('#productAbcShareCard').boundingBox()]
  expect(spread!.y).toBeGreaterThan(rank!.y + rank!.height - 1)
  await expect(p.locator('#ppReview')).toBeHidden() // redundant review card remains removed; native evidence is reachable
  await expect(p.locator('#caCatalogContext')).toBeHidden()
  await expect(p.locator('#productSalesGroupKey')).toBeVisible()
  await fits(page)
  await page.locator('#page-products').screenshot({ path: info.outputPath('products-390.png') })
  for (const name of ['Find a product', 'Planning studies']) {
    await p.getByRole('tab', {name}).click()
    if (name === 'Find a product') {
      await expect(p.locator('#productTable tbody tr')).toHaveCount(5)
      await p.locator('#productTable tbody tr').first().getByText('View evidence', {exact:true}).click()
      await expect(p.getByRole('region', { name: 'Evidence for FIXTURE PRODUCT 1', exact: true })).toContainText('Sales group')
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
  await page.locator('#page-products').getByRole('tab', {name:'Find a product'}).click()
  await page.locator('#productTableSearch').fill('no-matching-product')
  await expect(page.locator('#productTableStatus')).toContainText('No product names match')
  await page.locator('#productTableSearch').fill('FIXTURE PRODUCT 1')
  await expect(page.locator('#productTable tbody tr')).not.toHaveCount(0)
  await page.locator('#page-products').getByRole('tab', {name:'Sales summary'}).click()
  await expect(page.locator('#productSpreadFinding')).toHaveText(population)
})

test('source loss clears displayed values and shares instead of retaining prior products', async ({page}) => {
  await openProducts(page, 1440)
  await page.evaluate(() => (window as any).setSalesSectorsData(null, 'Source unavailable'))
  await expect(page.locator('.pp-kpi dd:not(.pp-note)').first()).toHaveText('Unavailable')
  await expect(page.locator('.pp-kpi dd:not(.pp-note)').last()).toHaveText('Unavailable')
  await expect(page.locator('#productSpreadFinding')).toBeHidden()
  await expect(page.locator('#productAbcShareChart')).toBeHidden()
  await expect(page.locator('#productAbcShareStatus')).toContainText('unavailable')
})

for (const width of [320, 580, 1024]) {
  test(`all Product views and expanded evidence fit at ${width}px`, async ({page}) => {
    await openProducts(page, width)
    await fits(page)
    await page.locator('#page-products').getByRole('tab', {name:'Find a product'}).click()
    await page.locator('#productTable tbody tr').first().getByText('View evidence', {exact:true}).click()
    await fits(page)
    await page.locator('#page-products').getByRole('tab', {name:'Planning studies'}).click()
    await fits(page)
  })
}

for (const width of [320, 390, 580, 1024, 1440]) {
  test(`Product Sales matches Overview typography and spacing at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await mountDashboardHarness(page)
    const overview = await page.locator('#topbar-title').evaluate(title => {
      const heading = getComputedStyle(title)
      const content = getComputedStyle(document.querySelector('.medshield-root .content')!)
      return { family: heading.fontFamily, size: heading.fontSize, line: heading.lineHeight, padding: content.paddingLeft }
    })
    if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
    await page.locator('[data-dashboard-page="products"]').click()
    await expect(page.locator('#page-products .pp-kpi dd:not(.pp-note)').first()).toHaveText(/^₱[\d,]+/)
    const actual = await page.locator('#topbar-title').evaluate(title => {
      const heading = getComputedStyle(title)
      const content = getComputedStyle(document.querySelector('.medshield-root .content')!)
      return { family: heading.fontFamily, size: heading.fontSize, line: heading.lineHeight, padding: content.paddingLeft }
    })
    expect(actual).toEqual(overview)
    const p = page.locator('#page-products')
    await expect(p.locator('.pp-kpi dt').first()).toHaveCSS('font-size', '13px')
    for (const heading of [p.locator('.chart-title').first(), p.locator('#ppReviewTitle')]) {
      await expect(heading).toHaveCSS('font-size', '17px')
      await expect(heading).toHaveCSS('font-family', /^"?Inter"?/)
    }
    const inset = width <= 600 ? '16px' : '20px'
    for (const card of [p.locator('.pp-kpi').first(), p.locator('#productAnalyticalLayout > .chart-card').first(), p.locator('#ppReview')]) {
      await expect(card).toHaveCSS('padding-left', inset)
      await expect(card).toHaveCSS('padding-right', inset)
    }
    await expect(p).toHaveCSS('gap', inset)
    if (width <= 600) {
      const exports = page.locator('#productPageHeader .analytics-output-hub__menu > summary')
      const [exportBox, filterBox] = [await exports.boundingBox(), await page.locator('#productFiltersButton').boundingBox()]
      expect(Math.abs(exportBox!.width - filterBox!.width)).toBeLessThanOrEqual(1)
      expect(Math.abs(exportBox!.height - filterBox!.height)).toBeLessThanOrEqual(1)
      // The header is a framed scope card (6ff72d1): actions start at its inner content edge.
      const headerInner = await page.locator('#productPageHeader').evaluate(el => { const s = getComputedStyle(el); return el.getBoundingClientRect().x + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft) })
      expect(Math.abs(exportBox!.x - headerInner)).toBeLessThanOrEqual(1)
      await exports.press('Enter')
      await expect(page.locator('#productPageHeader .analytics-output-hub__menu-panel')).toBeVisible()
      await fits(page)
      await exports.press('Enter')
    }
    await page.locator('#productFiltersButton').click()
    await expect(page.locator('#productFilterGroup select').first()).toBeVisible()
    await fits(page)
    await page.keyboard.press('Escape')
    await p.getByRole('tab', { name: 'Find a product', exact: true }).press('Enter')
    await expect(p.locator('#productTable')).toBeVisible()
    await fits(page)
    if (width === 390 || width === 1440) await preview(page, info.outputPath(`product-explorer-${width}.png`))
    await p.getByRole('tab', { name: 'Planning studies', exact: true }).press('Enter')
    await p.locator('#ppStudyEvidence > summary').press('Enter')
    await expect(p.locator('#familyAbc')).toBeVisible()
    await fits(page)
    await p.locator('#ppStudyEvidence > summary').press('Enter')
    if (width === 390 || width === 1440) await preview(page, info.outputPath(`planning-studies-${width}.png`))
    await p.getByRole('tab', { name: 'Sales summary', exact: true }).press('Enter')
    await preview(page, info.outputPath(`product-sales-${width}.png`))
  })
}
