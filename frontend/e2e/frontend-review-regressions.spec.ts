import { test, expect } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

test('receipt forecast panel labels past target month/quarter as stored projections with Retry recovery', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await mountDashboardHarness(page, {})
  let fail = true
  await page.route('**/api/sales/receipt-forecast', (route) => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (fail) return route.fulfill({ status: 503, headers, json: { code: 'RECEIPT_FORECAST_UNAVAILABLE' } })
    return route.fulfill({
      status: 200,
      headers,
      json: {
        latest_period: '2026-09',
        month: {
          test: [{ period: '2026-09', actual: 120, forecast: 115, low: 95, high: 135, covered: true }],
          backtest: { wape_pct: 9.8, bias_pct: -1.2, coverage_pct: 80, covered: 8, scored: 10 },
          next: { period: '2026-10', forecast: 112.4, low: 92, high: 134 },
        },
        quarter: {
          test: [{ period: '2026Q3', actual: 392, forecast: 320, low: 270, high: 370, covered: false }],
          backtest: { wape_pct: 10.0, bias_pct: -2.0, coverage_pct: 73, covered: 8, scored: 11 },
          next: { period: '2026Q4', forecast: 328.5, low: 278, high: 378 },
        },
        notes: { method: 'Mean of recent periods.', evidence: 'Baseline.', limits: 'Not a purchase order.' },
      },
    })
  })
  await page.locator('[data-dashboard-page="forecast"]').click()
  await expect(page.locator('#rfStatus')).toContainText('Receipt forecast unavailable')
  await expect(page.locator('#rfRetry')).toBeVisible()
  fail = false
  await page.locator('#rfRetry').click()
  await expect(page.locator('#rfStatus')).toContainText('Sales through Sep 2026')
  await expect(page.locator('#rfMonthLabel')).toContainText('Oct 2026 stored projection (from Sep 2026 sales)')
  await expect(page.locator('#rfQuarterLabel')).toContainText('Q4 2026 (Oct–Dec 2026) outlook · issued from Sep 2026 sales')
})

test('Audit Logs displays full timestamps including the year', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await mountDashboardHarness(page, {
    '/api/audit': [
      {
        log_id: 1,
        username: 'admin@medshield.ph',
        action: 'LOGIN_SUCCESS',
        detail: 'Signed in',
        ip_address: '127.0.0.1',
        created_at: '2026-12-02T12:14:00.000Z',
      },
    ],
  })
  await page.locator('[data-dashboard-page="audit-logs"]').click()
  await expect(page.locator('#auditLogsTableBody')).toContainText('2026')
})
