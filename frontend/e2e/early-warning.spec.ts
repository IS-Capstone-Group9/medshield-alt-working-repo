import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixture: exercises wiring, wording and layout only.
const series = Array.from({ length: 24 }, (_, i) => ({ month: `${2024 + Math.floor((i + 10) / 12)}-${String((i + 10) % 12 + 1).padStart(2, '0')}`, rsi: 0.4, rain_mm: 200, dengue_dii: 5, leptospirosis_dii: 0.2 }))
const territory = (name: string, flag: boolean, dengueRatio: number) => ({ territory: name, rain_month: '2026-10', rsi: flag ? 0.9 : 0.4, rain_mm: 300, rsi_threshold: 0.8, rain_flag: flag, history_years: 8,
  disease: { Dengue: { month: '2026-09', dii: 10 * dengueRatio, normal_dii: 10, ratio: dengueRatio }, Leptospirosis: { month: '2026-09', dii: 0.1, normal_dii: 0.1, ratio: 1 } }, series })
const payload = (flagQuezon: boolean) => ({ latest_rain_month: '2026-10', latest_disease_month: '2026-09', enso: { month: '2026-09', season: 'ASO', oni: 2.46, phase: 'El Nino', strength: 'strong' },
  territories: [territory('Batangas', false, 1), territory('Quezon', flagQuezon, 1.5), territory('Cavite', false, 0.5)] })
async function openArea(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="territory"]').first().click()
}

test('Area Prioritization flags heavy rain and says which disease usually follows', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/external/early-warning': payload(true) })
  await openArea(page)
  await expect(page.locator('#ewFinding')).toHaveText('Heavy rain in Oct 2026 in Quezon: leptospirosis and dengue usually rise there in Nov 2026. Check stock for those areas.')
  await expect(page.locator('#ewFlagged')).toHaveText('1 of 3')
  await expect(page.locator('#ewDengue')).toHaveText('1 of 3')
  await expect(page.locator('#ewTerritory')).toHaveValue('Quezon')
  await expect(page.locator('#ewEnso')).toHaveText('Strong El Niño (+2.5)')
  await expect(page.locator('#ewEnsoNote')).toContainText('usually brings below-normal rainfall')
  await expect(page.locator('#ewChart')).toBeVisible()
  await expect(page.locator('#ewTable')).toBeHidden()
  await page.locator('#ewWarningDetails > summary').click()
  await expect(page.locator('#ewTable tbody tr')).toHaveCount(3)
  await expect(page.locator('#ewTable tbody tr').nth(2)).toContainText('Below normal')
})

test('with usual rain it says no rise is expected; unavailable source shows no values and fits a phone', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/external/early-warning': payload(false) })
  await openArea(page)
  await expect(page.locator('#ewFinding')).toContainText('within the usual range in all 3 territories')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('a failed source shows the unavailable state with no values', async ({ page }) => {
  await mountDashboardHarness(page, {})
  await openArea(page)
  await expect(page.locator('#ewStatus')).toContainText('unavailable')
  await expect(page.locator('#ewFlagged')).toHaveText('–')
})
