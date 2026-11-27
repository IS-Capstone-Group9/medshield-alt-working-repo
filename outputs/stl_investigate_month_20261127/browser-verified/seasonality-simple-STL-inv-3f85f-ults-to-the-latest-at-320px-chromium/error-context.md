# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: seasonality-simple.spec.ts >> STL investigation chooses any fitted month and defaults to the latest at 320px
- Location: e2e\seasonality-simple.spec.ts:77:34

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator: getByLabel('Month to investigate', { exact: true })
Expected: "2026-09"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveValue" with timeout 5000ms
  - waiting for getByLabel('Month to investigate', { exact: true })

```

```yaml
- complementary:
  - img "MedShield logo"
  - text: MedShield Pharma Corp.
  - button "Close navigation"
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
  - button "Open navigation":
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
  - group "Sales scope"
  - tablist "Sales analytical outputs":
    - tab "Sales trend"
    - tab "Growth & margin"
    - tab "Seasonality" [selected]
    - tab "Disease & weather"
    - tab "Investigate changes"
    - tab "Territory baseline"
  - tabpanel "Seasonality":
    - heading "Understand the ups and downs in sales" [level=2]
    - paragraph: Itemized sales · Contracts excluded · Full qualifying history · Independent of date and financial filters
    - status: 80 months analyzed · Jan 2020–Sep 2026. Missing months are not filled.
    - paragraph: Historical estimate · Under review · Not a forecast
    - paragraph: "Recorded sales are split into three parts: the long-term direction, a repeating seasonal pattern, and the remaining difference. Together, they add back to recorded sales."
    - region "See how the three parts add up for one recorded month":
      - heading "See how the parts add up" [level=3]
      - text: Explain a month
      - combobox "Explain a month":
        - option "January 2020"
        - option "February 2020"
        - option "March 2020"
        - option "April 2020"
        - option "May 2020"
        - option "June 2020"
        - option "July 2020"
        - option "August 2020"
        - option "September 2020"
        - option "October 2020"
        - option "November 2020"
        - option "December 2020"
        - option "January 2021"
        - option "February 2021"
        - option "March 2021"
        - option "April 2021"
        - option "May 2021"
        - option "June 2021"
        - option "July 2021"
        - option "August 2021"
        - option "September 2021"
        - option "October 2021"
        - option "November 2021"
        - option "December 2021"
        - option "January 2022"
        - option "February 2022"
        - option "March 2022"
        - option "April 2022"
        - option "May 2022"
        - option "June 2022"
        - option "July 2022"
        - option "August 2022"
        - option "September 2022"
        - option "October 2022"
        - option "November 2022"
        - option "December 2022"
        - option "January 2023"
        - option "March 2023"
        - option "April 2023"
        - option "May 2023"
        - option "June 2023"
        - option "July 2023"
        - option "August 2023"
        - option "September 2023"
        - option "October 2023"
        - option "November 2023"
        - option "December 2023"
        - option "January 2024"
        - option "February 2024"
        - option "March 2024"
        - option "April 2024"
        - option "May 2024"
        - option "June 2024"
        - option "July 2024"
        - option "August 2024"
        - option "September 2024"
        - option "October 2024"
        - option "November 2024"
        - option "December 2024"
        - option "January 2025"
        - option "February 2025"
        - option "March 2025"
        - option "April 2025"
        - option "May 2025"
        - option "June 2025"
        - option "July 2025"
        - option "August 2025"
        - option "September 2025"
        - option "October 2025"
        - option "November 2025"
        - option "December 2025"
        - option "January 2026"
        - option "February 2026"
        - option "March 2026"
        - option "April 2026"
        - option "May 2026"
        - option "June 2026"
        - option "July 2026"
        - option "August 2026"
        - option "September 2026" [selected]
      - heading "Long-term direction" [level=4]
      - strong: ₱1.8M
      - text: +
      - heading "Repeating pattern" [level=4]
      - strong: ₱500K
      - text: +
      - heading "Remaining difference" [level=4]
      - strong: ₱20K
      - text: =
      - heading "Recorded sales" [level=4]
      - strong: ₱2.32M
      - paragraph: A minus sign means subtract that part. Figures are rounded for display; exact amounts are available below. This example does not change the full-history charts.
    - heading "1. Long-term sales direction" [level=3]
    - paragraph: The gray line shows recorded monthly sales. The blue line smooths the ups and downs to show the longer-term direction.
    - img "Recorded sales and long-term direction over the full qualifying history; exact values in Exact values and calculation"
    - heading "2. Repeating seasonal pattern" [level=3]
    - paragraph: The repeating part estimated from past sales, after allowing for the long-term direction.
    - text: "Above ₱0: adds to the long-term direction Below ₱0: subtracts from it"
    - paragraph: These amounts are one part of sales, not monthly sales totals or changes from last year.
    - img "Seasonal component (₱) over the full qualifying history; zero means no contribution; exact values in the component table"
    - paragraph: Full qualifying history · Select a month in the example above to see its exact parts.
    - heading "3. Remaining differences" [level=3]
    - paragraph: What is left after the long-term direction and repeating pattern are removed from recorded sales. This is also called the residual.
    - paragraph: "Above ₱0: recorded sales were higher than those two parts combined. Below ₱0: they were lower."
    - paragraph: "Largest unusual difference: ₱12M in October 2021. Review that month’s records; this difference alone does not prove a cause or an error."
    - text: Month to investigate
    - combobox "Month to investigate":
      - option "January 2020"
      - option "February 2020"
      - option "March 2020"
      - option "April 2020"
      - option "May 2020"
      - option "June 2020"
      - option "July 2020"
      - option "August 2020"
      - option "September 2020"
      - option "October 2020"
      - option "November 2020"
      - option "December 2020"
      - option "January 2021"
      - option "February 2021"
      - option "March 2021"
      - option "April 2021"
      - option "May 2021"
      - option "June 2021"
      - option "July 2021"
      - option "August 2021"
      - option "September 2021"
      - option "October 2021"
      - option "November 2021"
      - option "December 2021"
      - option "January 2022"
      - option "February 2022"
      - option "March 2022"
      - option "April 2022"
      - option "May 2022"
      - option "June 2022"
      - option "July 2022"
      - option "August 2022"
      - option "September 2022"
      - option "October 2022"
      - option "November 2022"
      - option "December 2022"
      - option "January 2023"
      - option "March 2023"
      - option "April 2023"
      - option "May 2023"
      - option "June 2023"
      - option "July 2023"
      - option "August 2023"
      - option "September 2023"
      - option "October 2023"
      - option "November 2023"
      - option "December 2023"
      - option "January 2024"
      - option "February 2024"
      - option "March 2024"
      - option "April 2024"
      - option "May 2024"
      - option "June 2024"
      - option "July 2024"
      - option "August 2024"
      - option "September 2024"
      - option "October 2024"
      - option "November 2024"
      - option "December 2024"
      - option "January 2025"
      - option "February 2025"
      - option "March 2025"
      - option "April 2025"
      - option "May 2025"
      - option "June 2025"
      - option "July 2025"
      - option "August 2025"
      - option "September 2025"
      - option "October 2025"
      - option "November 2025"
      - option "December 2025"
      - option "January 2026"
      - option "February 2026"
      - option "March 2026"
      - option "April 2026"
      - option "May 2026"
      - option "June 2026"
      - option "July 2026"
      - option "August 2026"
      - option "September 2026" [selected]
    - button "Investigate 2026-09"
    - paragraph: "Latest analyzed month: September 2026. Choose any analyzed month to review its sales records."
    - group: See unusual differences over time
    - group: Exact values & calculation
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
  23  |   await page.clock.setFixedTime(new Date('2026-11-27T04:00:00Z'))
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
  34  |     await expect(page.locator('#stlReadingGuide')).toContainText('Together, they add back to recorded sales')
  35  |     await expect(page.locator('#stlMonthExample [data-stl-part="trend"]')).toHaveText('₱1.8M')
  36  |     await expect(page.locator('#stlMonthExample [data-stl-part="observed"]')).toHaveAttribute('title', '₱2,320,000.00')
  37  |     await expect(page.locator('#stlPatternYear')).toHaveCount(0)
  38  |     await expect(page.locator('#stlMonthlyPattern')).toHaveCount(0)
  39  |     await expect(page.locator('#stlTrendChart')).toBeVisible()
  40  |     await expect(page.locator('#stlSeasonalChart')).toBeVisible()
  41  |     await expect(page.locator('#stlPatternCard')).toContainText('not monthly sales totals or changes from last year')
  42  |     await expect(page.locator('#stlUnusualCard')).toContainText('does not prove a cause or an error')
  43  |     for (const id of ['#stlResidualDetail', '#stlComponentDetails', '#salesSeasonalityNotes']) await expect(page.locator(id)).not.toHaveAttribute('open')
  44  |     await expect(page.locator('#salesBreakdownDetails')).toBeHidden()
  45  |     await expect(page.locator('#salesSupportingEvidence')).toBeHidden()
  46  |     await expect(page.locator('#salesGrowthFilters')).toBeHidden()
  47  |     const rects = await page.evaluate(() => ['#descriptiveStlPanel', '#stlMonthExample', '#stlTrendCard', '#stlPatternCard', '#stlUnusualCard'].map(selector => {
  48  |       const r = document.querySelector(selector)!.getBoundingClientRect(); return { width: r.width, y: r.y, height: r.height }
  49  |     }))
  50  |     rects.slice(1).forEach((rect, index) => {
  51  |       expect(rect.width).toBe(rects[0].width)
  52  |       if (index) expect(rect.y).toBeGreaterThanOrEqual(rects[index].y + rects[index].height)
  53  |     })
  54  |     const plot = await page.locator('#stlSeasonalChart').evaluate(canvas => {
  55  |       const chart = (window as any).Chart.getChart(canvas)
  56  |       return { labels: chart.data.labels, data: chart.data.datasets[0].data }
  57  |     })
  58  |     expect(plot.labels).toHaveLength(81); expect(plot.labels[0]).toBe('2020-01'); expect(plot.labels.at(-1)).toBe('2026-09')
  59  |     expect(plot.data[plot.labels.indexOf('2023-02')]).toBeNull()
  60  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  61  |     await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  62  |     await page.screenshot({ path: info.outputPath(`seasonality-${width}.png`), fullPage: true })
  63  |     const month = page.locator('#stlExampleMonth')
  64  |     await month.focus(); await month.press('Home')
  65  |     await expect(month).toHaveValue('2020-01'); await expect(month).toBeFocused()
  66  |     await expect(page.locator('[data-stl-part="trend"]')).toHaveAttribute('title', '₱1,000,000.00')
  67  |     expect(await page.locator('#stlSeasonalChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(plot.data)
  68  |     await page.locator('#salesSeasonalityNotes > summary').press('Enter')
  69  |     await expect(page.locator('#salesSupportingEvidence')).toBeVisible()
  70  |     await page.locator('[data-sales-output-tab="growth"]').click()
  71  |     await expect(page.locator('#growthEvidenceMore #salesSupportingEvidence')).toHaveCount(1)
  72  |     await page.locator('[data-sales-output-tab="trend"]').click()
  73  |     await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  74  |   })
  75  | }
  76  | 
  77  | for (const width of [1440, 320]) test(`STL investigation chooses any fitted month and defaults to the latest at ${width}px`, async ({ page }, info) => {
  78  |   const data = { ...fixture, rows: fixture.rows.map(row => row.period === '2021-10' ? { ...row, residual: 12_000_000, observed: row.trend + row.seasonal + 12_000_000 } : row) }
  79  |   await open(page, width, data)
  80  |   await page.evaluate(() => {
  81  |     (window as any).__stlInvestigations = []
  82  |     window.addEventListener('medshield:diagnostic-open', event => (window as any).__stlInvestigations.push((event as CustomEvent).detail))
  83  |   })
  84  |   const select = page.getByLabel('Month to investigate', { exact: true })
> 85  |   await expect(select).toHaveValue('2026-09')
      |                        ^ Error: expect(locator).toHaveValue(expected) failed
  86  |   await expect(page.locator('#stlUnusualCard > .analytical-finding')).toContainText('October 2021')
  87  |   await expect(page.getByRole('button', { name: 'Investigate 2026-09', exact: true })).toBeVisible()
  88  |   for (const missing of ['2023-02', '2026-10', '2026-11']) await expect(select.locator(`option[value="${missing}"]`)).toHaveCount(0)
  89  |   await select.focus(); await select.press('Home')
  90  |   await expect(select).toHaveValue('2020-01')
  91  |   await expect(page.locator('#stlExampleMonth')).toHaveValue('2020-01')
  92  |   await page.locator('#stlExampleMonth').selectOption('2026-08')
  93  |   await expect(select).toHaveValue('2026-08')
  94  |   for (const [period, end] of [['2026-09', '30'], ['2021-10', '31'], ['2024-02', '29']]) {
  95  |     await select.selectOption(period)
  96  |     await expect(page.locator('#stlExampleMonth')).toHaveValue(period)
  97  |     await page.getByRole('button', { name: 'Investigate ' + period, exact: true }).click()
  98  |     expect(await page.evaluate(() => (window as any).__stlInvestigations.at(-1))).toEqual({
  99  |       start_date: period + '-01', end_date: period + '-' + end, label: 'STL residual period ' + period, expected_release: data.release,
  100 |     })
  101 |     await page.locator('[data-sales-output-tab="seasonality"]').click()
  102 |   }
  103 |   await expect(page.locator('#stlUnusualCard > .analytical-finding')).toContainText('October 2021')
  104 |   await expect(page.locator('#stlResidualDetail')).not.toHaveAttribute('open')
  105 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  106 |   await page.locator('#stlUnusualCard').screenshot({ path: info.outputPath(`investigation-${width}.png`) })
  107 | })
  108 | 
  109 | test('a source-month example preserves every supplied component and all-history charts/CSV stay independent of date filters', async ({ page }) => {
  110 |   await open(page)
  111 |   const before = await page.locator('#stlTrendCard canvas').evaluate(canvas => {
  112 |     const chart = (window as any).Chart.getChart(canvas)
  113 |     return { labels: chart.data.labels, data: chart.data.datasets.map((d: any) => d.data), gaps: chart.data.datasets.map((d: any) => d.spanGaps) }
  114 |   })
  115 |   const gap = before.labels.indexOf('2023-02')
  116 |   expect(before.data.map((d: Array<number | null>) => d[gap])).toEqual([null, null]); expect(before.gaps).toEqual([false, false])
  117 |   // Independently look up the supplied row at every plotted date; no averaging, new fit or truncation.
  118 |   const expected = (key: 'observed' | 'trend' | 'seasonal' | 'residual') => before.labels.map((period: string) => fixture.rows.find(row => row.period === period)?.[key] ?? null)
  119 |   expect(before.data).toEqual([expected('observed'), expected('trend')])
  120 |   for (const key of ['seasonal', 'residual'] as const) expect(await page.locator(key === 'seasonal' ? '#stlSeasonalChart' : '#stlResidualChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(expected(key))
  121 |   await expect(page.locator('#stlExampleMonth option[value="2023-02"]')).toHaveCount(0)
  122 |   for (const row of fixture.rows.filter(row => row.period.startsWith('2026'))) {
  123 |     await page.locator('#stlExampleMonth').selectOption(row.period)
  124 |     for (const key of ['trend', 'seasonal', 'residual', 'observed'] as const) await expect(page.locator(`[data-stl-part="${key}"]`)).toHaveAttribute('title', row[key].toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 }))
  125 |   }
  126 |   await page.evaluate(async () => { const app = window as any; app.setCustomDateRange('2025-01-01', '2025-03-31'); app.setDescriptivePeriod('custom', false); app.setDescriptiveGranularity('monthly'); await new Promise(requestAnimationFrame) })
  127 |   await expect(page.locator('#stlExampleMonth')).toHaveValue('2026-09')
  128 |   expect(await page.locator('#stlTrendCard canvas').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(before.data[0])
  129 |   await page.locator('#stlComponentDetails > summary').focus()
  130 |   await expect(page.locator('#stlComponentDetails > summary')).toBeFocused()
  131 |   await page.locator('#stlComponentDetails > summary').press('Enter')
  132 |   await expect(page.locator('#stlComponentDetails')).toHaveJSProperty('open', true)
  133 |   await page.locator('#stlResidualDetail > summary').press('Enter')
  134 |   await expect(page.locator('#stlResidualDetail canvas')).toBeVisible()
  135 |   const download = page.waitForEvent('download')
  136 |   await page.getByRole('button', { name: 'Export STL components', exact: true }).click()
  137 |   const csv = await readFile((await (await download).path())!, 'utf8')
  138 |   expect(csv.trim().split('\r\n')).toHaveLength(fixture.rows.length + 1)
  139 |   expect(csv).toContain('fixture-stl'); expect(csv).toContain('candidate_not_approved')
  140 |   // CSV retains exact provider components, not the compact display amounts or the selected pattern year.
  141 |   const may = fixture.rows.find(row => row.period === '2026-05')!
  142 |   expect(csv).toContain(`"${may.period}","${may.observed}","${may.trend}","${may.seasonal}","${may.residual}"`)
  143 |   expect(csv).not.toContain('"2023-02"')
  144 | })
  145 | 
  146 | for (const mode of ['unavailable', 'empty', 'invalid']) test(`Seasonality ${mode} shows no substitute pattern or values`, async ({ page }) => {
  147 |   await open(page, 390, mode === 'empty' ? { ...fixture, rows: [] } : { ...fixture, rows: [{ ...fixture.rows[0], seasonal: null }] }, mode === 'unavailable')
  148 |   await expect(page.locator('#descriptiveStlPanel [role="status"]')).toContainText('Seasonal analysis is unavailable')
  149 |   await expect(page.locator('#descriptiveStlPanel canvas')).toHaveCount(0)
  150 |   await expect(page.locator('#stlMonthExample')).toHaveCount(0)
  151 | })
  152 | 
  153 | for (const values of [[0, 0], [10, 20], [-5, -10]]) test(`source-month explanation preserves the sign and zero in ${values.join(', ')}`, async ({ page }) => {
  154 |   const rows = values.map((seasonal, index) => ({ period: `2025-0${index + 1}`, observed: 100 + seasonal, trend: 100, seasonal, residual: 0, segment_start: '2025-01', segment_end: '2025-02' }))
  155 |   await open(page, 390, { ...fixture, rows })
  156 |   await expect(page.locator('[data-stl-part="seasonal"]')).toHaveText(values[1] === 0 ? '₱0' : values[1] < 0 ? '₱10' : '₱20')
  157 |   await expect(page.locator('[data-stl-operator="seasonal"]')).toHaveText(values[1] < 0 ? '−' : '+')
  158 |   expect(await page.locator('#stlSeasonalChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(values)
  159 |   await expect(page.locator('#stlExampleMonth option')).toHaveCount(2)
  160 | })
  161 | 
  162 | test('the displayed parts reconstruct a hand-worked recorded sale; seasonal plot selection only changes the example', async ({ page }) => {
  163 |   // 100 + 20 - 5 = 115, and 80 - 10 + 0 = 70. Components are not averaged or re-estimated.
  164 |   const rows = [
  165 |     { period: '2025-01', observed: 115, trend: 100, seasonal: 20, residual: -5, segment_start: '2025-01', segment_end: '2025-03' },
  166 |     { period: '2025-02', observed: 70, trend: 80, seasonal: -10, residual: 0, segment_start: '2025-01', segment_end: '2025-03' },
  167 |     { period: '2025-03', observed: 127, trend: 120, seasonal: 5, residual: 2, segment_start: '2025-01', segment_end: '2025-03' },
  168 |   ]
  169 |   await open(page, 1440, { ...fixture, rows })
  170 |   await page.locator('#stlExampleMonth').selectOption('2025-01')
  171 |   await expect(page.locator('.stl-equation strong')).toHaveText(['₱100', '₱20', '₱5', '₱115'])
  172 |   await expect(page.locator('.stl-equation > span')).toHaveText(['+', '−', '='])
  173 |   await page.locator('#stlSeasonalChart').scrollIntoViewIfNeeded()
  174 |   const point = await page.locator('#stlSeasonalChart').evaluate(canvas => {
  175 |     const chart = (window as any).Chart.getChart(canvas)
  176 |     return { x: chart.scales.x.getPixelForValue(1), y: (chart.chartArea.top + chart.chartArea.bottom) / 2 }
  177 |   })
  178 |   await page.locator('#stlSeasonalChart').click({ position: point })
  179 |   await expect(page.locator('#stlExampleMonth')).toHaveValue('2025-02')
  180 |   await expect(page.locator('#stlInvestigationMonth')).toHaveValue('2025-02')
  181 |   await expect(page.getByRole('button', { name: 'Investigate 2025-02', exact: true })).toBeVisible()
  182 |   await expect(page.locator('.stl-equation strong')).toHaveText(['₱80', '₱10', '₱0', '₱70'])
  183 |   await expect(page.locator('.stl-equation > span')).toHaveText(['−', '+', '='])
  184 |   expect(await page.locator('#stlSeasonalChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual([20, -10, 5])
  185 | })
```