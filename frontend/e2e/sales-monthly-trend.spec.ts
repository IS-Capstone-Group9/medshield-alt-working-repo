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
  await page.clock.setFixedTime(new Date('2026-11-26T04:00:00Z'))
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

for (const interval of ['monthly', 'yearly']) for (const width of [1440, 390, 320]) {
  test(`${interval} Sales trend matches Overview measures and fits at ${width}px`, async ({ page }, info) => {
    await open(page, width, 'all')
    await page.evaluate(interval => (window as any).setDescriptiveGranularity(interval), interval)
    await expect(page.locator('#salesMonthlyMeasure button')).toHaveText(['Net sales', 'Gross profit'])
    expect(await page.locator('#salesMonthlyMeasure').evaluate(group => getComputedStyle(group).gridTemplateColumns.split(' ').length)).toBe(2)
    for (const measure of ['net', 'profit']) {
      await page.locator(`#salesMonthlyMeasure button[data-m="${measure}"]`).click()
      await expect(page.locator('#salesMonthlyMeasure button[aria-pressed="true"]')).toHaveAttribute('data-m', measure)
      const sales = await chart(page, 'salesMonthlyChart')
      expect(sales.type).toBe('bar')
      // The yearly and 33-month views both use a line for the recorded trend.
      expect(sales.datasets[0].type).toBe('line')
      expect(sales.datasets[0].data).toHaveLength(interval === 'yearly' ? 3 : 33)
      expect(sales.ticks.filter(Boolean).every((label: string) => /^\d{4}( YTD)?$/.test(label))).toBe(true)
      if (interval === 'yearly') expect(sales.datasets[0].data).toEqual(
        measure === 'net' ? [7e6, 48e6, 51e6] : [3.5e6, 24e6, 25.5e6])
      await page.evaluate(() => (window as any).showPage('overview'))
      await expect(page.locator('#ovmMeasure button')).toHaveText(['Net sales', 'Gross profit', 'Gross margin'])
      expect(await page.locator('#ovmMeasure').evaluate(group => getComputedStyle(group).gridTemplateColumns.split(' ').length)).toBe(3)
      await page.locator(`#ovmInterval button[data-g="${interval}"]`).click()
      await page.locator(`#ovmMeasure button[data-m="${measure}"]`).click()
      expect(await chart(page, 'ovmChart')).toEqual(sales)
      await page.evaluate(() => (window as any).showPage('revenue'))
      await expect(page.locator('#salesMonthlyMeasure button[aria-pressed="true"]')).toHaveAttribute('data-m', measure)
    }
    await page.evaluate(() => (window as any).showPage('overview'))
    await page.locator('#ovmMeasure button[data-m="margin"]').click()
    await page.evaluate(() => (window as any).showPage('revenue'))
    await expect(page.locator('#salesMonthlyMeasure button[aria-pressed="true"]')).toHaveText('Gross profit')
    await expect(page.locator('#salesMonthlyMeasure button[data-m="margin"]')).toHaveCount(0)
    await page.locator('#salesMonthlyMeasure button[data-m="net"]').click()
    await expect(page.locator('#revenueDetailChart')).toBeHidden()
    await expect(page.locator('#salesMonthlyChartTitle')).toHaveText(interval === 'yearly' ? 'Yearly net sales' : 'Monthly net sales')
    if (interval === 'yearly') {
      await expect(page.locator('#salesMonthlyHits')).toHaveAttribute('aria-label', /by year/)
      await expect(page.locator('#salesMonthlyHits button').first()).toHaveAttribute('aria-label', /^2024 · 3\/12 months: ₱7.00M/)
      await expect(page.locator('#salesMonthlyHits button').last()).toHaveAttribute('aria-label', /^2026 YTD: ₱51.00M/)
    }
    const card = (await page.locator('#salesMonthlyPerformance').boundingBox())!
    const panel = (await page.locator('[data-sales-output-panel="trend"]').boundingBox())!
    expect(card.width).toBeCloseTo(panel.width, 0)
    expect((await page.locator('#salesMonthlyChartWrap').boundingBox())!.height).toBeGreaterThanOrEqual(320)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    const duplicateIds = await page.evaluate(() => [...document.querySelectorAll('[id]')].map(e => e.id).filter((id, i, ids) => ids.indexOf(id) !== i))
    expect(duplicateIds.filter(id => /^(ovm|salesMonthly)/.test(id))).toEqual([])
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.screenshot({ path: info.outputPath(`sales-${interval}-${width}.png`), fullPage: true })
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
  await page.locator('[data-sales-output-tab="growth"]').click()
  data = await chart(page, 'marginChart')
  await expect(page.locator('#marginChart')).toBeVisible()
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
  await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Yearly net sales')
  await expect(page.locator('#revenueDetailChart')).toBeHidden()
  expect((await chart(page, 'salesMonthlyChart')).datasets[0].type).toBe('line')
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
  await page.evaluate(() => (window as any).setDescriptiveGranularity('yearly'))
  await expect(page.locator('#salesMonthlyUnavailable')).toHaveText('Yearly performance is unavailable for this selection.')
  await expect(page.locator('#salesMonthlyUnavailable')).toBeVisible()
  await expect(page.locator('#salesMonthlyChartWrap')).toBeHidden()
})

test('yearly sales amounts and Growth margins preserve their scopes and independent Overview controls', async ({ page }) => {
  await open(page, 1440, 'all')
  await page.evaluate(() => {
    const app = window as any
    const monthly = [
      { period: '2023-01', revenue: 100, income: 10, margin_revenue_basis: 20 },
      { period: '2023-02', revenue: 300, income: 30, margin_revenue_basis: 100 },
      { period: '2025-01', revenue: 0, income: 0, margin_revenue_basis: 0 },
      { period: '2026-01', revenue: -20, income: -5, margin_revenue_basis: -10 },
    ]
    const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
    app.setOverviewSectorData({ daily: monthly.map(row => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' })),
      source: { release }, observations: { start: '2023-01-01', end: '2026-09-30' } })
    app.applyDatasetPatch({ release, monthly, year_summary: [] })
    app.setDescriptiveGranularity('yearly')
  })
  expect((await chart(page, 'salesMonthlyChart')).datasets[0].data).toEqual([400, null, 0, -20])
  await page.locator('#salesMonthlyMeasure button[data-m="profit"]').click()
  await expect(page.locator('#salesMonthlyMeasure button[aria-pressed="true"]')).toHaveText('Gross profit')
  expect((await chart(page, 'salesMonthlyChart')).datasets[0].data).toEqual([40, null, 0, -5])
  await page.evaluate(() => (window as any).showPage('overview'))
  await expect(page.locator('#ovmMeasure button[aria-pressed="true"]')).toHaveText('Net sales')
  await page.evaluate(() => (window as any).showPage('revenue'))
  await expect(page.locator('#salesMonthlyMeasure button[aria-pressed="true"]')).toHaveText('Gross profit')
  await expect(page.locator('#salesMonthlyMeasure button[data-m="margin"]')).toHaveCount(0)
  await page.locator('#salesMonthlyValues > summary').click()
  const rows = page.locator('#salesMonthlyTable tbody tr')
  await expect(rows.first()).toContainText('₱40')
  await expect(rows.nth(1)).toContainText('No record')
  await expect(page.locator('#salesMonthlyValues > summary')).toHaveText('View yearly values')
  const hits = page.locator('#salesMonthlyHits button')
  await hits.first().focus()
  await page.evaluate(() => (window as any).buildCharts())
  await expect(hits.first()).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(hits.nth(1)).toBeFocused()
  await page.keyboard.press('End')
  await expect(hits.last()).toBeFocused()
  await page.evaluate(() => (window as any).setDescriptiveGranularity('monthly'))
  await expect(page.locator('#salesMonthlyMeasure button[aria-pressed="true"]')).toHaveText('Gross profit')
  await page.evaluate(() => (window as any).setDescriptiveGranularity('yearly'))
  await expect(page.locator('#salesMonthlyMeasure button[aria-pressed="true"]')).toHaveText('Gross profit')
  expect((await chart(page, 'salesMonthlyChart')).datasets[0].data).toEqual([40, null, 0, -5])
  await page.locator('[data-sales-output-tab="growth"]').click()
  await expect(page.locator('#marginChart')).toBeVisible()
  const data = await chart(page, 'marginChart')
  expect(data.y).toBe('Gross margin (%)')
  expect(data.datasets[0].data).toEqual([40 / 120 * 100, null, null, null])
  const marginCard = page.locator('#salesMarginDetails')
  await expect(marginCard.locator('.chart-title')).toHaveText('What is left after product costs?')
  await expect(marginCard.locator('.chart-subtitle').first()).toContainText('All selected recorded months')
  await page.evaluate(() => (window as any).setDescriptiveComparisonMode('yoy'))
  expect((await chart(page, 'marginChart')).datasets[0].data).toEqual(data.datasets[0].data)
  await page.evaluate(() => (window as any).setDescriptiveGranularity('monthly'))
  await expect(marginCard.locator('.chart-title')).toHaveText('What is left after product costs?')
  await expect(marginCard.locator('.chart-subtitle').first()).toContainText('All selected recorded months')
  expect((await chart(page, 'marginChart')).datasets[0].data[0]).toBe(50)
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
