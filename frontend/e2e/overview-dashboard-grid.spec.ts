import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Synthetic harness data: checks layout, bands, statuses and wiring only, never real figures.
const MONTHLY = [
  { period: '2024-01', revenue: 12_000_000, income: 6_000_000 }, // high band
  { period: '2024-02', revenue: 7_000_000, income: 3_500_000 },  // mid band
  { period: '2024-03', revenue: 2_000_000, income: 1_000_000 },  // low band
  { period: '2024-04', revenue: 0, income: 0 },                  // exact zero
  { period: '2024-05', revenue: -500_000, income: -100_000 },    // negative
  // 2024-06 missing (elapsed, no record)
  { period: '2024-07', revenue: 5_000_000, income: 2_000_000 },  // exactly ₱5M is the mid band
  { period: '2024-08', revenue: 4_999_999, income: 2_000_000 },  // just under ₱5M stays low
  { period: '2024-09', revenue: 10_000_000, income: 5_000_000 }, // exactly ₱10M is the high band
  { period: '2026-01', revenue: 20_000_000, income: 8_000_000 }, // current (partial) year
  { period: '2026-02', revenue: 30_000_000, income: 12_000_000 },
]
async function open(page: Page, width: number, height: number) {
  await page.setViewportSize({ width, height })
  await mountDashboardHarness(page)
  await page.evaluate(monthly => {
    const app = window as any
    const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture amounts.' } }
    const daily = monthly.map(row => ({ ...row, date: row.period + '-15', sector: 'All', margin_revenue_basis: row.revenue, evidence: 'actual' }))
    app.setOverviewSectorData({ daily, source: { release }, observations: { start: '2024-01-01', end: '2026-02-28' } })
    app.applyDatasetPatch({ release, monthly, year_summary: [] })
    app.showPage('overview'); app.setDescriptivePeriod('all'); app.setDescriptiveGranularity('auto'); app.buildCharts()
  }, MONTHLY)
  await expect(page.locator('#overviewSalesCalendar .overview-heatmap')).toBeVisible()
}
const cell = (page: Page, period: string) => page.locator(`#overviewSalesCalendar button[aria-label^="${period}:"]`)

test('desktop grid: four KPIs, three charts, calendar with margin, then highlights, inside one 1600 × 1000 screen', async ({ page }) => {
  await open(page, 1600, 1000)
  const box = async (selector: string) => (await page.locator(selector).boundingBox())!
  const kpis = await page.locator('.overview-decision-kpis > .kpi-card').evaluateAll(cards => cards.map(card => Math.round(card.getBoundingClientRect().top)))
  expect(kpis).toHaveLength(4); expect(new Set(kpis).size).toBe(1)
  const [trend, avg, cover] = await Promise.all(['#overviewTrendComparison', '#overviewMonthAverageCard', '#overviewCoverageCard'].map(box))
  expect(Math.abs(trend.y - avg.y)).toBeLessThanOrEqual(1); expect(Math.abs(avg.y - cover.y)).toBeLessThanOrEqual(1)
  expect(trend.x + trend.width).toBeLessThanOrEqual(avg.x + 1); expect(avg.x + avg.width).toBeLessThanOrEqual(cover.x + 1)
  const [calendar, margin, highlights] = await Promise.all(['#overviewCalendarCard', '#overviewProfitExplore', '#overviewCompactCards'].map(box))
  expect(Math.abs(calendar.y - margin.y)).toBeLessThanOrEqual(1)
  expect(calendar.width).toBeGreaterThan(margin.width)
  expect(calendar.y).toBeGreaterThanOrEqual(trend.y + trend.height - 1)
  expect(highlights.y).toBeGreaterThanOrEqual(calendar.y + calendar.height - 1)
  // Headline cards and every chart card sit inside the first 1000px.
  expect(calendar.y + calendar.height).toBeLessThanOrEqual(1000)
  expect(margin.y + margin.height).toBeLessThanOrEqual(1000)
  await expect(page.locator('#overviewCompactCards .oc-card h3')).toHaveText(['Sales change by buyer sector', 'Largest monthly sales change', 'Sales outlook', 'Planning brief'])
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.screenshot({ path: test.info().outputPath('overview-1600x1000.png') })
})

test('calendar bands, statuses, tooltip on focus, peak marker, no inner scrollbar', async ({ page }) => {
  await open(page, 1600, 1000)
  const kind = (period: string) => cell(page, period).getAttribute('data-kind')
  expect(await kind('2024-01')).toBe('high'); expect(await kind('2024-02')).toBe('mid'); expect(await kind('2024-03')).toBe('low')
  expect(await kind('2024-04')).toBe('zero'); expect(await kind('2024-05')).toBe('negative'); expect(await kind('2024-06')).toBe('missing')
  expect(await kind('2024-07')).toBe('mid'); expect(await kind('2024-08')).toBe('low'); expect(await kind('2024-09')).toBe('high')
  expect(await kind('2026-03')).toBe('outside')
  await expect(cell(page, '2024-04')).toHaveText('0'); await expect(cell(page, '2024-05')).toHaveText('−'); await expect(cell(page, '2024-06')).toHaveText('–')
  await expect(cell(page, '2024-06')).toHaveAttribute('aria-label', '2024-06: No observation in selected scope')
  await expect(cell(page, '2026-03')).toHaveAttribute('aria-label', '2026-03: Outside the selected period')
  // Every selected year has all 12 months, and the generated years follow the data window.
  await expect(page.locator('#overviewSalesCalendar tbody tr th')).toHaveText(['2024', '2025', '2026 YTD'])
  await expect(page.locator('#overviewSalesCalendar tbody tr:first-child th')).toHaveText('2024')
  for (const row of await page.locator('#overviewSalesCalendar tbody tr').all()) await expect(row.locator('button')).toHaveCount(12)
  // Exactly one peak, on the highest recorded month.
  await expect(page.locator('#overviewSalesCalendar button[data-peak="true"]')).toHaveCount(1)
  await expect(cell(page, '2026-02')).toHaveAttribute('data-peak', 'true')
  await expect(page.locator('#overviewCalendarNote')).toContainText('Highest observed month: 2026-02')
  // Exact month and value or status on focus and on hover.
  await cell(page, '2024-01').focus()
  await expect(page.locator('#overviewCalendarValue')).toHaveText(/^2024-01: ₱12,000,000/)
  await cell(page, '2024-06').hover()
  await expect(page.locator('#overviewCalendarValue')).toHaveText('2024-06: No observation in selected scope')
  await cell(page, '2026-02').focus()
  await expect(page.locator('#overviewCalendarValue')).toContainText('highest recorded month')
  // Legend always visible with amount-band labels; the calendar has no inner scrollbar.
  await expect(page.locator('.overview-calendar-key')).toBeVisible()
  await expect(page.locator('.overview-calendar-key')).toContainText('Low >₱0 and <₱5M')
  await expect(page.locator('.overview-calendar-key')).toContainText('High ≥₱10M')
  await expect(page.locator('.overview-calendar-note')).toContainText('sales amounts, not performance targets')
  const scroll = await page.locator('#overviewSalesCalendar').evaluate(el => ({ x: el.scrollWidth - el.clientWidth, y: el.scrollHeight - el.clientHeight, overflow: getComputedStyle(el).overflow }))
  expect(scroll.x).toBeLessThanOrEqual(1); expect(scroll.y).toBeLessThanOrEqual(1); expect(scroll.overflow).not.toBe('auto')
})

test('chart colours: blue and amber yearly series, darker highest average, coverage statuses, margin rise and fall', async ({ page }) => {
  await open(page, 1600, 1000)
  const info = await page.evaluate(() => {
    const chart = (id: string) => (window as any).Chart.getChart(document.getElementById(id))
    const trend = chart('overviewBaselineChart'), avg = chart('overviewMonthAverageChart'), cover = chart('overviewCoverageChart'), margin = chart('overviewMarginChart')
    const seg = margin.data.datasets[0].segment.borderColor
    return {
      trend: trend.data.datasets.filter((d: any) => !d.missingRecordEstimate).map((d: any) => [d.label, d.borderColor]),
      trendLabels: trend.data.labels,
      avg: avg.data.datasets[0].backgroundColor, avgData: avg.data.datasets[0].data,
      coverLabels: cover.data.datasets.map((d: any) => d.label), coverData: cover.data.datasets.map((d: any) => d.data),
      marginRise: seg({ p0: { parsed: { y: 40 } }, p1: { parsed: { y: 50 } } }), marginFall: seg({ p0: { parsed: { y: 50 } }, p1: { parsed: { y: 40 } } }),
      marginLabels: margin.data.labels, marginY: margin.options.scales.y.title.text,
      hollow: margin.data.labels.map((_: string, i: number) => margin.data.datasets[0].pointBackgroundColor({ dataIndex: i })),
    }
  })
  expect(info.trend.find(([label]: string[]) => /Net Sales/.test(label))![1]).toBe('#1F5FA8')
  expect(info.trend.find(([label]: string[]) => /Gross Profit/.test(label))![1]).toBe('#B7791F')
  const peak = info.avgData.indexOf(Math.max(...info.avgData.filter((v: number | null) => v != null)))
  expect(info.avg.filter((color: string) => color === '#1F4E8C')).toHaveLength(1); expect(info.avg[peak]).toBe('#1F4E8C')
  expect(info.avg.filter((color: string) => color === '#6C97CF').length).toBeGreaterThan(5)
  expect(info.coverLabels).toEqual(['Recorded', 'Missing', 'Outside period'])
  expect(info.coverData[0].reduce((a: number, b: number) => a + b, 0)).toBe(MONTHLY.length)
  expect(info.coverData[0][0]).toBe(8)             // 2024: eight recorded months
  expect(info.coverData[1][0]).toBe(4)             // June and October–December are elapsed months without records
  expect(info.coverData[2].at(-1)).toBe(10)        // 2026: March–December fall outside the selected period
  expect(info.coverData[0].at(-1) + info.coverData[1].at(-1) + info.coverData[2].at(-1)).toBe(12)
  expect(info.marginRise).toBe('#23805B'); expect(info.marginFall).toBe('#C2413A')
  expect(info.marginY).toBe('Gross margin (%)')
  expect(info.marginLabels.at(-1)).toMatch(/YTD/); expect(info.hollow.at(-1)).toBe('#FFFFFF'); expect(info.hollow[0]).not.toBe('#FFFFFF')
  await expect(page.locator('#overviewMarginLatest')).toContainText('YTD')
  await expect(page.locator('#overviewMarginLatest')).toContainText('Partial year')
})

test('header Export CSV downloads; the page scope stays visible; date filtering changes the calendar', async ({ page }) => {
  await open(page, 1600, 1000)
  await expect(page.locator('#overviewScopeSummary')).toContainText('Contracts excluded')
  await expect(page.locator('#overviewApprovalStatus')).toBeVisible()
  const exportButton = page.locator('#overviewPageHeader #overviewTrendExport')
  await expect(exportButton).toHaveText('Export CSV'); await expect(exportButton).toBeEnabled()
  const download = page.waitForEvent('download')
  await exportButton.focus(); await page.keyboard.press('Enter')
  expect((await download).suggestedFilename()).toMatch(/\.csv$/)
  await page.evaluate(() => { const app = window as any; app.setDescriptivePeriod('custom'); app.setDescriptiveGranularity('monthly'); app.setCustomDateRange('2024-01-01', '2024-03-31') })
  await expect(cell(page, '2024-02')).toHaveAttribute('data-kind', 'mid')
  await expect(cell(page, '2024-04')).toHaveAttribute('data-kind', 'outside')
  await expect(cell(page, '2024-04')).toHaveAttribute('aria-label', '2024-04: Outside the selected period')
})

test('phone: cards stack in reading order, month initials keep the calendar readable, no horizontal overflow', async ({ page }) => {
  await open(page, 390, 844)
  const tops = await page.evaluate(() => ['.overview-decision-kpis', '#overviewTrendComparison', '#overviewMonthAverageCard', '#overviewCoverageCard', '#overviewCalendarCard', '#overviewProfitExplore', '#overviewCompactCards']
    .map(selector => document.querySelector(selector)!.getBoundingClientRect().top + scrollY))
  expect([...tops].sort((a, b) => a - b)).toEqual(tops)
  await expect(page.locator('#overviewCompactCards')).toBeVisible()
  const calendar = await page.locator('#overviewSalesCalendar').evaluate(el => ({ x: el.scrollWidth - el.clientWidth, width: el.getBoundingClientRect().width }))
  expect(calendar.x).toBeLessThanOrEqual(1)
  const heads = await page.locator('#overviewSalesCalendar thead th:not(:first-child)').evaluateAll(cells => cells.map(c => ({ size: getComputedStyle(c).fontSize, width: c.getBoundingClientRect().width })))
  expect(heads).toHaveLength(12); expect(heads.every(h => h.size === '0px')).toBe(true) // initials come from ::first-letter
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.screenshot({ path: test.info().outputPath('overview-390.png'), fullPage: true })
})
