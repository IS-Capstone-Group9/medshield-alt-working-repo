# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-growth-layout.spec.ts >> every Sales Diagnostics tab has the compact header; Growth sections stay Growth-only
- Location: e2e\sales-growth-layout.spec.ts:108:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('#salesGrowthExports .analytics-output-hub__menu')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" with timeout 5000ms
  - waiting for locator('#salesGrowthExports .analytics-output-hub__menu')
    14 × locator resolved to 1 element
       - unexpected value "1"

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
          - heading "Sales diagnostics · Sales Trend" [level=2] [ref=e109]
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
            - generic [ref=e140]: Gross profit ÷ revenue from the same margin-eligible records
        - generic [ref=e141]:
          - tablist "Sales analytical outputs" [ref=e142]:
            - tab "Sales Trend" [active] [selected] [ref=e143] [cursor=pointer]
            - tab "Growth" [ref=e144] [cursor=pointer]
            - tab "Quantities" [ref=e145] [cursor=pointer]
            - tab "Seasonality" [ref=e146] [cursor=pointer]
            - tab "Disease & weather" [ref=e147] [cursor=pointer]
            - tab "Change investigation" [ref=e148] [cursor=pointer]
            - tab "Territory baseline" [ref=e149] [cursor=pointer]
          - tabpanel "Sales Trend" [ref=e150]:
            - generic [ref=e151]:
              - generic [ref=e152]:
                - generic [ref=e153]:
                  - generic [ref=e154]: Yearly Net Sales
                  - generic [ref=e155]: All Time · 2017–2026 YTD · Yearly · Values in pesos; blank periods are unavailable.
                - generic [ref=e156]:
                  - text: Show
                  - combobox "Show" [ref=e157] [cursor=pointer]:
                    - option "Net sales" [selected]
                    - option "Gross profit"
                    - option "Sales + profit"
              - img "Line chart showing detailed monthly net sales revenue and gross profit movement." [ref=e159]
              - paragraph [ref=e160]: Yearly sales includes partial coverage. Use Growth to compare matching recorded months.
              - group [ref=e161]:
                - generic "Details" [ref=e162] [cursor=pointer]
            - generic [ref=e163]:
              - generic [ref=e165]:
                - heading "Month-to-month net sales change" [level=2] [ref=e166]
                - paragraph [ref=e167]: 116 adjacent observed month pairs. Blue = increase; red = decrease.
              - img "Net sales change between adjacent observed full calendar months" [ref=e169]
              - group [ref=e170]:
                - generic "Details" [ref=e171] [cursor=pointer]
        - group [ref=e173]:
          - generic "Details" [ref=e174] [cursor=pointer]
        - group [ref=e175]:
          - generic "Sales and order breakdowns" [ref=e176] [cursor=pointer]
```

# Test source

```ts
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
  71  |   await page.getByText('Exact values', { exact: true }).press('Enter')
  72  |   await expect(page.locator('#salesGrowthTable')).toBeVisible()
  73  |   await page.getByText('Metric definitions', { exact: true }).press('Enter')
  74  |   await expect(page.locator('[data-metric-definitions]')).toHaveJSProperty('open', true)
  75  |   const tables = page.locator('#dxDiagnosticsDetails > summary')
  76  |   await tables.focus(); await page.keyboard.press('Enter')
  77  |   await expect(page.locator('#dxDiagnosticsDetails')).toHaveJSProperty('open', true)
  78  |   await page.locator('[data-sales-output-tab="trend"]').first().click()
  79  |   await expect(page.locator('#salesGrowthBreakdowns')).toHaveCount(0)
  80  |   await expect(page.locator('#salesBreakdownDetails > #dxDiagnostics')).toHaveCount(1)
  81  |   await expect(page.locator('#salesBreakdownDetails > #dpStructure')).toHaveCount(1)
  82  |   await page.evaluate(() => (window as any).showPage('overview'))
  83  |   await expect(page.locator('#salesGrowthHeader')).toBeHidden()
  84  |   await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  85  |   await expect(page.locator('#filterBar')).not.toHaveAttribute('data-growth-collapsed', /.*/)
  86  |   await expect(page.locator('#page-revenue .analytics-output-hub .analytics-output-hub__menu')).toHaveCount(1)
  87  | })
  88  | 
  89  | test('phone layout stacks breakdowns, keeps axis labels apart and has no page overflow', async ({ page }) => {
  90  |   await openGrowth(page, 390)
  91  |   const [a, b] = await Promise.all([page.locator('#dxDiagnostics').boundingBox(), page.locator('#dpStructure').boundingBox()])
  92  |   expect(b!.y).toBeGreaterThan(a!.y + a!.height - 1)
  93  |   const growth = await chartInfo(page, 'growthChart')
  94  |   expect(growth.shown.length).toBeLessThanOrEqual(6); expect(growth.shown).toContain('2026 YTD'); expect(growth.shown).not.toContain('2025')
  95  |   const exportsMenu = page.locator('#salesGrowthExports summary')
  96  |   await expect(exportsMenu).toHaveText('Exports')
  97  |   await expect(exportsMenu).toHaveCSS('color', 'rgb(255, 255, 255)')
  98  |   await exportsMenu.press('Enter')
  99  |   const exportPanel = await page.locator('#salesGrowthExports .analytics-output-hub__menu-panel').boundingBox()
  100 |   expect(exportPanel!.x).toBeGreaterThanOrEqual(0)
  101 |   expect(exportPanel!.x + exportPanel!.width).toBeLessThanOrEqual(390)
  102 |   await exportsMenu.press('Escape')
  103 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  104 |   await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  105 |   await page.screenshot({ path: test.info().outputPath('growth-390.png'), fullPage: true })
  106 | })
  107 | 
  108 | test('every Sales Diagnostics tab has the compact header; Growth sections stay Growth-only', async ({ page }) => {
  109 |   await openGrowth(page, 1440)
  110 |   await expect(page.locator('#salesGrowthTitle')).toHaveText('Sales diagnostics · Growth')
  111 |   await page.locator('[data-sales-output-tab="trend"]').first().click()
  112 |   await expect(page.locator('#salesGrowthHeader')).toBeVisible()
  113 |   await expect(page.locator('#salesGrowthTitle')).toHaveText('Sales diagnostics · Sales Trend')
  114 |   await expect(page.locator('#filterBar')).toBeHidden()
  115 |   await expect(page.locator('#salesGrowthBreakdowns')).toHaveCount(0)
> 116 |   await expect(page.locator('#salesGrowthExports .analytics-output-hub__menu')).toHaveCount(0)
      |                                                                                 ^ Error: expect(locator).toHaveCount(expected) failed
  117 |   await expect(page.locator('#page-revenue > .analytics-output-hub .analytics-output-hub__menu')).toHaveCount(1)
  118 |   const filters = page.locator('#salesGrowthFilters')
  119 |   await filters.focus(); await page.keyboard.press('Enter')
  120 |   await expect(page.locator('#filterBar')).toBeVisible()
  121 |   await expect(page.locator('#salesScopeSelect')).toHaveCount(0)
  122 |   await page.keyboard.press('Escape')
  123 |   await expect(page.locator('#filterBar')).toBeHidden(); await expect(filters).toBeFocused()
  124 |   await page.evaluate(() => (window as any).showPage('overview'))
  125 |   await expect(page.locator('#salesGrowthHeader')).toBeHidden()
  126 |   await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  127 | })
  128 | 
```