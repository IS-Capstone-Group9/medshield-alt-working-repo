import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixture: exercises wiring, wording and layout only.
const reading = (key: string, label: string, n: number, share: number, err: { low: number; high: number } | null, top: string[]) =>
  ({ reading: key, label, ingredients: n, value_share_pct: share, past_forecast_error_pct: err, top_ingredients: top })
const ing = (name: string, pattern: string, large: boolean, r: string, net: number) =>
  ({ ingredient: name, atc_group: 'J Antiinfectives For Systemic Use', abc: 'A', pattern, large_order_led: large, routine_months: 12, abc_previous: 'A', pattern_previous: pattern, net_php: net, reading: r })
const payload = {
  source: { window_current: '2024-10..2026-09', window_classified: '2022-10..2024-09', rules_sha256: 'f'.repeat(64), catalog_version: 'catalog v2 (19-20 Nov 2026)' },
  coverage: { ingredients: 5, share_of_current_sales_pct: 73.6 },
  checks: { A_class_stable: { ingredient: 55.7, label: 13, rule: 'r', outcome: 'fail' }, pattern_stable: { ingredient: 79.1, label: 58.6, rule: 'r', outcome: 'pass' },
    error_order: { ingredient: null, label: null, rule: 'r', outcome: 'fail' } },
  readings: [reading('forecast', 'Forecast usable: reorder from the forecast', 1, 2.5, { low: 50.4, high: 50.4 }, ['vitamin c']),
    reading('buffer', 'Forecast rough: reorder with a larger buffer', 1, 20.9, { low: 88.5, high: 88.5 }, ['cefuroxime']),
    reading('on_demand', 'Forecast unreliable: order on demand and review', 1, 17.3, { low: 114.2, high: 119 }, ['omeprazole']),
    reading('readiness', 'Large orders lead: plan for readiness, not a forecast', 1, 58.7, null, ['rabies vaccine']),
    reading('too_few', 'Too few routine sales to classify', 1, 0.6, null, ['bcg vaccine'])],
  ingredients: [ing('rabies vaccine', 'intermittent', true, 'readiness', 24_925_310), ing('cefuroxime', 'erratic', false, 'buffer', 9_000_000),
    ing('omeprazole', 'lumpy', false, 'on_demand', 7_000_000)],
  notes: { basis: 'Basis note.', status: 'Status note.', limits: 'Limits note.' },
}
async function openProducts(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="products"]').first().click()
  await page.getByRole('tab', {name: 'Planning studies', exact: true}).click()
  await page.locator('#ppStudyEvidence > summary').press('Enter')
  await expect(page.locator('#ingredientSegments')).toBeVisible()
}

test('Products shows how to plan each active ingredient', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/ingredient-segments': payload })
  await openProducts(page)
  await expect(page.locator('#segFinding')).toHaveText('In Oct 2024–Sep 2026, 59% of medicine sales came from ingredients led by large orders, where a monthly forecast does not help; plan for readiness instead. A point forecast is worth using for only 2.5% of sales.')
  await expect(page.locator('#segPattern')).toContainText('79%')
  await expect(page.locator('#segPattern')).toContainText('check passed')
  await expect(page.locator('#segAbc')).toContainText('check failed, so it is refreshed each period')
  await expect(page.locator('#segForecast')).toContainText('past error about 50%')
  await expect(page.locator('#segReadings tbody tr')).toHaveCount(5)
  await expect(page.locator('#segReadings tbody tr').nth(2)).toContainText('114%–119%')
  await expect(page.locator('#segReadings tbody tr').nth(3)).toContainText('No point forecast')
  await expect(page.locator('#segIngredients tbody tr').first()).toContainText('Rabies vaccine')
  await expect(page.locator('#segIngredients tbody tr').first()).toContainText('Plan for readiness')
  await expect(page.locator('#segStatus')).toContainText('candidate')
  await expect(page.locator('#segChart')).toBeVisible()
})

test('ingredient segments show an unavailable state with no values and fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, {})
  const requestErrors: string[] = []
  page.on('pageerror', error => {
    if (error.message.includes('/api/sales/ingredient-segments')) requestErrors.push(error.message)
  })
  await openProducts(page)
  await expect(page.locator('#segStatus')).toContainText('unavailable')
  await expect(page.locator('#segReadiness')).toHaveText('–')
  await expect(page.locator('#segReadings tbody tr')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  expect(requestErrors).toEqual([])
})

test('populated segments fit a phone without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, { '/api/sales/ingredient-segments': payload })
  await openProducts(page)
  await expect(page.locator('#segIngredients tbody tr')).toHaveCount(3)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.locator('#ingredientSegments').screenshot({ path: test.info().outputPath('segments-390.png') })
})
