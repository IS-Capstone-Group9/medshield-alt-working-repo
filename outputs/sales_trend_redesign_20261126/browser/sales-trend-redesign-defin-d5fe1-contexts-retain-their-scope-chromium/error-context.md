# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-trend-redesign.spec.ts >> definitions, export actions, Growth navigation and custom-date contexts retain their scope
- Location: e2e\sales-trend-redesign.spec.ts:97:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.waitForEvent: Test timeout of 30000ms exceeded.
=========================== logs ===========================
waiting for event "download"
============================================================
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
    - navigation "Main navigation" [ref=e12]:
      - group "Overview" [ref=e13]:
        - button "Overview" [ref=e14] [cursor=pointer]
      - group "Sales" [ref=e21]:
        - button "Sales Analysis" [ref=e23] [cursor=pointer]
        - button "Product Sales" [ref=e28] [cursor=pointer]
        - button "Sales by Area" [ref=e33] [cursor=pointer]
      - group "Planning" [ref=e38]:
        - button "Sales Forecasts" [ref=e40] [cursor=pointer]
        - button "Inventory Planning" [ref=e45] [cursor=pointer]
      - group "Data & checks" [ref=e51]:
        - button "Data Sources" [ref=e53] [cursor=pointer]
        - button "Sales Records" [ref=e59] [cursor=pointer]
        - link "Itemized Sales Preview" [ref=e64] [cursor=pointer]:
          - /url: /itemized-preview
        - button "Weather Data Checks" [ref=e69] [cursor=pointer]
    - generic [ref=e73]:
      - group "Signed-in MedShield account" [ref=e75]:
        - generic [ref=e76]: MS
        - generic [ref=e77]:
          - generic [ref=e78]: Workspace access
          - generic [ref=e79]: Fixture
          - generic [ref=e80]: fixture@example.test
      - generic [ref=e83]:
        - button "Open help" [ref=e84] [cursor=pointer]:
          - generic [ref=e88]: Help
        - button "Sign out" [ref=e89] [cursor=pointer]
  - main [ref=e94]:
    - generic [ref=e96]:
      - button "Collapse navigation" [expanded] [ref=e97] [cursor=pointer]
      - generic [ref=e99]:
        - heading "Sales Diagnostics" [level=1] [ref=e100]
        - generic [ref=e101]: Revenue, growth, and margin trends
    - generic [ref=e102]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e103]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e104]:
        - generic "Source details" [ref=e105]
    - generic [ref=e106]:
      - generic [ref=e107]:
        - generic [ref=e108]:
          - heading "Sales performance" [level=2] [ref=e109]
          - paragraph [ref=e110]: 1 Jan 2017 – 30 Sep 2026
        - generic [ref=e111]:
          - paragraph [ref=e112]: Approval pending
          - button "Filters" [ref=e113] [cursor=pointer]
          - region [ref=e118]:
            - generic [ref=e119]:
              - generic [ref=e120]:
                - paragraph [ref=e121]: Sales and profit
                - heading "When did sales go up or down?" [level=2] [ref=e122]
              - group [ref=e124]:
                - generic "Exports" [active] [ref=e125] [cursor=pointer]
                - group "Sales Diagnostic outputs" [ref=e126]:
                  - button "Download displayed summary" [ref=e127] [cursor=pointer]
                  - button "Export Territory financial CSV" [disabled] [ref=e128]
                  - button "Export Territory comparison CSV" [disabled] [ref=e129]
                  - button "Export Contribution CSV" [disabled] [ref=e130]
                  - button "Export Daily sensitivity CSV" [disabled] [ref=e131]
                  - paragraph [ref=e132]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
                  - paragraph [ref=e133]: Go to
                  - button "Choose an analytical output" [ref=e134] [cursor=pointer]
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
      - generic [ref=e135]:
        - generic [ref=e136]:
          - generic [ref=e137]:
            - generic [ref=e138]: Net Sales Revenue
            - generic "₱818,007,009.00" [ref=e139]: ₱818.01M
            - generic [ref=e140]: Jan 2017–Sep 2026 · Selected-period total
          - generic [ref=e141]:
            - generic [ref=e142]: Gross Profit
            - generic "₱425,363,645.00" [ref=e143]: ₱425.36M
            - generic [ref=e144]: Jan 2017–Sep 2026 · Before operating expenses
            - paragraph [ref=e145]: ₱818,007,009 margin-eligible net sales · 100.00% of recorded net sales
          - generic [ref=e146]:
            - generic [ref=e147]: Gross Margin %
            - generic [ref=e148]: 52.00%
            - generic [ref=e149]: Jan 2017–Sep 2026 · Gross profit ÷ net sales from the same margin-eligible records
        - generic [ref=e150]:
          - tablist "Sales analytical outputs" [ref=e151]:
            - tab "Sales trend" [selected] [ref=e152] [cursor=pointer]
            - tab "Growth & margin" [ref=e153] [cursor=pointer]
            - tab "Seasonality" [ref=e154] [cursor=pointer]
            - tab "Disease & weather" [ref=e155] [cursor=pointer]
            - tab "Investigate changes" [ref=e156] [cursor=pointer]
            - tab "Territory baseline" [ref=e157] [cursor=pointer]
          - tabpanel "Sales trend" [ref=e158]:
            - region [ref=e159]:
              - generic [ref=e160]:
                - generic [ref=e161]:
                  - heading "Yearly net sales" [level=2] [ref=e162]
                  - paragraph [ref=e163]: Jan 2017–Sep 2026 · Recorded months only · Partial years are labelled; compare matching periods below.
                - generic [ref=e164]:
                  - generic [ref=e165]:
                    - generic [ref=e166]: Interval
                    - group "Sales trend interval" [ref=e167]:
                      - button "Yearly" [pressed] [ref=e168] [cursor=pointer]
                      - button "Monthly" [ref=e169] [cursor=pointer]
                  - generic [ref=e170]:
                    - generic [ref=e171]: Measure
                    - group "Measure" [ref=e172]:
                      - button "Net sales" [pressed] [ref=e173] [cursor=pointer]
                      - button "Gross profit" [ref=e174] [cursor=pointer]
              - paragraph [ref=e175]:
                - generic [ref=e176]: Net sales, selected months (recorded)
              - generic [ref=e179]:
                - img "Yearly line performance chart; exact values in the table below" [ref=e180]
                - group "Exact values by year. Use the arrow keys to move between years.":
                  - 'button "2017: ₱36.00M" [ref=e181]'
                  - 'button "2018: ₱46.80M" [ref=e182]'
                  - 'button "2019: ₱57.60M" [ref=e183]'
                  - 'button "2020: ₱68.40M" [ref=e184]'
                  - 'button "2021: ₱79.20M" [ref=e185]'
                  - 'button "2022: ₱90.00M" [ref=e186]'
                  - 'button "2023: ₱100.80M" [ref=e187]'
                  - 'button "2024: ₱111.60M" [ref=e188]'
                  - 'button "2025: ₱122.40M" [ref=e189]'
                  - 'button "2026 YTD: ₱105.21M" [ref=e190]'
              - generic [ref=e191]:
                - group [ref=e192]:
                  - generic "▸ View yearly values" [ref=e193] [cursor=pointer]
                - generic [ref=e194]: Hover, or focus a year and use the arrow keys, for its exact value. Missing records stay blank; real zeros sit on the zero line.
              - complementary [ref=e195]:
                - heading "Net sales · Matching recorded periods" [level=3] [ref=e196]
                - paragraph [ref=e197]: +₱8.53M
                - paragraph [ref=e198]: +8.8%
                - paragraph [ref=e199]: Jan 2026–Sep 2026 vs Jan 2025–Sep 2025 · 9 matched months
                - button "Explore growth & margin" [ref=e200] [cursor=pointer]
            - group [ref=e201]:
              - generic "Definitions, coverage & source details" [ref=e202] [cursor=pointer]
              - generic [ref=e203]:
                - group [ref=e204]:
                  - generic "How these metrics are calculated" [ref=e205] [cursor=pointer]
                  - paragraph [ref=e206]: Net sales revenue is sales after discounts (₱). Gross profit is the workbook margin amount before operating expenses, reconciled against net sales less acquisition cost. It is not company net income.
                  - paragraph [ref=e207]: Gross margin % = gross profit ÷ net sales for the same margin-eligible transactions × 100; transaction percentages are not averaged. A missing or nonpositive denominator means unavailable. Revenue-only rows are excluded from this rate.
                - group [ref=e208]:
                  - generic "About this sales view" [ref=e209] [cursor=pointer]
                - group [ref=e210]:
                  - 'generic "Observed Derived Profit basis: Gross profit excludes operating costs. Sales changes show where to investigate. Help" [ref=e211] [cursor=pointer]':
                    - generic [ref=e212]:
                      - generic [ref=e213]: Observed
                      - generic [ref=e214]: Derived
                    - generic [ref=e215]:
                      - strong [ref=e216]: "Profit basis:"
                      - text: Gross profit excludes operating costs. Sales changes show where to investigate.
                    - generic [ref=e217]: Help
              - group [ref=e218]:
                - generic "Sales and order breakdowns" [ref=e219] [cursor=pointer]
            - group [ref=e220]:
              - generic "View monthly net sales changes" [ref=e221] [cursor=pointer]
```

# Test source

```ts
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
  24  |     await expect(page.locator('#salesNetRevenue')).toHaveText(/^₱[\d,.]+[MB]$/)
  25  |     await expect(page.locator('#salesNetRevenue')).toHaveAttribute('title', /^₱[\d,]+\.\d{2}$/)
  26  |     await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison')).toHaveCount(1)
  27  |     await expect(page.locator('#salesMonthlyPerformance [data-sales-matched-rate]')).toHaveText(/\+?[\d.]+%/)
  28  |     await expect(page.locator('#salesMonthlyChanges')).not.toHaveAttribute('open')
  29  |     await expect(page.locator('#salesMovementChart')).toBeHidden()
  30  |     await expect(page.locator('#salesTrendEvidence')).not.toHaveAttribute('open')
  31  |     await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  32  |     await expect(page.locator('#salesTrendEvidence #salesBreakdownDetails')).toHaveCount(1)
  33  |     await page.locator('#salesMonthlyChanges > summary').press('Enter')
  34  |     await expect(page.locator('#salesMovementChart')).toBeVisible()
  35  |     expect((await page.locator('#salesMovementChart').boundingBox())!.width).toBeGreaterThan(150)
  36  |     await page.evaluate(() => (window as any).buildCharts())
  37  |     await expect(page.locator('#salesMonthlyChanges')).toHaveJSProperty('open', true)
  38  |     await page.locator('#salesMonthlyChanges > summary').press('Enter')
  39  |     await interval.locator('[data-interval="monthly"]').press('Enter')
  40  |     await expect(page.locator('#chartGranularitySelect')).toHaveValue('monthly')
  41  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly net sales')
  42  |     await expect(interval.locator('[data-interval="monthly"]')).toBeFocused()
  43  |     expect((await series(page)).type).toBe('bar')
  44  |     await expect(page.locator('#salesMonthlyChanges')).toHaveJSProperty('open', true)
  45  |     await page.locator('#salesMonthlyMeasure [data-m="profit"]').press('Enter')
  46  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly gross profit')
  47  |     await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison h3')).toHaveText('Net sales · Matching recorded periods')
  48  |     await interval.locator('[data-interval="yearly"]').press('Enter')
  49  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Yearly gross profit')
  50  |     await expect(page.locator('#salesMonthlyChanges')).toHaveJSProperty('open', false)
  51  |     expect((await series(page)).type).toBe('line')
  52  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  53  |     const controls = await page.locator('#salesMonthlyPerformance .sales-trend-controls button').evaluateAll(nodes => nodes.map(node => {
  54  |       const r = node.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom }
  55  |     }))
  56  |     controls.forEach((a, i) => controls.slice(i + 1).forEach(b => expect(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1).toBe(true)))
  57  |     await page.locator('#salesMonthlyMeasure [data-m="net"]').click()
  58  |     await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  59  |     await page.screenshot({ path: info.outputPath(`sales-trend-${width}.png`), fullPage: true })
  60  |   })
  61  | }
  62  | 
  63  | test('matching-month comparison uses only real pairs, keeps zero-baseline rate unavailable, and clears empty source', async ({ page }) => {
  64  |   await open(page)
  65  |   const patch = async (monthly: Array<{ period: string; revenue: number; income: number; margin_revenue_basis: number }>) => page.evaluate(monthly => {
  66  |     const app = window as any
  67  |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
  68  |     app.setOverviewSectorData({ daily: monthly.map(row => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' })), source: { release }, observations: { start: '2024-01-01', end: '2025-03-31' } })
  69  |     app.applyDatasetPatch({ release, monthly, year_summary: [] }); app.buildCharts()
  70  |   }, monthly)
  71  |   await patch([
  72  |     { period: '2024-01', revenue: 100, income: 50, margin_revenue_basis: 100 },
  73  |     { period: '2024-03', revenue: 300, income: 150, margin_revenue_basis: 300 },
  74  |     { period: '2025-01', revenue: 200, income: 100, margin_revenue_basis: 200 },
  75  |     { period: '2025-02', revenue: 900, income: 450, margin_revenue_basis: 900 },
  76  |     { period: '2025-03', revenue: 500, income: 250, margin_revenue_basis: 500 },
  77  |   ])
  78  |   const comparison = page.locator('#salesMonthlyPerformance .sales-trend-comparison')
  79  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('+₱300')
  80  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveAttribute('title', '₱300.00')
  81  |   await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('+75.0%')
  82  |   await expect(comparison.locator('[data-sales-matched-scope]')).toHaveText('Jan 2025–Mar 2025 vs Jan 2024–Mar 2024 · 2 matched months')
  83  |   await patch([
  84  |     { period: '2024-01', revenue: 0, income: 0, margin_revenue_basis: 0 },
  85  |     { period: '2025-01', revenue: 10, income: 5, margin_revenue_basis: 10 },
  86  |   ])
  87  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('+₱10')
  88  |   await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('Growth rate unavailable')
  89  |   await patch([])
  90  |   await expect(comparison.locator('[data-sales-matched-value]')).toHaveText('Unavailable')
  91  |   await expect(comparison.locator('[data-sales-matched-rate]')).toHaveText('Growth rate unavailable')
  92  |   await expect(comparison.locator('[data-sales-matched-scope]')).toContainText('No matching recorded periods')
  93  |   await expect(page.locator('#salesMonthlyUnavailable')).toBeVisible()
  94  |   await expect(page.locator('#salesNetRevenue')).toHaveText('Unavailable')
  95  | })
  96  | 
  97  | test('definitions, export actions, Growth navigation and custom-date contexts retain their scope', async ({ page }) => {
  98  |   await open(page)
  99  |   await page.locator('#salesTrendEvidence > summary').press('Enter')
  100 |   await page.locator('#salesTrendEvidence [data-metric-definitions] > summary').press('Enter')
  101 |   await expect(page.locator('#salesTrendEvidence [data-metric-definitions]')).toHaveJSProperty('open', true)
  102 |   await page.locator('#salesMonthlyPerformance .sales-trend-comparison button').press('Enter')
  103 |   await expect(page.locator('[data-sales-output-panel="growth"]')).toBeVisible()
  104 |   await expect(page.locator('#growthChart')).toBeVisible()
  105 |   await expect(page.locator('#salesMonthlyPerformance')).toBeHidden()
  106 |   await expect(page.locator('#salesMonthlyPerformance .sales-trend-comparison')).toHaveCount(1)
  107 |   await expect(page.locator('[data-sales-output-panel="growth"] #salesSupportingEvidence')).toHaveCount(1)
  108 |   await page.locator('[data-sales-output-tab="trend"]').click()
  109 |   await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
> 110 |   const download = page.waitForEvent('download')
      |                         ^ Error: page.waitForEvent: Test timeout of 30000ms exceeded.
  111 |   await page.locator('#salesGrowthExports .analytics-output-hub__menu > summary').click()
  112 |   await page.getByRole('button', { name: 'Export Growth CSV', exact: true }).click()
  113 |   expect((await download).suggestedFilename()).toMatch(/\.csv$/)
  114 |   await page.evaluate(() => {
  115 |     const app = window as any
  116 |     app.setCustomDateRange('2025-01-15', '2025-02-15'); app.setDescriptivePeriod('custom'); app.setDescriptiveGranularity('monthly')
  117 |   })
  118 |   await expect(page.locator('#salesMonthlyChartSub')).toContainText('15 Jan 2025–15 Feb 2025')
  119 |   await expect(page.locator('#salesNetRevenue').locator('..').locator('.kpi-sub').first()).toContainText('15 Jan 2025–15 Feb 2025')
  120 | })
  121 | 
```