# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: overview-monthly.spec.ts >> filters sit beside the title with Monthly selected; Yearly returns the existing Overview
- Location: e2e\overview-monthly.spec.ts:47:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('#ovmChartTitle')
Expected: "Yearly performance"
Received: "Monthly performance"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" with timeout 5000ms
  - waiting for locator('#ovmChartTitle')
    14 × locator resolved to <h2 id="ovmChartTitle">Monthly performance</h2>
       - unexpected value "Monthly performance"

```

```yaml
- heading "Monthly performance" [level=2]
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { mountDashboardHarness } from './helpers/dashboard-harness'
  3   | 
  4   | // Synthetic harness data with known answers: checks layout, wiring, keyboard access and arithmetic only.
  5   | // Current months Oct 2025–Sep 2026 (Apr 2026 has no record, Mar 2026 is a real zero); prior months Oct 2024–Sep 2025.
  6   | const M = 1_000_000
  7   | const CUR: Record<string, number | null> = { '2025-10': 4, '2025-11': 5, '2025-12': 6, '2026-01': 3, '2026-02': 8, '2026-03': 0, '2026-04': null, '2026-05': 12, '2026-06': 9, '2026-07': 10, '2026-08': 7, '2026-09': 11 }
  8   | const PRIOR: Record<string, number> = { '2024-10': 2, '2024-11': 2, '2024-12': 3, '2025-01': 2, '2025-02': 4, '2025-03': 2, '2025-04': 2, '2025-05': 6, '2025-06': 3, '2025-07': 5, '2025-08': 4, '2025-09': 5 }
  9   | const rows = () => [...Object.entries(PRIOR), ...Object.entries(CUR)].filter(([, v]) => v != null).map(([period, v]) => ({ period, revenue: (v as number) * M, income: (v as number) * M * 0.5, margin_revenue_basis: (v as number) * M }))
  10  | 
  11  | async function open(page: Page, width: number, setup = '12') {
  12  |   await page.setViewportSize({ width, height: 1000 })
  13  |   await mountDashboardHarness(page)
  14  |   await page.evaluate(({ monthly, setup }) => {
  15  |     const app = window as any
  16  |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture amounts.' } }
  17  |     const daily = monthly.map((row: any) => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' }))
  18  |     app.setOverviewSectorData({ daily, source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
  19  |     app.applyDatasetPatch({ release, monthly, year_summary: [] })
  20  |     app.showPage('overview'); app.setDescriptivePeriod(setup); app.setDescriptiveGranularity('monthly'); app.buildCharts()
  21  |   }, { monthly: rows(), setup })
  22  |   await expect(page.locator('#overviewMonthly')).toBeVisible()
  23  | }
  24  | const chartData = (page: Page) => page.evaluate(() => {
  25  |   const chart = (window as any).Chart.getChart(document.getElementById('ovmChart'))
  26  |   return { labels: chart.data.labels, datasets: chart.data.datasets.map((d: any) => ({ label: d.label, data: d.data, colors: d.backgroundColor, dash: d.borderDash ?? null })),
  27  |     yTitle: chart.options.scales.y.title.text, xTitle: chart.options.scales.x.title.text, ticks: chart.scales.x.ticks.map((t: any) => t.label) }
  28  | })
  29  | 
  30  | test('Monthly layout: title, one status line, headline strip and distinct KPI arithmetic', async ({ page }) => {
  31  |   await open(page, 1440)
  32  |   await expect(page.locator('#overviewWelcomeHeading')).toHaveText('Sales overview')
  33  |   await expect(page.locator('#ovmStatus')).not.toContainText('ontracts')
  34  |   await expect(page.locator('#ovmStatus .ovm-chip')).toHaveText('Candidate data · Approval pending')
  35  |   await expect(page.locator('#ovmKpis .ovm-kpilabel')).toHaveText(['Net sales', 'Sales growth', 'Latest gross margin', 'Sales records'])
  36  |   const values = await page.locator('#ovmKpis .ovm-kpivalue').allTextContents()
  37  |   expect(values).toEqual(['₱75.0M', '▲ +97.4%', '≈50%', '11 of 12'])
  38  |   await expect(page.locator('#ovmKpis .ovm-kpivalue').nth(1)).toHaveClass(/pos/)
  39  |   const contexts = await page.locator('#ovmKpis .ovm-kpictx').allTextContents()
  40  |   expect(contexts[0]).toBe('Oct 2025–Sep 2026'); expect(contexts[1]).toMatch(/^vs Oct 2024–Sep 2025/); expect(contexts[2]).toBe('September 2026')
  41  |   // legacy duplicates are out of the way while Monthly is active
  42  |   for (const hidden of ['.overview-decision-kpis', '#overviewTrendComparison', '#overviewCompactCards']) await expect(page.locator(hidden)).toBeHidden()
  43  |   const tops = await page.locator('#ovmKpis .ovm-kpi').evaluateAll(cards => cards.map(card => Math.round(card.getBoundingClientRect().top)))
  44  |   expect(new Set(tops).size).toBe(1)
  45  | })
  46  | 
  47  | test('filters sit beside the title with Monthly selected; Yearly returns the existing Overview', async ({ page }) => {
  48  |   await open(page, 1440)
  49  |   const title = (await page.locator('#overviewPageHeader h1').boundingBox())!
  50  |   for (const id of ['#ovmInterval']) {
  51  |     const box = (await page.locator(id).boundingBox())!
  52  |     expect(box.y).toBeLessThan(title.y + title.height + 40) // same header block as the title
  53  |   }
  54  |   await expect(page.locator('#ovmInterval button[data-g="monthly"]')).toHaveAttribute('aria-pressed', 'true')
  55  |   await expect(page.locator('#ovmInterval button[data-g="yearly"]')).toHaveAttribute('aria-pressed', 'false')
  56  |   await page.locator('#ovmInterval button[data-g="yearly"]').click()
> 57  |   await expect(page.locator('#ovmChartTitle')).toHaveText('Yearly performance')
      |                                                ^ Error: expect(locator).toHaveText(expected) failed
  58  |   await expect(page.locator('#page-overview')).toHaveAttribute('data-overview-interval', 'yearly')
  59  |   await expect(page.locator('#overviewWelcomeHeading')).toHaveText('Sales overview')
  60  |   await expect(page.locator('.overview-decision-kpis')).toBeHidden()
  61  |   await expect(page.locator('#overviewTrendComparison')).toBeHidden()
  62  |   await expect(page.locator('#ovmInterval button[data-g="yearly"]')).toHaveAttribute('aria-pressed', 'true')
  63  |   await page.locator('#ovmInterval button[data-g="monthly"]').click()
  64  |   await expect(page.locator('#overviewMonthly')).toBeVisible()
  65  |   // the date-range and buyer-sector filters are the existing controls: changing them re-renders the Monthly view
  66  |   await page.locator('#overviewFiltersButton').click()
  67  |   await page.locator('#choices-descriptivePeriodSelect button[data-value="6"]').click()
  68  |   await expect(page.locator('#ovmKpis .ovm-kpictx').first()).toHaveText('Apr–Sep 2026')
  69  | })
  70  | 
  71  | test('chart: one measure at a time, 2026 columns with a dashed prior-year line, gaps, zero and the single peak', async ({ page }) => {
  72  |   await open(page, 1440)
  73  |   let d = await chartData(page)
  74  |   expect(d.datasets[0].data).toEqual([4 * M, 5 * M, 6 * M, 3 * M, 8 * M, 0, null, 12 * M, 9 * M, 10 * M, 7 * M, 11 * M]) // gap for Apr, real zero for Mar
  75  |   const prior = d.datasets.find((set: { label: string }) => set.label === 'Prior year')!
  76  |   expect(prior.dash).toEqual([7, 5]); expect(prior.data[0]).toBe(2 * M)
  77  |   expect(d.datasets.filter((set: { label: string }) => set.label === 'halo')).toHaveLength(1)
  78  |   expect(d.datasets[0].colors.filter((c: string) => c === '#1F4E8C')).toHaveLength(1); expect(d.datasets[0].colors[7]).toBe('#1F4E8C') // May is the peak
  79  |   expect(d.yTitle).toContain('Net sales'); expect(d.xTitle).toBe('Month')
  80  |   await expect(page.locator('#ovmChartSub')).toContainText('recorded months only')
  81  |   await expect(page.locator('#ovmChartSub')).toContainText('2026 is a partial year, Oct–Sep recorded')
  82  |   await expect(page.locator('#ovmLegend')).toContainText('Prior-year net sales (same months)')
  83  |   await page.locator('#ovmMeasure button[data-m="profit"]').click()
  84  |   d = await chartData(page); expect(d.datasets[0].data[0]).toBe(2 * M); expect(d.yTitle).toContain('Gross profit')
  85  |   await page.locator('#ovmMeasure button[data-m="margin"]').click()
  86  |   d = await chartData(page); expect(d.yTitle).toBe('Gross margin (%)'); expect(d.datasets[0].data[0]).toBeCloseTo(50, 5)
  87  |   expect(d.datasets[0].data[6]).toBeNull(); expect(d.datasets[0].data[5]).toBeNull() // zero sales has no interpretable margin
  88  |   expect(d.datasets[0].colors[11]).toBe('#1F4E8C') // margin highlights the latest month
  89  |   await expect(page.locator('#ovmMeasure button[aria-pressed="true"]')).toHaveText('Gross margin')
  90  | })
  91  | 
  92  | test('exact values: by keyboard (arrow keys), on hover, and in the monthly values table', async ({ page }) => {
  93  |   await open(page, 1440)
  94  |   const hits = page.locator('#ovmHits .ovm-hit')
  95  |   await expect(hits).toHaveCount(12)
  96  |   await expect(hits.nth(0)).toHaveAttribute('tabindex', '0'); await expect(hits.nth(1)).toHaveAttribute('tabindex', '-1')
  97  |   await expect(hits.nth(7)).toHaveAttribute('aria-label', /^May 2026: ₱12\.00M; May 2025: ₱6\.00M/)
  98  |   await expect(hits.nth(6)).toHaveAttribute('aria-label', /^Apr 2026: No record/)
  99  |   await expect(hits.nth(5)).toHaveAttribute('aria-label', /^Mar 2026: ₱0M|^Mar 2026: ₱0/)
  100 |   await hits.nth(0).focus()
  101 |   await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight')
  102 |   await expect(hits.nth(2)).toBeFocused()
  103 |   const active = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('ovmChart')).tooltip.getActiveElements().map((e: any) => e.index))
  104 |   expect(active).toContain(2)
  105 |   await page.keyboard.press('End'); await expect(hits.nth(11)).toBeFocused()
  106 |   await page.keyboard.press('Home'); await expect(hits.nth(0)).toBeFocused()
  107 |   const box = (await hits.nth(3).boundingBox())!; expect(box.height).toBeGreaterThan(150); expect(box.width).toBeGreaterThan(20)
  108 |   await page.locator('#ovmValues summary').focus(); await page.keyboard.press('Enter')
  109 |   await expect(page.locator('#ovmValues')).toHaveJSProperty('open', true)
  110 |   await expect(page.locator('#ovmTable tbody tr')).toHaveCount(12)
  111 |   await expect(page.locator('#ovmTable tbody tr').nth(6)).toContainText('No record')
  112 |   await expect(page.locator('#ovmTable tbody tr').nth(5)).toContainText('₱0')
  113 |   await expect(page.locator('#ovmTable tbody tr').nth(7)).toContainText('₱12,000,000')
  114 | })
  115 | 
  116 | test('supporting rows, sector panel and history open the existing views', async ({ page }) => {
  117 |   await open(page, 1440)
  118 |   await expect(page.locator('#overviewMonthly #overviewSectorComparison')).toBeVisible()
  119 |   await expect(page.locator('.ovm-sector-title')).toHaveText('Sales change by buyer sector')
  120 |   await expect(page.locator('#overviewMappingBadge')).toBeVisible()
  121 |   await expect(page.locator('.ovm-sector-more > summary')).toHaveText('View sector details')
  122 |   await expect(page.locator('#overviewContributionExport')).toBeAttached()
  123 |   await expect(page.locator('#ovmRowOutlook')).toContainText('Estimates unavailable')
  124 |   await expect(page.locator('#ovmRowOutlook')).toContainText('Forecast evidence')
  125 |   await expect(page.locator('#ovmHistory')).toHaveJSProperty('tagName', 'SECTION')
  126 |   await expect(page.locator('#overviewSalesCalendar')).toBeVisible()
  127 |   for (const id of ['#overviewMonthAverageChart', '#overviewCoverageChart', '#overviewSalesCalendar']) await expect(page.locator(id)).toBeVisible()
  128 |   await page.locator('#ovmRowOutlook').click()
  129 |   await expect(page.locator('#page-forecast')).toHaveClass(/active/)
  130 | })
  131 | 
  132 | test('long history keeps every month with year-only labels and no prior-year line; empty data shows the unavailable state', async ({ page }) => {
  133 |   await open(page, 1440, 'all')
  134 |   await expect(page.locator('#overviewMonthly')).toBeVisible()
  135 |   const d = await chartData(page)
  136 |   expect(d.labels.length).toBe(33); expect(d.datasets.map((set: { label: string }) => set.label)).toEqual(['Current'])
  137 |   const shown = d.ticks.filter(Boolean); expect(shown.length).toBeGreaterThan(0)
  138 |   expect(shown.every((label: unknown) => /^\d{4}$/.test(String(label)))).toBe(true) // only years label a long axis
  139 |   expect(d.xTitle).toContain('Year')
  140 |   await expect(page.locator('#ovmHits .ovm-hit')).toHaveCount(33)
  141 |   await expect(page.locator('#ovmLegend')).not.toContainText('Prior-year')
  142 |   // nothing recorded: short unavailable state, no chart and no invented figures
  143 |   await page.evaluate(() => {
  144 |     const app = window as any
  145 |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'x' } }
  146 |     app.setOverviewSectorData({ daily: [], source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
  147 |     app.applyDatasetPatch({ release, monthly: [], year_summary: [] })
  148 |     app.setDescriptivePeriod('12'); app.setDescriptiveGranularity('monthly')
  149 |   })
  150 |   await expect(page.locator('#ovmUnavailable')).toBeVisible()
  151 |   await expect(page.locator('#ovmChartWrap')).toBeHidden()
  152 |   await expect(page.locator('#ovmKpis .ovm-kpivalue').first()).toHaveText('Unavailable')
  153 | })
  154 | 
  155 | test('phone: Filters control with the active scope visible, title, KPIs and a tall chart with sparse labels', async ({ page }) => {
  156 |   await open(page, 390)
  157 |   await expect(page.locator('#overviewWelcomeHeading')).toBeVisible()
```