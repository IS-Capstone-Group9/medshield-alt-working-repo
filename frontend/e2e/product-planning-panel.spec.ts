import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixtures: exercise wiring, wording and layout only, never warehouse acceptance.
const item = (product: string, flag: string, net: number) => ({ product, business_category: 'Medicines (Rx & OTC)', generic: 'x', abc: 'C', months_sold: 2, net_php_24m: net, last_sold: '2026-05', flag, reason: 'Reason ' + product })
const planning = {
  latest_month: '2026-09', target_month: '2026-10',
  reduce: { list_limit_per_flag: 300, counts: [{ flag: 'consolidate', labels: 1, net_php_24m: 50 }, { flag: 'slow_mover', labels: 2, net_php_24m: 9 }, { flag: 'non_core', labels: 1, net_php_24m: 4 }, { flag: 'dormant', labels: 5, net_php_24m: 0 }, { flag: 'keep', labels: 3, net_php_24m: 900 }],
    items: [item('DUP A', 'consolidate', 50), item('SLOW A', 'slow_mover', 6), item('SLOW B', 'slow_mover', 3), item('RICE', 'non_core', 4)] },
  predict: { validated: { auc_candidate: 0.87, brier_candidate: 0.142, brier_baseline: 0.244, cases: 3448 },
    families: [{ family: 'FAM A', business_category: 'Vaccines & biologics', months_sold_last_6: 6, probability: 0.98, outlook: 'likely', net_php_12m: 1000 },
      { family: 'FAM B', business_category: 'Medicines (Rx & OTC)', months_sold_last_6: 1, probability: 0.1667, outlook: 'unlikely', net_php_12m: 100 }] },
  forecast: { total_point_php: 100, backtest: { test_wape_pct: 40.5, test_bias_pct: -0.5, test_inside_range_pct: 87, cases_test: 462 },
    ingredients: [{ ingredient: 'co-amoxiclav', atc_group: 'J Antiinfectives For Systemic Use', point_php: 100, low_php: 0, high_php: 184 }] },
}

async function openStudies(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="products"]').click()
  await page.getByRole('tab', { name: 'Planning studies', exact: true }).click()
}

test('Planning studies shows reduce, predict and forecast with exports', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/product-planning': planning })
  await openStudies(page)
  await expect(page.locator('#planPanel')).toBeVisible()
  await expect(page.locator('#planStatus')).toContainText('sales through Sep 2026')
  await expect(page.locator('#planHeadline li')).toHaveCount(3)
  await expect(page.locator('#planHeadline')).toContainText('1 of 2 top families likely to sell')
  await page.locator('#planPanelDetails > summary').click()
  await expect(page.locator('#planReduceCards li')).toHaveCount(5)
  await expect(page.locator('#planReduceTable tbody tr')).toHaveCount(1)
  await page.locator('#planFlag').selectOption('slow_mover')
  await expect(page.locator('#planReduceTable tbody tr')).toHaveCount(2)
  await expect(page.locator('#planReduceNote')).toContainText('Showing 2 of 2 labels')
  await expect(page.locator('#planPredictTable tbody tr').first()).toContainText('98%')
  await expect(page.locator('#planPredictNote')).toContainText('AUC 0.87')
  await expect(page.locator('#planForecastTable tbody tr')).toHaveCount(1)
  await expect(page.locator('#planForecastNote')).toContainText('87% of actuals inside the range')
  const download = page.waitForEvent('download')
  await page.locator('#planPredictExport').click()
  expect((await download).suggestedFilename()).toBe('medshield_sell_outlook_2026-10.csv')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('product planning shows an unavailable state with no values when the gateway fails', async ({ page }) => {
  await mountDashboardHarness(page, {})
  await page.route('**/api/sales/product-planning', route => route.fulfill({ status: 503, json: { code: 'PRODUCT_PLANNING_UNAVAILABLE' } }))
  await openStudies(page)
  await expect(page.locator('#planStatus')).toHaveText('Product planning unavailable. No substitute values are shown. Reload the page to retry.')
  await expect(page.locator('#planPredictTable tbody tr')).toHaveCount(0)
})
