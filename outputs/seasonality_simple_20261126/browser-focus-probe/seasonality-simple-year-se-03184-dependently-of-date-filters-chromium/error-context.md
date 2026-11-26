# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: seasonality-simple.spec.ts >> year selection retains exact signed components and history keeps its gaps independently of date filters
- Location: e2e\seasonality-simple.spec.ts:72:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  locator('#stlComponentDetails canvas')
Expected: visible
Received: hidden
Timeout:  5000ms

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('#stlComponentDetails canvas')
    14 × locator resolved to <canvas role="img" height="280" width="1100" aria-label="Seasonal component (₱); exact values in the component table"></canvas>
       - unexpected value "hidden"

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
  - heading "Seasonality" [level=2]
  - paragraph: Full qualifying history · Independent of date filters
  - paragraph: Approval pending
  - region "When did sales go up or down?":
    - paragraph: Sales and profit
    - heading "When did sales go up or down?" [level=2]
    - group: Exports
  - tablist "Sales analytical outputs":
    - tab "Sales trend"
    - tab "Growth & margin"
    - tab "Seasonality" [selected]
    - tab "Disease & weather"
    - tab "Investigate changes"
    - tab "Territory baseline"
  - tabpanel "Seasonality":
    - heading "Understand the seasonal pattern" [level=2]
    - paragraph: Itemized sales · Contracts excluded · Full fitted history · Independent of date and financial filters
    - status: 80 months analyzed · Jan 2020–Sep 2026. Missing months are not filled.
    - paragraph: Historical estimate · Under review · Not a forecast
    - heading "Underlying monthly sales" [level=3]
    - strong: ₱1.8M
    - paragraph: September 2026 · Latest fitted month
    - text: Smoothed sales direction, without seasonal ups and downs.
    - heading "Largest seasonal lift" [level=3]
    - strong: +₱60K
    - paragraph: December 2023
    - heading "Largest seasonal dip" [level=3]
    - strong: −₱50K
    - paragraph: January 2023
    - heading "How have sales changed over time?" [level=3]
    - paragraph: Recorded sales show the monthly ups and downs. The underlying direction smooths them out.
    - img "Recorded sales and underlying direction over the full fitted history; exact values in Exact values and calculation"
    - heading "How does the monthly pattern affect sales?" [level=3]
    - text: Pattern year
    - combobox "Pattern year":
      - option "2026"
      - option "2025"
      - option "2024"
      - option "2023" [selected]
      - option "2022"
      - option "2021"
      - option "2020"
    - paragraph: 2023 · 11 of 12 months fitted · Estimated effect on net sales (₱)
    - paragraph: Plus (+) means a seasonal lift. Minus (−) means a seasonal dip. These are estimates of past patterns.
    - list "Estimated seasonal effect by calendar month":
      - listitem:
        - text: January
        - strong: −₱50K
      - listitem:
        - text: February
        - strong: No fitted value
      - listitem:
        - text: March
        - strong: −₱30K
      - listitem:
        - text: April
        - strong: −₱20K
      - listitem:
        - text: May
        - strong: −₱10K
      - listitem:
        - text: June
        - strong: ₱0
      - listitem:
        - text: July
        - strong: +₱10K
      - listitem:
        - text: August
        - strong: +₱20K
      - listitem:
        - text: September
        - strong: +₱30K
      - listitem:
        - text: October
        - strong: +₱40K
      - listitem:
        - text: November
        - strong: +₱50K
      - listitem:
        - text: December
        - strong: +₱60K
    - group: Exact values & calculation
    - group: Review unusual months
    - group: Definitions & source notes
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { readFile } from 'node:fs/promises'
  3   | import { mountDashboardHarness } from './helpers/dashboard-harness'
  4   | import type { StlResponse } from '../services/api/stl-panel'
  5   | 
  6   | // Invented reconciled components; no live warehouse values or acceptance implied.
  7   | const fixture: StlResponse = {
  8   |   release: { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy' },
  9   |   parameters: { period: 12, seasonal_window: 13, robust: true, missing_policy: 'no_fill' },
  10  |   candidate: { release_id: 'fixture-stl', table: 'fixture.gold.stl', delta_version: 0, package_sha256: 'fixture-package', records_sha256: 'fixture-rows', monthly_sha256: 'fixture-months' },
  11  |   rows: Array.from({ length: 81 }, (_, index) => {
  12  |     const year = 2020 + Math.floor(index / 12), month = index % 12 + 1
  13  |     const period = `${year}-${String(month).padStart(2, '0')}`
  14  |     const trend = 1_000_000 + index * 10_000
  15  |     const seasonal = year === 2026 ? [100000, 0, -50000, 250000, -200000, 300000, 150000, 10000, 500000][month - 1] : (month - 6) * 10000
  16  |     const residual = index % 10 === 0 ? 20000 : -1000
  17  |     return { period, observed: trend + seasonal + residual, trend, seasonal, residual,
  18  |       segment_start: period < '2023-02' ? '2020-01' : '2023-03', segment_end: period < '2023-02' ? '2023-01' : '2026-09' }
  19  |   }).filter(row => row.period !== '2023-02'),
  20  | }
  21  | async function open(page: Page, width = 1440, data: unknown = fixture, unavailable = false) {
  22  |   await page.setViewportSize({ width, height: 1050 })
  23  |   await page.clock.setFixedTime(new Date('2026-11-26T04:00:00Z'))
  24  |   await mountDashboardHarness(page, { '/api/seasonality/stl': unavailable ? undefined : data })
  25  |   await page.evaluate(() => (window as any).showPage('revenue'))
  26  |   await page.locator('[data-sales-output-tab="seasonality"]').click()
  27  | }
  28  | 
  29  | for (const width of [1440, 824, 390, 320]) {
  30  |   test(`Seasonality is concise, full-width and readable at ${width}px`, async ({ page }, info) => {
  31  |     await open(page, width)
  32  |     await expect(page.locator('#stlStatus')).toContainText('80 months analyzed · Jan 2020–Sep 2026')
  33  |     await expect(page.locator('#descriptiveStlPanel .stl-evidence')).toHaveText('Historical estimate · Under review · Not a forecast')
  34  |     await expect(page.locator('#stlLatestTrend')).toHaveText('₱1.8M')
  35  |     await expect(page.locator('#stlHighValue')).toHaveAttribute('title', '₱500,000')
  36  |     await expect(page.locator('#stlHighMonth')).toHaveText('September 2026')
  37  |     await expect(page.locator('#stlLowValue')).toHaveAttribute('title', '-₱200,000')
  38  |     await expect(page.locator('#stlLowMonth')).toHaveText('May 2026')
  39  |     await expect(page.locator('#stlMonthlyPattern li')).toHaveCount(12)
  40  |     await expect(page.locator('#stlMonthlyPattern [data-state="missing"]')).toHaveCount(3)
  41  |     await expect(page.locator('#stlMonthlyPattern [data-period="2026-02"]')).toHaveAttribute('data-state', 'zero')
  42  |     for (const id of ['#stlResidualDetail', '#stlComponentDetails', '#salesSeasonalityNotes']) await expect(page.locator(id)).not.toHaveAttribute('open')
  43  |     await expect(page.locator('#salesBreakdownDetails')).toBeHidden()
  44  |     await expect(page.locator('#salesSupportingEvidence')).toBeHidden()
  45  |     await expect(page.locator('#salesGrowthFilters')).toBeHidden()
  46  |     const rects = await page.evaluate(() => ['#descriptiveStlPanel', '#stlTrendCard', '#stlPatternCard'].map(selector => {
  47  |       const r = document.querySelector(selector)!.getBoundingClientRect(); return { width: r.width, y: r.y, height: r.height }
  48  |     }))
  49  |     expect(rects[1].width).toBe(rects[0].width); expect(rects[2].width).toBe(rects[0].width)
  50  |     expect(rects[2].y).toBeGreaterThanOrEqual(rects[1].y + rects[1].height)
  51  |     const rows = await page.locator('#stlMonthlyPattern li').evaluateAll(nodes => nodes.map(node => {
  52  |       const r = node.getBoundingClientRect(); return { left: r.left, right: r.right, height: r.height, scroll: node.scrollWidth - node.clientWidth }
  53  |     }))
  54  |     rows.forEach(row => { expect(row.right).toBeLessThanOrEqual(width); expect(row.left).toBeGreaterThanOrEqual(0); expect(row.height).toBeGreaterThanOrEqual(34); expect(row.scroll).toBeLessThanOrEqual(1) })
  55  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  56  |     await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  57  |     await page.screenshot({ path: info.outputPath(`seasonality-${width}.png`), fullPage: true })
  58  |     const year = page.locator('#stlPatternYear')
  59  |     await year.focus(); await year.press('End')
  60  |     await expect(year).toHaveValue('2020'); await expect(year).toBeFocused()
  61  |     await expect(page.locator('#stlPatternScope')).toContainText('2020 · 12 of 12 months fitted')
  62  |     await expect(page.locator('#stlHighMonth')).toHaveText('December 2020')
  63  |     await page.locator('#salesSeasonalityNotes > summary').press('Enter')
  64  |     await expect(page.locator('#salesSupportingEvidence')).toBeVisible()
  65  |     await page.locator('[data-sales-output-tab="growth"]').click()
  66  |     await expect(page.locator('#growthEvidenceMore #salesSupportingEvidence')).toHaveCount(1)
  67  |     await page.locator('[data-sales-output-tab="trend"]').click()
  68  |     await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  69  |   })
  70  | }
  71  | 
  72  | test('year selection retains exact signed components and history keeps its gaps independently of date filters', async ({ page }) => {
  73  |   await open(page)
  74  |   const before = await page.locator('#stlTrendCard canvas').evaluate(canvas => {
  75  |     const chart = (window as any).Chart.getChart(canvas)
  76  |     return { labels: chart.data.labels, data: chart.data.datasets.map((d: any) => d.data), gaps: chart.data.datasets.map((d: any) => d.spanGaps) }
  77  |   })
  78  |   const gap = before.labels.indexOf('2023-02')
  79  |   expect(before.data.map((d: Array<number | null>) => d[gap])).toEqual([null, null]); expect(before.gaps).toEqual([false, false])
  80  |   await page.locator('#stlPatternYear').selectOption('2023')
  81  |   await expect(page.locator('#stlMonthlyPattern [data-period="2023-02"]')).toContainText('No fitted value')
  82  |   for (const row of fixture.rows.filter(row => row.period.startsWith('2023'))) await expect(page.locator(`[data-period="${row.period}"] strong`)).toHaveAttribute('title', row.seasonal.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }))
  83  |   await page.evaluate(() => { const app = window as any; app.setCustomDateRange('2025-01-01', '2025-03-31'); app.setDescriptivePeriod('custom'); app.setDescriptiveGranularity('monthly') })
  84  |   await expect(page.locator('#stlPatternYear')).toHaveValue('2023')
  85  |   expect(await page.locator('#stlTrendCard canvas').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(before.data[0])
  86  |   console.log('BEFORE DETAIL', await page.locator('#stlComponentDetails').evaluate(node => ({open: (node as HTMLDetailsElement).open, summary: node.querySelector('summary')?.outerHTML, active: document.activeElement?.outerHTML.slice(0,200) })))
  87  |   await page.locator('#stlComponentDetails > summary').press('Enter')
  88  |   console.log('COMPONENT VISIBILITY', JSON.stringify(await page.locator('#stlComponentDetails canvas').evaluate(canvas => {
  89  |     const result = []; for (let node: Element | null = canvas; node; node = node.parentElement) { const r = node.getBoundingClientRect(); result.push({ tag: node.tagName, id: node.id, classes: node.className, open: (node as HTMLDetailsElement).open, display: getComputedStyle(node).display, visibility: getComputedStyle(node).visibility, width: r.width, height: r.height }) } return result
  90  |   }), null, 2))
> 91  |   await expect(page.locator('#stlComponentDetails canvas')).toBeVisible()
      |                                                             ^ Error: expect(locator).toBeVisible() failed
  92  |   await page.locator('#stlResidualDetail > summary').press('Enter')
  93  |   await expect(page.locator('#stlResidualDetail canvas')).toBeVisible()
  94  |   const download = page.waitForEvent('download')
  95  |   await page.getByRole('button', { name: 'Export STL components', exact: true }).click()
  96  |   const csv = await readFile((await (await download).path())!, 'utf8')
  97  |   expect(csv.trim().split('\r\n')).toHaveLength(fixture.rows.length + 1)
  98  |   expect(csv).toContain('fixture-stl'); expect(csv).toContain('candidate_not_approved')
  99  |   // CSV retains exact provider components, not the compact display amounts or the selected pattern year.
  100 |   const may = fixture.rows.find(row => row.period === '2026-05')!
  101 |   expect(csv).toContain(`"${may.period}","${may.observed}","${may.trend}","${may.seasonal}","${may.residual}"`)
  102 |   expect(csv).not.toContain('"2023-02"')
  103 | })
  104 | 
  105 | for (const mode of ['unavailable', 'empty', 'invalid']) test(`Seasonality ${mode} shows no substitute pattern or values`, async ({ page }) => {
  106 |   await open(page, 390, mode === 'empty' ? { ...fixture, rows: [] } : { ...fixture, rows: [{ ...fixture.rows[0], seasonal: null }] }, mode === 'unavailable')
  107 |   await expect(page.locator('#descriptiveStlPanel [role="status"]')).toContainText('Seasonal analysis is unavailable')
  108 |   await expect(page.locator('#descriptiveStlPanel canvas')).toHaveCount(0)
  109 |   await expect(page.locator('#stlMonthlyPattern')).toHaveCount(0)
  110 |   await expect(page.locator('#stlLatestTrend')).toHaveCount(0)
  111 | })
  112 | 
```