import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixture: exercises wiring, wording and layout only.
const year = (y: number, quezon: number, unresolved: number) => ({ year: y, net_php: 100_000_000, province_known_pct: 100 - unresolved, quezon_pct: quezon,
  government_hospital_pct: quezon - 3, unresolved_pct: unresolved, provinces: { Quezon: quezon * 1e6, Batangas: (100 - quezon - unresolved) * 1e6, Unresolved: unresolved * 1e6 },
  buyers: { government: (quezon - 3) * 6e5, hospital: (quezon - 3) * 4e5, private_accounts: (103 - quezon - unresolved) * 1e6, business_line: unresolved * 1e6 } })
const payload = { source: { total_php: 300_000_000, view: 'fixture.vw_itemized_area_classified_v2', decision: '022' }, years: [year(2024, 77, 8), year(2025, 93, 2), year(2026, 98, 1)],
  provinces_all_years: [{ province: 'Quezon', net_php: 268e6, share_pct: 89.3 }, { province: 'Batangas', net_php: 21e6, share_pct: 7 }, { province: 'Unresolved', net_php: 11e6, share_pct: 3.7 }],
  province_known_pct: 96.3, notes: { basis: 'Basis note.', scope: 'Scope note.' } }
async function openArea(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="territory"]').first().click()
  await page.getByRole('tab', {name: 'Sales history', exact: true}).click()
}

test('Area Prioritization shows recorded net sales by province and the mapping version', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/area-classification': payload })
  await openArea(page)
  await expect(page.locator('#acStatus')).toHaveText('Recorded sales · 2024–2026')
  await expect(page.locator('#acFinding')).toHaveText('Quezon accounted for 98.0% of recorded net sales in 2026.')
  await expect(page.locator('#acKnown')).toHaveText('96.3%')
  await expect(page.locator('#acChart')).toBeVisible()
  await expect(page.locator('#acTable')).toBeHidden()
  await page.locator('#acWhereDetails > summary').click()
  await expect(page.locator('#acTable tbody tr')).toHaveCount(3)
  await expect(page.locator('#acTable').getByRole('columnheader', { name: 'Province unknown' })).toBeVisible()
  await expect(page.locator('#acTable tbody tr').last().getByRole('cell')).toHaveText(['2026', '₱100,000,000.00', '98.0%', '1.0%', '1.0%'])
  await expect(page.locator('#acBuyers').getByRole('columnheader', { name: 'Buyer type, 2024–2026' })).toBeVisible()
  await expect(page.locator('#acBuyers tbody tr').first()).toContainText('Government (Quezon)')
})

test('a newer mapping and lower signed share render from the response', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, {
    '/api/sales/area-classification': {
      ...payload, source: { ...payload.source, view: 'fixture.vw_itemized_area_classified_v3', decision: '023' },
      years: [year(2024, 122, -5), year(2025, 93, 2), year(2026, 72, 1)],
    },
  })
  await openArea(page)
  await expect(page.locator('#acWhereDetails')).toContainText('Area mapping v3 · Decision 023')
  await expect(page.locator('#acFinding')).toHaveText('Quezon accounted for 72.0% of recorded net sales in 2026.')
  await page.locator('#acWhereDetails > summary').click()
  await expect(page.locator('#acTable tbody tr').first().getByRole('cell')).toHaveText(['2024', '₱100,000,000.00', '122.0%', '-17.0%', '-5.0%'])
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('a zero net total does not turn an unavailable province share into zero percent', async ({ page }) => {
  const zero = { ...year(2026, 0, 0), net_php: 0, quezon_pct: null, government_hospital_pct: null, unresolved_pct: null }
  await mountDashboardHarness(page, { '/api/sales/area-classification': { ...payload, source: { ...payload.source, total_php: 0 }, years: [zero], province_known_pct: null } })
  await openArea(page)
  await expect(page.locator('#acFinding')).toHaveText('The 2026 province shares are unavailable.')
  await expect(page.locator('#acChart')).toBeHidden()
  await expect(page.locator('#acUnresolved')).toHaveText('–')
  await page.locator('#acWhereDetails > summary').click()
  await expect(page.locator('#acTable tbody tr').first().getByRole('cell')).toHaveText(['2026', '₱0.00', '–', '–', '–'])
})

test('delivery areas show an unavailable state with no values and fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, {})
  await openArea(page)
  await expect(page.locator('#acStatus')).toContainText('unavailable')
  await expect(page.locator('#acQuezon')).toHaveText('–')
  await expect(page.locator('#acChart')).toBeHidden()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
