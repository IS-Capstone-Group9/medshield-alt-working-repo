import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixtures: exercise wiring, wording and layout only.
const months = Array.from({ length: 14 }, (_, i) => ({ period: `2025-${String(i + 1).padStart(2, '0')}`.replace('2025-13', '2026-01').replace('2025-14', '2026-02'), base_php: 4_000_000, large_php: i % 2 ? 6_000_000 : 0 }))
const streams = { threshold_php: 500_000, months, base_next_month_reference_php: 7_400_000, retrospective_lead1: { base: { wape_pct: 36.7 } } }
const breakdowns = { large_orders: { chance: { next_month_pct: 67 } } }
const readiness = { next_period: '2026-03', government_range: { p10_php: 0, p90_php: 6_600_000 } }
async function openForecast(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="forecast"]').first().click()
}

test('Forecast leads with next month at a glance: routine estimate, error, big-order chance and tender range', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/sales-streams': streams, '/api/sales/diagnostic-breakdowns': breakdowns, '/api/sales/readiness': readiness })
  await openForecast(page)
  await expect(page.locator('#fgFinding')).toHaveText('March 2026: expect about ₱7.4M in routine sales (usually within ±37%). A big order is likely (67%); be ready for up to ₱6.6M in government tenders.')
  await expect(page.locator('#fgRange')).toHaveText('Up to ₱6.6M')
  await expect(page.locator('#fgChart')).toBeVisible()
  await expect(page.locator('#fgTable')).toBeHidden()
  await page.locator('#fgGlanceDetails > summary').click()
  await expect(page.locator('#fgTable tbody tr')).toHaveCount(12)
})

test('a missing source leaves only its number unavailable, and the card fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, { '/api/sales/sales-streams': streams })
  await openForecast(page)
  await expect(page.locator('#fgStatus')).toContainText('unavailable: big-order chance, tender range')
  await expect(page.locator('#fgRoutine')).toHaveText('₱7.4M')
  await expect(page.locator('#fgChance')).toHaveText('–')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
