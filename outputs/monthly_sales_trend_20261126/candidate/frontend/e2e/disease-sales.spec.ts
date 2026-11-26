import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixture: exercises wiring, wording and layout only.
const months = Array.from({ length: 24 }, (_, i) => ({ period: `${2021 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`, cases: (i % 12) === 7 ? 900 : 100, sales_php: i === 23 ? null : 1_000_000 + (i % 12) * 10_000 }))
const diseaseSales = {
  source: { regions: 'CALABARZON, MIMAROPA and Bicol (DOH monthly cases)' }, window: { correlationFrom: 2021, correlationTo: 2025 },
  groups: [{ disease_group: 'Dengue', categories: ['ANALGESIC_ANTIPYRETIC', 'CRITICAL_CARE'], months, correlation: -0.05, months_compared: 23, peak_case_month: 8, peak_sales_month: 6 },
    { disease_group: 'ILI', categories: ['RESPIRATORY'], months, correlation: 0.3, months_compared: 23, peak_case_month: 10, peak_sales_month: 6 }],
  notes: { reading: 'Reading note.', mapping: 'Mapping note.' },
}
async function openPage(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="weather-validation"]').first().click()
}

test('External context shows disease cases beside sales as context, with the table on request', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/disease-sales': diseaseSales })
  await openPage(page)
  await expect(page.locator('#dsFinding')).toContainText('2021–2025 · 23 paired months')
  await expect(page.locator('#dsPeakCases')).toHaveText('Aug')
  await expect(page.locator('#dsLink')).toHaveText('-0.05')
  await expect(page.locator('#dsChart')).toBeVisible()
  await expect(page.locator('#dsTable')).toBeHidden()
  await page.locator('#dsGroup').selectOption('ILI')
  await expect(page.locator('#dsPeakCases')).toHaveText('Oct')
  await expect(page.locator('#dsLink')).toHaveText('0.30')
  await page.locator('#dsDiseaseSalesDetails > summary').click()
  await expect(page.locator('#dsTable tbody tr').first()).toContainText('No sales record')
})

test('disease and sales context shows an unavailable state with no values and fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, {})
  await openPage(page)
  await expect(page.locator('#dsStatus')).toContainText('unavailable')
  await expect(page.locator('#dsPeakCases')).toHaveText('–')
  await expect(page.locator('#dsChart')).toBeHidden()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
