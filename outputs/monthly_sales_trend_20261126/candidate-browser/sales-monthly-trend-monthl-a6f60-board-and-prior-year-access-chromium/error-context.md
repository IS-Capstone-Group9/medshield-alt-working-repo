# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-monthly-trend.spec.ts >> monthly values preserve zero, gaps and signed sales with keyboard and prior-year access
- Location: e2e\sales-monthly-trend.spec.ts:66:1

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator:  locator('#salesMonthlyHits .ovm-hit').nth(1)
Expected: focused
Received: inactive
Timeout:  5000ms

Call log:
  - Expect "toBeFocused" with timeout 5000ms
  - waiting for locator('#salesMonthlyHits .ovm-hit').nth(1)
    14 × locator resolved to <button type="button" tabindex="-1" class="ovm-hit" aria-label="Nov 2025: ₱5.00M; Nov 2024: ₱2.00M"></button>
       - unexpected value "inactive"

```

```yaml
- 'button "Nov 2025: ₱5.00M; Nov 2024: ₱2.00M"'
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
  32  |     x: c.options.scales.x.title?.text, y: (c.options.scales.y ?? c.options.scales.revenue).title?.text,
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
  44  |       expect(sales.datasets[0].data).toHaveLength(33)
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
  61  |     await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  62  |     await page.screenshot({ path: info.outputPath(`sales-monthly-${width}.png`), fullPage: true })
  63  |   })
  64  | }
  65  | 
  66  | test('monthly values preserve zero, gaps and signed sales with keyboard and prior-year access', async ({ page }) => {
  67  |   await open(page)
  68  |   let data = await chart(page, 'salesMonthlyChart')
  69  |   expect(data.datasets[0].data).toEqual(current.map(v => v == null ? null : v * 1e6))
  70  |   expect(data.datasets.find((d: any) => d.label === 'Prior year')!.data).toEqual(prior.map(v => v * 1e6))
  71  |   const hits = page.locator('#salesMonthlyHits .ovm-hit')
  72  |   await expect(hits).toHaveCount(12)
  73  |   await hits.first().focus()
  74  |   await page.keyboard.press('ArrowRight')
> 75  |   await expect(hits.nth(1)).toBeFocused()
      |                             ^ Error: expect(locator).toBeFocused() failed
  76  |   await page.keyboard.press('End')
  77  |   await expect(hits.last()).toBeFocused()
  78  |   await expect(hits.nth(5)).toHaveAttribute('aria-label', /^Mar 2026: ₱0/)
  79  |   await expect(hits.nth(6)).toHaveAttribute('aria-label', /^Apr 2026: No record/)
  80  |   await page.locator('#salesMonthlyValues > summary').click()
  81  |   const rows = page.locator('#salesMonthlyTable tbody tr')
  82  |   await expect(rows.nth(5)).toContainText('₱0')
  83  |   await expect(rows.nth(6)).toContainText('No record')
  84  |   await expect(rows.nth(10)).toContainText('−₱2,000,000')
  85  |   await page.locator('#salesMonthlyMeasure button[data-m="margin"]').click()
  86  |   data = await chart(page, 'salesMonthlyChart')
  87  |   expect(data.datasets[0].data[0]).toBe(50)
  88  |   expect(data.datasets[0].data[5]).toBeNull()
  89  |   expect(data.datasets[0].data[6]).toBeNull()
  90  |   expect(data.datasets[0].data[10]).toBeNull()
  91  | })
  92  | 
  93  | test('period changes, yearly return, tab resizing and empty source retain the correct chart', async ({ page }) => {
  94  |   await open(page)
  95  |   await page.evaluate(() => (window as any).setDescriptivePeriod('6'))
  96  |   const filtered = await chart(page, 'salesMonthlyChart')
  97  |   expect(filtered.datasets[0].data).toEqual([null, 12e6, 9e6, 10e6, -2e6, 11e6])
  98  |   await page.locator('[data-sales-output-tab="growth"]').click()
  99  |   await page.locator('[data-sales-output-tab="trend"]').click()
  100 |   await expect(page.locator('#salesMonthlyChart')).toBeVisible()
  101 |   await page.evaluate(() => (window as any).setDescriptiveGranularity('yearly'))
  102 |   await expect(page.locator('#salesMonthlyPerformance')).toHaveCount(0)
  103 |   await expect(page.locator('#revenueDetailChart')).toBeVisible()
  104 |   expect((await chart(page, 'revenueDetailChart')).type).toBe('line')
  105 |   await page.evaluate(() => (window as any).setDescriptiveGranularity('monthly'))
  106 |   expect(await chart(page, 'salesMonthlyChart')).toEqual(filtered)
  107 |   await page.evaluate(() => {
  108 |     const app = window as any
  109 |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized' } }
  110 |     app.setOverviewSectorData({ daily: [], source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
  111 |     app.applyDatasetPatch({ release, monthly: [], year_summary: [] })
  112 |     app.buildCharts()
  113 |   })
  114 |   await expect(page.locator('#salesMonthlyUnavailable')).toBeVisible()
  115 |   await expect(page.locator('#salesMonthlyChartWrap')).toBeHidden()
  116 |   expect((await chart(page, 'salesMonthlyChart')).datasets[0].data.every((v: unknown) => v == null)).toBe(true)
  117 | })
  118 | 
  119 | test('custom daily detail returns to the existing daily chart and monthly restores the shared chart', async ({ page }) => {
  120 |   await open(page)
  121 |   await page.evaluate(() => {
  122 |     const app = window as any
  123 |     app.setCustomDateRange('2026-09-01', '2026-09-30')
  124 |     app.setDescriptivePeriod('custom', false)
  125 |     app.setDescriptiveGranularity('auto')
  126 |   })
  127 |   await expect(page.locator('#salesMonthlyPerformance')).toHaveCount(0)
  128 |   await expect(page.locator('#revenueDetailChart')).toBeVisible()
  129 |   await expect(page.locator('#salesComparisonSubtitle').locator('..').locator('.chart-title')).toHaveText('Daily Net Sales')
  130 |   expect((await chart(page, 'revenueDetailChart')).type).toBe('line')
  131 |   await page.evaluate(() => (window as any).setDescriptiveGranularity('monthly'))
  132 |   await expect(page.locator('#salesMonthlyChart')).toBeVisible()
  133 |   expect((await chart(page, 'salesMonthlyChart')).datasets[0].data).toEqual([11e6])
  134 | })
  135 | 
```