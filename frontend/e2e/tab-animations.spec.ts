import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const M = 1_000_000
const ROWS = [
  { period: '2025-01', revenue: 6 * M, income: 3 * M, margin_revenue_basis: 6 * M },
  { period: '2025-02', revenue: 8 * M, income: 4 * M, margin_revenue_basis: 8 * M },
  { period: '2026-01', revenue: 12 * M, income: 6 * M, margin_revenue_basis: 12 * M },
  { period: '2026-02', revenue: 14 * M, income: 7 * M, margin_revenue_basis: 14 * M },
]

async function openDashboard(page: Page, width = 1440) {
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

async function assertSlidingTabs(page: Page, pageId: string, tablistSelector: string) {
  await page.evaluate((id) => (window as any).showPage(id), pageId)
  const tablist = page.locator(tablistSelector)
  const tabs = tablist.locator('> button[role="tab"]')
  await expect(tablist).toBeVisible()
  await expect(tablist).toHaveClass(/ms-tab-animated/)

  // Wait one frame after initial visibility snap so transition is re-enabled
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))

  // Click second tab and verify transition stays active (not killed by synthetic resize)
  await tabs.nth(1).click()
  const state = await page.evaluate(
    (sel) =>
      new Promise<{
        inlineTransition: string
        computedDuration: string
        pillTransform: string
        expectedTransform: string
        activeBg: string
      }>((resolve) => {
        requestAnimationFrame(() => {
          const bar = document.querySelector<HTMLElement>(sel)!
          const pill = bar.querySelector<HTMLElement>(':scope > .ms-tab-indicator')!
          const btn = bar.querySelectorAll<HTMLElement>(':scope > button[role="tab"]')[1]!
          resolve({
            inlineTransition: pill.style.transition,
            computedDuration: getComputedStyle(pill).transitionDuration,
            pillTransform: pill.style.transform,
            expectedTransform: `translate3d(${btn.offsetLeft}px, ${btn.offsetTop}px, 0px)`,
            activeBg: getComputedStyle(btn).backgroundColor,
          })
        })
      }),
    tablistSelector,
  )

  expect(state.inlineTransition, `${pageId} inline transition should not be 'none'`).not.toBe('none')
  expect(state.computedDuration, `${pageId} computed transitionDuration`).toContain('0.28s')
  expect(state.pillTransform, `${pageId} indicator transform`).toBe(state.expectedTransform)
  expect(state.activeBg, `${pageId} active button background should be transparent so indicator shows`).toBe('rgba(0, 0, 0, 0)')
}

test('All 9 tabbed pages animate the sliding pill indicator without synthetic resize cancellation', async ({ page }) => {
  await openDashboard(page, 1440)

  const pages: Array<[string, string]> = [
    ['overview', '#page-overview .overview-task-tabs'],
    ['revenue', '#page-revenue .sales-output-nav'],
    ['products', '#page-products .pp-tabs'],
    ['territory', '#page-territory .area-task-tabs'],
    ['forecast', '#page-forecast .forecast-task-tabs'],
    ['inventory', '#page-inventory .planning-task-tabs'],
    ['seasonal-outlook', '#page-seasonal-outlook .seasonal-task-tabs'],
    ['sales-data', '#page-sales-data .sales-records-tabs'],
    ['settings', '#page-settings .settings-task-tabs'],
  ]

  for (const [pageId, selector] of pages) {
    await assertSlidingTabs(page, pageId, selector)
  }

  // Verify contrast on secondary segmented controls (Forecast Outlook switcher & dark-header .ovm-seg)
  await page.evaluate(() => (window as any).showPage('forecast'))
  await page.locator('#page-forecast .forecast-task-tabs > button[role="tab"]').nth(0).click()
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  const forecastContrast = await page.evaluate(() => {
    const nav = document.querySelector<HTMLElement>('#page-forecast .forecast-outlook-nav')!
    const pill = nav.querySelector<HTMLElement>(':scope > .ms-tab-indicator')!
    const active = nav.querySelector<HTMLElement>(':scope > button[aria-pressed="true"]')!
    return {
      pillBg: getComputedStyle(pill).backgroundColor,
      textColor: getComputedStyle(active).color,
    }
  })
  expect(forecastContrast.pillBg).toBe('rgb(232, 241, 252)')
  expect(forecastContrast.textColor).not.toBe(forecastContrast.pillBg)

  await page.evaluate(() => (window as any).showPage('overview'))
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  const headerSegContrast = await page.evaluate(() => {
    const seg = document.querySelector<HTMLElement>('#page-overview .ovm-cardhead .ovm-seg')
    if (!seg) return null
    const pill = seg.querySelector<HTMLElement>(':scope > .ms-tab-indicator')!
    const active = seg.querySelector<HTMLElement>(':scope > button[aria-pressed="true"]')!
    return {
      pillBg: getComputedStyle(pill).backgroundColor,
      textColor: getComputedStyle(active).color,
    }
  })
  if (headerSegContrast) {
    expect(headerSegContrast.pillBg).toBe('rgb(255, 255, 255)')
    expect(headerSegContrast.textColor).toBe('rgb(15, 42, 68)')
  }
})
