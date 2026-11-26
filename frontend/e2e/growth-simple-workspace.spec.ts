import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

async function open(page: Page, width = 1440) {
  await page.setViewportSize({ width, height: 1050 })
  await page.clock.setFixedTime(new Date('2026-11-26T04:00:00Z'))
  await mountDashboardHarness(page)
  await page.evaluate(() => { const app = window as any; app.showPage('revenue'); app.setDescriptiveGranularity('yearly') })
  await page.locator('[data-sales-output-tab="growth"]').click()
  await expect(page.locator('#growthMarginValue')).toHaveText('52.0%')
}
const charts = (page: Page) => page.evaluate(() => ['growthChart', 'marginChart'].map(id => {
  const chart = (window as any).Chart.getChart(id)
  return { type: chart.config.type, data: chart.data.datasets[0].data, labels: chart.data.labels, spanGaps: chart.data.datasets[0].spanGaps }
}))

for (const width of [1440, 824, 390, 320]) {
  test(`Growth charts use separate full-width sections and fit at ${width}px`, async ({ page }, info) => {
    await open(page, width)
    await expect(page.locator('#growthComparisonScope')).toHaveText('Jan 2026–Sep 2026 vs Jan 2025–Sep 2025 · 9 matched months')
    await expect(page.locator('#growthMarginPlain')).toHaveText('About ₱52 left from each ₱100 of sales')
    const layout = await page.evaluate(() => {
      const rect = (selector: string) => { const r = document.querySelector(selector)!.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } }
      return { panel: rect('[data-sales-output-panel="growth"]'), bars: rect('[data-sales-growth-chart]'), line: rect('#salesMarginDetails') }
    })
    expect(layout.line.y).toBeGreaterThanOrEqual(layout.bars.y + layout.bars.height)
    expect(Math.abs(layout.bars.width - layout.panel.width)).toBeLessThanOrEqual(2)
    expect(Math.abs(layout.line.width - layout.panel.width)).toBeLessThanOrEqual(2)
    expect((await charts(page)).map(c => c.type)).toEqual(['bar', 'line'])
    await page.locator('[data-growth-interval="monthly"]').click()
    await expect(page.locator('[data-growth-interval="monthly"]')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#growthMonthRange')).toBeVisible()
    expect((await charts(page))[0].data.length).toBeGreaterThan(24)
    await expect(page.locator('#growthMarginScope')).toHaveText('Sep 2026 · 1 recorded month')
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    await page.screenshot({ path: info.outputPath(`growth-monthly-${width}.png`), fullPage: true })
    await page.locator('[data-growth-period="12"]').click()
    expect((await charts(page)).map(c => c.data.length)).toEqual([12, 12])
    await expect(page.locator('#growthSelectionScope')).toContainText('Oct 2025')
    await page.screenshot({ path: info.outputPath(`growth-recent-${width}.png`), fullPage: true })
    await page.locator('[data-growth-period="all"]').click()
    expect((await charts(page))[0].data.length).toBeGreaterThan(24)
    await page.locator('[data-growth-interval="yearly"]').click()
    await expect(page.locator('#growthMonthRange')).toBeHidden()
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.screenshot({ path: info.outputPath(`growth-yearly-${width}.png`), fullPage: true })
  })
}

type Row = { period: string; revenue: number; income: number; margin_revenue_basis: number }
const patch = (page: Page, monthly: Row[]) => page.evaluate(monthly => {
  const app = window as any
  const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
  app.setOverviewSectorData({ daily: monthly.map(row => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' })), source: { release }, observations: { start: '2024-01-01', end: '2025-03-31' } })
  app.applyDatasetPatch({ release, monthly, year_summary: [] }); app.buildCharts()
}, monthly)

test('headline sales use matched months while margin keeps its own eligible cost basis', async ({ page }) => {
  await open(page)
  // Only Jan/Mar match. Sales: 700 vs 400 => +300, +75%.
  // Margin includes all 3 recorded 2025 months: 320 / 800 = 40%.
  await patch(page, [
    { period: '2024-01', revenue: 100, income: 50, margin_revenue_basis: 100 },
    { period: '2024-03', revenue: 300, income: 150, margin_revenue_basis: 300 },
    { period: '2025-01', revenue: 200, income: 40, margin_revenue_basis: 100 },
    { period: '2025-02', revenue: 900, income: 180, margin_revenue_basis: 450 },
    { period: '2025-03', revenue: 500, income: 100, margin_revenue_basis: 250 },
  ])
  await expect(page.locator('#growthCurrentValue')).toHaveAttribute('title', '₱700.00')
  await expect(page.locator('#growthChangeValue')).toHaveAttribute('title', '₱300.00')
  await expect(page.locator('#growthRateValue')).toHaveText('+75.0%')
  await expect(page.locator('#growthComparisonScope')).toContainText('2 matched months')
  await expect(page.locator('#growthMarginValue')).toHaveText('40.0%')
  await expect(page.locator('#growthMarginScope')).toContainText('3 recorded months')
  expect((await charts(page))[1].data).toEqual([50, 40])
  await page.locator('#growthOrdersMore > summary').press('Enter')
  await page.locator('#growthMarginMore > summary').press('Enter')
  await page.evaluate(() => (window as any).buildCharts())
  await expect(page.locator('#growthOrdersMore')).toHaveJSProperty('open', true)
  await expect(page.locator('#growthMarginMore')).toHaveJSProperty('open', true)
  await page.evaluate(() => {
    const app = window as any
    app.setCustomDateRange('2025-01-01', '2025-03-31'); app.setDescriptivePeriod('custom')
  })
  await page.locator('[data-sales-output-tab="trend"]').click()
  await expect(page.locator('#salesGrowthOverview')).toHaveCount(0)
  await expect(page.locator('#page-revenue > .kpi-grid')).toBeVisible()
  await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  for (const id of ['salesNetRevenue', 'salesGrossProfit', 'salesGrossMargin']) await expect(page.locator('#' + id).locator('..').locator('.kpi-sub').first()).toContainText('Jan 2025–Mar 2025')
})

test('zero baseline, missing cost basis, empty selection and source failure never invent headline values', async ({ page }) => {
  await open(page)
  await page.evaluate(() => { document.querySelector<HTMLElement>('[data-source-state]')!.dataset.sourceState = 'unavailable' })
  for (const id of ['growthCurrentValue', 'growthRateValue', 'growthMarginValue']) await expect(page.locator('#' + id)).toHaveText('Unavailable')
  await expect(page.locator('#growthComparisonScope')).toContainText('Sales comparison unavailable')
  await page.evaluate(() => { document.querySelector<HTMLElement>('[data-source-state]')!.dataset.sourceState = 'ready' })
  await patch(page, [
    { period: '2024-01', revenue: 0, income: 0, margin_revenue_basis: 0 },
    { period: '2025-01', revenue: 10, income: 0, margin_revenue_basis: 0 },
  ])
  await expect(page.locator('#growthRateValue')).toHaveText('Unavailable')
  await expect(page.locator('#growthChangeValue')).toHaveAttribute('title', '₱10.00')
  await expect(page.locator('#growthMarginValue')).toHaveText('Unavailable')
  await patch(page, [])
  for (const id of ['growthCurrentValue', 'growthRateValue', 'growthMarginValue']) await expect(page.locator('#' + id)).toHaveText('Unavailable')
  await expect(page.locator('#growthComparisonScope')).toContainText('No matching recorded periods')
  await page.evaluate(() => { document.querySelector<HTMLElement>('[data-source-state]')!.dataset.sourceState = 'unavailable' })
  for (const id of ['growthCurrentValue', 'growthRateValue', 'growthMarginValue']) await expect(page.locator('#' + id)).toHaveText('Unavailable')
  expect((await charts(page))[1].spanGaps).toBe(false)
})

test('a later period with missing costs does not borrow an older margin; returns keep their sign', async ({ page }) => {
  await open(page)
  await patch(page, [
    { period: '2024-01', revenue: 100, income: 60, margin_revenue_basis: 100 },
    { period: '2025-01', revenue: -20, income: 0, margin_revenue_basis: 0 },
  ])
  await expect(page.locator('#growthCurrentValue')).toHaveAttribute('title', '-₱20.00')
  await expect(page.locator('#growthRateValue')).toHaveText('-120.0%')
  await expect(page.locator('#growthChangeValue')).toHaveAttribute('title', '-₱120.00')
  await expect(page.locator('#growthMarginValue')).toHaveText('Unavailable')
  expect((await charts(page))[1].data).toEqual([60, null])
  await patch(page, [
    { period: '2024-01', revenue: -10, income: -5, margin_revenue_basis: -10 },
    { period: '2025-01', revenue: 20, income: -10, margin_revenue_basis: 20 },
  ])
  await expect(page.locator('#growthRateValue')).toHaveText('Unavailable')
  await expect(page.locator('#growthChangeValue')).toHaveAttribute('title', '₱30.00')
  await expect(page.locator('#growthMarginValue')).toHaveText('-50.0%')
  await expect(page.locator('#growthMarginPlain')).toHaveText('Product costs exceed sales by about ₱50 per ₱100')
})
