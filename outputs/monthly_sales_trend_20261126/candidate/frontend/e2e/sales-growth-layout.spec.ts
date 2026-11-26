import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Synthetic harness data: checks layout, wiring and keyboard access only.
async function openGrowth(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 })
  await mountDashboardHarness(page)
  await page.evaluate(() => (window as any).showPage('revenue'))
  await page.locator('[data-sales-output-tab="growth"]').first().click()
  await expect(page.locator('#salesGrowthHeader')).toBeVisible()
}
const chartInfo = (page: Page, id: string) => page.evaluate(chartId => {
  const chart = (window as any).Chart.getChart(document.getElementById(chartId))
  const axis = chartId === 'growthChart' ? 'growth' : 'y'
  return { labels: chart.data.labels, data: chart.data.datasets[0].data, colors: chart.data.datasets[0].backgroundColor,
    xTitle: chart.options.scales.x.title.text, yTitle: chart.options.scales[axis].title.text, border: chart.options.scales[axis].border.display,
    legend: chart.options.plugins.legend.display ? chart.options.plugins.legend.labels.generateLabels(chart).map((item: any) => item.text) : [],
    shown: chart.scales.x.ticks.map((tick: any) => tick.label).filter(Boolean),
    partial: chart.config.plugins.some((plugin: any) => plugin.id === 'salesPartialYear') }
}, id)

test('Growth shows the header, all three charts and both breakdowns on entry in the required order', async ({ page }) => {
  await openGrowth(page, 1440)
  await expect(page.locator('#salesGrowthScope')).not.toContainText('ontracts')
  await expect(page.locator('#salesGrowthApproval')).toHaveText('Approval pending')
  await expect(page.locator('#filterBar')).toBeHidden()
  await expect(page.locator('#salesGrossMargin').locator('..')).toContainText('Selected period')
  for (const id of ['#salesMarginDetails', '#mdMarginDrivers', '#salesGrowthBreakdowns']) {
    await expect(page.locator(id)).toBeVisible()
    await expect(page.locator(id)).not.toHaveJSProperty('tagName', 'DETAILS')
  }
  for (const id of ['#growthChart', '#marginChart', '#dxDiagnostics', '#dpStructure']) await expect(page.locator(id)).toBeVisible()
  const order = await page.evaluate(() => ['#growthChart', '#marginChart', '#mdMarginDrivers', '#salesGrowthBreakdowns', '#salesSupportingEvidence']
    .map(sel => document.querySelector(sel)!.getBoundingClientRect().top))
  expect([...order].sort((a, b) => a - b)).toEqual(order)
  await expect(page.locator('#salesMarginSnapshot')).toHaveText(/^[\d.]+% · 2026 YTD · through Sep$/)
  await expect(page.locator('#salesGrowthCoverage')).toHaveText('2026 YTD · through Sep')
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: test.info().outputPath('growth-1440.png'), fullPage: true })
})

test('chart colours, legends, axis titles, blank comparisons and the YTD label', async ({ page }) => {
  await openGrowth(page, 1440)
  const growth = await chartInfo(page, 'growthChart')
  expect(growth.legend).toEqual(['Increase', 'Decrease'])
  expect(growth.xTitle).toBe('Year'); expect(growth.yTitle).toBe('Net sales change (₱)'); expect(growth.border).toBe(true)
  expect(growth.data[0]).toBeNull()
  expect(growth.colors.every((colour: string, i: number) => colour === (growth.data[i] < 0 ? '#B4462F' : '#2F6DB5'))).toBe(true)
  expect(growth.shown).toContain('2026 YTD'); expect(growth.partial).toBe(true)
  const margin = await chartInfo(page, 'marginChart')
  expect(margin.yTitle).toBe('Gross margin (%)'); expect(margin.xTitle).toBe('Year')
  expect(margin.colors).toBe('#3B6EA8')
})

test('Filters, Exports, Export CSV and detail tables work by keyboard; leaving Growth restores the page', async ({ page }) => {
  await openGrowth(page, 1440)
  const filters = page.locator('#salesGrowthFilters')
  await filters.focus(); await page.keyboard.press('Enter')
  await expect(page.locator('#filterBar')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(filters).toBeFocused(); await expect(page.locator('#filterBar')).toBeHidden()
  const exportsMenu = page.locator('#salesGrowthExports .analytics-output-hub__menu > summary')
  await exportsMenu.focus(); await page.keyboard.press('Enter')
  await expect(page.locator('#salesGrowthExports .analytics-output-hub__menu')).toHaveJSProperty('open', true)
  await page.getByRole('button', { name: 'Choose an analytical output' }).press('Enter')
  await expect(page.locator('#salesOutputSections')).toBeFocused()
  await expect(exportsMenu.locator('..')).toHaveJSProperty('open', false)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export Growth CSV' }).focus(); await page.keyboard.press('Enter')
  expect((await download).suggestedFilename()).toMatch(/\.csv$/)
  await page.getByText('Exact values', { exact: true }).press('Enter')
  await expect(page.locator('#salesGrowthTable')).toBeVisible()
  await page.getByText('Metric definitions', { exact: true }).press('Enter')
  await expect(page.locator('[data-metric-definitions]')).toHaveJSProperty('open', true)
  const tables = page.locator('#dxDiagnosticsDetails > summary')
  await tables.focus(); await page.keyboard.press('Enter')
  await expect(page.locator('#dxDiagnosticsDetails')).toHaveJSProperty('open', true)
  await page.locator('[data-sales-output-tab="trend"]').first().click()
  await expect(page.locator('#salesGrowthBreakdowns')).toHaveCount(0)
  await expect(page.locator('#salesBreakdownDetails > #dxDiagnostics')).toHaveCount(1)
  await expect(page.locator('#salesBreakdownDetails > #dpStructure')).toHaveCount(1)
  await page.evaluate(() => (window as any).showPage('overview'))
  await expect(page.locator('#salesGrowthHeader')).toBeHidden()
  await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  await expect(page.locator('#filterBar')).not.toHaveAttribute('data-growth-collapsed', /.*/)
  await expect(page.locator('#page-revenue .analytics-output-hub .analytics-output-hub__menu')).toHaveCount(1)
})

test('phone layout stacks breakdowns, keeps axis labels apart and has no page overflow', async ({ page }) => {
  await openGrowth(page, 390)
  const [a, b] = await Promise.all([page.locator('#dxDiagnostics').boundingBox(), page.locator('#dpStructure').boundingBox()])
  expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1)
  const growth = await chartInfo(page, 'growthChart')
  expect(growth.shown.length).toBeLessThanOrEqual(6); expect(growth.shown).toContain('2026 YTD'); expect(growth.shown).not.toContain('2025')
  const exportsMenu = page.locator('#salesGrowthExports summary')
  await expect(exportsMenu).toHaveText('Exports')
  await expect(exportsMenu).toHaveCSS('color', 'rgb(255, 255, 255)')
  await exportsMenu.press('Enter')
  const exportPanel = await page.locator('#salesGrowthExports .analytics-output-hub__menu-panel').boundingBox()
  expect(exportPanel!.x).toBeGreaterThanOrEqual(0)
  expect(exportPanel!.x + exportPanel!.width).toBeLessThanOrEqual(390)
  await exportsMenu.press('Escape')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: test.info().outputPath('growth-390.png'), fullPage: true })
})

test('every Sales Diagnostics tab has the compact header; Growth sections stay Growth-only', async ({ page }) => {
  await openGrowth(page, 1440)
  await expect(page.locator('#salesGrowthTitle')).toHaveText('Growth & margin')
  await page.locator('[data-sales-output-tab="trend"]').first().click()
  await expect(page.locator('#salesGrowthHeader')).toBeVisible()
  await expect(page.locator('#salesGrowthTitle')).toHaveText('Sales performance')
  await expect(page.locator('#filterBar')).toBeHidden()
  await expect(page.locator('#salesGrowthBreakdowns')).toHaveCount(0)
  await expect(page.locator('#salesGrowthExports .analytics-output-hub__menu')).toHaveCount(0)
  await expect(page.locator('#page-revenue > .analytics-output-hub .analytics-output-hub__menu')).toHaveCount(1)
  const filters = page.locator('#salesGrowthFilters')
  await filters.focus(); await page.keyboard.press('Enter')
  await expect(page.locator('#filterBar')).toBeVisible()
  await expect(page.locator('#salesScopeSelect')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.locator('#filterBar')).toBeHidden(); await expect(filters).toBeFocused()
  await page.evaluate(() => (window as any).showPage('overview'))
  await expect(page.locator('#salesGrowthHeader')).toBeHidden()
  await expect(page.locator('#overviewFiltersButton')).toBeVisible()
})
