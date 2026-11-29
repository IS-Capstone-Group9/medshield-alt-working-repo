import { test, expect } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'
import { readFile } from 'node:fs/promises'
import type { So1Response } from '../services/api/so1-types'

// Synthetic responses validate presentation and displayed-value agreement, never live source acceptance.
for (const width of [1440, 1024, 390]) {
  test(`Sales tabs use the shared frame without overflow at ${width}px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 1000 })
    await mountDashboardHarness(page)
    await page.evaluate(() => (window as any).showPage('revenue'))
    const tabs = page.getByRole('tablist', { name: 'Sales analytical outputs' })
    const sharedStyles = () => tabs.evaluate(nav => {
      const bar = getComputedStyle(nav)
      const active = getComputedStyle(nav.querySelector('[aria-selected="true"]')!)
      return {
        bar: [bar.backgroundColor, bar.borderRadius, bar.borderTopWidth, bar.padding],
        active: [active.backgroundColor, active.borderRadius, active.color],
        scope: getComputedStyle(document.querySelector('#salesGrowthScope')!).fontSize,
      }
    })
    await expect(page.getByRole('heading', { name: 'Sales Analysis', exact: true, level: 1 })).toHaveCount(1)
    await expect(page.locator('#topbar-title')).toHaveCSS('font-family', /League Spartan|leagueSpartan/i)
    await expect(page.locator('#salesGrowthHeader')).toHaveCSS('border-left-width', '4px')
    await expect(page.locator('.dashboard-scope-label:visible')).toHaveText('Sales period')
    await expect(page.locator('#salesGrowthTitle')).toHaveCount(0)
    const trendStyles = await sharedStyles()
    for (const tab of ['trend', 'growth', 'seasonality', 'external', 'diagnostics', 'so1']) {
      await page.locator(`[data-sales-output-tab="${tab}"]`).click()
      const panel = page.locator(`[data-sales-output-panel="${tab}"]`)
      await expect(panel).toBeVisible()
      await expect.poll(sharedStyles).toEqual(trendStyles)
      await expect(page.locator('#salesGrowthHeader')).toBeVisible()
      await expect(page.locator('#salesGrowthExports summary').first()).toHaveText('Exports')
      const bounds = await panel.boundingBox()
      expect(bounds!.x).toBeGreaterThanOrEqual(15)
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width - 15)
      if (width === 390 && tab === 'trend') {
        const card = await page.locator('#page-revenue > .kpi-grid > .kpi-card').first().boundingBox()
        expect(card!.width).toBeGreaterThan(320)
        const label = await page.locator('#page-revenue > .kpi-grid .kpi-label').first().boundingBox()
        expect(label!.width).toBeGreaterThan(100)
        expect(label!.height).toBeLessThan(60)
      }
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
      if (tab === 'so1') {
        await expect(panel.locator('#so1Status')).toBeVisible()
        await expect(panel.locator('#so1Area')).toBeVisible()
      }
      if (tab === 'external') {
        await expect(page.locator('.dashboard-scope-label:visible')).toHaveText('Study scope')
        await expect(page.locator('#salesGrowthScope')).toContainText('Separate study controls')
        await expect(page.getByRole('heading', { name: 'Disease & weather', exact: true })).toHaveCount(1)
      }
      if (tab === 'seasonality') await expect(page.locator('#salesGrowthScope')).toContainText('Independent of date filters')
      if (tab === 'diagnostics') await expect(page.locator('.dashboard-scope-label:visible')).toHaveText('Comparison scope')
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await page.screenshot({ path: info.outputPath(`${tab}-${width}.png`), fullPage: true })
    }
  })
}

test('selected intervals immediately update charts, findings and exact values inside Details', async ({ page }) => {
  await mountDashboardHarness(page)
  await page.evaluate(() => (window as any).showPage('revenue'))
  for (const interval of ['yearly', 'monthly']) {
    await page.evaluate(value => (window as any).setDescriptiveGranularity(value), interval)
    const chartId = 'salesMonthlyChart'
    const tableId = 'salesMonthlyTable'
    await expect(page.locator('#' + chartId)).toBeVisible()
    await expect(page.locator('#salesMonthlyChartSub')).not.toBeEmpty()
    await expect(page.locator('#' + tableId)).toBeHidden()
    const details = page.locator('#salesMonthlyValues')
    await details.locator(':scope > summary').click()
    const values = await page.evaluate(({ chartId, tableId }) => {
      const chart = (window as any).Chart.getChart(chartId)
      const series = chart.data.datasets.filter((set: any) => !set.hidden && set.label !== 'halo').map((set: any) => set.data)
      return { series, table: [...document.querySelectorAll('#' + tableId + ' tbody tr')].map(row =>
        [...row.querySelectorAll('td')].slice(0, series.length).map(cell => cell.textContent)) }
    }, { chartId, tableId })
    expect(values.table.length).toBe(values.series[0].length)
    values.table.forEach((row, index) => row.forEach((text, series) => {
      const expected = values.series[series][index]
      if (expected == null) expect(text).toBe('No record')
      else expect(Number(text!.replace(/[^\d.-]/g, ''))).toBeCloseTo(expected, 2)
    }))
    await details.locator(':scope > summary').click()
  }
  await page.locator('[data-sales-output-tab="growth"]').click()
  await expect(page.locator('#growthChart')).toBeVisible()
  await expect(page.locator('#marginChart')).toBeVisible()
  await expect(page.locator('#salesGrowthFinding')).not.toBeEmpty()
  await expect(page.locator('#salesMarginFinding')).not.toBeEmpty()
  await expect(page.locator('#salesMarginSnapshot')).toBeHidden()
  await expect(page.locator('#salesMarginValues')).toBeHidden()
  await page.locator('#salesMarginDetails > .sales-card-details > summary').click()
  await page.locator('#salesMarginValues').locator('..').locator('..').locator(':scope > summary').click()
  await expect(page.locator('#salesMarginValues')).toBeVisible()
})

test('territory baseline shows its chart immediately and keeps exact values and caveats in Details', async ({ page }) => {
  const baseline: So1Response = {
    schema_version: 'medshield.so1.view.v1', checksum: 'synthetic-checksum', source_sha256: 'synthetic-source',
    scope: { area: 'COMPANY', year: 'all', buyer_scope: 'All', independent_of_topbar: true, start: '2025-01', end: '2025-03' },
    options: { years: ['2025'], areas: [{ area: 'COMPANY', mapping: null }] },
    release: { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy' },
    source: { system_of_record: 'databricks', table: 'synthetic', version: 0, source_reconciled: true },
    months: [100, null, -20].map((revenue, index) => ({ period: `2025-0${index + 1}`, revenue, records: 1, eligible_records: revenue === null ? 0 : 1, adjusted_records: 0 })),
    components: [], comparisons: [], yoy: [], mapping: null, daily_months: [], limits: ['Synthetic evidence only.'],
    interpretation: 'No geographic or model approval.', candidate_status: 'candidate',
    protocol: { daily_period: 7, monthly_period: 12, hypothetical_blank_day_sales_fraction: '0.10' },
  }
  await mountDashboardHarness(page, { '/api/sales/so1': baseline })
  // Territory baseline (SO1) lives on Sales by Area since the area workspace (88670b7).
  await page.evaluate(() => (window as any).showPage('territory'))
  await page.getByRole('tab', { name: 'Territory baseline', exact: true }).click()
  await expect(page.locator('#so1MonthlyChart')).toBeVisible()
  expect(await page.evaluate(() => (window as any).Chart.getChart('so1MonthlyChart').data.datasets[0].data)).toEqual([100, null, -20])
  await expect(page.locator('#so1MonthlyTable')).toBeHidden()
  await page.locator('#so1SupportingDetails > summary').click()
  await expect(page.locator('#so1MonthlyTable')).toBeVisible()
  await expect(page.locator('#so1MonthlyTable tbody tr').nth(1)).toContainText('Unavailable')
  const download = page.waitForEvent('download')
  await page.locator('#so1Export').click()
  const csv = await readFile((await (await download).path())!, 'utf8')
  expect(csv).toContain('synthetic-checksum')
  expect(csv).toContain('2025-03')
})

test('seasonal charts retain their components while method and source notes stay in Details', async ({ page }) => {
  const rows = Array.from({ length: 36 }, (_, index) => ({
    period: `${2023 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2, '0')}`,
    observed: 100 + index, trend: 99 + index, seasonal: 2, residual: -1, segment_start: '2023-01', segment_end: '2025-12',
  }))
  await mountDashboardHarness(page, { '/api/seasonality/stl': {
    release: { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy' },
    parameters: { period: 12, seasonal_window: 13, robust: true, missing_policy: 'no_fill' }, rows,
  } })
  await page.evaluate(() => (window as any).showPage('revenue'))
  await page.locator('[data-sales-output-tab="seasonality"]').click()
  const panel = page.locator('#descriptiveStlPanel')
  await expect(panel.locator('.stl-trend-wrap canvas')).toBeVisible()
  await expect(panel.locator('#stlSeasonalChart')).toBeVisible()
  await expect(panel.locator('[data-stl-part="trend"]')).toHaveAttribute('title', '₱134.00')
  await expect(panel.locator('#stlComponentDetails')).not.toHaveAttribute('open')
  await panel.locator('#stlComponentDetails > summary').click()
  await expect(panel).toContainText('no change across a break is inferred')
  await expect(panel).toContainText('does not establish disease causality')
})
