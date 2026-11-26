# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-analysis-readability.spec.ts >> territory baseline shows its chart immediately and keeps exact values and caveats in Details
- Location: e2e\sales-analysis-readability.spec.ts:69:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  locator('#so1MonthlyChart')
Expected: visible
Received: hidden
Timeout:  5000ms

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('#so1MonthlyChart')
    14 × locator resolved to <canvas role="img" id="so1MonthlyChart" aria-label="Recorded monthly sales and primary historical trend; exact values in the monthly table"></canvas>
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
  - heading "Sales diagnostics · Territory baseline" [level=2]
  - paragraph: All buyers · All available history · Separate area and year controls
  - paragraph: Approval pending
  - button "Filters"
  - region "When did sales go up or down?":
    - paragraph: Sales and profit
    - heading "When did sales go up or down?" [level=2]
    - group: Exports
  - tablist "Sales analytical outputs":
    - tab "Sales Trend"
    - tab "Growth"
    - tab "Quantities"
    - tab "Seasonality"
    - tab "Disease & weather"
    - tab "Change investigation"
    - tab "Territory baseline" [selected]
  - tabpanel "Territory baseline":
    - region "Delivery area sales comparison":
      - heading "Delivery area sales" [level=2]
      - paragraph: Recorded deliveries · PHP · All buyers. These controls are independent of Analysis filters. Financial publication remains unapproved; PHP sales are not medicine-unit demand.
      - text: Delivery area
      - combobox "Delivery area" [disabled]:
        - option "QUEZON" [selected]
        - option "BATANGAS"
        - option "CAVITE"
        - option "LOWER CAVITE"
        - option "LAGUNA"
        - option "MARINDUQUE"
        - option "ALBAY"
        - option "CAM NORTE"
        - option "CAM SUR"
        - option "Cavite province (Cavite + Lower Cavite)"
      - text: Compare with
      - combobox "Compare with" [disabled]:
        - option "QUEZON"
        - option "BATANGAS" [selected]
        - option "CAVITE"
        - option "LOWER CAVITE"
        - option "LAGUNA"
        - option "MARINDUQUE"
        - option "ALBAY"
        - option "CAM NORTE"
        - option "CAM SUR"
        - option "Cavite province (Cavite + Lower Cavite)"
      - text: Year
      - combobox "Year" [disabled]
      - text: Base year
      - combobox "Base year" [disabled]
      - text: Through month
      - combobox "Through month" [disabled]:
        - option "01"
        - option "02"
        - option "03"
        - option "04"
        - option "05"
        - option "06"
        - option "07"
        - option "08"
        - option "09" [selected]
        - option "10"
        - option "11"
        - option "12"
      - button "Reload areas"
      - button "Export area monthly CSV" [disabled]
      - status: Delivery area source unavailable. Reload to retry; no substitute values were used.
      - paragraph
      - group: Details
    - group: Optional regional summary and historical regional experiments
    - heading "Company and recorded-area history" [level=2]
    - paragraph: Recorded monthly sales are the main result. Geographic source labels retain their review limits; channel sales are not assigned to guessed locations.
    - text: Recorded area label / company
    - combobox "Recorded area label / company":
      - option "Company · all recorded areas" [selected]
    - text: Year
    - combobox "Year":
      - option "All available history" [selected]
    - button "Reload source"
    - button "Export monthly baseline" [disabled]
    - status: Territory diagnostics are unavailable from Databricks for this source. No offline or substitute values were used.
    - region "Regional decision board":
      - heading "Regional decision board" [level=2]
      - paragraph: Three confirmed delivery regions · Recorded sales · All buyers. Analysis filters do not apply here.
      - paragraph: Product sales priorities rank positive signed net sales over matched regional months. Names remain separate source labels; this is not clinical urgency or stock need. Missing product periods remain unavailable, not zero demand.
      - paragraph:
        - strong: Official live bulletin unavailable.
        - text: No verified official alert feed is connected. Historical observations and provider proxies do not supply an official warning.
      - button "Load regional decision board"
      - button "Export decision board" [disabled]
      - status: Regional decision board unavailable. Reload to retry; no substitute or previous values are shown.
      - paragraph
      - table "Regional domain status, findings and source"
      - paragraph
  - group: How these metrics are calculated
  - group:
    - text: Observed Derived
    - strong: "Profit basis:"
    - text: Gross profit excludes operating costs. Sales changes show where to investigate. Help
  - group: About this sales view
  - group: Sales and order breakdowns
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test'
  2   | import { mountDashboardHarness } from './helpers/dashboard-harness'
  3   | import { readFile } from 'node:fs/promises'
  4   | import type { So1Response } from '../services/api/so1-types'
  5   | 
  6   | // Synthetic responses validate presentation and displayed-value agreement, never live source acceptance.
  7   | for (const width of [1440, 1024, 390]) {
  8   |   test(`Sales tabs use the shared frame without overflow at ${width}px`, async ({ page }, info) => {
  9   |     await page.setViewportSize({ width, height: 1000 })
  10  |     await mountDashboardHarness(page)
  11  |     await page.evaluate(() => (window as any).showPage('revenue'))
  12  |     for (const tab of ['trend', 'growth', 'quantities', 'seasonality', 'external', 'diagnostics', 'so1']) {
  13  |       await page.locator(`[data-sales-output-tab="${tab}"]`).click()
  14  |       const panel = page.locator(`[data-sales-output-panel="${tab}"]`)
  15  |       await expect(panel).toBeVisible()
  16  |       await expect(page.locator('#salesGrowthHeader')).toBeVisible()
  17  |       await expect(page.locator('#salesGrowthExports summary').first()).toHaveText('Exports')
  18  |       const bounds = await panel.boundingBox()
  19  |       expect(bounds!.x).toBeGreaterThanOrEqual(15)
  20  |       expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width - 15)
  21  |       await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  22  |       if (tab === 'so1') {
  23  |         await expect(panel.locator('#so1Status')).toBeVisible()
  24  |         await expect(panel.locator('#so1Area')).toBeVisible()
  25  |       }
  26  |       if (tab === 'external') await expect(page.locator('#salesGrowthScope')).toContainText('Separate study controls')
  27  |       if (tab === 'seasonality') await expect(page.locator('#salesGrowthScope')).toContainText('Independent of date filters')
  28  |       await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  29  |       await page.screenshot({ path: info.outputPath(`${tab}-${width}.png`), fullPage: true })
  30  |     }
  31  |   })
  32  | }
  33  | 
  34  | test('selected intervals immediately update charts, findings and exact values inside Details', async ({ page }) => {
  35  |   await mountDashboardHarness(page)
  36  |   await page.evaluate(() => (window as any).showPage('revenue'))
  37  |   for (const interval of ['yearly', 'monthly']) {
  38  |     await page.evaluate(value => (window as any).setDescriptiveGranularity(value), interval)
  39  |     await expect(page.locator('#revenueDetailChart')).toBeVisible()
  40  |     await expect(page.locator('#salesTrendReading')).not.toBeEmpty()
  41  |     await expect(page.locator('#salesTrendValues')).toBeHidden()
  42  |     const details = page.locator('#revenueDetailChart').locator('..').locator('..').locator(':scope > .sales-card-details')
  43  |     await details.locator(':scope > summary').click()
  44  |     await page.locator('#salesTrendValues').locator('..').locator('..').locator(':scope > summary').click()
  45  |     const values = await page.evaluate(() => {
  46  |       const chart = (window as any).Chart.getChart('revenueDetailChart')
  47  |       return { series: chart.data.datasets.filter((set: any) => !set.hidden).map((set: any) => set.data),
  48  |         table: [...document.querySelectorAll('#salesTrendValues tbody tr')].map(row => [...row.querySelectorAll('td')].slice(1).map(cell => cell.textContent)) }
  49  |     })
  50  |     expect(values.table.length).toBe(values.series[0].length)
  51  |     values.table.forEach((row, index) => row.forEach((text, series) => {
  52  |       const expected = values.series[series][index]
  53  |       if (expected == null) expect(text).toBe('Unavailable')
  54  |       else expect(Number(text!.replace(/[^\d.-]/g, ''))).toBeCloseTo(expected, 2)
  55  |     }))
  56  |     await details.locator(':scope > summary').click()
  57  |   }
  58  |   await page.locator('[data-sales-output-tab="growth"]').click()
  59  |   await expect(page.locator('#growthChart')).toBeVisible()
  60  |   await expect(page.locator('#marginChart')).toBeVisible()
  61  |   await expect(page.locator('#salesGrowthFinding')).not.toBeEmpty()
  62  |   await expect(page.locator('#salesMarginFinding')).not.toBeEmpty()
  63  |   await expect(page.locator('#salesMarginValues')).toBeHidden()
  64  |   await page.locator('#salesMarginDetails > .sales-card-details > summary').click()
  65  |   await page.locator('#salesMarginValues').locator('..').locator('..').locator(':scope > summary').click()
  66  |   await expect(page.locator('#salesMarginValues')).toBeVisible()
  67  | })
  68  | 
  69  | test('territory baseline shows its chart immediately and keeps exact values and caveats in Details', async ({ page }) => {
  70  |   const baseline: So1Response = {
  71  |     schema_version: 'medshield.so1.view.v1', checksum: 'synthetic-checksum', source_sha256: 'synthetic-source',
  72  |     scope: { area: 'COMPANY', year: 'all', buyer_scope: 'All', independent_of_topbar: true, start: '2025-01', end: '2025-03' },
  73  |     options: { years: ['2025'], areas: [{ area: 'COMPANY', mapping: null }] },
  74  |     release: { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy' },
  75  |     source: { system_of_record: 'databricks', table: 'synthetic', version: 0, source_reconciled: false },
  76  |     months: [100, null, -20].map((revenue, index) => ({ period: `2025-0${index + 1}`, revenue, records: 1, eligible_records: revenue === null ? 0 : 1, adjusted_records: 0 })),
  77  |     components: [], comparisons: [], yoy: [], mapping: null, daily_months: [], limits: ['Synthetic evidence only.'],
  78  |     interpretation: 'No geographic or model approval.', candidate_status: 'candidate',
  79  |     protocol: { daily_period: 7, monthly_period: 12, hypothetical_blank_day_sales_fraction: '0.10' },
  80  |   }
  81  |   await mountDashboardHarness(page, { '/api/sales/so1': baseline })
  82  |   await page.evaluate(() => (window as any).showPage('revenue'))
  83  |   await page.locator('[data-sales-output-tab="so1"]').click()
> 84  |   await expect(page.locator('#so1MonthlyChart')).toBeVisible()
      |                                                  ^ Error: expect(locator).toBeVisible() failed
  85  |   expect(await page.evaluate(() => (window as any).Chart.getChart('so1MonthlyChart').data.datasets[0].data)).toEqual([100, null, -20])
  86  |   await expect(page.locator('#so1MonthlyTable')).toBeHidden()
  87  |   await page.locator('#so1SupportingDetails > summary').click()
  88  |   await expect(page.locator('#so1MonthlyTable')).toBeVisible()
  89  |   await expect(page.locator('#so1MonthlyTable tbody tr').nth(1)).toContainText('Unavailable')
  90  |   const download = page.waitForEvent('download')
  91  |   await page.locator('#so1Export').click()
  92  |   const csv = await readFile((await (await download).path())!, 'utf8')
  93  |   expect(csv).toContain('synthetic-checksum')
  94  |   expect(csv).toContain('2025-03')
  95  | })
  96  | 
  97  | test('seasonal charts retain their components while method and source notes stay in Details', async ({ page }) => {
  98  |   const rows = Array.from({ length: 36 }, (_, index) => ({
  99  |     period: `${2023 + Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2, '0')}`,
  100 |     observed: 100 + index, trend: 99 + index, seasonal: 2, residual: -1, segment_start: '2023-01', segment_end: '2025-12',
  101 |   }))
  102 |   await mountDashboardHarness(page, { '/api/seasonality/stl': {
  103 |     release: { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy' },
  104 |     parameters: { period: 12, seasonal_window: 13, robust: true, missing_policy: 'no_fill' }, rows,
  105 |   } })
  106 |   await page.evaluate(() => (window as any).showPage('revenue'))
  107 |   await page.locator('[data-sales-output-tab="seasonality"]').click()
  108 |   const panel = page.locator('#descriptiveStlPanel')
  109 |   await expect(panel.locator('.stl-trend-wrap canvas')).toBeVisible()
  110 |   await expect(panel.locator('> .analytical-finding')).toHaveCount(2)
  111 |   await expect(panel.locator('.sales-card-details')).not.toHaveAttribute('open')
  112 |   await panel.locator('.sales-card-details > summary').click()
  113 |   await expect(panel).toContainText('no change across a break is inferred')
  114 |   await expect(panel).toContainText('does not establish disease causality')
  115 | })
  116 | 
```