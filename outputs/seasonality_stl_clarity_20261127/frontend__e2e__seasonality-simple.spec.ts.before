import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { mountDashboardHarness } from './helpers/dashboard-harness'
import type { StlResponse } from '../services/api/stl-panel'

// Invented reconciled components; no live warehouse values or acceptance implied.
const fixture: StlResponse = {
  release: { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy' },
  parameters: { period: 12, seasonal_window: 13, robust: true, missing_policy: 'no_fill' },
  candidate: { release_id: 'fixture-stl', table: 'fixture.gold.stl', delta_version: 0, package_sha256: 'fixture-package', records_sha256: 'fixture-rows', monthly_sha256: 'fixture-months' },
  rows: Array.from({ length: 81 }, (_, index) => {
    const year = 2020 + Math.floor(index / 12), month = index % 12 + 1
    const period = `${year}-${String(month).padStart(2, '0')}`
    const trend = 1_000_000 + index * 10_000
    const seasonal = year === 2026 ? [100000, 0, -50000, 250000, -200000, 300000, 150000, 10000, 500000][month - 1] : (month - 6) * 10000
    const residual = index % 10 === 0 ? 20000 : -1000
    return { period, observed: trend + seasonal + residual, trend, seasonal, residual,
      segment_start: period < '2023-02' ? '2020-01' : '2023-03', segment_end: period < '2023-02' ? '2023-01' : '2026-09' }
  }).filter(row => row.period !== '2023-02'),
}
async function open(page: Page, width = 1440, data: unknown = fixture, unavailable = false) {
  await page.setViewportSize({ width, height: 1050 })
  await page.clock.setFixedTime(new Date('2026-11-26T04:00:00Z'))
  await mountDashboardHarness(page, { '/api/seasonality/stl': unavailable ? undefined : data })
  await page.evaluate(() => (window as any).showPage('revenue'))
  await page.locator('[data-sales-output-tab="seasonality"]').click()
}

for (const width of [1440, 824, 390, 320]) {
  test(`Seasonality is concise, full-width and readable at ${width}px`, async ({ page }, info) => {
    await open(page, width)
    await expect(page.locator('#stlStatus')).toContainText('80 months analyzed · Jan 2020–Sep 2026')
    await expect(page.locator('#descriptiveStlPanel .stl-evidence')).toHaveText('Historical estimate · Under review · Not a forecast')
    await expect(page.locator('#stlLatestTrend')).toHaveText('₱1.8M')
    await expect(page.locator('#stlHighValue')).toHaveAttribute('title', '₱500,000')
    await expect(page.locator('#stlHighMonth')).toHaveText('September 2026')
    await expect(page.locator('#stlLowValue')).toHaveAttribute('title', '-₱200,000')
    await expect(page.locator('#stlLowMonth')).toHaveText('May 2026')
    await expect(page.locator('#stlMonthlyPattern li')).toHaveCount(12)
    await expect(page.locator('#stlMonthlyPattern [data-state="missing"]')).toHaveCount(3)
    await expect(page.locator('#stlMonthlyPattern [data-period="2026-02"]')).toHaveAttribute('data-state', 'zero')
    for (const id of ['#stlResidualDetail', '#stlComponentDetails', '#salesSeasonalityNotes']) await expect(page.locator(id)).not.toHaveAttribute('open')
    await expect(page.locator('#salesBreakdownDetails')).toBeHidden()
    await expect(page.locator('#salesSupportingEvidence')).toBeHidden()
    await expect(page.locator('#salesGrowthFilters')).toBeHidden()
    const rects = await page.evaluate(() => ['#descriptiveStlPanel', '#stlTrendCard', '#stlPatternCard'].map(selector => {
      const r = document.querySelector(selector)!.getBoundingClientRect(); return { width: r.width, y: r.y, height: r.height }
    }))
    expect(rects[1].width).toBe(rects[0].width); expect(rects[2].width).toBe(rects[0].width)
    expect(rects[2].y).toBeGreaterThanOrEqual(rects[1].y + rects[1].height)
    const rows = await page.locator('#stlMonthlyPattern li').evaluateAll(nodes => nodes.map(node => {
      const r = node.getBoundingClientRect(); return { left: r.left, right: r.right, height: r.height, scroll: node.scrollWidth - node.clientWidth }
    }))
    rows.forEach(row => { expect(row.right).toBeLessThanOrEqual(width); expect(row.left).toBeGreaterThanOrEqual(0); expect(row.height).toBeGreaterThanOrEqual(34); expect(row.scroll).toBeLessThanOrEqual(1) })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.screenshot({ path: info.outputPath(`seasonality-${width}.png`), fullPage: true })
    const year = page.locator('#stlPatternYear')
    await year.focus(); await year.press('End')
    await expect(year).toHaveValue('2020'); await expect(year).toBeFocused()
    await expect(page.locator('#stlPatternScope')).toContainText('2020 · 12 of 12 months fitted')
    await expect(page.locator('#stlHighMonth')).toHaveText('December 2020')
    await page.locator('#salesSeasonalityNotes > summary').press('Enter')
    await expect(page.locator('#salesSupportingEvidence')).toBeVisible()
    await page.locator('[data-sales-output-tab="growth"]').click()
    await expect(page.locator('#growthEvidenceMore #salesSupportingEvidence')).toHaveCount(1)
    await page.locator('[data-sales-output-tab="trend"]').click()
    await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  })
}

test('year selection retains exact signed components and history keeps its gaps independently of date filters', async ({ page }) => {
  await open(page)
  const before = await page.locator('#stlTrendCard canvas').evaluate(canvas => {
    const chart = (window as any).Chart.getChart(canvas)
    return { labels: chart.data.labels, data: chart.data.datasets.map((d: any) => d.data), gaps: chart.data.datasets.map((d: any) => d.spanGaps) }
  })
  const gap = before.labels.indexOf('2023-02')
  expect(before.data.map((d: Array<number | null>) => d[gap])).toEqual([null, null]); expect(before.gaps).toEqual([false, false])
  await page.locator('#stlPatternYear').selectOption('2023')
  await expect(page.locator('#stlMonthlyPattern [data-period="2023-02"]')).toContainText('No fitted value')
  for (const row of fixture.rows.filter(row => row.period.startsWith('2023'))) await expect(page.locator(`[data-period="${row.period}"] strong`)).toHaveAttribute('title', row.seasonal.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }))
  await page.evaluate(async () => { const app = window as any; app.setCustomDateRange('2025-01-01', '2025-03-31'); app.setDescriptivePeriod('custom', false); app.setDescriptiveGranularity('monthly'); await new Promise(requestAnimationFrame) })
  await expect(page.locator('#stlPatternYear')).toHaveValue('2023')
  expect(await page.locator('#stlTrendCard canvas').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(before.data[0])
  await page.locator('#stlComponentDetails > summary').focus()
  await expect(page.locator('#stlComponentDetails > summary')).toBeFocused()
  await page.locator('#stlComponentDetails > summary').press('Enter')
  await expect(page.locator('#stlComponentDetails canvas')).toBeVisible()
  await page.locator('#stlResidualDetail > summary').press('Enter')
  await expect(page.locator('#stlResidualDetail canvas')).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export STL components', exact: true }).click()
  const csv = await readFile((await (await download).path())!, 'utf8')
  expect(csv.trim().split('\r\n')).toHaveLength(fixture.rows.length + 1)
  expect(csv).toContain('fixture-stl'); expect(csv).toContain('candidate_not_approved')
  // CSV retains exact provider components, not the compact display amounts or the selected pattern year.
  const may = fixture.rows.find(row => row.period === '2026-05')!
  expect(csv).toContain(`"${may.period}","${may.observed}","${may.trend}","${may.seasonal}","${may.residual}"`)
  expect(csv).not.toContain('"2023-02"')
})

for (const mode of ['unavailable', 'empty', 'invalid']) test(`Seasonality ${mode} shows no substitute pattern or values`, async ({ page }) => {
  await open(page, 390, mode === 'empty' ? { ...fixture, rows: [] } : { ...fixture, rows: [{ ...fixture.rows[0], seasonal: null }] }, mode === 'unavailable')
  await expect(page.locator('#descriptiveStlPanel [role="status"]')).toContainText('Seasonal analysis is unavailable')
  await expect(page.locator('#descriptiveStlPanel canvas')).toHaveCount(0)
  await expect(page.locator('#stlMonthlyPattern')).toHaveCount(0)
  await expect(page.locator('#stlLatestTrend')).toHaveCount(0)
})

for (const values of [[0, 0], [10, 20], [-5, -10]]) test(`seasonal summaries respect the sign of ${values.join(', ')} without inventing a lift or dip`, async ({ page }) => {
  const rows = values.map((seasonal, index) => ({ period: `2025-0${index + 1}`, observed: 100 + seasonal, trend: 100, seasonal, residual: 0, segment_start: '2025-01', segment_end: '2025-02' }))
  await open(page, 390, { ...fixture, rows })
  await expect(page.locator('#stlHighValue')).toHaveText(Math.max(...values) > 0 ? '+₱20' : 'None')
  await expect(page.locator('#stlLowValue')).toHaveText(Math.min(...values) < 0 ? '−₱10' : 'None')
  await expect(page.locator('#stlMonthlyPattern [data-state="missing"]')).toHaveCount(10)
  const fills = await page.locator('#stlMonthlyPattern .stl-pattern-track i').evaluateAll(nodes => nodes.map(node => (node as HTMLElement).style.width))
  expect(fills.every(value => !value.includes('NaN') && Number.parseFloat(value) >= 0 && Number.parseFloat(value) <= 100)).toBe(true)
})
