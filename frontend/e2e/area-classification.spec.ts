import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixture: exercises wiring, wording and layout only.
const year = (y: number, quezon: number, unresolved: number) => ({ year: y, net_php: 100_000_000, province_known_pct: 100 - unresolved, quezon_pct: quezon,
  government_hospital_pct: quezon - 3, unresolved_pct: unresolved, provinces: { Quezon: quezon * 1e6, Batangas: (100 - quezon - unresolved) * 1e6, Unresolved: unresolved * 1e6 },
  buyers: { government: (quezon - 3) * 6e5, hospital: (quezon - 3) * 4e5, private_accounts: (103 - quezon - unresolved) * 1e6, business_line: unresolved * 1e6 } })
const payload = { source: { total_php: 300_000_000 }, years: [year(2024, 77, 8), year(2025, 93, 2), year(2026, 98, 1)],
  provinces_all_years: [{ province: 'Quezon', net_php: 268e6, share_pct: 89.3 }, { province: 'Batangas', net_php: 21e6, share_pct: 7 }, { province: 'Unresolved', net_php: 11e6, share_pct: 3.7 }],
  province_known_pct: 96.3, notes: { basis: 'Basis note.', scope: 'Scope note.' } }
async function openArea(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="territory"]').first().click()
}

test('Area Prioritization leads with where sales are delivered', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/area-classification': payload })
  await openArea(page)
  await expect(page.locator('#acFinding')).toHaveText('Quezon Province received 98% of 2026 sales, up from 77% in 2024, almost all through government and hospital buyers.')
  await expect(page.locator('#acKnown')).toHaveText('96.3%')
  await expect(page.locator('#acChart')).toBeVisible()
  await expect(page.locator('#acTable')).toBeHidden()
  await page.locator('#acWhereDetails > summary').click()
  await expect(page.locator('#acTable tbody tr')).toHaveCount(3)
  await expect(page.locator('#acBuyers tbody tr').first()).toContainText('Government (Quezon)')
})

test('delivery areas show an unavailable state with no values and fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, {})
  await openArea(page)
  await expect(page.locator('#acStatus')).toContainText('unavailable')
  await expect(page.locator('#acQuezon')).toHaveText('–')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
