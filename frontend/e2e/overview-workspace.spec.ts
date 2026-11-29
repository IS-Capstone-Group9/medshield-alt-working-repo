import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const M = 1_000_000
const ROWS = [
  { period: '2025-01', revenue: 6 * M, income: 3 * M, margin_revenue_basis: 6 * M },
  { period: '2025-02', revenue: 8 * M, income: 4 * M, margin_revenue_basis: 8 * M },
  { period: '2026-01', revenue: 12 * M, income: 6 * M, margin_revenue_basis: 12 * M },
  { period: '2026-02', revenue: 14 * M, income: 7 * M, margin_revenue_basis: 14 * M },
]

async function openOverview(page: Page, width = 1440) {
  await page.setViewportSize({ width, height: 1000 })
  await mountDashboardHarness(page)
  await page.evaluate((monthly) => {
    const app = window as any
    const release = {
      dataset_id: 'fixture-dataset',
      fact_delta_version: 0,
      policy_version: 'fixture-policy',
      financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture.' },
    }
    const daily = monthly.map((row: any) => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' }))
    app.setOverviewSectorData({ daily, source: { release }, observations: { start: '2025-01-01', end: '2026-02-28' } })
    app.applyDatasetPatch({ release, monthly, year_summary: [] })
    app.showPage('overview')
    app.setDescriptivePeriod('all')
    app.setDescriptiveGranularity('yearly')
    app.buildCharts()
  }, ROWS)
  await expect(page.locator('#overviewMonthly')).toBeVisible()
}

test('Overview 3-tab workspace switches cleanly and falls back to Classic view on click', async ({ page }) => {
  await openOverview(page, 1440)

  const overview = page.locator('#page-overview')
  await expect(overview).toHaveAttribute('data-overview-workspace', 'tabbed')
  await expect(overview).toHaveAttribute('data-overview-tab', 'summary')

  const tabs = page.locator('#page-overview .overview-task-tabs button[role="tab"]')
  await expect(tabs).toHaveText(['Executive Summary', 'Sales Patterns & Calendar', 'Planning Brief'])
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#ovmKpis')).toBeVisible()
  await expect(page.locator('#ovmPerformance')).toBeVisible()
  await expect(page.locator('#ovmHistory')).toBeHidden()

  // Switch to Tab 2: Sales Patterns & Calendar
  await tabs.nth(1).click()
  await expect(overview).toHaveAttribute('data-overview-tab', 'patterns')
  await expect(page.locator('#ovmKpis')).toBeHidden()
  await expect(page.locator('#ovmHistory')).toBeVisible()

  // Switch to Classic view fallback
  await page.locator('.overview-layout-switch button[data-overview-layout="classic"]').click()
  await expect(overview).toHaveAttribute('data-overview-workspace', 'classic')
  await expect(page.locator('#page-overview .overview-task-tabs')).toBeHidden()
  await expect(page.locator('#ovmKpis')).toBeVisible()
  await expect(page.locator('#ovmHistory')).toBeVisible()

  // Switch back to 3-tab view
  await page.locator('.overview-layout-switch button[data-overview-layout="tabbed"]').click()
  await expect(overview).toHaveAttribute('data-overview-workspace', 'tabbed')
  await expect(page.locator('#page-overview .overview-task-tabs')).toBeVisible()
})

test('Overview 3-tab view and Classic fallback have zero horizontal overflow at 390px', async ({ page }) => {
  await openOverview(page, 390)

  const checkNoOverflow = async () => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(1)
  }

  await checkNoOverflow()
  await page.locator('#page-overview .overview-task-tabs button[data-overview-tab-button="patterns"]').click()
  await checkNoOverflow()
  await page.locator('.overview-layout-switch button[data-overview-layout="classic"]').click()
  await checkNoOverflow()
})
