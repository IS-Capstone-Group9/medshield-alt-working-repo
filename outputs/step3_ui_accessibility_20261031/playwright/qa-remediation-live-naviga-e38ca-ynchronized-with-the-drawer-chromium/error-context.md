# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: qa-remediation-live.spec.ts >> navigation stays named, keyboard usable and synchronized with the drawer
- Location: e2e\qa-remediation-live.spec.ts:18:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('body')
Expected: "collapsed"
Received: "hidden"
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" with timeout 5000ms
  - waiting for locator('body')
    13 × locator resolved to <body class="nav-hidden" data-nav-state="hidden">…</body>
       - unexpected value "hidden"

```

```yaml
- alert
- complementary:
  - img "MedShield logo"
  - text: MedShield Pharma Corp.
  - navigation
  - group "Signed-in MedShield account": Workspace access Admin admin@medshield.com
  - button "Open help"
  - button "Log Out"
  - text: v2.5 Enterprise Decision Support
- main:
  - button "Open navigation"
  - text: Recorded sales overview Sales, profit and coverage Exclude Contracts · 2017–2026 · Approval pending
  - group: Source details
  - heading "Recorded sales overview" [level=1]
  - region "Analysis filters"
  - text: "Financial scope: Exclude Contracts"
  - button "Investigate recorded sales for selected dates"
  - complementary "Evidence and publication status"
  - text: Itemized net sales ₱638,015,352 Gross profit ₱334,666,272 Latest-year sales growth +117.4% Sales record coverage 107/117 Sales performance DATABRICKS GOLD · CANDIDATE All Time · 2017–2026 YTD · Yearly Yearly Detail Show
  - combobox "Show"
  - article "All sectors"
  - group: How to read this graph
  - group: Data coverage and comparison notes
  - heading "Itemized sales · Which sector contributed most to the 2026 change?" [level=2]
  - status: All · selected detail; table includes All sectors · 2026-01-01 – 2026-09-30 vs 2025-01-01 – 2025-09-30 · 9/9 matched recorded months. Candidate; mapping review pending.
  - paragraph: "The largest sector change was Government: +₱48.09M. Named-sector increases and decreases are shown below."
  - text: NET SALES CHANGE · ALL SECTORS
  - strong: +₱75.7M
  - text: ₱64,499,873.14 → ₱140,199,402.67
  - heading "What added to or reduced the change?" [level=3]
  - paragraph: "Left of zero: decrease · Right of zero: increase. Select a sector to investigate."
  - group "Sector contributions to net sales change, in Philippine pesos"
  - paragraph: Shares use the signed net change, so they can exceed 100% or be negative when sectors offset one another. No eligible records means accounting absence, not zero demand.
  - group: View sales, margins and source details
  - button "Export contribution CSV"
  - group: How this comparison works
  - region "Observed sales patterns and coverage"
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { writeFile } from 'node:fs/promises'
  3   | import { signInToReadyDashboard } from './helpers/dashboard'
  4   | 
  5   | test.use({ trace: 'off', video: 'off', screenshot: 'off' })
  6   | 
  7   | async function navigate(page: Page, name: string) {
  8   |   const nav = page.locator(`[data-dashboard-page="${name}"]`)
  9   |   const box = await nav.boundingBox()
  10  |   // The drawer's opening animation can still put a named button off screen.
  11  |   // Its accessible state prevents a second toggle while it is already opening.
  12  |   const toggle = page.locator('.nav-toggle')
  13  |   if ((!box || box.x < 0) && await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click()
  14  |   await nav.click()
  15  |   await expect(page.locator(`#page-${name}`)).toHaveClass(/active/)
  16  | }
  17  | 
  18  | test('navigation stays named, keyboard usable and synchronized with the drawer', async ({ page }) => {
  19  |   test.setTimeout(180000)
  20  |   await page.setViewportSize({ width: 1440, height: 900 })
  21  |   await signInToReadyDashboard(page)
  22  |   const names = ['Overview', 'Sales Diagnostics', 'Product Prioritization', 'Area Prioritization', 'Forecast Modeling', 'Prescriptive Planning', 'Data Source', 'View Sales Data', 'Weather API Validation']
  23  |   for (const name of names) await expect(page.locator('.nav').getByRole('button', { name, exact: true })).toHaveCount(1)
  24  |   await page.locator('.nav-toggle').click()
  25  |   await expect(page.locator('body')).toHaveClass(/nav-collapsed/)
  26  |   await expect(page.locator('.nav-toggle')).toHaveAttribute('aria-expanded', 'false')
  27  |   for (const name of names) await expect(page.locator('.nav').getByRole('button', { name, exact: true })).toHaveAttribute('title', name)
  28  |   const source = page.locator('.nav').getByRole('button', { name: 'Data Source', exact: true })
  29  |   await source.focus(); await source.press('Enter')
  30  |   await expect(page.locator('#page-data')).toHaveClass(/active/)
  31  |   await expect(page.locator('#page-data input[type=file]')).toHaveCount(0)
  32  |   await expect(page.locator('#sourcePageStatus')).toContainText('Approval pending')
  33  |   await expect(page.locator('#page-data')).toContainText('Direct dashboard uploads are unavailable')
  34  |   await expect.poll(() => page.locator('.medshield-root').evaluate(root => {
  35  |     const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  36  |     let count = 0
  37  |     while (walker.nextNode()) if (walker.currentNode.textContent?.trim() === '"') count++
  38  |     return count
  39  |   })).toBe(0)
  40  |   await page.setViewportSize({ width: 390, height: 844 })
  41  |   await expect(page.locator('.nav-toggle')).toHaveAttribute('aria-expanded', 'false')
  42  |   await page.locator('.nav-toggle').click()
  43  |   await expect(page.locator('.nav-toggle')).toHaveAttribute('aria-expanded', 'true')
  44  |   await expect(page.locator('body')).toHaveClass(/nav-open/)
  45  |   await navigate(page, 'overview')
  46  |   await expect(page.locator('.nav-toggle')).toHaveAttribute('aria-expanded', 'false')
  47  |   await expect(page.locator('body')).not.toHaveClass(/nav-open/)
  48  |   await page.setViewportSize({ width: 800, height: 900 })
> 49  |   await expect(page.locator('body')).toHaveAttribute('data-nav-state', 'collapsed')
      |                                      ^ Error: expect(locator).toHaveAttribute(expected) failed
  50  |   await page.locator('.nav-toggle').click()
  51  |   await expect(page.locator('body')).toHaveAttribute('data-nav-state', 'expanded')
  52  |   await expect(page.locator('.nav-toggle')).toHaveAttribute('aria-expanded', 'true')
  53  | })
  54  | 
  55  | test('summary details retain forecast evidence, source identity and working chart geometry', async ({ page }, info) => {
  56  |   test.setTimeout(240000)
  57  |   await page.setViewportSize({ width: 1440, height: 900 })
  58  |   await signInToReadyDashboard(page)
  59  |   const errors: string[] = []
  60  |   page.on('pageerror', error => errors.push(error.message))
  61  |   await navigate(page, 'forecast')
  62  |   await expect(page.locator('#forecastModel')).toBeEnabled({ timeout: 90000 })
  63  |   await expect(page.locator('#forecastTakeaway')).not.toContainText('unavailable', { timeout: 90000 })
  64  |   await expect(page.locator('#kpiForecastMae')).not.toHaveText('Unavailable', { timeout: 90000 })
  65  |   await expect(page.locator('#forecastEvidenceTable')).not.toBeVisible()
  66  |   await expect(page.locator('#predictiveResearchDetails')).not.toHaveAttribute('open')
  67  |   await expect(page.locator('#externalRegressionDetails')).not.toHaveAttribute('open')
  68  |   await page.getByText('Monthly actuals, predictions and historical errors', { exact: true }).click()
  69  |   await expect(page.locator('#forecastEvidenceTable')).toBeVisible()
  70  |   await expect(page.locator('#forecastEvidenceTable thead')).toContainText('Signed error (₱)')
  71  |   await page.locator('#predictiveResearchDetails > summary').click()
  72  |   await expect(page.locator('#researchStatus')).toContainText('Unpublished research candidate', { timeout: 90000 })
  73  |   await expect(page.locator('#researchModel option')).toHaveCount(21)
  74  |   await page.selectOption('#researchStage', 'projections')
  75  |   await expect(page.locator('#researchPoints [data-research-field="forecast_yoy_percent"]')).toHaveCount(12)
  76  |   await expect(page.locator('#researchExport')).toBeEnabled()
  77  |   await page.locator('#externalRegressionDetails > summary').click()
  78  |   await expect(page.locator('#externalRegressionDetails')).toContainText('no approved external territory joins', { timeout: 90000 })
  79  |   await page.locator('.data-freshness-bar > details > summary').click()
  80  |   await expect(page.locator('.data-freshness-bar')).toContainText('Fact version 20')
  81  |   await expect(page.locator('.data-freshness-bar')).toContainText('Policy:')
  82  |   await expect.poll(() => page.locator('#forecastChart').evaluate(canvas => {
  83  |     const chart = (window as any).Chart?.getChart(canvas)
  84  |     return !!chart && chart.width > 0 && chart.height > 0
  85  |   })).toBe(true)
  86  |   expect(errors).toEqual([])
  87  |   await page.screenshot({ path: info.outputPath('forecast-details.png') })
  88  | })
  89  | 
  90  | test('desktop and mobile summaries keep warnings while reducing default text', async ({ page }, info) => {
  91  |   test.setTimeout(300000)
  92  |   await signInToReadyDashboard(page)
  93  |   const measurements: unknown[] = []
  94  |   for (const width of [1440, 390, 320]) {
  95  |     await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
  96  |     await expect(page.locator('body')).toHaveAttribute('data-nav-state', width <= 760 ? 'hidden' : 'expanded')
  97  |     for (const name of ['overview', 'products', 'forecast', 'inventory']) {
  98  |       await navigate(page, name)
  99  |       if (name === 'products') {
  100 |         await expect(page.locator('#productFinding')).not.toContainText('loading or unavailable', { timeout: 90000 })
  101 |         await expect.poll(() => page.locator('#productTable tbody tr').count(), { timeout: 90000 }).toBeGreaterThan(1)
  102 |         await expect.poll(() => page.locator('#productBarChart').evaluate(canvas => {
  103 |           const chart = (window as any).Chart?.getChart(canvas)
  104 |           return !!chart && chart.width > 0 && chart.data.datasets.some((d: any) => d.data.length > 0)
  105 |         }), { timeout: 30000 }).toBe(true)
  106 |       }
  107 |       if (name === 'forecast') await expect(page.locator('#kpiForecastMae')).not.toHaveText('Unavailable', { timeout: 90000 })
  108 |       if (name === 'inventory') await expect(page.locator('#planSourceStatus')).not.toContainText('Loading', { timeout: 90000 })
  109 |       const metric = await page.locator('.page.active').evaluate(root => {
  110 |         let text = (root as HTMLElement).innerText
  111 |         for (const e of root.querySelectorAll<HTMLElement>('table,select')) text = text.replace(e.innerText, '')
  112 |         const canvas = Array.from(root.querySelectorAll('canvas')).find(c => c.getBoundingClientRect().width > 0 && c.getBoundingClientRect().height > 0 && !c.closest('details:not([open])'))
  113 |         return { page: root.id, width: innerWidth, words: text.trim().split(/\s+/).length,
  114 |           firstCanvasY: canvas ? Math.round(canvas.getBoundingClientRect().top + scrollY) : null,
  115 |           overflow: document.documentElement.scrollWidth > innerWidth + 1 }
  116 |       })
  117 |       expect(metric.overflow, `${name} at ${width}px`).toBe(false)
  118 |       if (name === 'overview' && width <= 540) {
  119 |         const cards = page.locator('.overview-decision-kpis .kpi-card')
  120 |         const first = await cards.nth(0).boundingBox(), second = await cards.nth(1).boundingBox()
  121 |         expect(Math.abs(first!.y - second!.y)).toBeLessThan(2)
  122 |         for (const id of ['kpiOverviewTotalRevenue', 'kpiOverviewGrossProfit']) {
  123 |           const fit = await page.locator('#' + id).evaluate(value => ({
  124 |             widthFits: value.scrollWidth <= value.clientWidth + 1,
  125 |             singleLine: value.getBoundingClientRect().height <= parseFloat(getComputedStyle(value).fontSize) * 1.4,
  126 |           }))
  127 |           expect(fit, `${id} should fit without splitting digits at ${width}px`).toEqual({ widthFits: true, singleLine: true })
  128 |         }
  129 |       }
  130 |       const oldWords: Record<string, number> = { overview: 261, products: 453, forecast: 540, inventory: 300 }
  131 |       expect(metric.words, `${name} default copy should be shorter`).toBeLessThan(oldWords[name])
  132 |       if (name === 'forecast') await expect(page.locator('#forecastAssumptions')).toContainText('Historical errors do not establish future accuracy')
  133 |       if (name === 'inventory') await expect(page.locator('#planAssumptions')).toContainText('Scenario only')
  134 |       measurements.push(metric)
  135 |       await page.screenshot({ path: info.outputPath(`${name}-${width}.png`), animations: 'disabled' })
  136 |     }
  137 |   }
  138 |   await writeFile(info.outputPath('summary-measurements.json'), JSON.stringify(measurements, null, 2))
  139 | })
  140 | 
```