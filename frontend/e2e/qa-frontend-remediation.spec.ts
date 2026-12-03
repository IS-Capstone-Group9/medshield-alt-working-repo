import { expect, test } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const TOOLBAR_PAGES = [
  'territory',
  'forecast',
  'inventory',
  'seasonal-outlook',
  'data',
  'sales-data',
  'weather-validation',
] as const

test('C01: growth chart accessible description matches its signed bar peso plot and exact table', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page)
  await page.locator('[data-dashboard-page="revenue"]').click()
  await page.locator('[data-sales-output-tab="growth"]').first().click()

  const canvas = page.locator('#growthChart')
  await expect(canvas).toBeVisible()
  await expect(canvas).toHaveAttribute('role', 'img')

  const yearlyCheck = await page.evaluate(() => {
    const el = document.getElementById('growthChart')!
    const chart = (window as any).Chart.getChart(el)
    return {
      ariaLabel: el.getAttribute('aria-label') || '',
      chartType: chart.config.type,
      datasetLabel: chart.data.datasets[0].label,
      yTitle: chart.options.scales.growth.title.text,
    }
  })

  expect(yearlyCheck.chartType).toBe('bar')
  expect(yearlyCheck.datasetLabel).toBe('YoY net sales change (₱)')
  expect(yearlyCheck.yTitle).toBe('Net sales change (₱)')
  expect(yearlyCheck.ariaLabel).toContain('Signed bar chart')
  expect(yearlyCheck.ariaLabel).toContain('net sales change')
  expect(yearlyCheck.ariaLabel).toContain('Philippine pesos (₱)')
  expect(yearlyCheck.ariaLabel).toContain('by year')
  expect(yearlyCheck.ariaLabel).not.toMatch(/Mixed chart|growth percentage/i)

  await page.locator('[data-sales-growth-chart] > .sales-card-details > summary').click()
  await page.locator('#salesGrowthDetails > summary').click()
  await expect(page.locator('#salesGrowthTable thead')).toContainText('Change (₱)')

  await page.evaluate(() => (window as any).setDescriptiveGranularity('monthly'))
  await expect(canvas).toHaveAttribute('aria-label', /Signed bar chart.*Philippine pesos \(₱\) by month/)
})

test('Sales Forecasts Target measure exposes only Recorded net sales (₱)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page)
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', { name: 'Past accuracy', exact: true }).click()

  const metric = page.locator('#forecastMetric')
  await expect(metric).toBeVisible()
  await expect(metric).toHaveValue('revenue')
  await expect(metric.locator('option')).toHaveText(['Recorded net sales (₱)'])
  await expect(metric).not.toContainText('Delivered source units')
})

test('D03: all twelve navigation items match the topbar title exactly, including Seasonal & Health', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await mountDashboardHarness(page)
  const items = page.locator('.nav-item[data-dashboard-page]')
  await expect(items).toHaveCount(12)

  const heading = page.locator('#topbar-title')
  for (const item of await items.all()) {
    const navLabel = (await item.locator('.nav-label').textContent())?.trim()
    const ariaLabel = await item.getAttribute('aria-label')
    expect(navLabel).toBe(ariaLabel)
    await item.click()
    await expect(heading).toHaveText(navLabel!)
  }

  await page.locator('[data-dashboard-page="seasonal-outlook"]').click()
  await expect(heading).toHaveText('Seasonal & Health')
  await expect(page.locator('[data-dashboard-page="seasonal-outlook"] .nav-label')).toHaveText('Seasonal & Health')
})

for (const width of [1440, 390]) {
  test(`D01, D02, D04: compact page toolbars and collapsed Sales Records scope fit cleanly at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await mountDashboardHarness(page)

    for (const id of TOOLBAR_PAGES) {
      if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') {
        await page.locator('.nav-toggle').click()
      }
      await page.locator(`[data-dashboard-page="${id}"]`).click()
      const active = page.locator(`#page-${id}`)
      await expect(active).toHaveClass(/active/)

      const toolbar = active.locator(':scope > .analytics-output-hub.dashboard-page-toolbar')
      await expect(toolbar).toBeVisible()
      await expect(toolbar).toHaveCSS('border-left-width', '1px')

      const scopeValue = toolbar.locator('.dashboard-scope-value')
      const limitLine = toolbar.locator('.analytics-reading-guide__limit')
      const exportsSummary = toolbar.locator('.analytics-output-hub__menu > summary')
      const helpSummary = toolbar.locator('.analytics-output-hub__help > summary')

      await expect(scopeValue).toBeVisible()
      await expect(limitLine).toBeVisible()
      await expect(exportsSummary).toHaveText('Exports')
      await expect(helpSummary).toHaveText('Help')

      // D01: scope value and caution text must sit on separate vertical blocks, never run together.
      const [valueBox, limitBox, helpBox, toolbarBox] = await Promise.all([
        scopeValue.boundingBox(),
        limitLine.boundingBox(),
        helpSummary.boundingBox(),
        toolbar.boundingBox(),
      ])
      expect(limitBox!.y, `${id} limit below scope value at ${width}px`).toBeGreaterThanOrEqual(
        valueBox!.y + valueBox!.height - 1,
      )
      // D01 & D04: Help stays a compact action button, not a full-width pale row, and toolbar height stays compact.
      expect(helpBox!.width, `${id} Help button compact at ${width}px`).toBeLessThan(120)
      expect(helpBox!.height, `${id} Help button height at ${width}px`).toBeLessThanOrEqual(44)
      expect(toolbarBox!.height, `${id} toolbar compact at ${width}px`).toBeLessThan(width === 1440 ? 140 : 250)

      // Open Exports and verify dropdown stays within viewport.
      await exportsSummary.click()
      const menuPanel = toolbar.locator('.analytics-output-hub__menu-panel')
      await expect(menuPanel).toBeVisible()
      const menuBox = (await menuPanel.boundingBox())!
      expect(menuBox.x, `${id} Exports menu left at ${width}px`).toBeGreaterThanOrEqual(0)
      expect(menuBox.x + menuBox.width, `${id} Exports menu right at ${width}px`).toBeLessThanOrEqual(width + 1)
      await page.keyboard.press('Escape')
      await expect(menuPanel).toBeHidden()

      // Open Help and verify popover stays within viewport and preserves evidence tags.
      await helpSummary.click()
      const helpPanel = toolbar.locator('.dashboard-toolbar-help-panel')
      await expect(helpPanel).toBeVisible()
      await expect(helpPanel.locator('.analytics-reading-guide__types')).toBeVisible()
      const helpPanelBox = (await helpPanel.boundingBox())!
      expect(helpPanelBox.x, `${id} Help popover left at ${width}px`).toBeGreaterThanOrEqual(0)
      expect(helpPanelBox.x + helpPanelBox.width, `${id} Help popover right at ${width}px`).toBeLessThanOrEqual(width + 1)
      await page.keyboard.press('Escape')
      await expect(helpPanel).toBeHidden()
      await expect(helpSummary).toBeFocused()

      // D02: Sales Records collapses obsolete empty card and places scope pill beside toolbar controls.
      if (id === 'sales-data') {
        const scopePill = toolbar.locator('#salesScopeLedgerDescription')
        await expect(scopePill).toBeVisible()
        await expect(scopePill).toContainText('Recorded sales')
        const tabsBox = (await active.locator('.sales-records-tabs').boundingBox())!
        const gap = tabsBox.y - (toolbarBox!.y + toolbarBox!.height)
        expect(gap, `Sales Records toolbar-to-tabs gap at ${width}px`).toBeLessThanOrEqual(28)
      }

      // Seasonal & Health tabs must not clip vertically on narrow viewports.
      if (id === 'seasonal-outlook') {
        const clipped = await active.locator('.seasonal-task-tabs button').evaluateAll(buttons =>
          buttons.some(btn => btn.scrollHeight > btn.clientHeight + 2),
        )
        expect(clipped, `Seasonal tabs vertical clip at ${width}px`).toBe(false)
      }

      // Zero horizontal page overflow.
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
      await page.screenshot({ path: info.outputPath(`fixed-${id}-${width}.png`), fullPage: true, animations: 'disabled' })
    }
  })
}
