import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixtures: exercise wiring, wording and layout only.
const months = Array.from({ length: 14 }, (_, i) => ({ period: `2025-${String(i + 1).padStart(2, '0')}`.replace('2025-13', '2026-01').replace('2025-14', '2026-02'), base_php: 4_000_000, large_php: i % 2 ? 6_000_000 : 0 }))
const source = { dataset_id: 'fixture-itemized', fact_version: 0 }
const streams = { source, months, base_next_month_reference_php: 7_400_000, retrospective_lead1: { base: { cases: 8, wape_pct: 36.7 } } }
const breakdowns = { source, large_orders: { chance: { next_month_pct: 67, selected_rule: 'share_of_last_12_months' } } }
const readiness = { source, latest_period: '2026-02', next_period: '2026-03', government_range: { for_period: '2026-03', p10_php: 0, p90_php: 6_600_000 } }
const feeds = {
  '/api/sales/sales-streams': streams,
  '/api/sales/diagnostic-breakdowns': breakdowns,
  '/api/sales/readiness': readiness,
}

async function openForecast(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="forecast"]').first().click()
  await page.getByRole('button', { name: 'Routine & large orders', exact: true }).click()
}

test('Forecast dates the estimate and shows historical error as a score', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-03-15T00:00:00Z'))
  await mountDashboardHarness(page, feeds)
  await openForecast(page)
  await expect(page.locator('#fgStatus')).toHaveText('Candidate · Itemized sales')
  await expect(page.locator('#fgFinding')).toHaveText('March 2026 estimate · Sales recorded through February 2026')
  await expect(page.locator('#fgGlance')).toContainText('Past sales-weighted error')
  await expect(page.locator('#fgError')).toHaveText('36.7%')
  await expect(page.locator('#fgErrorScope')).toHaveText('July 2025–February 2026 · 8 scored months')
  await expect(page.locator('#fgGlance')).not.toContainText(/±|usually within|is likely/i)
  await expect(page.locator('#fgChance')).toHaveText('67%')
  await expect(page.locator('#fgChanceScope')).toHaveText('Last 12 recorded months')
  await expect(page.locator('#fgRange')).toHaveText('₱0–₱6.60M')
  await expect(page.locator('#fgRangeScope')).toHaveText('March 2026 · Sales through February 2026')
  await expect(page.locator('#fgChart')).toHaveAccessibleName(/by quarter/)
  await page.locator('#fgGroup').selectOption('month')
  await expect(page.getByRole('img', { name: /candidate routine estimate for March 2026/ })).toBeVisible()
  await expect(page.locator('#fgTable')).toBeHidden()
  await page.locator('#fgGlanceDetails > summary').click()
  await expect(page.locator('#fgTable tbody tr')).toHaveCount(13)
  await expect(page.locator('#fgTable tbody tr').first().getByRole('cell')).toHaveText(['2026-03', 'Candidate estimate', '₱7,400,000.00', 'Unavailable'])
})

test('an elapsed target is identified at the Manila month boundary', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-03-31T16:00:00Z'))
  await mountDashboardHarness(page, feeds)
  await openForecast(page)
  await expect(page.locator('#fgFinding')).toHaveText('Past target · March 2026 estimate · Sales recorded through February 2026 · Target-month sales unavailable')
  await expect(page.locator('#fgRangeScope')).toContainText('March 2026 · Past target')
})

test('mismatched releases and cutoffs cannot relabel the routine estimate', async ({ page }) => {
  await mountDashboardHarness(page, {
    ...feeds,
    '/api/sales/diagnostic-breakdowns': { ...breakdowns, source: { ...source, fact_version: 1 } },
    '/api/sales/readiness': { ...readiness, latest_period: '2026-03', next_period: '2026-04', government_range: { ...readiness.government_range, for_period: '2026-04' } },
  })
  await openForecast(page)
  await expect(page.locator('#fgStatus')).toContainText('Sources or periods differ')
  await expect(page.locator('#fgChance')).toHaveText('–')
  await expect(page.locator('#fgRange')).toHaveText('–')
  await expect(page.locator('#fgFinding')).toContainText('March 2026 estimate')
  await expect(page.locator('#fgChart')).toHaveAccessibleName(/by quarter/)
})

test('a missing source leaves only its number unavailable, and the card fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, { '/api/sales/sales-streams': streams })
  await openForecast(page)
  await expect(page.locator('#fgStatus')).toContainText('Unavailable: large-order rate, government large-order range')
  await expect(page.locator('#fgRoutine')).toHaveText('₱7.40M')
  await expect(page.locator('#fgChance')).toHaveText('–')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('a zero routine estimate can coexist with unavailable historical error', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-01-15T00:00:00Z'))
  await mountDashboardHarness(page, {
    '/api/sales/sales-streams': {
      ...streams, months: months.slice(6, 12), base_next_month_reference_php: 0, retrospective_lead1: { base: null },
    },
  })
  await openForecast(page)
  await expect(page.locator('#fgFinding')).toHaveText('January 2026 estimate · Sales recorded through December 2025')
  await expect(page.locator('#fgRoutine')).toHaveText('₱0')
  await expect(page.locator('#fgError')).toHaveText('–')
  await expect(page.locator('#fgErrorScope')).toBeEmpty()
})

test('total source failure leaves the chart and metrics hidden', async ({ page }) => {
  await mountDashboardHarness(page)
  await openForecast(page)
  await expect(page.locator('#fgStatus')).toHaveText('Sales outlook unavailable. Reopen Forecast to retry.')
  await expect(page.locator('#fgMetrics')).toBeHidden()
  await expect(page.locator('#fgChart')).toBeHidden()
})

test('missing provenance or range payload leaves the valid routine feed visible', async ({ page }) => {
  await mountDashboardHarness(page, {
    ...feeds,
    '/api/sales/diagnostic-breakdowns': { large_orders: breakdowns.large_orders },
    '/api/sales/readiness': { ...readiness, government_range: undefined },
  })
  await openForecast(page)
  await expect(page.locator('#fgStatus')).toContainText('Unavailable: large-order rate, government large-order range')
  await expect(page.locator('#fgRoutine')).toHaveText('₱7.40M')
  await expect(page.locator('#fgChart')).toBeVisible()
})
