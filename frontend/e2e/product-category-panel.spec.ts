import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixtures: exercise wiring, wording and layout only, never warehouse acceptance.
const cat = (category: string, net: number, share: number, subs: [string, number][]) => ({ category, net_php: net, share_pct: share,
  subcategories: subs.map(([subcategory, n]) => ({ subcategory, net_php: n, labels: 2, share_of_category_pct: 100 * n / net })) })
const categories = {
  status: 'product_categories_candidate', source: { total_php: 1000 },
  all_years: [cat('Medicines (Rx & OTC)', 700, 70, [['Anti-infectives', 500], ['Cardiovascular & antithrombotic', 200]]),
    cat('Hospital & surgical supplies', 150, 15, [['Gloves', 150]]),
    cat('Food & beverages', 100, 10, [['Water & drinks', 100]]),
    cat('Unclassified', 50, 5, [['Other', 50]])],
  years: [{ year: 2026, total_php: 400, categories: [cat('Medicines (Rx & OTC)', 400, 100, [['Anti-infectives', 400]])] }],
  notes: { classification: 'Classification note.', not_in_catalog: 'Not in catalog note.' },
}
const businessTaxonomy = {
  source: { years_covered: '2025–2026', total_php: 1000, latest_month: '2026-09' },
  scope_summary: [
    { analysis_scope: 'medical', net_sales_php: 850, share_pct: 85.0, gross_margin_pct: 45, large_order_share_pct: 20 },
    { analysis_scope: 'non_medical', net_sales_php: 100, share_pct: 10.0, gross_margin_pct: 30, large_order_share_pct: 0 },
    { analysis_scope: 'unclassified', net_sales_php: 50, share_pct: 5.0, gross_margin_pct: null, large_order_share_pct: 0 },
  ],
  all_years: [],
  years: [{
    year: 2026,
    total_php: 400,
    scope_summary: [{ analysis_scope: 'medical', net_sales_php: 400, share_pct: 100.0, gross_margin_pct: 48, large_order_share_pct: 10 }],
    categories: [],
  }],
  diagnostic_yoy: null,
  prescriptive_posture: { categories: [], guardrail: 'Scenario only.' },
}

async function openProducts(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="products"]').click()
}

test('Products shows sales by business category using approved analysis scope, a year filter and a CSV', async ({ page }) => {
  await mountDashboardHarness(page, {
    '/api/sales/product-categories': categories,
    '/api/sales/business-category-analytics': businessTaxonomy,
  })
  await openProducts(page)
  const panel = page.locator('#pcPanel')
  await expect(panel).toBeVisible()
  await expect(page.locator('#pcStatus')).toHaveText('Live data · reconciled to recorded sales')
  await expect(page.locator('#pcList > li')).toHaveCount(4)
  // Food & beverages must NOT be counted as medical (85.0% medical core, 10.0% non-medical, 5.0% unclassified).
  await expect(page.locator('#pcSummary')).toContainText('Medicines (Rx & OTC) lead with 70.0%. By approved analysis scope: medical core 85.0%, non-medical 10.0%, unclassified 5.0%.')
  await page.locator('#pcList summary').first().click()
  await expect(page.locator('#pcList table').first()).toContainText('Anti-infectives')
  await page.locator('#pcYear').selectOption('2026')
  await expect(page.locator('#pcList > li')).toHaveCount(1)
  await expect(page.locator('#pcSummary')).toContainText('medical core 100.0%')
  const download = page.waitForEvent('download')
  await page.locator('#pcExport').click()
  expect((await download).suggestedFilename()).toBe('medshield_product_categories_2026.csv')
})

test('product categories show an unavailable state with Retry and recover when the gateway recovers', async ({ page }) => {
  await mountDashboardHarness(page, {})
  let fail = true
  await page.route('**/api/sales/product-categories', route => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (fail) return route.fulfill({ status: 503, headers, json: { code: 'PRODUCT_CATEGORIES_UNAVAILABLE' } })
    return route.fulfill({ status: 200, headers, json: categories })
  })
  await openProducts(page)
  await expect(page.locator('#pcStatus')).toHaveText('Product categories unavailable. No substitute values are shown.')
  await expect(page.locator('#pcList > li')).toHaveCount(0)
  await expect(page.locator('#pcExport')).toBeDisabled()
  await expect(page.locator('#pcRetry')).toBeVisible()
  fail = false
  await page.locator('#pcRetry').click()
  await expect(page.locator('#pcList > li')).toHaveCount(4)
  await expect(page.locator('#pcExport')).toBeEnabled()
})
