import { expect, test } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const ingredientName = 'An ingredient with a long candidate catalog name'
const ingredientSales = {
  years: [2018, 2025], latest_year: 2025, distinct_ingredients: 2, resolved_pct_all_years: 74,
  ingredients: [
    { generic_inn: ingredientName, atc_group: 'Fixture group', net_php_all_years: 1234567.89, share_of_resolved_pct: 100, net_php_latest_year: 350000 },
    { generic_inn: 'Another ingredient', atc_group: null, net_php_all_years: -12.50, share_of_resolved_pct: null, net_php_latest_year: -12.5 },
  ],
  notes: { basis: 'Candidate ingredient mapping.', excluded: 'Unmapped products are excluded.' },
}

for (const width of [390, 1440]) {
  test(`product and ingredient rankings are readable at ${width}px`, async ({ page }, info) => {
    const ingredientReads: string[] = []
    page.on('request', request => {
      if (request.method() === 'GET' && new URL(request.url()).pathname === '/api/sales/active-ingredients') ingredientReads.push(request.url())
    })
    await page.setViewportSize({ width, height: 900 })
    await mountDashboardHarness(page, { '/api/sales/active-ingredients': ingredientSales })
    if (width < 1024) await page.locator('.nav-toggle').click()
    await page.locator('[data-dashboard-page="products"]').click()
    const panel = page.locator('#aiDemand')
    await expect(page.locator(width < 560 ? '#productRankingList' : '#productBarChart')).toBeVisible()
    await expect(panel).toBeHidden()
    await expect(page.locator('#productTable')).toBeHidden()
    expect(ingredientReads).toHaveLength(0)
    await page.locator('#productIngredientDetails > summary').press('Enter')
    await expect(panel.getByRole('heading', { name: 'Net sales by active ingredient' })).toBeVisible()
    await expect(panel.locator('#aiStatus')).toHaveText('Itemized sales · 2018–2025 · Candidate mapping')
    await expect(panel.locator('#aiExcluded')).toHaveText('26.0%')
    expect(ingredientReads).toHaveLength(1)
    await expect(panel.locator('#aiFinding')).toContainText(ingredientName)
    if (width < 560) {
      await expect(page.locator('#productRankingList li').first()).toContainText('FIXTURE PRODUCT 1')
      await expect(page.locator('#productRankingList li').first()).toContainText('Net sales ₱2.4M')
      await expect(page.locator('#productBarChart')).toBeHidden()
      await expect(panel.locator('#aiRankingList li').first()).toContainText(ingredientName)
      await expect(panel.locator('#aiChart')).toBeHidden()
    } else {
      await expect(page.locator('#productBarChart')).toBeVisible()
      await expect(panel.getByRole('img', { name: /recorded net sales in pesos, 2018–2025/ })).toBeVisible()
      await expect(panel.locator('#aiRankingList')).toBeHidden()
    }
    await expect(panel.locator('#aiTable')).toBeHidden()
    await panel.screenshot({ path: info.outputPath(`ingredients-${width}.png`) })
    await panel.locator('#aiDemandDetails > summary').press('Enter')
    await expect(panel.getByRole('region', { name: 'Exact net sales by active ingredient' })).toBeVisible()
    await expect(panel.locator('#aiTable tbody tr').first()).toContainText('₱1,234,567.89')
    await expect(panel.locator('#aiTable tbody tr').last()).toContainText('-₱12.50')
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  })
}

test('missing ingredient sales leaves a compact unavailable state', async ({ page }) => {
  await mountDashboardHarness(page)
  await page.locator('[data-dashboard-page="products"]').click()
  await page.locator('#productIngredientDetails > summary').press('Enter')
  await expect(page.locator('#aiStatus')).toContainText('Ingredient sales unavailable')
  for (const id of ['aiMetrics', 'aiPlot', 'aiRankingList']) await expect(page.locator('#' + id)).toBeHidden()
})
