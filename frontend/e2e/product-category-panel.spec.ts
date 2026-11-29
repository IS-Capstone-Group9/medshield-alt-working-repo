import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixtures: exercise wiring, wording and layout only, never warehouse acceptance.
const cat = (category: string, net: number, share: number, subs: [string, number][]) => ({ category, net_php: net, share_pct: share,
  subcategories: subs.map(([subcategory, n]) => ({ subcategory, net_php: n, labels: 2, share_of_category_pct: 100 * n / net })) })
const categories = {
  status: 'product_categories_candidate', source: { total_php: 1000 },
  all_years: [cat('Medicines (Rx & OTC)', 700, 70, [['Anti-infectives', 500], ['Cardiovascular & antithrombotic', 200]]),
    cat('Hospital & surgical supplies', 200, 20, [['Gloves', 200]]), cat('Non-medical goods', 100, 10, [['Office & printing', 100]])],
  years: [{ year: 2026, total_php: 400, categories: [cat('Medicines (Rx & OTC)', 400, 100, [['Anti-infectives', 400]])] }],
  notes: { classification: 'Classification note.', not_in_catalog: 'Not in catalog note.' },
}

async function openProducts(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="products"]').click()
}

test('Products shows sales by business category with subcategories, a year filter and a CSV', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/product-categories': categories })
  await openProducts(page)
  const panel = page.locator('#pcPanel')
  await expect(panel).toBeVisible()
  await expect(page.locator('#pcStatus')).toHaveText('Live data · reconciled to Gold')
  await expect(page.locator('#pcList > li')).toHaveCount(3)
  await expect(page.locator('#pcSummary')).toContainText('Medicines (Rx & OTC) lead with 70.0%; pharmacy, hospital and medical lines together are 90.0%.')
  await page.locator('#pcList summary').first().click()
  await expect(page.locator('#pcList table').first()).toContainText('Anti-infectives')
  await page.locator('#pcYear').selectOption('2026')
  await expect(page.locator('#pcList > li')).toHaveCount(1)
  const download = page.waitForEvent('download')
  await page.locator('#pcExport').click()
  expect((await download).suggestedFilename()).toBe('medshield_product_categories_2026.csv')
})

test('product categories show an unavailable state with no values when the gateway fails', async ({ page }) => {
  await mountDashboardHarness(page, {})
  await page.route('**/api/sales/product-categories', route => route.fulfill({ status: 503, json: { code: 'PRODUCT_CATEGORIES_UNAVAILABLE' } }))
  await openProducts(page)
  await expect(page.locator('#pcStatus')).toHaveText('Product categories unavailable. No substitute values are shown. Reload the page to retry.')
  await expect(page.locator('#pcList > li')).toHaveCount(0)
})
