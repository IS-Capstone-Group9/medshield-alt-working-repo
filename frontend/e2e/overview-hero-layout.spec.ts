import { expect, test } from '@playwright/test'
import { fixtureDashboard, mountDashboardHarness } from './helpers/dashboard-harness'

// These specs cover the classic single-page Overview; the 3-tab workspace is covered by overview-workspace.spec.ts.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('medshield_overview_layout', 'classic'))
})

// Superseded by the Monthly Overview redesign on main (80f1fac): the yearly trend card, KPI strip and selects it checks are replaced; covered by overview-monthly.spec.ts and overview-dashboard-grid.spec.ts.
test.skip('Overview places KPIs before a responsive trend and ranking', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await mountDashboardHarness(page)
  await page.evaluate(async () => { await document.fonts.ready })

  const kpis = page.locator('#page-overview .overview-decision-kpis')
  const primary = page.locator('#overviewTrendComparison > #overviewPrimaryPanels')
  const trend = primary.locator('> #overviewTrendPanels')
  const ranking = primary.locator('> #overviewSalesRanking')
  // One Filters button; the panel starts closed and the active scope stays in the header.
  const filterToggle = page.getByRole('button', { name: 'Filters', exact: true })
  await expect(filterToggle).toBeVisible()
  await expect(filterToggle).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#overviewScopeSummary')).not.toContainText('ontracts')
  // Decision 026: no contract scope control; the fixed label stays visible outside the panel.
  await expect(page.locator('#salesScopeSelect')).toHaveCount(0)
  await expect(page.locator('#salesScopeContext')).not.toContainText('ontracts')
  await expect(page.locator('#filterBar #descriptivePeriodSelect')).toHaveCount(1)
  await expect(trend.locator('#overviewBaselineChart')).toBeVisible()
  // The dashboard grid has no room for the ranking list beside the chart on a wide screen; it returns when cards stack.
  await expect(ranking).toBeHidden()
  await expect(kpis).toBeVisible()

  const bounds = async () => {
    const [kpiBox, trendBox, rankingBox] = await Promise.all([
      kpis.boundingBox(), trend.boundingBox(), ranking.boundingBox(),
    ])
    if (!kpiBox || !trendBox) throw new Error('Overview panels have no layout box')
    return { kpiBox, trendBox, rankingBox }
  }
  const desktop = await bounds()
  expect(desktop.kpiBox.y + desktop.kpiBox.height).toBeLessThanOrEqual(desktop.trendBox.y + 1)
  expect(desktop.rankingBox).toBeNull()
  if (process.env.MEDSHIELD_AUDIT_OUT) await page.screenshot({ path: info.outputPath('overview-1440.png') })

  for (const viewport of [{ width: 824, height: 844 }, { width: 320, height: 760 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    if (viewport.width < 540) {
      await expect(filterToggle).toHaveAttribute('aria-expanded', 'false')
      const plotVisible = () => page.locator('#overviewBaselineChart').evaluate(canvas => {
        const { Chart } = window as unknown as {
          Chart: { getChart(canvas: Element): { chartArea: { top: number; bottom: number } } | undefined }
        }
        const plot = Chart.getChart(canvas)?.chartArea
        if (!plot) return 0
        const canvasTop = canvas.getBoundingClientRect().top
        return Math.max(0, Math.min(innerHeight, canvasTop + plot.bottom) - Math.max(0, canvasTop + plot.top))
      })
      await expect.poll(plotVisible).toBeGreaterThan(40)
    }
  }
  const mobile = await bounds()
  if (!mobile.rankingBox) throw new Error('The ranking returns when the cards stack')
  expect(Math.abs(mobile.trendBox.x - mobile.rankingBox.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(mobile.trendBox.width - mobile.rankingBox.width)).toBeLessThanOrEqual(1)
  expect(mobile.trendBox.y + mobile.trendBox.height).toBeLessThanOrEqual(mobile.rankingBox.y + 1)
  if (process.env.MEDSHIELD_AUDIT_OUT) await page.screenshot({ path: info.outputPath('overview-390.png') })
})

// Superseded by the Monthly Overview redesign on main (80f1fac): the yearly trend card, KPI strip and selects it checks are replaced; covered by overview-monthly.spec.ts and overview-dashboard-grid.spec.ts.
test.skip('Phone Overview keeps active dates and financial scope visible with filters closed', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page)
  const toggle = page.getByRole('button', { name: 'Filters', exact: true })
  const dates = page.getByLabel('Date range', { exact: true })
  const scope = page.locator('#salesScopeContext')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(dates).toBeHidden()
  await expect(scope).not.toContainText('Itemized')

  await toggle.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  // This test covers the Yearly Overview header; the Monthly layout has its own status line (overview-monthly.spec.ts).
  await page.getByLabel('Chart interval', { exact: true }).selectOption('yearly')
  await dates.selectOption('6')
  await page.getByLabel('Chart comparison', { exact: true }).selectOption('yoy')

  await toggle.press('Space')
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(dates).toBeHidden()
  await expect(page.locator('#overviewScopeSummary')).toContainText('Year-over-year')
  await expect(page.locator('#overviewScopeSummary')).toBeVisible()
  await expect(scope).not.toContainText('Itemized')

  const showPage = (name: string) => page.evaluate(name => {
    (window as unknown as { showPage(name: string): void }).showPage(name)
  }, name)
  await showPage('revenue')
  await expect(toggle).toBeVisible()
  await expect(dates).toBeHidden()
  await toggle.press('Enter')
  await expect(dates).toBeVisible()
  await expect(dates).toHaveValue('6')
  await toggle.press('Space')
  await showPage('overview')
  await expect(dates).toBeHidden()
})

test('Overview supporting evidence stays on the page without drop-downs', async ({ page }) => {
  await mountDashboardHarness(page)
  // The supporting charts are always on the page; the explore tiles stay in the page's own section.
  await expect(page.locator('#overviewSalesDetails')).toHaveCount(0)
  for (const chart of ['#overviewMonthAverageChart', '#overviewCoverageChart']) await expect(page.locator(chart)).toBeVisible()
  await expect(page.locator('#overviewSalesCalendar')).toBeVisible()
  // Flat Overview (eee4281): value-table disclosures and the measure select are hidden by design; the values stay exportable.
  await expect(page.locator('#overviewTrendComparison .overview-trend-values')).toBeHidden()
  await expect(page.locator('#overviewTrendMeasureSelect')).toBeHidden()
  await expect(page.locator('#overviewSelectedTrendValues tbody tr')).not.toHaveCount(0)
})

const observations = [
  { period: '2025-01', revenue: 100, income: 300 },
  { period: '2025-02', revenue: 200, income: 50 },
  { period: '2025-04', revenue: 400, income: 100 },
  { period: '2025-05', revenue: 300, income: -40 },
  { period: '2025-06', revenue: 500, income: 250 },
  { period: '2025-07', revenue: -10, income: 0 },
  { period: '2025-08', revenue: 0, income: 500 },
]

test('Monthly grain switches to the Monthly Overview and hides the yearly ranking', async ({ page }) => {
  // Since the Monthly Overview (eee4281), monthly grain replaces the yearly trend card and its ranking; the monthly
  // values, peak and gap handling are covered by overview-monthly.spec.ts.
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page)
  const daily = observations.map(row => ({ ...row, sector: 'All', date: `${row.period}-15` }))
  await page.evaluate(({ daily, source }) => {
    const dashboard = window as unknown as {
      setOverviewSectorData(data: unknown): void
      setDescriptivePeriod(period: string, focus?: boolean): void
      setDescriptiveGranularity(grain: string): void
      setCustomDateRange(start: string, end: string): void
    }
    dashboard.setOverviewSectorData({ daily, source, observations: { start: '2025-01-01', end: '2025-08-31' } })
    dashboard.setDescriptivePeriod('custom', false)
    dashboard.setDescriptiveGranularity('monthly')
    dashboard.setCustomDateRange('2025-01-01', '2025-08-31')
  }, { daily, source: fixtureDashboard().sectors.source })
  await expect(page.locator('#overviewTrendComparison')).toBeHidden()
  await expect(page.locator('#overviewSalesRanking')).toBeHidden()
  await expect(page.locator('#overviewMonthly')).toBeVisible()
})
