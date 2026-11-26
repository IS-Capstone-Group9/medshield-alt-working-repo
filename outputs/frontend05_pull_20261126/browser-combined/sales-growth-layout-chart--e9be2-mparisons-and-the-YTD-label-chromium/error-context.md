# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-growth-layout.spec.ts >> chart colours, legends, axis titles, blank comparisons and the YTD label
- Location: e2e\sales-growth-layout.spec.ts:42:1

# Error details

```
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 6
Received:    10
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
          - heading "Growth & margin" [level=2] [ref=e109]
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
            - tab "Sales trend" [ref=e143] [cursor=pointer]
            - tab "Growth & margin" [active] [selected] [ref=e144] [cursor=pointer]
            - tab "Seasonality" [ref=e145] [cursor=pointer]
            - tab "Disease & weather" [ref=e146] [cursor=pointer]
            - tab "Investigate changes" [ref=e147] [cursor=pointer]
            - tab "Territory baseline" [ref=e148] [cursor=pointer]
          - tabpanel "Growth & margin" [ref=e149]:
            - generic [ref=e150]:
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
              - complementary [ref=e163]:
                - heading "Latest matched sales change" [level=3] [ref=e164]
                - paragraph [ref=e165]: +₱8,530,298.00
                - paragraph [ref=e166]: 2026 YTD · 9/12 months matched vs 2025. Uses the same recorded periods.
            - generic [ref=e169]:
              - generic [ref=e171]:
                - generic [ref=e172]: Yearly Gross Margin %
                - generic [ref=e173]: Yearly · Gross profit ÷ eligible net sales · 10/10 periods available.
              - paragraph [ref=e174]: Gross margin was 52.0% in 2026 YTD, before operating expenses.
              - img "Bar chart comparing workbook gross margin percentage by year, calculated as gross profit divided by net sales revenue." [ref=e176]
              - group [ref=e177]:
                - generic "Details" [ref=e178] [cursor=pointer]
            - region [ref=e179]:
              - heading "Gross margin drivers" [level=2] [ref=e180]
              - status [ref=e181]: Margin drivers unavailable. Reopen the page to retry; no substitute values were used.
              - paragraph
              - generic [ref=e182]:
                - generic [ref=e183]:
                  - term [ref=e184]: Margin, then → now
                  - definition [ref=e185]: –
                - generic [ref=e186]:
                  - term [ref=e187]: Biggest drop
                  - definition [ref=e188]: –
                - generic [ref=e189]:
                  - term [ref=e190]: Main reason
                  - definition [ref=e191]: –
                - generic [ref=e192]:
                  - term [ref=e193]: Low-margin best sellers
                  - definition [ref=e194]: –
              - group [ref=e195]:
                - generic "Details" [ref=e196] [cursor=pointer]
                - option "Buyer label" [selected]
                - option "Product type"
            - region [ref=e197]:
              - heading "Sales and order breakdowns" [level=2] [ref=e198]
              - generic [ref=e199]:
                - generic [ref=e200]:
                  - heading "Where sales growth came from" [level=2] [ref=e201]
                  - status [ref=e202]: Breakdowns unavailable. Reopen Sales Diagnostics to retry; no substitute values were used.
                  - paragraph
                  - generic [ref=e203]:
                    - generic [ref=e204]:
                      - term [ref=e205]: Latest change
                      - definition [ref=e206]: Unavailable
                    - generic [ref=e207]:
                      - term [ref=e208]: From big orders
                      - definition [ref=e209]: Unavailable
                    - generic [ref=e210]:
                      - term [ref=e211]: From new products
                      - definition [ref=e212]: Unavailable
                    - generic [ref=e213]:
                      - term [ref=e214]: Unusual months
                      - definition [ref=e215]: Unavailable
                  - heading "More orders, or bigger orders?" [level=4] [ref=e216]
                  - paragraph
                  - group [ref=e217]:
                    - generic "Details · 5 tables" [ref=e218] [cursor=pointer]
                - generic [ref=e219]:
                  - heading "How orders changed" [level=2] [ref=e220]
                  - status [ref=e221]: Yearly sales structure unavailable. Reopen the page to retry; no substitute values were used.
                  - paragraph
                  - generic [ref=e222]:
                    - generic [ref=e223]:
                      - term [ref=e224]: Typical order
                      - definition [ref=e225]: Unavailable
                    - generic [ref=e226]:
                      - term [ref=e227]: Big orders (₱500K+)
                      - definition [ref=e228]: Unavailable
                    - generic [ref=e229]:
                      - term [ref=e230]: From new products
                      - definition [ref=e231]: Unavailable
                    - generic [ref=e232]:
                      - term [ref=e233]: Top 10 products
                      - definition [ref=e234]: Unavailable
                  - group [ref=e235]:
                    - generic "Details · 5 tables" [ref=e236] [cursor=pointer]
            - generic [ref=e237]:
              - group [ref=e238]:
                - generic "Metric definitions" [ref=e239] [cursor=pointer]
              - group [ref=e240]:
                - 'generic "Observed Derived Profit basis: Gross profit excludes operating costs. Sales changes show where to investigate. Help" [ref=e241] [cursor=pointer]':
                  - generic [ref=e242]:
                    - generic [ref=e243]: Observed
                    - generic [ref=e244]: Derived
                  - generic [ref=e245]:
                    - strong [ref=e246]: "Profit basis:"
                    - text: Gross profit excludes operating costs. Sales changes show where to investigate.
                  - generic [ref=e247]: Help
              - group [ref=e248]:
                - generic "About this sales view" [ref=e249] [cursor=pointer]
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
  33  |   const order = await page.evaluate(() => ['[data-sales-growth-chart]', '#salesMarginDetails', '#mdMarginDrivers', '#salesGrowthBreakdowns', '#salesSupportingEvidence']
  34  |     .map(sel => document.querySelector(sel)!.getBoundingClientRect().top))
  35  |   expect([...order].sort((a, b) => a - b)).toEqual(order)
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
> 50  |   expect(growth.shown.length).toBeLessThanOrEqual(6)
      |                               ^ Error: expect(received).toBeLessThanOrEqual(expected)
  51  |   const margin = await chartInfo(page, 'marginChart')
  52  |   expect(margin.yTitle).toBe('Gross margin (%)'); expect(margin.xTitle).toBe('Year')
  53  |   expect(margin.colors).toBe('#3B6EA8')
  54  | })
  55  | 
  56  | test('Filters, Exports, Export CSV and detail tables work by keyboard; leaving Growth restores the page', async ({ page }) => {
  57  |   await openGrowth(page, 1440)
  58  |   const filters = page.locator('#salesGrowthFilters')
  59  |   await filters.focus(); await page.keyboard.press('Enter')
  60  |   await expect(page.locator('#filterBar')).toBeVisible()
  61  |   await page.keyboard.press('Escape')
  62  |   await expect(filters).toBeFocused(); await expect(page.locator('#filterBar')).toBeHidden()
  63  |   const exportsMenu = page.locator('#salesGrowthExports .analytics-output-hub__menu > summary')
  64  |   await exportsMenu.focus(); await page.keyboard.press('Enter')
  65  |   await expect(page.locator('#salesGrowthExports .analytics-output-hub__menu')).toHaveJSProperty('open', true)
  66  |   await page.getByRole('button', { name: 'Choose an analytical output' }).press('Enter')
  67  |   await expect(page.locator('#salesOutputSections')).toBeFocused()
  68  |   await expect(exportsMenu.locator('..')).toHaveJSProperty('open', false)
  69  |   const download = page.waitForEvent('download')
  70  |   await page.getByRole('button', { name: 'Export Growth CSV' }).focus(); await page.keyboard.press('Enter')
  71  |   expect((await download).suggestedFilename()).toMatch(/\.csv$/)
  72  |   await page.locator('[data-sales-growth-chart] > .sales-card-details > summary').press('Enter')
  73  |   await page.locator('#salesGrowthDetails > summary').press('Enter')
  74  |   await expect(page.locator('#salesGrowthTable')).toBeVisible()
  75  |   await page.getByText('Metric definitions', { exact: true }).press('Enter')
  76  |   await expect(page.locator('[data-metric-definitions]')).toHaveJSProperty('open', true)
  77  |   const tables = page.locator('#dxDiagnosticsDetails > summary')
  78  |   await tables.focus(); await page.keyboard.press('Enter')
  79  |   await expect(page.locator('#dxDiagnosticsDetails')).toHaveJSProperty('open', true)
  80  |   await page.locator('[data-sales-output-tab="trend"]').first().click()
  81  |   await expect(page.locator('#salesGrowthBreakdowns')).toHaveCount(0)
  82  |   await expect(page.locator('#salesBreakdownDetails > #dxDiagnostics')).toHaveCount(1)
  83  |   await expect(page.locator('#salesBreakdownDetails > #dpStructure')).toHaveCount(1)
  84  |   await page.evaluate(() => (window as any).showPage('overview'))
  85  |   await expect(page.locator('#salesGrowthHeader')).toBeHidden()
  86  |   await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  87  |   await expect(page.locator('#filterBar')).not.toHaveAttribute('data-growth-collapsed', /.*/)
  88  |   await expect(page.locator('#page-revenue .analytics-output-hub .analytics-output-hub__menu')).toHaveCount(1)
  89  | })
  90  | 
  91  | test('phone layout stacks breakdowns, keeps axis labels apart and has no page overflow', async ({ page }) => {
  92  |   await openGrowth(page, 390)
  93  |   const [a, b] = await Promise.all([page.locator('#dxDiagnostics').boundingBox(), page.locator('#dpStructure').boundingBox()])
  94  |   expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1)
  95  |   const growth = await chartInfo(page, 'growthChart')
  96  |   expect(growth.shown.length).toBeLessThanOrEqual(6); expect(growth.shown).toContain('2026 YTD'); expect(growth.shown).not.toContain('2025')
  97  |   const exportsMenu = page.locator('#salesGrowthExports summary')
  98  |   await expect(exportsMenu).toHaveText('Exports')
  99  |   await expect(exportsMenu).toHaveCSS('color', 'rgb(255, 255, 255)')
  100 |   await exportsMenu.press('Enter')
  101 |   const exportPanel = await page.locator('#salesGrowthExports .analytics-output-hub__menu-panel').boundingBox()
  102 |   expect(exportPanel!.x).toBeGreaterThanOrEqual(0)
  103 |   expect(exportPanel!.x + exportPanel!.width).toBeLessThanOrEqual(390)
  104 |   await exportsMenu.press('Escape')
  105 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  106 |   await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  107 |   await page.screenshot({ path: test.info().outputPath('growth-390.png'), fullPage: true })
  108 | })
  109 | 
  110 | test('every Sales Diagnostics tab has the compact header; Growth sections stay Growth-only', async ({ page }) => {
  111 |   await openGrowth(page, 1440)
  112 |   await expect(page.locator('#salesGrowthTitle')).toHaveText('Growth & margin')
  113 |   await page.locator('[data-sales-output-tab="trend"]').first().click()
  114 |   await expect(page.locator('#salesGrowthHeader')).toBeVisible()
  115 |   await expect(page.locator('#salesGrowthTitle')).toHaveText('Sales performance')
  116 |   await expect(page.locator('#filterBar')).toBeHidden()
  117 |   await expect(page.locator('#salesGrowthBreakdowns')).toHaveCount(0)
  118 |   await expect(page.locator('#salesGrowthExports .analytics-output-hub__menu')).toHaveCount(1)
  119 |   await expect(page.locator('#page-revenue > .analytics-output-hub .analytics-output-hub__menu')).toHaveCount(0)
  120 |   const filters = page.locator('#salesGrowthFilters')
  121 |   await filters.focus(); await page.keyboard.press('Enter')
  122 |   await expect(page.locator('#filterBar')).toBeVisible()
  123 |   await expect(page.locator('#salesScopeSelect')).toHaveCount(0)
  124 |   await page.keyboard.press('Escape')
  125 |   await expect(page.locator('#filterBar')).toBeHidden(); await expect(filters).toBeFocused()
  126 |   await page.evaluate(() => (window as any).showPage('overview'))
  127 |   await expect(page.locator('#salesGrowthHeader')).toBeHidden()
  128 |   await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  129 | })
  130 | 
```