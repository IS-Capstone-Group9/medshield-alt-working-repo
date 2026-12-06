import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixture: exercises wiring, wording and layout only.
const month = (m: string, actual: number, est: number, mean6: number) => ({ month: m, month_to_date_php: est * 0.4, median_share_by_day_pct: 56, pace_php: est,
  mean6_php: mean6, estimate_php: est, actual_php: actual, estimate_error_pct: 100 * (est - actual) / actual, mean6_error_pct: 100 * (mean6 - actual) / actual })
const recent = Array.from({ length: 12 }, (_, i) => month(`2025-${String(i + 1).padStart(2, '0')}`, 10e6 + i * 1e6, 11e6 + i * 1e6, 9e6))
const payload = (state: 'estimate' | 'before_day' | 'waiting') => ({
  status: 'month_end_estimate',
  method: { day: 20, weight_month_to_date: 0.75, share_window_months: 24, reference: 'mean_6', registration_sha256_prefix: 'abcdef123456' },
  source: { gold: 'pinned Gold v0 (original itemized candidates)', first_month: '2020-01', latest_month: '2025-12', latest_delivery: '2025-12-30', today: '2026-02-21' },
  current: { month: '2026-02', state, day_of_month: 21, estimate: state === 'estimate' ? { month_to_date_php: 8e6, median_share_by_day_pct: 55, pace_php: 14.5e6, mean6_php: 12e6, estimate_php: 13.9e6 } : null },
  recent, recent_summary: { months: 12, estimate: { wape_pct: 30.3, bias_pct: 4.1 }, mean6: { wape_pct: 37, bias_pct: -20 } },
  evaluation: { window: '2024-01..2026-09', months: 33, estimate: { wape_pct: 28.75, bias_pct: -2.27 }, mean6: { wape_pct: 41.8, bias_pct: -24.2 }, reproduces_registered: true },
  notes: { basis: 'Basis note.', status: 'Status note.', limits: 'Limits note.' },
})
async function openForecast(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="forecast"]').first().click()
  await page.getByRole('tab', { name: 'Past accuracy', exact: true }).click()
}

test('Forecast shows the day-20 estimate waiting for current-month sales', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/forecast/month-end-estimate': payload('waiting') })
  await openForecast(page)
  await expect(page.locator('#meFinding')).toContainText('Historical replay · Sales recorded through December 2025')
  await expect(page.locator('#meNow')).toContainText('No sales data for this month')
  await expect(page.locator('#meNowLabel')).toHaveText('This month (February 2026)')
  await expect(page.locator('#meEval')).toContainText('six-month average 41.8%')
  await expect(page.locator('#meRecent')).toContainText('30.3%')
  await expect(page.locator('#meTable tbody tr')).toHaveCount(12)
  await expect(page.locator('#meTable tbody tr').first()).toContainText('Dec 2025')
  await expect(page.locator('#meStatus')).toContainText('retrospective candidate')
  await expect(page.locator('#meComparison')).toBeVisible()
  await expect(page.locator('#meComparisonBusinessAnswer')).toHaveCount(0)
  await page.getByRole('button', { name: 'View monthly replay' }).click()
  await expect(page.getByRole('heading', { name: 'Day-20 monthly replay' })).toBeFocused()
  await expect(page.locator('#forecastAccuracySummary')).toBeHidden()
  await expect(page.locator('#meChart')).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export replay CSV' }).click()
  const csv = await readFile((await (await download).path())!, 'utf8')
  expect(csv.split('\r\n')).toHaveLength(13)
  expect(csv).toContain('"2025-12","21000000","22000000","9000000"')
  expect(csv).toContain('"retrospective_candidate"')
  await page.locator('#meBack').click()
  await expect(page.locator('#forecastAccuracySummary')).toBeVisible()
  await expect(page.locator('#meOpenReplay')).toBeFocused()
})

test('Forecast shows a live estimate from day 20 and a before-day message earlier', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/forecast/month-end-estimate': payload('estimate') })
  await openForecast(page)
  await expect(page.locator('#meNow')).toContainText('₱13.9M')
  await expect(page.locator('#meNow')).toContainText('sold by the 20th ₱8.0M')
  await expect(page.locator('#meFinding')).not.toContainText('past months only')
})

test('month-end estimate shows an unavailable state with no values and fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, {})
  await openForecast(page)
  await expect(page.locator('#meStatus')).toContainText('unavailable')
  await expect(page.locator('#meResult')).toBeHidden()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('populated month-end estimate fits a phone without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, { '/api/forecast/month-end-estimate': payload('before_day') })
  await openForecast(page)
  await expect(page.locator('#meNow')).toContainText('From 20 Feb')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.locator('#monthEndEstimate').screenshot({ path: test.info().outputPath('month-end-390.png') })
})
