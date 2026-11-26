# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-trend-redesign.spec.ts >> approved Sales trend controls, context and disclosures fit at 320px
- Location: e2e\sales-trend-redesign.spec.ts:17:3

# Error details

```
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 444.6136169433594
Received:    558.5374145507812
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - complementary [ref=e4]:
    - generic [ref=e6]:
      - img "MedShield logo" [ref=e8]
      - generic [ref=e9]:
        - generic [ref=e10]: MedShield
        - generic [ref=e11]: Pharma Corp.
      - button "Close navigation" [ref=e12]
    - navigation "Main navigation" [ref=e15]:
      - group "Overview" [ref=e16]:
        - button "Overview" [ref=e17] [cursor=pointer]
      - group "Sales" [ref=e24]:
        - button "Sales Analysis" [ref=e26] [cursor=pointer]
        - button "Product Sales" [ref=e31] [cursor=pointer]
        - button "Sales by Area" [ref=e36] [cursor=pointer]
      - group "Planning" [ref=e41]:
        - button "Sales Forecasts" [ref=e43] [cursor=pointer]
        - button "Inventory Planning" [ref=e48] [cursor=pointer]
      - group "Data & checks" [ref=e54]:
        - button "Data Sources" [ref=e56] [cursor=pointer]
        - button "Sales Records" [ref=e62] [cursor=pointer]
        - link "Itemized Sales Preview" [ref=e67] [cursor=pointer]:
          - /url: /itemized-preview
        - button "Weather Data Checks" [ref=e72] [cursor=pointer]
    - generic [ref=e76]:
      - group "Signed-in MedShield account" [ref=e78]:
        - generic [ref=e79]: MS
        - generic [ref=e80]:
          - generic [ref=e81]: Workspace access
          - generic [ref=e82]: Fixture
          - generic [ref=e83]: fixture@example.test
      - generic [ref=e86]:
        - button "Open help" [ref=e87] [cursor=pointer]:
          - generic [ref=e91]: Help
        - button "Sign out" [ref=e92] [cursor=pointer]
  - main [ref=e97]:
    - generic [ref=e99]:
      - button "Open navigation" [ref=e100] [cursor=pointer]
      - generic [ref=e102]:
        - heading "Sales Diagnostics" [level=1] [ref=e103]
        - generic [ref=e104]: Revenue, growth, and margin trends
    - generic [ref=e105]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e106]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e107]:
        - generic "Source details" [ref=e108]
    - generic [ref=e109]:
      - generic [ref=e110]:
        - generic [ref=e111]:
          - heading "Sales performance" [level=2] [ref=e112]
          - paragraph [ref=e113]: 1 Jan 2017 – 30 Sep 2026
        - generic [ref=e114]:
          - paragraph [ref=e115]: Approval pending
          - button "Filters" [ref=e116] [cursor=pointer]
          - region [ref=e121]:
            - generic [ref=e122]:
              - generic [ref=e123]:
                - paragraph [ref=e124]: Sales and profit
                - heading "When did sales go up or down?" [level=2] [ref=e125]
              - group [ref=e127]:
                - generic "Exports" [ref=e128] [cursor=pointer]
      - group "Sales scope"
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
      - generic [ref=e129]:
        - generic [ref=e130]:
          - generic [ref=e131]:
            - generic [ref=e132]: Net Sales Revenue
            - generic "₱818,007,009.00" [ref=e133]: ₱818.01M
            - generic [ref=e134]: Jan 2017–Sep 2026 · Selected-period total
          - generic [ref=e135]:
            - generic [ref=e136]: Gross Profit
            - generic "₱425,363,645.00" [ref=e137]: ₱425.36M
            - generic [ref=e138]: Jan 2017–Sep 2026 · Before operating expenses
            - paragraph [ref=e139]: ₱818,007,009 margin-eligible net sales · 100.00% of recorded net sales
          - generic [ref=e140]:
            - generic [ref=e141]: Gross Margin %
            - generic [ref=e142]: 52.00%
            - generic [ref=e143]: Jan 2017–Sep 2026 · Gross profit ÷ net sales from the same margin-eligible records
        - generic [ref=e144]:
          - tablist "Sales analytical outputs" [ref=e145]:
            - tab "Sales trend" [selected] [ref=e146] [cursor=pointer]
            - tab "Growth & margin" [ref=e147] [cursor=pointer]
            - tab "Seasonality" [ref=e148] [cursor=pointer]
            - tab "Disease & weather" [ref=e149] [cursor=pointer]
            - tab "Investigate changes" [ref=e150] [cursor=pointer]
            - tab "Territory baseline" [ref=e151] [cursor=pointer]
          - tabpanel "Sales trend" [ref=e152]:
            - region [ref=e153]:
              - generic [ref=e154]:
                - generic [ref=e155]:
                  - heading "Yearly net sales" [level=2] [ref=e156]
                  - paragraph [ref=e157]: Jan 2017–Sep 2026 · Recorded months only · Partial years are labelled; compare matching periods below.
                - generic [ref=e158]:
                  - generic [ref=e159]:
                    - generic [ref=e160]: Interval
                    - group "Sales trend interval" [ref=e161]:
                      - button "Yearly" [pressed] [ref=e162] [cursor=pointer]
                      - button "Monthly" [ref=e163] [cursor=pointer]
                  - generic [ref=e164]:
                    - generic [ref=e165]: Measure
                    - group "Measure" [ref=e166]:
                      - button "Net sales" [pressed] [ref=e167] [cursor=pointer]
                      - button "Gross profit" [ref=e168] [cursor=pointer]
              - paragraph [ref=e169]:
                - generic [ref=e170]: Net sales, selected months (recorded)
              - generic [ref=e173]:
                - img "Yearly line performance chart; exact values in the table below" [ref=e174]
                - group "Exact values by year. Use the arrow keys to move between years.":
                  - 'button "2017: ₱36.00M" [ref=e175]'
                  - 'button "2018: ₱46.80M" [ref=e176]'
                  - 'button "2019: ₱57.60M" [ref=e177]'
                  - 'button "2020: ₱68.40M" [ref=e178]'
                  - 'button "2021: ₱79.20M" [ref=e179]'
                  - 'button "2022: ₱90.00M" [ref=e180]'
                  - 'button "2023: ₱100.80M" [ref=e181]'
                  - 'button "2024: ₱111.60M" [ref=e182]'
                  - 'button "2025: ₱122.40M" [ref=e183]'
                  - 'button "2026 YTD: ₱105.21M" [ref=e184]'
              - generic [ref=e185]:
                - group [ref=e186]:
                  - generic "▸ View yearly values" [ref=e187] [cursor=pointer]
                - generic [ref=e188]: Hover, or focus a year and use the arrow keys, for its exact value. Missing records stay blank; real zeros sit on the zero line.
              - complementary [ref=e189]:
                - heading "Net sales · Matching recorded periods" [level=3] [ref=e190]
                - paragraph [ref=e191]: +₱8.53M
                - paragraph [ref=e192]: +8.8%
                - paragraph [ref=e193]: Jan 2026–Sep 2026 vs Jan 2025–Sep 2025 · 9 matched months
                - button "Explore growth & margin" [ref=e194] [cursor=pointer]
            - group [ref=e195]:
              - generic "Definitions, coverage & source details" [ref=e196] [cursor=pointer]
            - group [ref=e197]:
              - generic "View monthly net sales changes" [ref=e198] [cursor=pointer]
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { mountDashboardHarness } from './helpers/dashboard-harness'
  3   | 
  4   | async function open(page: Page, width = 1440) {
  5   |   await page.setViewportSize({ width, height: 1050 })
  6   |   await page.clock.setFixedTime(new Date('2026-11-26T04:00:00Z'))
  7   |   await mountDashboardHarness(page)
  8   |   await page.evaluate(() => { const app = window as any; app.showPage('revenue'); app.setDescriptiveGranularity('yearly') })
  9   |   await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Yearly net sales')
  10  | }
  11  | const series = (page: Page) => page.evaluate(() => {
  12  |   const chart = (window as any).Chart.getChart('salesMonthlyChart')
  13  |   return { type: chart.data.datasets[0].type, values: chart.data.datasets[0].data }
  14  | })
  15  | 
  16  | for (const width of [1440, 824, 390, 320]) {
  17  |   test(`approved Sales trend controls, context and disclosures fit at ${width}px`, async ({ page }, info) => {
  18  |     await open(page, width)
  19  |     const interval = page.locator('#salesTrendInterval')
  20  |     await expect(interval).toBeVisible()
  21  |     await expect(interval.locator('[aria-pressed="true"]')).toHaveText('Yearly')
  22  |     await expect(page.locator('#salesMonthlyMeasure button')).toHaveText(['Net sales', 'Gross profit'])
  23  |     for (const index of [0, 1, 2]) await expect(page.locator('#page-revenue > .kpi-grid > .kpi-card').nth(index).locator('.kpi-sub').first()).toContainText('Jan 2017–Sep 2026')
  24  |     await expect(page.locator('[data-sales-metric-period]')).toBeVisible()
  25  |     const period = (await page.locator('[data-sales-metric-period]').boundingBox())!
  26  |     const revenueCard = (await page.locator('#salesNetRevenue').locator('..').boundingBox())!
  27  |     expect(period.width).toBeGreaterThan(100)
  28  |     expect(period.height).toBeGreaterThanOrEqual(16)
> 29  |     expect(period.y + period.height).toBeLessThanOrEqual(revenueCard.y + revenueCard.height)
      |                                      ^ Error: expect(received).toBeLessThanOrEqual(expected)
  30  |     await expect(page.locator('#salesNetRevenue')).toHaveText(/^₱[\d,.]+[MB]$/)
  31  |     await expect(page.locator('#salesNetRevenue')).toHaveAttribute('title', /^₱[\d,]+\.\d{2}$/)
  32  |     await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison')).toHaveCount(1)
  33  |     await expect(page.locator('#salesMonthlyPerformance [data-sales-matched-rate]')).toHaveText(/\+?[\d.]+%/)
  34  |     await expect(page.locator('#salesMonthlyChanges')).not.toHaveAttribute('open')
  35  |     await expect(page.locator('#salesMovementChart')).toBeHidden()
  36  |     await expect(page.locator('#salesTrendEvidence')).not.toHaveAttribute('open')
  37  |     await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  38  |     await expect(page.locator('#salesTrendEvidence #salesBreakdownDetails')).toHaveCount(1)
  39  |     await page.locator('#salesMonthlyChanges > summary').press('Enter')
  40  |     await expect(page.locator('#salesMovementChart')).toBeVisible()
  41  |     expect((await page.locator('#salesMovementChart').boundingBox())!.width).toBeGreaterThan(150)
  42  |     await page.evaluate(() => (window as any).buildCharts())
  43  |     await expect(page.locator('#salesMonthlyChanges')).toHaveJSProperty('open', true)
  44  |     await page.locator('#salesMonthlyChanges > summary').press('Enter')
  45  |     await interval.locator('[data-interval="monthly"]').press('Enter')
  46  |     await expect(page.locator('#chartGranularitySelect')).toHaveValue('monthly')
  47  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly net sales')
  48  |     await expect(interval.locator('[data-interval="monthly"]')).toBeFocused()
  49  |     expect((await series(page)).type).toBe('bar')
  50  |     await expect(page.locator('#salesMonthlyChanges')).toHaveJSProperty('open', true)
  51  |     await page.locator('#salesMonthlyMeasure [data-m="profit"]').press('Enter')
  52  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly gross profit')
  53  |     await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison h3')).toHaveText('Net sales · Matching recorded periods')
  54  |     await interval.locator('[data-interval="yearly"]').press('Enter')
  55  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Yearly gross profit')
  56  |     await expect(page.locator('#salesMonthlyChanges')).toHaveJSProperty('open', false)
  57  |     expect((await series(page)).type).toBe('line')
  58  |     expect(await page.evaluate(() => (window as any).Chart.getChart('salesMonthlyChart').scales.x.ticks.map((tick: any) => tick.label))).toContain('2026 YTD')
  59  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  60  |     const controls = await page.locator('#salesMonthlyPerformance .sales-trend-controls button').evaluateAll(nodes => nodes.map(node => {
  61  |       const r = node.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
  62  |     }))
  63  |     controls.forEach((a, i) => controls.slice(i + 1).forEach(b => expect(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1).toBe(true)))
  64  |     await page.locator('#salesMonthlyMeasure [data-m="net"]').click()
  65  |     await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  66  |     await page.screenshot({ path: info.outputPath(`sales-trend-${width}.png`), fullPage: true })
  67  |   })
  68  | }
  69  | 
  70  | test('matching-month comparison uses only real pairs, keeps zero-baseline rate unavailable, and clears empty source', async ({ page }) => {
  71  |   await open(page)
  72  |   const patch = async (monthly: Array<{ period: string; revenue: number; income: number; margin_revenue_basis: number }>) => page.evaluate(monthly => {
  73  |     const app = window as any
  74  |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
  75  |     app.setOverviewSectorData({ daily: monthly.map(row => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' })), source: { release }, observations: { start: '2024-01-01', end: '2025-03-31' } })
  76  |     app.applyDatasetPatch({ release, monthly, year_summary: [] }); app.buildCharts()
  77  |   }, monthly)
  78  |   await patch([
  79  |     { period: '2024-01', revenue: 100, income: 50, margin_revenue_basis: 100 },
  80  |     { period: '2024-03', revenue: 300, income: 150, margin_revenue_basis: 300 },
  81  |     { period: '2025-01', revenue: 200, income: 100, margin_revenue_basis: 200 },
  82  |     { period: '2025-02', revenue: 900, income: 450, margin_revenue_basis: 900 },
  83  |     { period: '2025-03', revenue: 500, income: 250, margin_revenue_basis: 500 },
  84  |   ])
  85  |   const comparison = page.locator('#salesMonthlyPerformance .sales-trend-comparison')
  86  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('+₱300')
  87  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveAttribute('title', '₱300.00')
  88  |   await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('+75.0%')
  89  |   await expect(comparison.locator('[data-sales-matched-scope]')).toHaveText('Jan 2025–Mar 2025 vs Jan 2024–Mar 2024 · 2 matched months')
  90  |   await patch([
  91  |     { period: '2024-01', revenue: 0, income: 0, margin_revenue_basis: 0 },
  92  |     { period: '2025-01', revenue: 10, income: 5, margin_revenue_basis: 10 },
  93  |   ])
  94  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('+₱10')
  95  |   await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('Growth rate unavailable')
  96  |   await patch([])
  97  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('Unavailable')
  98  |   await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('Growth rate unavailable')
  99  |   await expect(comparison.locator('[data-sales-matched-scope]')).toContainText('No matching recorded periods')
  100 |   await expect(page.locator('#salesMonthlyUnavailable')).toBeVisible()
  101 |   await expect(page.locator('#salesNetRevenue')).toHaveText('Unavailable')
  102 | })
  103 | 
  104 | test('definitions, export actions, Growth navigation and custom-date contexts retain their scope', async ({ page }) => {
  105 |   await open(page)
  106 |   await page.locator('#salesTrendEvidence > summary').press('Enter')
  107 |   await page.locator('#salesTrendEvidence [data-metric-definitions] > summary').press('Enter')
  108 |   await expect(page.locator('#salesTrendEvidence [data-metric-definitions]')).toHaveJSProperty('open', true)
  109 |   await page.locator('#salesMonthlyPerformance .sales-trend-comparison button').press('Enter')
  110 |   await expect(page.locator('[data-sales-output-panel="growth"]')).toBeVisible()
  111 |   await expect(page.locator('#growthChart')).toBeVisible()
  112 |   await expect(page.locator('#salesMonthlyPerformance')).toBeHidden()
  113 |   await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison')).toHaveCount(1)
  114 |   await expect(page.locator('[data-sales-output-panel="growth"] #salesSupportingEvidence')).toHaveCount(1)
  115 |   const download = page.waitForEvent('download')
  116 |   await page.locator('#salesGrowthExports .analytics-output-hub__menu > summary').click()
  117 |   await page.getByRole('button', { name: 'Export Growth CSV', exact: true }).click()
  118 |   expect((await download).suggestedFilename()).toMatch(/\.csv$/)
  119 |   await page.locator('[data-sales-output-tab="trend"]').click()
  120 |   await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  121 |   await page.evaluate(() => {
  122 |     const app = window as any
  123 |     app.setCustomDateRange('2025-01-15', '2025-02-15'); app.setDescriptivePeriod('custom'); app.setDescriptiveGranularity('monthly')
  124 |   })
  125 |   await expect(page.locator('#salesMonthlyChartSub')).toContainText('15 Jan 2025–15 Feb 2025')
  126 |   await expect(page.locator('#salesNetRevenue').locator('..').locator('.kpi-sub').first()).toContainText('15 Jan 2025–15 Feb 2025')
  127 | })
  128 | 
```