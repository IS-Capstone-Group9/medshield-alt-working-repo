import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// These specs cover the classic single-page Overview; the 3-tab workspace is covered by overview-workspace.spec.ts.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem('medshield_overview_layout', 'classic'))
})

// Synthetic harness data with known answers: checks layout, wiring, keyboard access and arithmetic only.
// Current months Oct 2025–Sep 2026 (Apr 2026 has no record, Mar 2026 is a real zero); prior months Oct 2024–Sep 2025.
const M = 1_000_000
const CUR: Record<string, number | null> = { '2025-10': 4, '2025-11': 5, '2025-12': 6, '2026-01': 3, '2026-02': 8, '2026-03': 0, '2026-04': null, '2026-05': 12, '2026-06': 9, '2026-07': 10, '2026-08': 7, '2026-09': 11 }
const PRIOR: Record<string, number> = { '2024-10': 2, '2024-11': 2, '2024-12': 3, '2025-01': 2, '2025-02': 4, '2025-03': 2, '2025-04': 2, '2025-05': 6, '2025-06': 3, '2025-07': 5, '2025-08': 4, '2025-09': 5 }
const rows = () => [...Object.entries(PRIOR), ...Object.entries(CUR)].filter(([, v]) => v != null).map(([period, v]) => ({ period, revenue: (v as number) * M, income: (v as number) * M * 0.5, margin_revenue_basis: (v as number) * M }))

async function open(page: Page, width: number, setup = '12') {
  await page.setViewportSize({ width, height: 1000 })
  await mountDashboardHarness(page)
  await page.evaluate(({ monthly, setup }) => {
    const app = window as any
    const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture amounts.' } }
    const daily = monthly.map((row: any) => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' }))
    app.setOverviewSectorData({ daily, source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
    app.applyDatasetPatch({ release, monthly, year_summary: [] })
    app.showPage('overview'); app.setDescriptivePeriod(setup); app.setDescriptiveGranularity('monthly'); app.buildCharts()
  }, { monthly: rows(), setup })
  await expect(page.locator('#overviewMonthly')).toBeVisible()
}
const chartData = (page: Page) => page.evaluate(() => {
  const chart = (window as any).Chart.getChart(document.getElementById('ovmChart'))
  return { labels: chart.data.labels, datasets: chart.data.datasets.map((d: any) => ({ label: d.label, data: d.data, colors: d.backgroundColor, dash: d.borderDash ?? null })),
    yTitle: chart.options.scales.y.title.text, xTitle: chart.options.scales.x.title.text, ticks: chart.scales.x.ticks.map((t: any) => t.label) }
})

test('Monthly layout: one page title, one status line, headline strip and distinct KPI arithmetic', async ({ page }) => {
  await open(page, 1440)
  await expect(page.locator('#topbar-title')).toHaveText('Overview')
  // The topbar title is the single page heading (5c0c09d removed the hidden duplicate).
  await expect(page.getByRole('heading', { name: 'Overview', exact: true, level: 1 })).toHaveCount(1)
  await expect(page.locator('#ovmStatus')).not.toContainText('ontracts')
  await expect(page.locator('#ovmStatus .ovm-chip')).toHaveText('Candidate data · Approval pending')
  await expect(page.locator('#ovmKpis .ovm-kpilabel')).toHaveText(['Net sales', 'Sales growth', 'Latest gross margin', 'Sales records'])
  const values = await page.locator('#ovmKpis .ovm-kpivalue').allTextContents()
  expect(values).toEqual(['₱75.0M', '▲ +97.4%', '≈50%', '11 of 12'])
  await expect(page.locator('#ovmKpis .ovm-kpivalue').nth(1)).toHaveClass(/pos/)
  const contexts = await page.locator('#ovmKpis .ovm-kpictx').allTextContents()
  expect(contexts[0]).toBe('Oct 2025–Sep 2026'); expect(contexts[1]).toMatch(/^vs Oct 2024–Sep 2025/); expect(contexts[2]).toBe('September 2026')
  // legacy duplicates are out of the way while Monthly is active
  for (const hidden of ['.overview-decision-kpis', '#overviewTrendComparison', '#overviewCompactCards']) await expect(page.locator(hidden)).toBeHidden()
  const tops = await page.locator('#ovmKpis .ovm-kpi').evaluateAll(cards => cards.map(card => Math.round(card.getBoundingClientRect().top)))
  expect(new Set(tops).size).toBe(1)
})

test('interval controls sit beside the scope and switch between Monthly and Yearly', async ({ page }) => {
  await open(page, 1440)
  const status = (await page.locator('#ovmStatus').boundingBox())!
  for (const id of ['#ovmInterval']) {
    const box = (await page.locator(id).boundingBox())!
    expect(Math.abs(box.y - status.y)).toBeLessThan(60) // same slim header strip as the status pill
  }
  await expect(page.locator('#ovmInterval button[data-g="monthly"]')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('#ovmInterval button[data-g="yearly"]')).toHaveAttribute('aria-pressed', 'false')
  await page.locator('#ovmInterval button[data-g="yearly"]').click()
  await expect(page.locator('#ovmChartTitle')).toHaveText('Yearly performance')
  await expect(page.locator('#page-overview')).toHaveAttribute('data-overview-interval', 'yearly')
  await expect(page.locator('#topbar-title')).toHaveText('Overview')
  await expect(page.locator('.overview-decision-kpis')).toBeHidden()
  await expect(page.locator('#overviewTrendComparison')).toBeHidden()
  await expect(page.locator('#ovmInterval button[data-g="yearly"]')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('#ovmInterval button[data-g="monthly"]').click()
  await expect(page.locator('#overviewMonthly')).toBeVisible()
  // the date-range and buyer-sector filters are the existing controls: changing them re-renders the Monthly view
  await page.locator('#overviewFiltersButton').click()
  await page.locator('#choices-descriptivePeriodSelect button[data-value="6"]').click()
  await expect(page.locator('#ovmKpis .ovm-kpictx').first()).toHaveText('Apr–Sep 2026')
})

test('chart: one measure at a time, 2026 columns with a dashed prior-year line, gaps, zero and the single peak', async ({ page }) => {
  await open(page, 1440)
  let d = await chartData(page)
  expect(d.datasets[0].data).toEqual([4 * M, 5 * M, 6 * M, 3 * M, 8 * M, 0, null, 12 * M, 9 * M, 10 * M, 7 * M, 11 * M]) // gap for Apr, real zero for Mar
  const prior = d.datasets.find((set: { label: string }) => set.label === 'Prior year')!
  expect(prior.dash).toEqual([7, 5]); expect(prior.data[0]).toBe(2 * M)
  expect(d.datasets.filter((set: { label: string }) => set.label === 'halo')).toHaveLength(1)
  expect(d.datasets[0].colors.filter((c: string) => c === '#1F4E8C')).toHaveLength(1); expect(d.datasets[0].colors[7]).toBe('#1F4E8C') // May is the peak
  expect(d.yTitle).toContain('Net sales'); expect(d.xTitle).toBe('Month')
  await expect(page.locator('#ovmChartSub')).toContainText('recorded months only')
  await expect(page.locator('#ovmChartSub')).toContainText('2026 is a partial year, Oct–Sep recorded')
  await expect(page.locator('#ovmLegend')).toContainText('Prior-year net sales (same months)')
  await page.locator('#ovmMeasure button[data-m="profit"]').click()
  d = await chartData(page); expect(d.datasets[0].data[0]).toBe(2 * M); expect(d.yTitle).toContain('Gross profit')
  await page.locator('#ovmMeasure button[data-m="margin"]').click()
  d = await chartData(page); expect(d.yTitle).toBe('Gross margin (%)'); expect(d.datasets[0].data[0]).toBeCloseTo(50, 5)
  expect(d.datasets[0].data[6]).toBeNull(); expect(d.datasets[0].data[5]).toBeNull() // zero sales has no interpretable margin
  expect(d.datasets[0].colors[11]).toBe('#1F4E8C') // margin highlights the latest month
  await expect(page.locator('#ovmMeasure button[aria-pressed="true"]')).toHaveText('Gross margin')
})

test('exact values: by keyboard (arrow keys), on hover, and in the monthly values table', async ({ page }) => {
  await open(page, 1440)
  const hits = page.locator('#ovmHits .ovm-hit')
  await expect(hits).toHaveCount(12)
  await expect(hits.nth(0)).toHaveAttribute('tabindex', '0'); await expect(hits.nth(1)).toHaveAttribute('tabindex', '-1')
  await expect(hits.nth(7)).toHaveAttribute('aria-label', /^May 2026: ₱12\.00M; May 2025: ₱6\.00M/)
  await expect(hits.nth(6)).toHaveAttribute('aria-label', /^Apr 2026: No record/)
  await expect(hits.nth(5)).toHaveAttribute('aria-label', /^Mar 2026: ₱0M|^Mar 2026: ₱0/)
  await hits.nth(0).focus()
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight')
  await expect(hits.nth(2)).toBeFocused()
  const active = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('ovmChart')).tooltip.getActiveElements().map((e: any) => e.index))
  expect(active).toContain(2)
  await page.keyboard.press('End'); await expect(hits.nth(11)).toBeFocused()
  await page.keyboard.press('Home'); await expect(hits.nth(0)).toBeFocused()
  const box = (await hits.nth(3).boundingBox())!; expect(box.height).toBeGreaterThan(150); expect(box.width).toBeGreaterThan(20)
  await page.locator('#ovmValues summary').focus(); await page.keyboard.press('Enter')
  await expect(page.locator('#ovmValues')).toHaveJSProperty('open', true)
  await expect(page.locator('#ovmTable tbody tr')).toHaveCount(12)
  await expect(page.locator('#ovmTable tbody tr').nth(6)).toContainText('No record')
  await expect(page.locator('#ovmTable tbody tr').nth(5)).toContainText('₱0')
  await expect(page.locator('#ovmTable tbody tr').nth(7)).toContainText('₱12,000,000')
})

test('supporting rows, sector panel and history open the existing views', async ({ page }) => {
  await open(page, 1440)
  await expect(page.locator('#overviewMonthly #overviewSectorComparison')).toBeVisible()
  await expect(page.locator('.ovm-sector-title')).toHaveText('Sales change by buyer sector')
  await expect(page.locator('#overviewMappingBadge')).toBeVisible()
  await expect(page.locator('.ovm-sector-more > summary')).toHaveText('View sector details')
  await expect(page.locator('#overviewContributionExport')).toBeAttached()
  await expect(page.locator('#ovmRowOutlook')).toContainText('Estimates unavailable')
  await expect(page.locator('#ovmRowOutlook')).toContainText('Forecast evidence')
  await expect(page.locator('#ovmHistory')).toHaveJSProperty('tagName', 'SECTION')
  await expect(page.locator('#overviewSalesCalendar')).toBeVisible()
  for (const id of ['#overviewMonthAverageChart', '#overviewCoverageChart', '#overviewSalesCalendar']) await expect(page.locator(id)).toBeVisible()
  await page.locator('#ovmRowOutlook').click()
  await expect(page.locator('#page-forecast')).toHaveClass(/active/)
})

test('long history keeps every month with year-only labels and no prior-year line; empty data shows the unavailable state', async ({ page }) => {
  await open(page, 1440, 'all')
  await expect(page.locator('#overviewMonthly')).toBeVisible()
  const d = await chartData(page)
  expect(d.labels.length).toBe(33); expect(d.datasets.map((set: { label: string }) => set.label)).toEqual(['Current', 'Estimated gap (not recorded)'])
  const est = d.datasets.find((set: { label: string }) => set.label === 'Estimated gap (not recorded)')!
  expect(est.data[27]).toBe(6 * M) // Apr 2026 interpolated between Mar 2026 (0) and May 2026 (12M)
  expect(est.data[26]).toBeNull(); expect(est.data[28]).toBeNull()
  const shown = d.ticks.filter(Boolean); expect(shown.length).toBeGreaterThan(0)
  expect(shown.every((label: unknown) => /^\d{4}$/.test(String(label)))).toBe(true) // only years label a long axis
  expect(d.xTitle).toContain('Year')
  await expect(page.locator('#ovmHits .ovm-hit')).toHaveCount(33)
  await expect(page.locator('#ovmLegend')).not.toContainText('Prior-year')
  await expect(page.locator('#ovmLegend')).toContainText('Estimated gap (not recorded · excluded from totals)')
  // nothing recorded: short unavailable state, no chart and no invented figures
  await page.evaluate(() => {
    const app = window as any
    const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'x' } }
    app.setOverviewSectorData({ daily: [], source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
    app.applyDatasetPatch({ release, monthly: [], year_summary: [] })
    app.setDescriptivePeriod('12'); app.setDescriptiveGranularity('monthly')
  })
  await expect(page.locator('#ovmUnavailable')).toBeVisible()
  await expect(page.locator('#ovmChartWrap')).toBeHidden()
  await expect(page.locator('#ovmKpis .ovm-kpivalue').first()).toHaveText('Unavailable')
})

test('phone: Filters control with the active scope visible, title, KPIs and a tall chart with sparse labels', async ({ page }) => {
  await open(page, 390)
  await expect(page.locator('#topbar-title')).toBeVisible()
  await expect(page.locator('#topbar-title')).toHaveText('Overview')
  await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  await expect(page.locator('#ovmFilterSummary')).toBeVisible()
  await expect(page.locator('#ovmFilterSummary')).toHaveText('Oct 2025–Sep 2026 · Monthly · All sectors')
  await expect(page.locator('#descriptivePeriodSelect')).toBeHidden() // lives in the Filters panel on phones
  await page.locator('#overviewFiltersButton').click()
  await expect(page.locator('#choices-descriptivePeriodSelect')).toBeVisible(); await expect(page.locator('#choices-overviewBuyerSector')).toBeVisible()
  await expect(page.locator('#filterBar select:visible')).toHaveCount(0)
  await page.locator('#overviewFiltersButton').click()
  const kpiBoxes = await page.locator('#ovmKpis .ovm-kpi').evaluateAll(cards => cards.map(card => { const r = card.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)] }))
  expect(kpiBoxes[0][1]).toBe(kpiBoxes[1][1]); expect(kpiBoxes[2][1]).toBe(kpiBoxes[3][1]); expect(kpiBoxes[2][1]).toBeGreaterThan(kpiBoxes[0][1])
  expect((await page.locator('#ovmChartWrap').boundingBox())!.height).toBeGreaterThanOrEqual(320)
  const ticks = (await chartData(page)).ticks.filter(Boolean)
  expect(ticks.length).toBeLessThanOrEqual(6); expect(ticks[0]).toEqual(['Oct', '2025']) // sparse, horizontal, year at the first and January labels
  await expect(page.locator('#ovmHistory')).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.screenshot({ path: test.info().outputPath('overview-monthly-390.png'), fullPage: true })
  await page.setViewportSize({ width: 320, height: 800 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
