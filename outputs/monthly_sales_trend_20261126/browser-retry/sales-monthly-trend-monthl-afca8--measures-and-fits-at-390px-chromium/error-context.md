# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-monthly-trend.spec.ts >> monthly Sales trend matches Overview measures and fits at 390px
- Location: e2e\sales-monthly-trend.spec.ts:37:3

# Error details

```
Error: expect(received).toHaveLength(expected)

Expected length: 33
Received length: 24
Received array:  [2000000, 2000000, 3000000, 2000000, 4000000, 2000000, 2000000, 6000000, 3000000, 5000000, …]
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
          - paragraph [ref=e113]: 1 Oct 2024 – 30 Sep 2026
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
            - generic [ref=e133]: ₱106,000,000
            - generic [ref=e134]: "Selected period: All Time · 2024-10–2026-09 · Monthly"
          - generic [ref=e135]:
            - generic [ref=e136]: Gross Profit
            - generic [ref=e137]: ₱53,000,000
            - generic [ref=e138]: Before operating expenses
            - paragraph [ref=e139]: ₱106,000,000 margin-eligible net sales · 100.00% of recorded net sales
          - generic [ref=e140]:
            - generic [ref=e141]: Gross Margin %
            - generic [ref=e142]: 50.00%
            - generic [ref=e143]: Gross profit ÷ revenue from the same margin-eligible records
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
                  - heading "Monthly performance" [level=2] [ref=e156]
                  - paragraph [ref=e157]: Net sales (₱ millions) · recorded months only · 2026 is a partial year, Oct–Sep recorded
                - group "Measure" [ref=e158]:
                  - button "Net sales" [active] [pressed] [ref=e159] [cursor=pointer]
                  - button "Gross profit" [ref=e160] [cursor=pointer]
                  - button "Gross margin" [ref=e161] [cursor=pointer]
              - paragraph [ref=e162]:
                - generic [ref=e163]: Net sales, selected months (recorded)
                - generic [ref=e166]: Prior-year net sales (same months)
              - generic [ref=e169]:
                - img "Monthly column performance chart; exact values in the table below" [ref=e170]
                - group "Exact values by month. Use the arrow keys to move between months.":
                  - 'button "Oct 2024: ₱2.00M; Oct 2023: No record" [ref=e171]'
                  - 'button "Nov 2024: ₱2.00M; Nov 2023: No record" [ref=e172]'
                  - 'button "Dec 2024: ₱3.00M; Dec 2023: No record" [ref=e173]'
                  - 'button "Jan 2025: ₱2.00M; Jan 2024: No record" [ref=e174]'
                  - 'button "Feb 2025: ₱4.00M; Feb 2024: No record" [ref=e175]'
                  - 'button "Mar 2025: ₱2.00M; Mar 2024: No record" [ref=e176]'
                  - 'button "Apr 2025: ₱2.00M; Apr 2024: No record" [ref=e177]'
                  - 'button "May 2025: ₱6.00M; May 2024: No record" [ref=e178]'
                  - 'button "Jun 2025: ₱3.00M; Jun 2024: No record" [ref=e179]'
                  - 'button "Jul 2025: ₱5.00M; Jul 2024: No record" [ref=e180]'
                  - 'button "Aug 2025: ₱4.00M; Aug 2024: No record" [ref=e181]'
                  - 'button "Sep 2025: ₱5.00M; Sep 2024: No record" [ref=e182]'
                  - 'button "Oct 2025: ₱4.00M; Oct 2024: ₱2.00M" [ref=e183]'
                  - 'button "Nov 2025: ₱5.00M; Nov 2024: ₱2.00M" [ref=e184]'
                  - 'button "Dec 2025: ₱6.00M; Dec 2024: ₱3.00M" [ref=e185]'
                  - 'button "Jan 2026: ₱3.00M; Jan 2025: ₱2.00M" [ref=e186]'
                  - 'button "Feb 2026: ₱8.00M; Feb 2025: ₱4.00M" [ref=e187]'
                  - 'button "Mar 2026: ₱0; Mar 2025: ₱2.00M" [ref=e188]'
                  - 'button "Apr 2026: No record; Apr 2025: ₱2.00M" [ref=e189]'
                  - 'button "May 2026: ₱12.00M; May 2025: ₱6.00M" [ref=e190]'
                  - 'button "Jun 2026: ₱9.00M; Jun 2025: ₱3.00M" [ref=e191]'
                  - 'button "Jul 2026: ₱10.00M; Jul 2025: ₱5.00M" [ref=e192]'
                  - 'button "Aug 2026: −₱2.00M; Aug 2025: ₱4.00M" [ref=e193]'
                  - 'button "Sep 2026: ₱11.00M; Sep 2025: ₱5.00M" [ref=e194]'
              - generic [ref=e195]:
                - group [ref=e196]:
                  - generic "▸ View monthly values" [ref=e197] [cursor=pointer]
                - generic [ref=e198]: Hover, or focus a month and use the arrow keys, for its exact value. Missing records stay blank; real zeros sit on the zero line.
            - complementary [ref=e200]:
              - heading "Compare the same periods" [level=3] [ref=e201]
              - paragraph [ref=e202]: +₱6,000,000.00
              - paragraph [ref=e203]: Sep 26 vs 2025-09. Uses the same recorded periods.
              - button "Explore growth & margin" [ref=e204] [cursor=pointer]
            - generic [ref=e205]:
              - generic [ref=e207]:
                - heading "Monthly sales change" [level=2] [ref=e208]
                - paragraph [ref=e209]: 21 adjacent observed month pairs. Blue = increase; red = decrease.
              - paragraph [ref=e210]: "Largest monthly change: ₱13,000,000.00 in Sep 26."
              - img "Net sales change between adjacent observed full calendar months" [ref=e212]
              - group [ref=e213]:
                - generic "Details" [ref=e214] [cursor=pointer]
        - generic [ref=e215]:
          - group [ref=e216]:
            - generic "How these metrics are calculated" [ref=e217] [cursor=pointer]
          - group [ref=e218]:
            - generic "About this sales view" [ref=e219] [cursor=pointer]
          - group [ref=e220]:
            - 'generic "Observed Derived Profit basis: Gross profit excludes operating costs. Sales changes show where to investigate. Help" [ref=e221] [cursor=pointer]':
              - generic [ref=e222]:
                - generic [ref=e223]: Observed
                - generic [ref=e224]: Derived
              - generic [ref=e225]:
                - strong [ref=e226]: "Profit basis:"
                - text: Gross profit excludes operating costs. Sales changes show where to investigate.
              - generic [ref=e227]: Help
        - group [ref=e228]:
          - generic "Sales and order breakdowns" [ref=e229] [cursor=pointer]
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { mountDashboardHarness } from './helpers/dashboard-harness'
  3   | 
  4   | // Synthetic source rows: a true zero, a missing month, and a signed adjustment.
  5   | const current = [4, 5, 6, 3, 8, 0, null, 12, 9, 10, -2, 11]
  6   | const prior = [2, 2, 3, 2, 4, 2, 2, 6, 3, 5, 4, 5]
  7   | const months = [...prior, ...current].flatMap((value, index) => {
  8   |   const date = new Date(Date.UTC(2024, 9 + index, 1))
  9   |   return value == null ? [] : [{ period: date.toISOString().slice(0, 7), revenue: value * 1e6,
  10  |     income: value * 5e5, margin_revenue_basis: value * 1e6 }]
  11  | })
  12  | 
  13  | async function open(page: Page, width = 1440, period = '12') {
  14  |   await page.setViewportSize({ width, height: 1000 })
  15  |   await mountDashboardHarness(page)
  16  |   await page.evaluate(({ months, period }) => {
  17  |     const app = window as any
  18  |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy',
  19  |       financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture amounts.' } }
  20  |     app.setOverviewSectorData({ daily: months.map(row => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' })),
  21  |       source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
  22  |     app.applyDatasetPatch({ release, monthly: months, year_summary: [] })
  23  |     app.showPage('revenue'); app.setDescriptivePeriod(period); app.setDescriptiveGranularity('monthly')
  24  |   }, { months, period })
  25  |   await expect(page.locator('#salesMonthlyChart')).toBeVisible()
  26  | }
  27  | 
  28  | const chart = (page: Page, id: string) => page.evaluate(id => {
  29  |   const c = (window as any).Chart.getChart(id)
  30  |   return { type: c.config.type, labels: c.data.labels,
  31  |     datasets: c.data.datasets.map((d: any) => ({ type: d.type, label: d.label, data: d.data, color: d.backgroundColor, dash: d.borderDash })),
  32  |     x: c.options.scales.x.title.text, y: c.options.scales.y.title.text,
  33  |     ticks: c.scales.x.ticks.map((t: any) => t.label) }
  34  | }, id)
  35  | 
  36  | for (const width of [1440, 390, 320]) {
  37  |   test(`monthly Sales trend matches Overview measures and fits at ${width}px`, async ({ page }, info) => {
  38  |     await open(page, width, 'all')
  39  |     for (const measure of ['net', 'profit', 'margin']) {
  40  |       await page.locator(`#salesMonthlyMeasure button[data-m="${measure}"]`).click()
  41  |       const sales = await chart(page, 'salesMonthlyChart')
  42  |       expect(sales.type).toBe('bar')
  43  |       expect(sales.datasets[0].type).toBe('bar')
> 44  |       expect(sales.datasets[0].data).toHaveLength(33)
      |                                      ^ Error: expect(received).toHaveLength(expected)
  45  |       expect(sales.ticks.filter(Boolean).every((label: string) => /^\d{4}$/.test(label))).toBe(true)
  46  |       await page.evaluate(() => (window as any).showPage('overview'))
  47  |       await page.locator(`#ovmMeasure button[data-m="${measure}"]`).click()
  48  |       expect(await chart(page, 'ovmChart')).toEqual(sales)
  49  |       await page.evaluate(() => (window as any).showPage('revenue'))
  50  |     }
  51  |     await page.locator('#salesMonthlyMeasure button[data-m="net"]').click()
  52  |     await expect(page.locator('#revenueDetailChart')).toBeHidden()
  53  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly performance')
  54  |     const card = (await page.locator('#salesMonthlyPerformance').boundingBox())!
  55  |     const panel = (await page.locator('[data-sales-output-panel="trend"]').boundingBox())!
  56  |     expect(card.width).toBeCloseTo(panel.width, 0)
  57  |     expect((await page.locator('#salesMonthlyChartWrap').boundingBox())!.height).toBeGreaterThanOrEqual(320)
  58  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  59  |     const duplicateIds = await page.evaluate(() => [...document.querySelectorAll('[id]')].map(e => e.id).filter((id, i, ids) => ids.indexOf(id) !== i))
  60  |     expect(duplicateIds.filter(id => /^(ovm|salesMonthly)/.test(id))).toEqual([])
  61  |     await page.screenshot({ path: info.outputPath(`sales-monthly-${width}.png`), fullPage: true })
  62  |   })
  63  | }
  64  | 
  65  | test('monthly values preserve zero, gaps and signed sales with keyboard and prior-year access', async ({ page }) => {
  66  |   await open(page)
  67  |   let data = await chart(page, 'salesMonthlyChart')
  68  |   expect(data.datasets[0].data).toEqual(current.map(v => v == null ? null : v * 1e6))
  69  |   expect(data.datasets.find((d: any) => d.label === 'Prior year')!.data).toEqual(prior.map(v => v * 1e6))
  70  |   const hits = page.locator('#salesMonthlyHits .ovm-hit')
  71  |   await expect(hits).toHaveCount(12)
  72  |   await hits.first().focus()
  73  |   await page.keyboard.press('ArrowRight')
  74  |   await expect(hits.nth(1)).toBeFocused()
  75  |   await page.keyboard.press('End')
  76  |   await expect(hits.last()).toBeFocused()
  77  |   await expect(hits.nth(5)).toHaveAttribute('aria-label', /^Mar 2026: ₱0/)
  78  |   await expect(hits.nth(6)).toHaveAttribute('aria-label', /^Apr 2026: No record/)
  79  |   await page.locator('#salesMonthlyValues > summary').click()
  80  |   const rows = page.locator('#salesMonthlyTable tbody tr')
  81  |   await expect(rows.nth(5)).toContainText('₱0')
  82  |   await expect(rows.nth(6)).toContainText('No record')
  83  |   await expect(rows.nth(10)).toContainText('−₱2,000,000')
  84  |   await page.locator('#salesMonthlyMeasure button[data-m="margin"]').click()
  85  |   data = await chart(page, 'salesMonthlyChart')
  86  |   expect(data.datasets[0].data[0]).toBe(50)
  87  |   expect(data.datasets[0].data[5]).toBeNull()
  88  |   expect(data.datasets[0].data[6]).toBeNull()
  89  |   expect(data.datasets[0].data[10]).toBeNull()
  90  | })
  91  | 
  92  | test('period changes, yearly return, tab resizing and empty-source recovery retain the correct chart', async ({ page }) => {
  93  |   await open(page)
  94  |   await page.evaluate(() => (window as any).setDescriptivePeriod('6'))
  95  |   const filtered = await chart(page, 'salesMonthlyChart')
  96  |   expect(filtered.datasets[0].data).toEqual([null, 12e6, 9e6, 10e6, -2e6, 11e6])
  97  |   await page.locator('[data-sales-output-tab="growth"]').click()
  98  |   await page.locator('[data-sales-output-tab="trend"]').click()
  99  |   await expect(page.locator('#salesMonthlyChart')).toBeVisible()
  100 |   await page.evaluate(() => (window as any).setDescriptiveGranularity('yearly'))
  101 |   await expect(page.locator('#salesMonthlyPerformance')).toHaveCount(0)
  102 |   await expect(page.locator('#revenueDetailChart')).toBeVisible()
  103 |   expect((await chart(page, 'revenueDetailChart')).type).toBe('line')
  104 |   await page.evaluate(() => (window as any).setDescriptiveGranularity('monthly'))
  105 |   expect(await chart(page, 'salesMonthlyChart')).toEqual(filtered)
  106 |   await page.evaluate(() => {
  107 |     const app = window as any
  108 |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
  109 |     app.setOverviewSectorData({ daily: [], source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
  110 |     app.applyDatasetPatch({ release, monthly: [], year_summary: [] })
  111 |     app.buildCharts()
  112 |   })
  113 |   await expect(page.locator('#salesMonthlyUnavailable')).toBeVisible()
  114 |   await expect(page.locator('#salesMonthlyChartWrap')).toBeHidden()
  115 |   expect((await chart(page, 'salesMonthlyChart')).datasets[0].data.every((v: unknown) => v == null)).toBe(true)
  116 | })
  117 | 
```