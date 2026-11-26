import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Synthetic component amounts. These check presentation and scope, not warehouse figures.
const decomposition = {
  margin: [{ pair: '2019->2025', margin_from_pct: 73, margin_to_pct: 49, mix_pts: -12, rate_pts: -12,
    top_negative_mix: [], top_negative_rate: [['vaccine | not stated | injection', -2.5]] }],
  price_volume: [
    { pair: '2024->2025', by_buyer_php_m: { hospital: { volume: 1 } }, total_change_php_m: 1 },
    { pair: '2025->2026', by_buyer_php_m: { government: { volume: 1.125, price: -2.5 }, private_accounts: { new: 0.3, unit_inconsistent: 0.01 }, house_accounts: { new: 0.01 } }, total_change_php_m: -1.055 },
  ],
  notes: { reading: 'Signed changes under study assumptions.', units: 'Pieces are estimated.', costs: 'Missing costs are imputed.' },
}

async function openStudy(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024) await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="revenue"]').click()
  await expect(page.locator('#dcWhyContext')).toBeHidden()
  await page.getByRole('tab', { name: 'Investigate changes', exact: true }).click()
  await expect(page.locator('#dcWhyContext > summary')).toBeVisible()
  await expect(page.locator('#dcWhy')).toBeHidden()
  await page.locator('#dcWhyContext > summary').press('Enter')
}

test('fixed study shows the chosen period and its biggest buyer movements before the breakdown', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, { '/api/sales/decomposition': decomposition })
  await openStudy(page)
  await expect(page.locator('#dcStatus')).toHaveText('Fixed itemized study · Jan–Sep 2025 → Jan–Sep 2026 · Estimated pieces')
  await expect(page.locator('#dcFinding')).toHaveText('Net sales fell by ₱1,055,000.00 in the study scope.')
  await expect(page.locator('#dcIncrease')).toHaveText('Private accounts · ₱310,000.00')
  await expect(page.locator('#dcDecrease')).toHaveText('Government (Quezon) · -₱1,375,000.00')
  await expect(page.locator('#dcMargin')).toBeHidden()
  await expect(page.locator('#dcTable')).toBeHidden()
  await page.locator('#dcWhyDetails > summary').click()
  await expect(page.locator('#dcMargin')).toHaveText('73.0% → 49.0%')
  await expect(page.locator('#dcDrags tbody tr')).toContainText('Vaccine injection')
  await expect(page.locator('#dcTable').getByRole('row', { name: /Office \/ house accounts/ })).toContainText('₱10,000.00')
  await expect(page.locator('#dcNote')).toContainText('positive net itemized sales by product, month and buyer')
  await expect(page.locator('#dcNote')).toContainText('Missing costs are imputed.')
  await page.locator('#dcPair').selectOption('2024->2025')
  await expect(page.locator('#dcStatus')).toContainText('2024 → 2025')
  await expect(page.locator('#dcFinding')).toHaveText('Net sales rose by ₱1,000,000.00 in the study scope.')
  await expect(page.locator('#dcIncrease')).toHaveText('Hospital (Quezon) · ₱1,000,000.00')
  await expect(page.locator('#dcDecrease')).toHaveText('None recorded')
  await expect(page.locator('#dcTable tbody tr')).toHaveCount(1)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('the fixed study offers an explicit unavailable state while native investigation stays in place', async ({ page }) => {
  await mountDashboardHarness(page)
  await openStudy(page)
  await expect(page.locator('#dcStatus')).toContainText('Breakdown unavailable')
  await expect(page.locator('#dcFinding')).toBeEmpty()
  await expect(page.locator('#dcIncrease')).toHaveText('–')
  await expect(page.locator('#salesDiagnosticInvestigation')).toBeVisible()
})
