import { test, expect } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const SAMPLE_RECEIPT_FORECAST = {
  status: 'receipt_forecast',
  latest_period: '2026-09',
  month: {
    test: [
      { period: '2026-04', actual: 108, forecast: 102, low: 80, high: 128, covered: true },
      { period: '2026-05', actual: 115, forecast: 104, low: 82, high: 131, covered: true },
      { period: '2026-06', actual: 98, forecast: 106, low: 84, high: 133, covered: true },
      { period: '2026-07', actual: 121, forecast: 105, low: 83, high: 132, covered: true },
      { period: '2026-08', actual: 112, forecast: 108, low: 85, high: 136, covered: true },
      { period: '2026-09', actual: 119, forecast: 110, low: 87, high: 138, covered: true },
    ],
    backtest: { wape_pct: 14.0, bias_pct: -3.7, coverage_pct: 81.8, covered: 27, scored: 33 },
    reliability: {
      windows: [
        { window: '2024', scored: 12, wape_pct: 12.1, bias_pct: 1.2, coverage_pct: 83.3, covered: 10, low_count: false },
        { window: '2025', scored: 12, wape_pct: 13.8, bias_pct: -2.4, coverage_pct: 83.3, covered: 10, low_count: false },
        { window: '2026', scored: 9, wape_pct: 16.2, bias_pct: -9.5, coverage_pct: 77.8, covered: 7, low_count: false },
      ],
      note: 'Historical windows of the registered backtest.',
    },
    next: { period: '2026-10', forecast: 109.5, low: 83, high: 140 },
  },
  quarter: {
    test: [
      { period: '2025Q2', actual: 290, forecast: 275, low: 230, high: 320, covered: true },
      { period: '2025Q3', actual: 305, forecast: 288, low: 240, high: 336, covered: true },
      { period: '2025Q4', actual: 318, forecast: 298, low: 249, high: 347, covered: true },
      { period: '2026Q1', actual: 324, forecast: 312, low: 261, high: 363, covered: true },
      { period: '2026Q2', actual: 321, forecast: 321, low: 268, high: 374, covered: true },
      { period: '2026Q3', actual: 352, forecast: 323, low: 270, high: 376, covered: true },
    ],
    backtest: { wape_pct: 10.0, bias_pct: -2.8, coverage_pct: 81.8, covered: 9, scored: 11 },
    reliability: {
      windows: [
        { window: '2024', scored: 4, wape_pct: 7.8, bias_pct: 0.4, coverage_pct: 75.0, covered: 3, low_count: false },
        { window: '2025', scored: 4, wape_pct: 8.0, bias_pct: -1.1, coverage_pct: 100.0, covered: 4, low_count: false },
        { window: '2026', scored: 3, wape_pct: 14.7, bias_pct: -7.9, coverage_pct: 66.7, covered: 2, low_count: true },
      ],
      note: 'Historical windows of the registered backtest.',
    },
    next: { period: '2026Q4', forecast: 328.5, low: 278, high: 378 },
  },
}

test('Past accuracy mounts receipt accuracy card above peso accuracy with monthly/quarterly toggle and zero overflow', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page, {
    '/api/sales/receipt-forecast': SAMPLE_RECEIPT_FORECAST,
  })

  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.locator('#forecastTask-1').click()

  const card = page.locator('#rfAccuracyCard')
  await expect(card).toBeVisible()
  await expect(card.locator('#rfaWape')).toHaveText('14.0%')
  await expect(card.locator('#rfaCov')).toHaveText('81.8%')
  await expect(card.locator('#rfaBias')).toHaveText('−3.7%')
  await expect(card.locator('#rfaChart svg[role="img"]')).toBeVisible()

  // Confirm receipt accuracy card sits directly above #forecastAccuracySummary (peso accuracy)
  const isFirst = await page.evaluate(() => {
    const panel = document.querySelector('#forecastAccuracyPanel')
    return panel?.firstElementChild?.id === 'rfAccuracyCard'
  })
  expect(isFirst).toBe(true)

  // Switch to Quarterly without refetching
  await card.locator('[data-rfa-mode="quarter"]').click()
  await expect(card.locator('#rfaWape')).toHaveText('10.0%')
  await expect(card.locator('#rfaCovSub')).toContainText('9 of 11 tested quarters inside range')
  await expect(card.locator('#rfaRange')).toHaveText('Q2 2025–Q3 2026')

  // Expand details table
  await card.locator('#rfaDetails summary').click()
  await expect(card.locator('#rfaPeriodsTable tbody tr')).toHaveCount(6)
  await expect(card.locator('#rfaYearTable tbody tr')).toHaveCount(3)

  // Mobile 390px zero horizontal overflow inside the card
  await page.setViewportSize({ width: 390, height: 844 })
  const cardOverflow = await card.evaluate(el => el.scrollWidth - el.clientWidth)
  expect(cardOverflow).toBeLessThanOrEqual(1)
})

test('Receipt accuracy card fails closed on 503 and recovers on retry', async ({ page }) => {
  await mountDashboardHarness(page, {})

  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.locator('#forecastTask-1').click()

  const card = page.locator('#rfAccuracyCard')
  await expect(card.locator('#rfaStatus')).toContainText('Receipt accuracy unavailable. No substitute figures shown.')
  await expect(card.locator('#rfaBody')).toBeHidden()
  await expect(card.locator('#rfaRetry')).toBeVisible()

  await page.route('**/api/sales/receipt-forecast', route =>
    route.fulfill({
      status: 200,
      headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' },
      contentType: 'application/json',
      body: JSON.stringify(SAMPLE_RECEIPT_FORECAST),
    }),
  )
  await card.locator('#rfaRetry').click()
  await expect(card.locator('#rfaBody')).toBeVisible()
  await expect(card.locator('#rfaWape')).toHaveText('14.0%')
})
