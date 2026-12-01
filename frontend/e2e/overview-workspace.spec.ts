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
  await expect(tabs).toHaveText(['Executive Summary', 'Business Answers', 'Sales Patterns & Calendar', 'Planning Brief'])
  await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#ovmKpis')).toBeVisible()
  await expect(page.locator('#ovmPerformance')).toBeVisible()
  await expect(page.locator('#ovmHistory')).toBeHidden()

  // Switch to Sales Patterns & Calendar (Business Answers is tab 2)
  await tabs.nth(2).click()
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

test('Where sales come from docked card fills vertical space cleanly with donut total and swatches', async ({ page }) => {
  await page.route('**/api/sales/margin-drivers', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        years: [
          { year: 2020, months: 12, net_php: 100 * M, margin_pct: 42.1, margin_coverage_pct: 90, change: null },
          { year: 2025, months: 12, net_php: 250 * M, margin_pct: 45.2, margin_coverage_pct: 94, change: null },
          { year: 2026, months: 9, net_php: 163.6 * M, margin_pct: 46.8, margin_coverage_pct: 96, change: null },
        ],
      }),
    })
  })
  await page.route('**/api/sales/large-order-products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        window: { from: '2020-01', to: '2026-09' },
        totals: { large_orders: 174, large_order_php: 229.1 * M, months_with_large_order: 62, months: 81 },
      }),
    })
  })

  await openOverview(page, 1440)
  await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('.medshield-root')
    if (root) {
      root.dataset.sourceState = 'ready'
      root.dispatchEvent(new CustomEvent('medshield:source-ready'))
    }
  })

  const card = page.locator('#ovmStack .overview-mix-docked')
  await expect(card).toBeVisible()
  await expect(card.locator('.ms-kicker')).toContainText('Where sales come from, 2020 – Sep 2026')
  await expect(card.locator('[data-overview-donut-hole]')).toContainText('₱513.6M')
  await expect(card.locator('.ms-pie-share')).toHaveText(['55.4%', '44.6%'])
  await expect(card.locator('.ms-pie-amount')).toHaveText(['₱284.5M', '₱229.1M'])
  await expect(card.locator('.ms-pie-total')).toContainText('Basis: ₱513.6M recorded sales (2020 – Sep 2026)')

  const metrics = await card.evaluate((el) => {
    const swatches = Array.from(el.querySelectorAll<HTMLElement>('.ms-pie-swatch')).map((s) => s.getBoundingClientRect())
    const cardBox = el.getBoundingClientRect()
    const headerBox = el.querySelector<HTMLElement>('.ms-kicker')!.getBoundingClientRect()
    const svgBox = el.querySelector<SVGSVGElement>('.ms-pie-svg')!.getBoundingClientRect()
    const legendBox = el.querySelector<HTMLElement>('.ms-pie-details')!.getBoundingClientRect()
    const totalBox = el.querySelector<HTMLElement>('.ms-pie-total')!.getBoundingClientRect()
    return {
      swatchSizes: swatches.map((r) => ({ w: Math.round(r.width), h: Math.round(r.height) })),
      topGap: Math.round(svgBox.top - headerBox.bottom),
      bottomGap: Math.round(totalBox.top - legendBox.bottom),
      footerFlush: Math.round(cardBox.bottom - totalBox.bottom),
    }
  })

  expect(metrics.swatchSizes).toEqual([
    { w: 10, h: 10 },
    { w: 10, h: 10 },
  ])
  expect(metrics.topGap).toBeLessThanOrEqual(48)
  expect(metrics.bottomGap).toBeLessThanOrEqual(48)
  expect(metrics.footerFlush).toBeLessThanOrEqual(2)

  await card.screenshot({ path: test.info().outputPath('where-sales-come-from-card.png') })
})
