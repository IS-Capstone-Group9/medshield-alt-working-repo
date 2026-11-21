import { expect, test } from '@playwright/test'
import { fixtureDashboard, mountDashboardHarness } from './helpers/dashboard-harness'

test('Overview places KPIs before a responsive trend and ranking', async ({ page }, info) => {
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
  await expect(page.locator('#overviewScopeSummary')).toContainText('Contracts excluded')
  await expect(page.locator('#filterBar #salesScopeSelect')).toHaveCount(1)
  await filterToggle.click()
  await expect(page.locator('#filterBar #salesScopeSelect')).toBeVisible()
  await filterToggle.click()
  await expect(page.locator('#filterBar #descriptivePeriodSelect')).toHaveCount(1)
  await expect(trend.locator('#overviewBaselineChart')).toBeVisible()
  await expect(ranking).toBeVisible()
  await expect(kpis).toBeVisible()

  const bounds = async () => {
    const [kpiBox, trendBox, rankingBox] = await Promise.all([
      kpis.boundingBox(), trend.boundingBox(), ranking.boundingBox(),
    ])
    if (!kpiBox || !trendBox || !rankingBox) throw new Error('Overview panels have no layout box')
    return { kpiBox, trendBox, rankingBox }
  }
  const desktop = await bounds()
  expect(desktop.kpiBox.y + desktop.kpiBox.height).toBeLessThanOrEqual(desktop.trendBox.y + 1)
  expect(desktop.trendBox.x + desktop.trendBox.width).toBeLessThanOrEqual(desktop.rankingBox.x + 1)
  expect(Math.abs(desktop.trendBox.y - desktop.rankingBox.y)).toBeLessThanOrEqual(1)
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
  expect(Math.abs(mobile.trendBox.x - mobile.rankingBox.x)).toBeLessThanOrEqual(1)
  expect(Math.abs(mobile.trendBox.width - mobile.rankingBox.width)).toBeLessThanOrEqual(1)
  expect(mobile.trendBox.y + mobile.trendBox.height).toBeLessThanOrEqual(mobile.rankingBox.y + 1)
  if (process.env.MEDSHIELD_AUDIT_OUT) await page.screenshot({ path: info.outputPath('overview-390.png') })
})

test('Phone Overview keeps active dates and financial scope visible with filters closed', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page)
  const toggle = page.getByRole('button', { name: 'Filters', exact: true })
  const dates = page.getByLabel('Date range', { exact: true })
  const scope = page.locator('#salesScopeContext')
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(dates).toBeHidden()
  await expect(scope.getByText('Financial scope: Exclude Contracts')).toBeVisible()

  await toggle.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await dates.selectOption('6')
  await page.getByLabel('Chart comparison', { exact: true }).selectOption('yoy')
  await page.locator('#salesScopeSelect').selectOption('combined_unreconciled')
  await expect(page.locator('#salesScopeContextWarning')).toBeVisible()

  await toggle.press('Space')
  await expect(toggle).toBeFocused()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await expect(dates).toBeHidden()
  await expect(page.locator('#overviewScopeSummary')).toContainText('Year-over-year')
  await expect(page.locator('#overviewScopeSummary')).toBeVisible()
  await expect(scope.getByText('Financial scope: Include Contracts — unreconciled')).toBeVisible()
  await expect(page.locator('#salesScopeContextWarning')).toBeVisible()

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

test('Overview supporting evidence opens and closes by keyboard', async ({ page }) => {
  await mountDashboardHarness(page)
  const advanced = page.locator('#overviewAnalyticsDetails')
  const patterns = page.locator('#overviewSalesDetails')
  const advancedSummary = advanced.locator('> summary')
  const patternSummary = patterns.locator('> summary')
  await expect(advanced).toHaveJSProperty('open', false)
  await expect(patterns).toHaveJSProperty('open', false)
  await expect(page.locator('#overviewAnalyticsSections')).toBeHidden()
  await expect(page.locator('#overviewMonthAverageChart')).toBeHidden()

  await advancedSummary.press('Enter')
  await expect(page.locator('#overviewAnalyticsSections')).toBeVisible()
  await advancedSummary.press('Space')
  await expect(page.locator('#overviewAnalyticsSections')).toBeHidden()

  await patternSummary.press('Enter')
  await expect(page.locator('#overviewMonthAverageChart')).toBeVisible()
  await patternSummary.press('Space')
  await expect(page.locator('#overviewMonthAverageChart')).toBeHidden()

  const values = page.locator('#overviewTrendComparison .overview-trend-values')
  await expect(values).toHaveJSProperty('open', false)
  await values.locator('> summary').press('Enter')
  await expect(page.locator('#overviewSelectedTrendValues tbody tr').first()).toBeVisible()
  await expect(page.locator('#overviewTrendExport')).toBeEnabled()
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

test('Overview ranks recorded periods for the selected measure and excludes gaps', async ({ page }) => {
  await mountDashboardHarness(page)
  const daily = observations.map(row => ({ ...row, sector: 'All', date: `${row.period}-15` }))
  await page.evaluate(({ daily, source }) => {
    const dashboard = window as unknown as {
      setOverviewSectorData(data: unknown): void
      setDescriptivePeriod(period: string, focus?: boolean): void
      setDescriptiveGranularity(grain: string): void
    }
    dashboard.setOverviewSectorData({ daily, source, observations: { start: '2025-01-01', end: '2025-08-31' } })
    dashboard.setDescriptivePeriod('custom', false)
    dashboard.setDescriptiveGranularity('monthly')
  }, { daily, source: fixtureDashboard().sectors.source })
  const selectDates = (start: string, end: string) => page.evaluate(([start, end]) => {
    const dashboard = window as unknown as { setCustomDateRange(start: string, end: string): void }
    dashboard.setCustomDateRange(start, end)
  }, [start, end])

  const measure = page.locator('#overviewTrendMeasureSelect')
  const ranking = page.locator('#overviewSalesRanking')
  const entries = ranking.getByRole('listitem')
  await selectDates('2025-01-01', '2025-08-31')
  await measure.selectOption('both')
  await expect(entries).toHaveText([/Jun.*₱500/, /Apr.*₱400/, /May.*₱300/, /Feb.*₱200/, /Jan.*₱100/])

  await measure.selectOption('profit')
  await expect(entries).toHaveText([/Aug.*₱500/, /Jan.*₱300/, /Jun.*₱250/, /Apr.*₱100/, /Feb.*₱50/])
  await expect(ranking).not.toContainText(/Mar(?:ch)? 2025/)

  await selectDates('2025-07-01', '2025-08-31')
  await measure.selectOption('sales')
  await expect(entries).toHaveText([/Aug.*₱0/, /Jul.*[-−]₱10/])
  await selectDates('2025-03-01', '2025-03-31')
  await expect(entries).toHaveCount(0)
  await expect(ranking).toContainText(/no recorded|unavailable/i)
})
