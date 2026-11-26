import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Synthetic source rows: a true zero, a missing month, and a signed adjustment.
const current = [4, 5, 6, 3, 8, 0, null, 12, 9, 10, -2, 11]
const prior = [2, 2, 3, 2, 4, 2, 2, 6, 3, 5, 4, 5]
const months = [...prior, ...current].flatMap((value, index) => {
  const date = new Date(Date.UTC(2024, 9 + index, 1))
  return value == null ? [] : [{ period: date.toISOString().slice(0, 7), revenue: value * 1e6,
    income: value * 5e5, margin_revenue_basis: value * 1e6 }]
})

async function open(page: Page, width = 1440, period = '12') {
  await page.setViewportSize({ width, height: 1000 })
  await mountDashboardHarness(page)
  await page.evaluate(({ months, period }) => {
    const app = window as any
    const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy',
      financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture amounts.' } }
    app.setOverviewSectorData({ daily: months.map(row => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' })),
      source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
    app.applyDatasetPatch({ release, monthly: months, year_summary: [] })
    app.showPage('revenue'); app.setDescriptivePeriod(period); app.setDescriptiveGranularity('monthly')
  }, { months, period })
  await expect(page.locator('#salesMonthlyChart')).toBeVisible()
}

const chart = (page: Page, id: string) => page.evaluate(id => {
  const c = (window as any).Chart.getChart(id)
  return { type: c.config.type, labels: c.data.labels,
    datasets: c.data.datasets.map((d: any) => ({ type: d.type, label: d.label, data: d.data, color: d.backgroundColor, dash: d.borderDash })),
    x: c.options.scales.x.title?.text, y: (c.options.scales.y ?? c.options.scales.revenue).title?.text,
    ticks: c.scales.x.ticks.map((t: any) => t.label) }
}, id)

for (const width of [1440, 390, 320]) {
  test(`monthly Sales trend matches Overview measures and fits at ${width}px`, async ({ page }, info) => {
    await open(page, width, 'all')
    for (const measure of ['net', 'profit', 'margin']) {
      await page.locator(`#salesMonthlyMeasure button[data-m="${measure}"]`).click()
      const sales = await chart(page, 'salesMonthlyChart')
      expect(sales.type).toBe('bar')
      expect(sales.datasets[0].type).toBe('bar')
      expect(sales.datasets[0].data).toHaveLength(33)
      expect(sales.ticks.filter(Boolean).every((label: string) => /^\d{4}$/.test(label))).toBe(true)
      await page.evaluate(() => (window as any).showPage('overview'))
      await page.locator(`#ovmMeasure button[data-m="${measure}"]`).click()
      expect(await chart(page, 'ovmChart')).toEqual(sales)
      await page.evaluate(() => (window as any).showPage('revenue'))
    }
    await page.locator('#salesMonthlyMeasure button[data-m="net"]').click()
    await expect(page.locator('#revenueDetailChart')).toBeHidden()
    await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly performance')
    const card = (await page.locator('#salesMonthlyPerformance').boundingBox())!
    const panel = (await page.locator('[data-sales-output-panel="trend"]').boundingBox())!
    expect(card.width).toBeCloseTo(panel.width, 0)
    expect((await page.locator('#salesMonthlyChartWrap').boundingBox())!.height).toBeGreaterThanOrEqual(320)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    const duplicateIds = await page.evaluate(() => [...document.querySelectorAll('[id]')].map(e => e.id).filter((id, i, ids) => ids.indexOf(id) !== i))
    expect(duplicateIds.filter(id => /^(ovm|salesMonthly)/.test(id))).toEqual([])
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.screenshot({ path: info.outputPath(`sales-monthly-${width}.png`), fullPage: true })
  })
}

test('monthly values preserve zero, gaps and signed sales with keyboard and prior-year access', async ({ page }) => {
  await open(page)
  let data = await chart(page, 'salesMonthlyChart')
  expect(data.datasets[0].data).toEqual(current.map(v => v == null ? null : v * 1e6))
  expect(data.datasets.find((d: any) => d.label === 'Prior year')!.data).toEqual(prior.map(v => v * 1e6))
  const hits = page.locator('#salesMonthlyHits .ovm-hit')
  await expect(hits).toHaveCount(12)
  await hits.first().focus()
  await page.evaluate(() => (window as any).buildCharts())
  await expect(hits.first()).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(hits.nth(1)).toBeFocused()
  await page.keyboard.press('End')
  await expect(hits.last()).toBeFocused()
  await expect(hits.nth(5)).toHaveAttribute('aria-label', /^Mar 2026: ₱0/)
  await expect(hits.nth(6)).toHaveAttribute('aria-label', /^Apr 2026: No record/)
  await page.locator('#salesMonthlyValues > summary').click()
  const rows = page.locator('#salesMonthlyTable tbody tr')
  await expect(rows.nth(5)).toContainText('₱0')
  await expect(rows.nth(6)).toContainText('No record')
  await expect(rows.nth(10)).toContainText('−₱2,000,000')
  await page.locator('#salesMonthlyMeasure button[data-m="margin"]').click()
  data = await chart(page, 'salesMonthlyChart')
  expect(data.datasets[0].data[0]).toBe(50)
  expect(data.datasets[0].data[5]).toBeNull()
  expect(data.datasets[0].data[6]).toBeNull()
  expect(data.datasets[0].data[10]).toBeNull()
})

test('period changes, yearly return, tab resizing and empty source retain the correct chart', async ({ page }) => {
  await open(page)
  await page.evaluate(() => (window as any).setDescriptivePeriod('6'))
  const filtered = await chart(page, 'salesMonthlyChart')
  expect(filtered.datasets[0].data).toEqual([null, 12e6, 9e6, 10e6, -2e6, 11e6])
  await page.locator('[data-sales-output-tab="growth"]').click()
  await page.locator('[data-sales-output-tab="trend"]').click()
  await expect(page.locator('#salesMonthlyChart')).toBeVisible()
  await page.evaluate(() => (window as any).setDescriptiveGranularity('yearly'))
  await expect(page.locator('#salesMonthlyPerformance')).toHaveCount(0)
  await expect(page.locator('#revenueDetailChart')).toBeVisible()
  expect((await chart(page, 'revenueDetailChart')).type).toBe('line')
  await page.evaluate(() => (window as any).setDescriptiveGranularity('monthly'))
  expect(await chart(page, 'salesMonthlyChart')).toEqual(filtered)
  await page.evaluate(() => {
    const app = window as any
    const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
    app.setOverviewSectorData({ daily: [], source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
    app.applyDatasetPatch({ release, monthly: [], year_summary: [] })
    app.buildCharts()
  })
  await expect(page.locator('#salesMonthlyUnavailable')).toBeVisible()
  await expect(page.locator('#salesMonthlyChartWrap')).toBeHidden()
  expect((await chart(page, 'salesMonthlyChart')).datasets[0].data.every((v: unknown) => v == null)).toBe(true)
})

test('custom daily detail returns to the existing daily chart and monthly restores the shared chart', async ({ page }) => {
  await open(page)
  await page.evaluate(() => {
    const app = window as any
    app.setCustomDateRange('2026-09-01', '2026-09-30')
    app.setDescriptivePeriod('custom', false)
    app.setDescriptiveGranularity('auto')
  })
  await expect(page.locator('#salesMonthlyPerformance')).toHaveCount(0)
  await expect(page.locator('#revenueDetailChart')).toBeVisible()
  await expect(page.locator('#salesComparisonSubtitle').locator('..').locator('.chart-title')).toHaveText('Daily Net Sales')
  expect((await chart(page, 'revenueDetailChart')).type).toBe('line')
  await page.evaluate(() => (window as any).setDescriptiveGranularity('monthly'))
  await expect(page.locator('#salesMonthlyChart')).toBeVisible()
  expect((await chart(page, 'salesMonthlyChart')).datasets[0].data).toEqual([11e6])
})
