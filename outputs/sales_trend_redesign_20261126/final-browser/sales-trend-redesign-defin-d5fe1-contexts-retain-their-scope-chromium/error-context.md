# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-trend-redesign.spec.ts >> definitions, export actions, Growth navigation and custom-date contexts retain their scope
- Location: e2e\sales-trend-redesign.spec.ts:99:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('#salesMonthlyChartSub')
Expected substring: "15 Jan 2025–15 Feb 2025"
Received string:    "Jan 15, 2025–Feb 15, 2025 · Recorded months only · Missing records stay blank."
Timeout: 5000ms

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for locator('#salesMonthlyChartSub')
    14 × locator resolved to <p id="salesMonthlyChartSub">Jan 15, 2025–Feb 15, 2025 · Recorded months only …</p>
       - unexpected value "Jan 15, 2025–Feb 15, 2025 · Recorded months only · Missing records stay blank."

```

```yaml
- paragraph: Jan 15, 2025–Feb 15, 2025 · Recorded months only · Missing records stay blank.
```

# Test source

```ts
  20  |     await expect(interval).toBeVisible()
  21  |     await expect(interval.locator('[aria-pressed="true"]')).toHaveText('Yearly')
  22  |     await expect(page.locator('#salesMonthlyMeasure button')).toHaveText(['Net sales', 'Gross profit'])
  23  |     for (const index of [0, 1, 2]) await expect(page.locator('#page-revenue > .kpi-grid > .kpi-card').nth(index).locator('.kpi-sub').first()).toContainText('Jan 2017–Sep 2026')
  24  |     await expect(page.locator('[data-sales-metric-period]')).toBeVisible()
  25  |     await expect(page.locator('#salesNetRevenue')).toHaveText(/^₱[\d,.]+[MB]$/)
  26  |     await expect(page.locator('#salesNetRevenue')).toHaveAttribute('title', /^₱[\d,]+\.\d{2}$/)
  27  |     await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison')).toHaveCount(1)
  28  |     await expect(page.locator('#salesMonthlyPerformance [data-sales-matched-rate]')).toHaveText(/\+?[\d.]+%/)
  29  |     await expect(page.locator('#salesMonthlyChanges')).not.toHaveAttribute('open')
  30  |     await expect(page.locator('#salesMovementChart')).toBeHidden()
  31  |     await expect(page.locator('#salesTrendEvidence')).not.toHaveAttribute('open')
  32  |     await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  33  |     await expect(page.locator('#salesTrendEvidence #salesBreakdownDetails')).toHaveCount(1)
  34  |     await page.locator('#salesMonthlyChanges > summary').press('Enter')
  35  |     await expect(page.locator('#salesMovementChart')).toBeVisible()
  36  |     expect((await page.locator('#salesMovementChart').boundingBox())!.width).toBeGreaterThan(150)
  37  |     await page.evaluate(() => (window as any).buildCharts())
  38  |     await expect(page.locator('#salesMonthlyChanges')).toHaveJSProperty('open', true)
  39  |     await page.locator('#salesMonthlyChanges > summary').press('Enter')
  40  |     await interval.locator('[data-interval="monthly"]').press('Enter')
  41  |     await expect(page.locator('#chartGranularitySelect')).toHaveValue('monthly')
  42  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly net sales')
  43  |     await expect(interval.locator('[data-interval="monthly"]')).toBeFocused()
  44  |     expect((await series(page)).type).toBe('bar')
  45  |     await expect(page.locator('#salesMonthlyChanges')).toHaveJSProperty('open', true)
  46  |     await page.locator('#salesMonthlyMeasure [data-m="profit"]').press('Enter')
  47  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly gross profit')
  48  |     await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison h3')).toHaveText('Net sales · Matching recorded periods')
  49  |     await interval.locator('[data-interval="yearly"]').press('Enter')
  50  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Yearly gross profit')
  51  |     await expect(page.locator('#salesMonthlyChanges')).toHaveJSProperty('open', false)
  52  |     expect((await series(page)).type).toBe('line')
  53  |     expect(await page.evaluate(() => (window as any).Chart.getChart('salesMonthlyChart').scales.x.ticks.map((tick: any) => tick.label))).toContain('2026 YTD')
  54  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  55  |     const controls = await page.locator('#salesMonthlyPerformance .sales-trend-controls button').evaluateAll(nodes => nodes.map(node => {
  56  |       const r = node.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
  57  |     }))
  58  |     controls.forEach((a, i) => controls.slice(i + 1).forEach(b => expect(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1).toBe(true)))
  59  |     await page.locator('#salesMonthlyMeasure [data-m="net"]').click()
  60  |     await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  61  |     await page.screenshot({ path: info.outputPath(`sales-trend-${width}.png`), fullPage: true })
  62  |   })
  63  | }
  64  | 
  65  | test('matching-month comparison uses only real pairs, keeps zero-baseline rate unavailable, and clears empty source', async ({ page }) => {
  66  |   await open(page)
  67  |   const patch = async (monthly: Array<{ period: string; revenue: number; income: number; margin_revenue_basis: number }>) => page.evaluate(monthly => {
  68  |     const app = window as any
  69  |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
  70  |     app.setOverviewSectorData({ daily: monthly.map(row => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' })), source: { release }, observations: { start: '2024-01-01', end: '2025-03-31' } })
  71  |     app.applyDatasetPatch({ release, monthly, year_summary: [] }); app.buildCharts()
  72  |   }, monthly)
  73  |   await patch([
  74  |     { period: '2024-01', revenue: 100, income: 50, margin_revenue_basis: 100 },
  75  |     { period: '2024-03', revenue: 300, income: 150, margin_revenue_basis: 300 },
  76  |     { period: '2025-01', revenue: 200, income: 100, margin_revenue_basis: 200 },
  77  |     { period: '2025-02', revenue: 900, income: 450, margin_revenue_basis: 900 },
  78  |     { period: '2025-03', revenue: 500, income: 250, margin_revenue_basis: 500 },
  79  |   ])
  80  |   const comparison = page.locator('#salesMonthlyPerformance .sales-trend-comparison')
  81  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('+₱300')
  82  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveAttribute('title', '₱300.00')
  83  |   await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('+75.0%')
  84  |   await expect(comparison.locator('[data-sales-matched-scope]')).toHaveText('Jan 2025–Mar 2025 vs Jan 2024–Mar 2024 · 2 matched months')
  85  |   await patch([
  86  |     { period: '2024-01', revenue: 0, income: 0, margin_revenue_basis: 0 },
  87  |     { period: '2025-01', revenue: 10, income: 5, margin_revenue_basis: 10 },
  88  |   ])
  89  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('+₱10')
  90  |   await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('Growth rate unavailable')
  91  |   await patch([])
  92  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('Unavailable')
  93  |   await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('Growth rate unavailable')
  94  |   await expect(comparison.locator('[data-sales-matched-scope]')).toContainText('No matching recorded periods')
  95  |   await expect(page.locator('#salesMonthlyUnavailable')).toBeVisible()
  96  |   await expect(page.locator('#salesNetRevenue')).toHaveText('Unavailable')
  97  | })
  98  | 
  99  | test('definitions, export actions, Growth navigation and custom-date contexts retain their scope', async ({ page }) => {
  100 |   await open(page)
  101 |   await page.locator('#salesTrendEvidence > summary').press('Enter')
  102 |   await page.locator('#salesTrendEvidence [data-metric-definitions] > summary').press('Enter')
  103 |   await expect(page.locator('#salesTrendEvidence [data-metric-definitions]')).toHaveJSProperty('open', true)
  104 |   await page.locator('#salesMonthlyPerformance .sales-trend-comparison button').press('Enter')
  105 |   await expect(page.locator('[data-sales-output-panel="growth"]')).toBeVisible()
  106 |   await expect(page.locator('#growthChart')).toBeVisible()
  107 |   await expect(page.locator('#salesMonthlyPerformance')).toBeHidden()
  108 |   await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison')).toHaveCount(1)
  109 |   await expect(page.locator('[data-sales-output-panel="growth"] #salesSupportingEvidence')).toHaveCount(1)
  110 |   const download = page.waitForEvent('download')
  111 |   await page.locator('#salesGrowthExports .analytics-output-hub__menu > summary').click()
  112 |   await page.getByRole('button', { name: 'Export Growth CSV', exact: true }).click()
  113 |   expect((await download).suggestedFilename()).toMatch(/\.csv$/)
  114 |   await page.locator('[data-sales-output-tab="trend"]').click()
  115 |   await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  116 |   await page.evaluate(() => {
  117 |     const app = window as any
  118 |     app.setCustomDateRange('2025-01-15', '2025-02-15'); app.setDescriptivePeriod('custom'); app.setDescriptiveGranularity('monthly')
  119 |   })
> 120 |   await expect(page.locator('#salesMonthlyChartSub')).toContainText('15 Jan 2025–15 Feb 2025')
      |                                                       ^ Error: expect(locator).toContainText(expected) failed
  121 |   await expect(page.locator('#salesNetRevenue').locator('..').locator('.kpi-sub').first()).toContainText('15 Jan 2025–15 Feb 2025')
  122 | })
  123 | 
```