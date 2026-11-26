import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Values from the live Gold read of /api/sales/segment-receipt-forecast (decision 035, 23 Nov 2026).
const seg = (id: string, label: string, passed: boolean, wape: number, f: number, low: number, high: number) => ({
  id, label, study_rule_passed: passed, backtest: { wape_pct: wape, coverage_pct: 81.8, covered: 9, scored: 11 },
  next: { period: '2026Q4', forecast: f, low, high } })
const segments = {
  status: 'segment_receipt_forecast', latest_period: '2026-09',
  segments: [seg('private_accounts', 'Private accounts', true, 9.69, 135.5, 108.7, 157.6), seg('quezon', 'Quezon', false, 15.59, 95.5, 80.9, 125.3),
    seg('batangas', 'Batangas', false, 18.8, 40, 27.6, 60.5)],
  notes: { method: 'Next quarter = average of the last two quarters.', approval: 'Approved for planning while backtest error stays under 20% (decision 035).', limits: 'Not a procurement quantity.' },
  forecast_approved: false, planning_use_approved: true,
}

async function openForecast(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="forecast"]').click()
}

test('segment receipts show three Q4 ranges with error and approval note, independent of the company receipts feed', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/segment-receipt-forecast': segments })
  await openForecast(page)
  const list = page.locator('#rfSegments')
  await expect(list.locator('[data-segment]')).toHaveCount(3, { timeout: 15000 })
  await expect(list.locator('[data-segment="private_accounts"]')).toContainText('Private accounts · Oct–Dec 2026')
  await expect(list.locator('[data-segment="private_accounts"]')).toContainText('109–158 receipts')
  await expect(list.locator('[data-segment="quezon"]')).toContainText('81–125 receipts')
  await expect(list.locator('[data-segment="batangas"]')).toContainText('past error 18.8%')
  await expect(page.locator('#rfSegNote')).toContainText('under 20% (decision 035)')
  await expect(page.locator('#rfSegStatus')).toHaveText('Routine receipts, recorded sales through Sep 2026')
  // The company receipts route is not mocked (503): its own card says unavailable without hiding the segments.
  await expect(page.locator('#rfStatus')).toHaveText('Receipt forecast unavailable. Reopen Forecast to retry.')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('segment receipts show an explicit unavailable state with no values', async ({ page }) => {
  await mountDashboardHarness(page)
  await openForecast(page)
  await expect(page.locator('#rfSegStatus')).toHaveText('Segment forecast unavailable. Reopen Forecast to retry.', { timeout: 15000 })
  await expect(page.locator('#rfSegments')).toBeHidden()
  await expect(page.locator('#rfSegNote')).toBeHidden()
})
