# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-growth-layout.spec.ts >> Growth shows the header, all three charts and both breakdowns on entry in the required order
- Location: e2e\sales-growth-layout.spec.ts:22:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
-   518.78125,
    515.78125,
+   518.78125,
    926.28125,
    1164.375,
    1528.859375,
  ]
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
          - heading "Sales diagnostics · Growth" [level=2] [ref=e109]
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
                - generic "Exports" [ref=e125] [cursor=pointer]
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
      - generic [ref=e126]:
        - generic [ref=e127]:
          - generic [ref=e128]:
            - generic [ref=e129]: Net Sales Revenue
            - generic [ref=e130]: ₱818,007,009
            - generic [ref=e131]: "Selected period: All Time · 2017–2026 YTD · Yearly"
          - generic [ref=e132]:
            - generic [ref=e133]: Gross Profit
            - generic [ref=e134]: ₱425,363,645
            - generic [ref=e135]: Before operating expenses
            - paragraph [ref=e136]: ₱818,007,009 margin-eligible net sales · 100.00% of recorded net sales
          - generic [ref=e137]:
            - generic [ref=e138]: Gross Margin %
            - generic [ref=e139]: 52.00%
            - generic [ref=e140]: Selected period · Gross profit ÷ revenue from the same margin-eligible records
        - generic [ref=e141]:
          - tablist "Sales analytical outputs" [ref=e142]:
            - tab "Sales Trend" [ref=e143] [cursor=pointer]
            - tab "Growth" [active] [selected] [ref=e144] [cursor=pointer]
            - tab "Quantities" [ref=e145] [cursor=pointer]
            - tab "Seasonality" [ref=e146] [cursor=pointer]
            - tab "Disease & weather" [ref=e147] [cursor=pointer]
            - tab "Change investigation" [ref=e148] [cursor=pointer]
            - tab "Territory baseline" [ref=e149] [cursor=pointer]
          - tabpanel "Growth" [ref=e150]:
            - generic [ref=e151]:
              - generic [ref=e152]:
                - generic [ref=e153]:
                  - generic [ref=e154]: Year-over-year sales change
                  - generic [ref=e155]: Matched calendar periods · 9/10 comparisons available
                - button "Export Growth CSV" [ref=e156]
              - paragraph [ref=e157]: "2026 YTD: sales rose by ₱8,530,298.00 against matching prior-year records."
              - img "Mixed chart showing year-over-year net sales revenue growth percentage and annual net sales revenue in Philippine pesos." [ref=e159]
              - paragraph [ref=e160]: 2026 YTD · through Sep
              - group [ref=e161]:
                - generic "Details" [ref=e162] [cursor=pointer]
            - generic [ref=e164]:
              - generic [ref=e165]:
                - generic [ref=e166]:
                  - generic [ref=e167]: Yearly Gross Margin %
                  - generic [ref=e168]: Yearly · Gross profit ÷ eligible net sales · 10/10 periods available.
                - paragraph [ref=e169]: 52.0% · 2026 YTD · through Sep
              - paragraph [ref=e170]: Gross margin was 52.0% in 2026 YTD, before operating expenses.
              - img "Bar chart comparing workbook gross margin percentage by year, calculated as gross profit divided by net sales revenue." [ref=e172]
              - group [ref=e173]:
                - generic "Details" [ref=e174] [cursor=pointer]
            - region [ref=e175]:
              - heading "Gross margin drivers" [level=2] [ref=e176]
              - status [ref=e177]: Margin drivers unavailable. Reopen the page to retry; no substitute values were used.
              - paragraph
              - generic [ref=e178]:
                - generic [ref=e179]:
                  - term [ref=e180]: Margin, then → now
                  - definition [ref=e181]: –
                - generic [ref=e182]:
                  - term [ref=e183]: Biggest drop
                  - definition [ref=e184]: –
                - generic [ref=e185]:
                  - term [ref=e186]: Main reason
                  - definition [ref=e187]: –
                - generic [ref=e188]:
                  - term [ref=e189]: Low-margin best sellers
                  - definition [ref=e190]: –
              - group [ref=e191]:
                - generic "View detail tables" [ref=e192] [cursor=pointer]
                - option "Buyer label" [selected]
                - option "Product type"
            - region [ref=e193]:
              - heading "Sales and order breakdowns" [level=2] [ref=e194]
              - generic [ref=e195]:
                - generic [ref=e196]:
                  - heading "Where sales growth came from" [level=2] [ref=e197]
                  - status [ref=e198]: Breakdowns unavailable. Reopen Sales Diagnostics to retry; no substitute values were used.
                  - paragraph
                  - generic [ref=e199]:
                    - generic [ref=e200]:
                      - term [ref=e201]: Latest change
                      - definition [ref=e202]: Unavailable
                    - generic [ref=e203]:
                      - term [ref=e204]: From big orders
                      - definition [ref=e205]: Unavailable
                    - generic [ref=e206]:
                      - term [ref=e207]: From new products
                      - definition [ref=e208]: Unavailable
                    - generic [ref=e209]:
                      - term [ref=e210]: Unusual months
                      - definition [ref=e211]: Unavailable
                  - heading "More orders, or bigger orders?" [level=4] [ref=e212]
                  - paragraph
                  - group [ref=e213]:
                    - generic "Details · 5 tables" [ref=e214] [cursor=pointer]
                - generic [ref=e215]:
                  - heading "How orders changed" [level=2] [ref=e216]
                  - status [ref=e217]: Yearly sales structure unavailable. Reopen the page to retry; no substitute values were used.
                  - paragraph
                  - generic [ref=e218]:
                    - generic [ref=e219]:
                      - term [ref=e220]: Typical order
                      - definition [ref=e221]: Unavailable
                    - generic [ref=e222]:
                      - term [ref=e223]: Big orders (₱500K+)
                      - definition [ref=e224]: Unavailable
                    - generic [ref=e225]:
                      - term [ref=e226]: From new products
                      - definition [ref=e227]: Unavailable
                    - generic [ref=e228]:
                      - term [ref=e229]: Top 10 products
                      - definition [ref=e230]: Unavailable
                  - group [ref=e231]:
                    - generic "Details · 5 tables" [ref=e232] [cursor=pointer]
            - generic [ref=e233]:
              - group [ref=e234]:
                - generic "Metric definitions" [ref=e235] [cursor=pointer]
              - group [ref=e236]:
                - 'generic "Observed Derived Profit basis: Gross profit excludes operating costs. Sales changes show where to investigate. Help" [ref=e237] [cursor=pointer]':
                  - generic [ref=e238]:
                    - generic [ref=e239]: Observed
                    - generic [ref=e240]: Derived
                  - generic [ref=e241]:
                    - strong [ref=e242]: "Profit basis:"
                    - text: Gross profit excludes operating costs. Sales changes show where to investigate.
                  - generic [ref=e243]: Help
              - group [ref=e244]:
                - generic "About this sales view" [ref=e245] [cursor=pointer]
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { mountDashboardHarness } from './helpers/dashboard-harness'
  3   | 
  4   | // Synthetic harness data: checks layout, wiring and keyboard access only.
  5   | async function openGrowth(page: Page, width: number) {
  6   |   await page.setViewportSize({ width, height: 900 })
  7   |   await mountDashboardHarness(page)
  8   |   await page.evaluate(() => (window as any).showPage('revenue'))
  9   |   await page.locator('[data-sales-output-tab="growth"]').first().click()
  10  |   await expect(page.locator('#salesGrowthHeader')).toBeVisible()
  11  | }
  12  | const chartInfo = (page: Page, id: string) => page.evaluate(chartId => {
  13  |   const chart = (window as any).Chart.getChart(document.getElementById(chartId))
  14  |   const axis = chartId === 'growthChart' ? 'growth' : 'y'
  15  |   return { labels: chart.data.labels, data: chart.data.datasets[0].data, colors: chart.data.datasets[0].backgroundColor,
  16  |     xTitle: chart.options.scales.x.title.text, yTitle: chart.options.scales[axis].title.text, border: chart.options.scales[axis].border.display,
  17  |     legend: chart.options.plugins.legend.display ? chart.options.plugins.legend.labels.generateLabels(chart).map((item: any) => item.text) : [],
  18  |     shown: chart.scales.x.ticks.map((tick: any) => tick.label).filter(Boolean),
  19  |     partial: chart.config.plugins.some((plugin: any) => plugin.id === 'salesPartialYear') }
  20  | }, id)
  21  | 
  22  | test('Growth shows the header, all three charts and both breakdowns on entry in the required order', async ({ page }) => {
  23  |   await openGrowth(page, 1440)
  24  |   await expect(page.locator('#salesGrowthScope')).not.toContainText('ontracts')
  25  |   await expect(page.locator('#salesGrowthApproval')).toHaveText('Approval pending')
  26  |   await expect(page.locator('#filterBar')).toBeHidden()
  27  |   await expect(page.locator('#salesGrossMargin').locator('..')).toContainText('Selected period')
  28  |   for (const id of ['#salesMarginDetails', '#mdMarginDrivers', '#salesGrowthBreakdowns']) {
  29  |     await expect(page.locator(id)).toBeVisible()
  30  |     await expect(page.locator(id)).not.toHaveJSProperty('tagName', 'DETAILS')
  31  |   }
  32  |   for (const id of ['#growthChart', '#marginChart', '#dxDiagnostics', '#dpStructure']) await expect(page.locator(id)).toBeVisible()
  33  |   const order = await page.evaluate(() => ['#growthChart', '#marginChart', '#mdMarginDrivers', '#salesGrowthBreakdowns', '#salesSupportingEvidence']
  34  |     .map(sel => document.querySelector(sel)!.getBoundingClientRect().top))
> 35  |   expect([...order].sort((a, b) => a - b)).toEqual(order)
      |                                            ^ Error: expect(received).toEqual(expected) // deep equality
  36  |   await expect(page.locator('#salesMarginSnapshot')).toHaveText(/^[\d.]+% · 2026 YTD · through Sep$/)
  37  |   await expect(page.locator('#salesGrowthCoverage')).toHaveText('2026 YTD · through Sep')
  38  |   await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  39  |   await page.screenshot({ path: test.info().outputPath('growth-1440.png'), fullPage: true })
  40  | })
  41  | 
  42  | test('chart colours, legends, axis titles, blank comparisons and the YTD label', async ({ page }) => {
  43  |   await openGrowth(page, 1440)
  44  |   const growth = await chartInfo(page, 'growthChart')
  45  |   expect(growth.legend).toEqual(['Increase', 'Decrease'])
  46  |   expect(growth.xTitle).toBe('Year'); expect(growth.yTitle).toBe('Net sales change (₱)'); expect(growth.border).toBe(true)
  47  |   expect(growth.data[0]).toBeNull()
  48  |   expect(growth.colors.every((colour: string, i: number) => colour === (growth.data[i] < 0 ? '#B4462F' : '#2F6DB5'))).toBe(true)
  49  |   expect(growth.shown).toContain('2026 YTD'); expect(growth.partial).toBe(true)
  50  |   const margin = await chartInfo(page, 'marginChart')
  51  |   expect(margin.yTitle).toBe('Gross margin (%)'); expect(margin.xTitle).toBe('Year')
  52  |   expect(margin.colors).toBe('#3B6EA8')
  53  | })
  54  | 
  55  | test('Filters, Exports, Export CSV and detail tables work by keyboard; leaving Growth restores the page', async ({ page }) => {
  56  |   await openGrowth(page, 1440)
  57  |   const filters = page.locator('#salesGrowthFilters')
  58  |   await filters.focus(); await page.keyboard.press('Enter')
  59  |   await expect(page.locator('#filterBar')).toBeVisible()
  60  |   await page.keyboard.press('Escape')
  61  |   await expect(filters).toBeFocused(); await expect(page.locator('#filterBar')).toBeHidden()
  62  |   const exportsMenu = page.locator('#salesGrowthExports .analytics-output-hub__menu > summary')
  63  |   await exportsMenu.focus(); await page.keyboard.press('Enter')
  64  |   await expect(page.locator('#salesGrowthExports .analytics-output-hub__menu')).toHaveJSProperty('open', true)
  65  |   await page.getByRole('button', { name: 'Choose an analytical output' }).press('Enter')
  66  |   await expect(page.locator('#salesOutputSections')).toBeFocused()
  67  |   await expect(exportsMenu.locator('..')).toHaveJSProperty('open', false)
  68  |   const download = page.waitForEvent('download')
  69  |   await page.getByRole('button', { name: 'Export Growth CSV' }).focus(); await page.keyboard.press('Enter')
  70  |   expect((await download).suggestedFilename()).toMatch(/\.csv$/)
  71  |   await page.locator('[data-sales-growth-chart] > .sales-card-details > summary').press('Enter')
  72  |   await page.locator('#salesGrowthDetails > summary').press('Enter')
  73  |   await expect(page.locator('#salesGrowthTable')).toBeVisible()
  74  |   await page.getByText('Metric definitions', { exact: true }).press('Enter')
  75  |   await expect(page.locator('[data-metric-definitions]')).toHaveJSProperty('open', true)
  76  |   const tables = page.locator('#dxDiagnosticsDetails > summary')
  77  |   await tables.focus(); await page.keyboard.press('Enter')
  78  |   await expect(page.locator('#dxDiagnosticsDetails')).toHaveJSProperty('open', true)
  79  |   await page.locator('[data-sales-output-tab="trend"]').first().click()
  80  |   await expect(page.locator('#salesGrowthBreakdowns')).toHaveCount(0)
  81  |   await expect(page.locator('#salesBreakdownDetails > #dxDiagnostics')).toHaveCount(1)
  82  |   await expect(page.locator('#salesBreakdownDetails > #dpStructure')).toHaveCount(1)
  83  |   await page.evaluate(() => (window as any).showPage('overview'))
  84  |   await expect(page.locator('#salesGrowthHeader')).toBeHidden()
  85  |   await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  86  |   await expect(page.locator('#filterBar')).not.toHaveAttribute('data-growth-collapsed', /.*/)
  87  |   await expect(page.locator('#page-revenue .analytics-output-hub .analytics-output-hub__menu')).toHaveCount(1)
  88  | })
  89  | 
  90  | test('phone layout stacks breakdowns, keeps axis labels apart and has no page overflow', async ({ page }) => {
  91  |   await openGrowth(page, 390)
  92  |   const [a, b] = await Promise.all([page.locator('#dxDiagnostics').boundingBox(), page.locator('#dpStructure').boundingBox()])
  93  |   expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1)
  94  |   const growth = await chartInfo(page, 'growthChart')
  95  |   expect(growth.shown.length).toBeLessThanOrEqual(6); expect(growth.shown).toContain('2026 YTD'); expect(growth.shown).not.toContain('2025')
  96  |   const exportsMenu = page.locator('#salesGrowthExports summary')
  97  |   await expect(exportsMenu).toHaveText('Exports')
  98  |   await expect(exportsMenu).toHaveCSS('color', 'rgb(255, 255, 255)')
  99  |   await exportsMenu.press('Enter')
  100 |   const exportPanel = await page.locator('#salesGrowthExports .analytics-output-hub__menu-panel').boundingBox()
  101 |   expect(exportPanel!.x).toBeGreaterThanOrEqual(0)
  102 |   expect(exportPanel!.x + exportPanel!.width).toBeLessThanOrEqual(390)
  103 |   await exportsMenu.press('Escape')
  104 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  105 |   await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  106 |   await page.screenshot({ path: test.info().outputPath('growth-390.png'), fullPage: true })
  107 | })
  108 | 
  109 | test('every Sales Diagnostics tab has the compact header; Growth sections stay Growth-only', async ({ page }) => {
  110 |   await openGrowth(page, 1440)
  111 |   await expect(page.locator('#salesGrowthTitle')).toHaveText('Sales diagnostics · Growth')
  112 |   await page.locator('[data-sales-output-tab="trend"]').first().click()
  113 |   await expect(page.locator('#salesGrowthHeader')).toBeVisible()
  114 |   await expect(page.locator('#salesGrowthTitle')).toHaveText('Sales diagnostics · Sales Trend')
  115 |   await expect(page.locator('#filterBar')).toBeHidden()
  116 |   await expect(page.locator('#salesGrowthBreakdowns')).toHaveCount(0)
  117 |   await expect(page.locator('#salesGrowthExports .analytics-output-hub__menu')).toHaveCount(1)
  118 |   await expect(page.locator('#page-revenue > .analytics-output-hub .analytics-output-hub__menu')).toHaveCount(0)
  119 |   const filters = page.locator('#salesGrowthFilters')
  120 |   await filters.focus(); await page.keyboard.press('Enter')
  121 |   await expect(page.locator('#filterBar')).toBeVisible()
  122 |   await expect(page.locator('#salesScopeSelect')).toHaveCount(0)
  123 |   await page.keyboard.press('Escape')
  124 |   await expect(page.locator('#filterBar')).toBeHidden(); await expect(filters).toBeFocused()
  125 |   await page.evaluate(() => (window as any).showPage('overview'))
  126 |   await expect(page.locator('#salesGrowthHeader')).toBeHidden()
  127 |   await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  128 | })
  129 | 
```