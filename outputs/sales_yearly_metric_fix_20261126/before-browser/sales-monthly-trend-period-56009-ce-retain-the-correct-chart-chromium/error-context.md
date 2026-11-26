# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-monthly-trend.spec.ts >> period changes, yearly return, tab resizing and empty source retain the correct chart
- Location: e2e\sales-monthly-trend.spec.ts:96:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('#salesMonthlyChartTitle')
Expected: "Yearly performance"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" with timeout 5000ms
  - waiting for locator('#salesMonthlyChartTitle')

```

```yaml
- complementary:
  - img "MedShield logo"
  - text: MedShield Pharma Corp.
  - navigation "Main navigation":
    - group "Overview":
      - button "Overview"
    - group "Sales":
      - text: Sales
      - button "Sales Analysis"
      - button "Product Sales"
      - button "Sales by Area"
    - group "Planning":
      - text: Planning
      - button "Sales Forecasts"
      - button "Inventory Planning"
    - group "Data & checks":
      - text: Data & checks
      - button "Data Sources"
      - button "Sales Records"
      - link "Itemized Sales Preview":
        - /url: /itemized-preview
      - button "Weather Data Checks"
  - group "Signed-in MedShield account": Workspace access Fixture fixture@example.test
  - button "Open help": Help
  - button "Sign out"
- main:
  - button "Collapse navigation" [expanded]:
    - img
  - heading "Sales Diagnostics" [level=1]
  - text: Revenue, growth, and margin trends Candidate data · 2017–2026 · Approval pending
  - group: Source details
  - heading "Sales performance" [level=2]
  - paragraph: 1 Apr 2026 – 30 Sep 2026
  - paragraph: Approval pending
  - button "Filters"
  - region "When did sales go up or down?":
    - paragraph: Sales and profit
    - heading "When did sales go up or down?" [level=2]
    - group: Exports
  - text: "Net Sales Revenue ₱40,000,000 Selected period: Last 6 Months · 2026–2026 · selected dates · Yearly Gross Profit ₱20,000,000 Before operating expenses"
  - paragraph: ₱40,000,000 margin-eligible net sales · 100.00% of recorded net sales
  - text: Gross Margin % 50.00% Gross profit ÷ revenue from the same margin-eligible records
  - tablist "Sales analytical outputs":
    - tab "Sales trend" [selected]
    - tab "Growth & margin"
    - tab "Seasonality"
    - tab "Disease & weather"
    - tab "Investigate changes"
    - tab "Territory baseline"
  - tabpanel "Sales trend":
    - text: Yearly Net Sales Last 6 Months · 2026–2026 · selected dates · Yearly · Values in pesos; blank periods are unavailable. Show
    - combobox "Show":
      - option "Net sales" [selected]
      - option "Gross profit"
      - option "Sales + profit"
    - paragraph: At least two recorded points are needed to describe the direction of sales.
    - img "Line chart showing detailed monthly net sales revenue and gross profit movement."
    - group: Details
    - complementary:
      - heading "Compare the same periods" [level=3]
      - paragraph: +₱17,000,000.00
      - paragraph: 2026 · selected dates · 5/12 months matched vs 2025. Uses the same recorded periods.
      - button "Explore growth & margin"
    - heading "Monthly sales change" [level=2]
    - paragraph: 4 adjacent observed month pairs. Blue = increase; red = decrease.
    - paragraph: "Largest monthly change: ₱13,000,000.00 in Sep 26."
    - img "Net sales change between adjacent observed full calendar months"
    - group: Details
  - group: How these metrics are calculated
  - group: About this sales view
  - group:
    - text: Observed Derived
    - strong: "Profit basis:"
    - text: Gross profit excludes operating costs. Sales changes show where to investigate. Help
  - group: Sales and order breakdowns
```

# Test source

```ts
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
  32  |     x: c.options.scales.x.title?.text, y: (c.options.scales.y ?? c.options.scales.revenue).title?.text,
  33  |     ticks: c.scales.x.ticks.map((t: any) => t.label) }
  34  | }, id)
  35  | 
  36  | for (const width of [1440, 390, 320]) {
  37  |   test(`monthly Sales trend matches Overview measures and fits at ${width}px`, async ({ page }, info) => {
  38  |     await open(page, width, 'all')
  39  |     for (const measure of ['net', 'profit', 'margin']) {
  40  |       await page.locator(`#salesMonthlyMeasure button[data-m="${measure}"]`).click()
  41  |       await expect(page.locator('#salesMonthlyMeasure button[aria-pressed="true"]')).toHaveAttribute('data-m', measure)
  42  |       const sales = await chart(page, 'salesMonthlyChart')
  43  |       expect(sales.type).toBe('bar')
  44  |       expect(sales.datasets[0].type).toBe('bar')
  45  |       expect(sales.datasets[0].data).toHaveLength(33)
  46  |       expect(sales.ticks.filter(Boolean).every((label: string) => /^\d{4}$/.test(label))).toBe(true)
  47  |       await page.evaluate(() => (window as any).showPage('overview'))
  48  |       await page.locator(`#ovmMeasure button[data-m="${measure}"]`).click()
  49  |       expect(await chart(page, 'ovmChart')).toEqual(sales)
  50  |       await page.evaluate(() => (window as any).showPage('revenue'))
  51  |     }
  52  |     await page.locator('#salesMonthlyMeasure button[data-m="net"]').click()
  53  |     await expect(page.locator('#revenueDetailChart')).toBeHidden()
  54  |     await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Monthly performance')
  55  |     const card = (await page.locator('#salesMonthlyPerformance').boundingBox())!
  56  |     const panel = (await page.locator('[data-sales-output-panel="trend"]').boundingBox())!
  57  |     expect(card.width).toBeCloseTo(panel.width, 0)
  58  |     expect((await page.locator('#salesMonthlyChartWrap').boundingBox())!.height).toBeGreaterThanOrEqual(320)
  59  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  60  |     const duplicateIds = await page.evaluate(() => [...document.querySelectorAll('[id]')].map(e => e.id).filter((id, i, ids) => ids.indexOf(id) !== i))
  61  |     expect(duplicateIds.filter(id => /^(ovm|salesMonthly)/.test(id))).toEqual([])
  62  |     await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  63  |     await page.screenshot({ path: info.outputPath(`sales-monthly-${width}.png`), fullPage: true })
  64  |   })
  65  | }
  66  | 
  67  | test('monthly values preserve zero, gaps and signed sales with keyboard and prior-year access', async ({ page }) => {
  68  |   await open(page)
  69  |   let data = await chart(page, 'salesMonthlyChart')
  70  |   expect(data.datasets[0].data).toEqual(current.map(v => v == null ? null : v * 1e6))
  71  |   expect(data.datasets.find((d: any) => d.label === 'Prior year')!.data).toEqual(prior.map(v => v * 1e6))
  72  |   const hits = page.locator('#salesMonthlyHits .ovm-hit')
  73  |   await expect(hits).toHaveCount(12)
  74  |   await hits.first().focus()
  75  |   await page.evaluate(() => (window as any).buildCharts())
  76  |   await expect(hits.first()).toBeFocused()
  77  |   await page.keyboard.press('ArrowRight')
  78  |   await expect(hits.nth(1)).toBeFocused()
  79  |   await page.keyboard.press('End')
  80  |   await expect(hits.last()).toBeFocused()
  81  |   await expect(hits.nth(5)).toHaveAttribute('aria-label', /^Mar 2026: ₱0/)
  82  |   await expect(hits.nth(6)).toHaveAttribute('aria-label', /^Apr 2026: No record/)
  83  |   await page.locator('#salesMonthlyValues > summary').click()
  84  |   const rows = page.locator('#salesMonthlyTable tbody tr')
  85  |   await expect(rows.nth(5)).toContainText('₱0')
  86  |   await expect(rows.nth(6)).toContainText('No record')
  87  |   await expect(rows.nth(10)).toContainText('−₱2,000,000')
  88  |   await page.locator('#salesMonthlyMeasure button[data-m="margin"]').click()
  89  |   data = await chart(page, 'salesMonthlyChart')
  90  |   expect(data.datasets[0].data[0]).toBe(50)
  91  |   expect(data.datasets[0].data[5]).toBeNull()
  92  |   expect(data.datasets[0].data[6]).toBeNull()
  93  |   expect(data.datasets[0].data[10]).toBeNull()
  94  | })
  95  | 
  96  | test('period changes, yearly return, tab resizing and empty source retain the correct chart', async ({ page }) => {
  97  |   await open(page)
  98  |   await page.evaluate(() => (window as any).setDescriptivePeriod('6'))
  99  |   const filtered = await chart(page, 'salesMonthlyChart')
  100 |   expect(filtered.datasets[0].data).toEqual([null, 12e6, 9e6, 10e6, -2e6, 11e6])
  101 |   await page.locator('[data-sales-output-tab="growth"]').click()
  102 |   await page.locator('[data-sales-output-tab="trend"]').click()
  103 |   await expect(page.locator('#salesMonthlyChart')).toBeVisible()
  104 |   await page.evaluate(() => (window as any).setDescriptiveGranularity('yearly'))
> 105 |   await expect(page.locator('#salesMonthlyChartTitle')).toHaveText('Yearly performance')
      |                                                         ^ Error: expect(locator).toHaveText(expected) failed
  106 |   await expect(page.locator('#revenueDetailChart')).toBeHidden()
  107 |   expect((await chart(page, 'salesMonthlyChart')).datasets[0].type).toBe('line')
  108 |   await page.evaluate(() => (window as any).setDescriptiveGranularity('monthly'))
  109 |   expect(await chart(page, 'salesMonthlyChart')).toEqual(filtered)
  110 |   await page.evaluate(() => {
  111 |     const app = window as any
  112 |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
  113 |     app.setOverviewSectorData({ daily: [], source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
  114 |     app.applyDatasetPatch({ release, monthly: [], year_summary: [] })
  115 |     app.buildCharts()
  116 |   })
  117 |   await expect(page.locator('#salesMonthlyUnavailable')).toBeVisible()
  118 |   await expect(page.locator('#salesMonthlyChartWrap')).toBeHidden()
  119 |   expect((await chart(page, 'salesMonthlyChart')).datasets[0].data.every((v: unknown) => v == null)).toBe(true)
  120 | })
  121 | 
  122 | test('custom daily detail returns to the existing daily chart and monthly restores the shared chart', async ({ page }) => {
  123 |   await open(page)
  124 |   await page.evaluate(() => {
  125 |     const app = window as any
  126 |     app.setCustomDateRange('2026-09-01', '2026-09-30')
  127 |     app.setDescriptivePeriod('custom', false)
  128 |     app.setDescriptiveGranularity('auto')
  129 |   })
  130 |   await expect(page.locator('#salesMonthlyPerformance')).toHaveCount(0)
  131 |   await expect(page.locator('#revenueDetailChart')).toBeVisible()
  132 |   await expect(page.locator('#salesComparisonSubtitle').locator('..').locator('.chart-title')).toHaveText('Daily Net Sales')
  133 |   expect((await chart(page, 'revenueDetailChart')).type).toBe('line')
  134 |   await page.evaluate(() => (window as any).setDescriptiveGranularity('monthly'))
  135 |   await expect(page.locator('#salesMonthlyChart')).toBeVisible()
  136 |   expect((await chart(page, 'salesMonthlyChart')).datasets[0].data).toEqual([11e6])
  137 | })
  138 | 
```