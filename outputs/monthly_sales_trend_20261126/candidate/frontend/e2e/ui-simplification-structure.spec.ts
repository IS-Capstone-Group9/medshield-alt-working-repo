import { test, expect } from '@playwright/test'
import path from 'node:path'
import { mountDashboardHarness } from './helpers/dashboard-harness'

/** Synthetic fixture: checks page structure only. Real amounts and heights belong to the live audit. */
const shots = process.env.MEDSHIELD_AUDIT_OUT ? path.resolve(process.env.MEDSHIELD_AUDIT_OUT) : ''

// Superseded by the Monthly Overview redesign on main (80f1fac): the yearly trend card, KPI strip and selects it checks are replaced; covered by overview-monthly.spec.ts and overview-dashboard-grid.spec.ts.
test.skip('each page keeps evidence and actions visible with duplicate readings in Help', async ({ page }) => {
  test.setTimeout(120000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page)
  for (const id of ['overview', 'revenue', 'products', 'territory', 'forecast', 'inventory', 'data', 'sales-data', 'weather-validation']) {
    await page.locator(`[data-dashboard-page="${id}"]`).click()
    const active = page.locator(`#page-${id}`)
    await expect(active).toHaveClass(/active/)
    // Products keeps its outputs menu in the shared page header (Filters + Exports); Help is not repeated there.
    if (id === 'products') { await expect(page.locator('#productPageHeader .analytics-output-hub__menu > summary')).toHaveText('Exports'); continue }
    await expect(active.locator('> .analytics-output-hub')).toBeVisible()
    const guide = active.locator('> .analytics-output-hub > [data-analytics-reading]')
    await expect(guide).toBeVisible()
    await expect(guide).not.toHaveAttribute('open', '')
    await expect(guide.locator('.analytics-reading-guide__limit')).toBeVisible()
    await expect(guide.locator('.analytics-evidence-tag').first()).toBeVisible()
    if (id !== 'overview') {
      await expect(active.locator('.analytics-output-hub__readings:visible')).toHaveCount(0)
    }
    if (shots) await page.screenshot({ path: path.join(shots, `${id}-fixture.png`), fullPage: true, animations: 'disabled' })
  }
})

test('Forecast starts with validation and opens historical evidence from the export menu', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page)
  await page.locator('[data-dashboard-page="forecast"]').click()
  const forecast = page.locator('#page-forecast')
  const research = forecast.locator('#forecastResearchDetails')
  const summary = research.locator('> summary')
  const unit = research.locator('> details:has(.unit-research) > summary')
  const tournament = research.locator('> details:has(.tournament-research) > summary')
  const menu = forecast.locator('.analytics-output-hub__menu')

  await expect(forecast.locator('#forecastRoutineView #salesStreamsContext #salesStreams')).toHaveCount(1)
  await expect(forecast.locator('#forecastResearchPanel #forecastResearchDetails')).toHaveCount(1)
  await expect(forecast.locator('#forecastStatus')).toBeHidden()
  await expect(forecast.locator('#qrStatus')).toContainText('Quarterly range unavailable')
  await expect(forecast.locator('#qrChart')).toBeHidden()
  await expect(research.locator('.chart-card')).toHaveCount(9)
  await expect(research.locator('.sarima-research')).toHaveCount(1)
  await expect(research.locator('.seasonal-research')).toHaveCount(1)
  await expect(research.locator('.outcomes-research')).toHaveCount(1)
  await expect(research.locator('.unit-research')).not.toBeVisible()
  await menu.locator('> summary').click()
  await menu.getByRole('button', { name: 'Open historical forecast research' }).click()
  await expect(research.locator('.unit-research')).not.toBeVisible()
  await expect(summary).toBeFocused()
  await unit.press('Enter')
  await expect(research.locator('.unit-research')).toBeVisible()
  await tournament.press('Enter')
  await expect(research.locator('.tournament-research')).toBeVisible()
  await expect(research.locator('.unit-research')).not.toBeVisible()
  await summary.press('Space')
  await expect(research.locator('.unit-research')).not.toBeVisible()

  for (const width of [824, 390]) {
    await page.setViewportSize({ width, height: 844 })
    await summary.press('Enter')
    await expect(research.locator('.tournament-research')).toBeVisible()
    await expect.poll(() => page.evaluate(() => {
      const width = document.documentElement.scrollWidth
      if (width <= innerWidth + 1) return null
      const elements = [...document.querySelectorAll('#page-forecast *')].filter(element =>
        element.getBoundingClientRect().right > innerWidth + 1 && !element.closest('[role="region"]'),
      ).slice(0, 10).map(element => [element.id || element.className || element.tagName, Math.round(element.getBoundingClientRect().right)])
      return { width, elements }
    }), { message: `Forecast fits ${width}px` }).toBeNull()
    await summary.press('Enter')
  }
})

test('Forecast shows the candidate range and keeps exact quarterly values on request', async ({ page }) => {
  const series = {
    covered: 1, monthly_reference_php: 2_000_000,
    test_quarters: [{ quarter: '2026Q2', actual: 5_012_345.67, forecast: 6_000_000, low: 4_000_000, high: 8_000_000, covered: true }],
    next: { quarter: '2026Q3', low_php: 4_000_000, high_php: 9_000_000, point_php: 6_000_000 },
  }
  await mountDashboardHarness(page, {
    '/api/sales/quarterly-range': { latest_period: '2026-06', routine: series, total: series, notes: { method: 'Fixture method.', evidence: '', limits: '' } },
  })
  await page.locator('[data-dashboard-page="forecast"]').click()
  const panel = page.locator('#qrRange')
  await expect(panel.locator('#qrStatus')).toHaveText('Recorded sales through Jun 2026')
  await expect(panel.locator('#qrPeriod')).toHaveText('Jul–Sep 2026')
  await expect(panel.locator('#qrCandidate')).toHaveText('Unpublished candidate')
  await expect(panel.locator('#qrTotal')).toContainText('₱4.0M–₱9.0M')
  await expect(panel.locator('#qrChart')).toBeVisible()
  await expect(panel.locator('#qrTable')).toBeHidden()
  await panel.getByText('Quarterly values & method').press('Enter')
  await expect(panel.locator('#qrTable tbody tr')).toHaveCount(2)
  await expect(panel.locator('#qrTable tbody tr').first()).toContainText('₱5,012,345.67')
})

// Superseded by the Monthly Overview redesign on main (80f1fac): the yearly trend card, KPI strip and selects it checks are replaced; covered by overview-monthly.spec.ts and overview-dashboard-grid.spec.ts.
test.skip('the first screen leads with results and page actions stay in one menu', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page)
  const overview = page.locator('#page-overview')
  await expect(overview.locator('.kpi-grid').first()).toBeInViewport()
  await expect(page.locator('#overviewWelcomeHeading')).toBeVisible()
  await expect(page.locator('#overviewScopeSummary')).not.toBeEmpty()
  await expect(page.locator('#overviewPublicationStrip')).toBeVisible()
  await expect(page.locator('#overviewPublicationStrip')).toContainText('Unpublished')
  await expect(page.locator('#overviewPublicationStrip')).toContainText('Scenarios only')

  const hub = overview.locator('> .analytics-output-hub')
  // The Overview has no drop-down menus; page actions are reached from the page itself.
  await expect(hub.locator('.analytics-output-hub__menu')).toBeHidden()

  await expect(hub.locator('.analytics-output-hub__help > summary')).toHaveCount(1)
  await hub.getByText('Help', { exact: true }).click()
  await expect(hub.locator('#analyticsGlossary-overview')).toBeVisible()
  await expect(hub.locator('.analytics-reading-guide__limit')).toBeVisible()
  await hub.getByText('Help', { exact: true }).click()
  await expect(hub.locator('#analyticsGlossary-overview')).not.toBeVisible()
  await expect(hub.locator('.analytics-reading-guide__limit')).toBeVisible()

  await page.locator('[data-dashboard-page="revenue"]').click()
  const sales = page.locator('#page-revenue')
  await expect(sales.locator('.kpi-grid').first()).toBeInViewport()
  const kpi = await sales.locator('.kpi-card:visible').first().boundingBox()
  const notes = await sales.locator('[data-metric-definitions]').boundingBox()
  expect(kpi!.y).toBeLessThan(notes!.y)

  await page.locator('[data-dashboard-page="territory"]').click()
  await expect(page.locator('#filterBar')).toBeHidden()
  await page.locator('[data-dashboard-page="products"]').click()
  // Products starts with the filter panel closed behind its header Filters button.
  await expect(page.locator('#filterBar')).toBeHidden()
  await expect(page.locator('#productTable tbody tr')).toHaveCount(10)
  await expect(page.locator('#productFinding')).toBeVisible()
  await expect(page.locator('#productPageHeader .analytics-output-hub dd').first()).not.toContainText('No current readout')
  await expect(page.locator('#productConcentrationDetails #productBubbleChart')).toHaveCount(1)
  await expect(page.locator('#page-products > .chart-grid-2:has(#productBubbleChart)')).toHaveCount(0)
})

test('contracts are excluded with no scope choice; the fixed label stays visible with filters collapsed', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page)
  await expect(page.locator('#salesScopeSelect')).toHaveCount(0)
  await expect(page.locator('#salesScopeContextWarning')).toHaveCount(0)
  await expect(page.locator('#salesScopeContext')).not.toContainText('ontracts')
  await expect(page.locator('#overviewScopeSummary')).not.toContainText('ontracts')
  await expect(page.locator('body')).not.toContainText('Contracts Only')
  await expect(page.locator('body')).not.toContainText('Include Contracts')
})

test('the product table reaches its last row through paging', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page)
  await page.locator('[data-dashboard-page="products"]').click()
  await expect(page.locator('#productTable')).toBeHidden()
  const menu = page.locator('#productPageHeader .analytics-output-hub__menu')
  await menu.locator('> summary').click()
  await menu.getByRole('button', { name: 'Read the product table' }).click()
  await expect(page.locator('#productTable')).toBeVisible()
  await expect(page.locator('#productTable tbody tr')).toHaveCount(10)
  const next = page.locator('#productTableNext')
  for (const shown of ['11–20', '21–30', '31–32']) {
    await next.click()
    await expect(page.locator('#productTableStatus')).toContainText(`Showing ${shown} of 32`)
  }
  await expect(page.locator('#productTable tbody tr')).toHaveCount(2)
  await expect(next).toBeDisabled()
})

// Superseded by the Monthly Overview redesign on main (80f1fac): the yearly trend card, KPI strip and selects it checks are replaced; covered by overview-monthly.spec.ts and overview-dashboard-grid.spec.ts.
test.skip('Overview chart controls keep their names and keep focus through a change', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page)
  await page.locator('#overviewFiltersButton').click()
  await expect(page.locator('#overviewTrendComparison label label')).toHaveCount(0)
  await expect(page.getByRole('combobox', { name: 'Buyer sector', exact: true })).toHaveCount(1)
  // The measure select is removed from the Overview (chart shows sales + profit).
  await expect(page.locator('#overviewTrendMeasureSelect')).toBeHidden()
  const sector = page.locator('#overviewBuyerSector')
  await sector.focus()
  await page.evaluate(() => { (document.getElementById('overviewTrendComparison') as any).dataset.sameCard = 'yes' })
  await sector.selectOption('Government')
  await page.waitForTimeout(300)
  await expect(sector).toBeFocused()
  await expect(page.locator('#overviewTrendComparison')).toHaveAttribute('data-same-card', 'yes')
  await expect(page.locator('#overviewTrendComparison > footer#overviewPublicationStrip')).toBeVisible()
  await expect(page.locator('#overviewTrendComparison + #overviewAnalyticsDetails')).toHaveJSProperty('open', true)
})
