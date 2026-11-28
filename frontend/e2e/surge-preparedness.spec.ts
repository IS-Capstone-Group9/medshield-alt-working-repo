import { test, expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Calendar shape comes from the saved payload; peso amounts are synthetic. Presentation contract only.
const payload = JSON.parse(readFileSync(path.resolve('../outputs/surge_preparedness_20261117/surge_payload.json'), 'utf8'))
const base: Record<string, number> = { ANTIBACTERIAL: 500000, ANALGESIC_ANTIPYRETIC: 60000, RESPIRATORY: 55000, CRITICAL_CARE: 50000, ANTIPROTOZOAL: 40000 }
function surge() {
  const territory = new Map(payload.calendar.filter((c: { geography: string }) => c.geography === 'Territory').map((c: { disease: string; surge_months: number[] }) => [c.disease, c.surge_months]))
  const scenarios = Object.keys(base).map(category => {
    const diseases = Object.entries(payload.exposed_categories as Record<string, string[]>).filter(([, v]) => v.includes(category)).map(([d]) => d)
    const months = [...new Set(diseases.flatMap(d => (territory.get(d) as number[]) ?? []))].sort((a, b) => a - b)
    return { category, diseases, surge_months: months, months_used: months.length * 5, mean_routine_php: base[category],
      other_months_used: (12 - months.length) * 5, other_months_mean_routine_php: base[category], peak_vs_other_ratio: 1 }
  })
  return { ...payload, preparedness_window_months: [6, 7, 8, 9, 10, 11], scenarios, readiness_actions: ['Confirm supplier stock and lead time.', 'Check expiry dates.', 'Plan for a large order.'], evidence_note: 'Sales do not rise in disease seasons.', coverage_note: '2024–2025 understated.',
    source: { payload_sha256: 'f'.repeat(64), dataset_id: 'synthetic-surge-fixture' } }
}

async function openPlanning(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="seasonal-outlook"]').click()
}
async function fits(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
}

test('season panel: Weather Help shortcut, month strip, readiness checklist, export and narrow layout', async ({ page }, info) => {
  await page.clock.setFixedTime(new Date('2026-08-15T08:00:00+08:00'))
  await mountDashboardHarness(page, { '/api/sales/surge-preparedness': surge() })
  if ((page.viewportSize()?.width ?? 0) <= 1024) await page.locator('.nav-toggle').click()
  await page.locator('#weatherValidationNavItem').click()
  await page.locator('[data-analytics-reading="weather-validation"] > summary').click()
  await page.getByRole('button', { name: 'Open Seasonal & Health Outlook' }).press('Enter')
  await expect(page.getByRole('tab', { name: 'Seasonal preparedness', exact: true })).toHaveAttribute('aria-selected', 'true')
  const panel = page.locator('#surgePrep')
  await expect(panel.locator('#surgePrepBody')).toBeVisible()
  await expect(panel.locator('#surgePrepNowTitle')).toHaveText('This month (August): High risk')
  await expect(panel.locator('#surgePrepNow')).toHaveAttribute('data-level', 'high')
  await expect(panel.locator('.sp-month')).toHaveCount(12)
  await expect(panel.locator('.sp-month[data-month="8"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(panel.locator('#surgePrepDetail')).toContainText('Dengue')
  await panel.screenshot({ path: info.outputPath('desktop-august.png') })

  // Month click and keyboard navigation update the detail, bars and calendar column.
  await panel.locator('.sp-month[data-month="3"]').click()
  await expect(panel.locator('#surgePrepDetail')).toContainText('No outbreak usually peaks this month')
  await expect(panel.locator('#surgePrepTotal')).toContainText('March')
  await panel.locator('.sp-month[data-month="3"]').press('ArrowRight')
  await expect(panel.locator('.sp-month[data-month="4"]')).toBeFocused()
  await expect(panel.locator('.sp-month[data-month="4"]')).toHaveAttribute('aria-pressed', 'true')
  await panel.locator('.sp-month[data-month="4"]').press('End')
  await expect(panel.locator('.sp-month[data-month="12"]')).toHaveAttribute('aria-pressed', 'true')

  // Readiness checklist replaces extra stock; bars show observed usual sales with the peak-vs-other comparison.
  await expect(panel.locator('#surgePrepActions li')).toHaveCount(3)
  await expect(panel.locator('#surgePrepEvidence')).toContainText('do not rise')
  await expect(panel.locator('#surgePrepUplift, #surgePrepApplyScenario')).toHaveCount(0)
  await panel.locator('.sp-month[data-month="8"]').click()
  await expect(panel.locator('.sp-bar').first().locator('.val')).toHaveText('₱500,000')
  await expect(panel.locator('.sp-bar').first()).toContainText('1.00× other months')

  // Area changes the calendar; collapsed sections open.
  await panel.locator('#surgePrepGeo').selectOption('Bicol')
  await panel.locator('#surgePrepCalDetails > summary').click()
  await expect(panel.locator('#surgePrepCalendar tbody tr').first()).toBeVisible()
  await panel.locator('#surgePrepAlertDetails > summary').click()
  await expect(panel.locator('#surgePrepAlerts')).toContainText('trend-driven')

  const pending = page.waitForEvent('download'); await panel.locator('#surgePrepExport').click()
  const csv = (await readFile((await (await pending).path())!, 'utf8')).replace(/^﻿/, '').trim().split(/\r?\n/)
  expect(csv).toHaveLength(6); expect(csv[0]).toContain('peak_vs_other_ratio'); expect(csv[0]).not.toContain('extra_stock'); expect(csv[1]).toContain('not_a_purchase_order')

  await page.setViewportSize({ width: 390, height: 844 })
  await fits(page)
  expect(await panel.locator('.sp-month').evaluateAll(buttons =>
    buttons.every(button => button.scrollHeight <= button.clientHeight + 1))).toBe(true)
  await panel.scrollIntoViewIfNeeded()
  await panel.screenshot({ path: info.outputPath('mobile.png') })
})

test('season panel shows an explicit unavailable state without substitute values', async ({ page }) => {
  await mountDashboardHarness(page, {})
  await openPlanning(page)
  await page.getByRole('tab', { name: 'Seasonal preparedness', exact: true }).click()
  await expect(page.locator('#surgePrepStatus')).toContainText('unavailable')
  await expect(page.locator('#surgePrepBody')).toBeHidden()
  await expect(page.locator('#surgePrepStatus')).toBeVisible()
})

test('season plan keeps missing category amounts distinct from a month with no linked categories', async ({ page }) => {
  const source = surge()
  source.scenarios = [{ ...source.scenarios[0], surge_months: [11], mean_routine_php: null, other_months_mean_routine_php: null, peak_vs_other_ratio: null }]
  await page.clock.setFixedTime(new Date('2026-11-15T08:00:00+08:00'))
  await mountDashboardHarness(page, { '/api/sales/surge-preparedness': source })
  await openPlanning(page)
  await page.getByRole('tab', { name: 'Seasonal preparedness', exact: true }).click()
  await expect(page.locator('#surgePrepTotal strong')).toHaveText('0 of 1 categories sell 20%+ more in peak months')
  await expect(page.locator('#surgePrepBars .val')).toHaveText('Unavailable')
  await expect(page.locator('#surgePrepBars')).toContainText('no comparison')
  await page.locator('#surgePrepMonths [data-month="3"]').click()
  await expect(page.locator('#surgePrepTotal strong')).toHaveText('No linked categories this month')
  await expect(page.locator('#surgePrepBars .val')).toHaveCount(0)
})
