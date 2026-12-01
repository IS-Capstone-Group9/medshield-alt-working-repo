# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: quarterly-range-live.spec.ts >> decision 035 segment receipt outlook agrees with the signed-in gateway
- Location: e2e\quarterly-range-live.spec.ts:74:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator:  locator('#forecastQuarterlyView #rfSegHeading')
Expected: visible
Received: hidden
Timeout:  60000ms

Call log:
  - Expect "toBeVisible" with timeout 60000ms
  - waiting for locator('#forecastQuarterlyView #rfSegHeading')
    118 × locator resolved to <h3 id="rfSegHeading" class="chart-subtitle">Next quarter by segment</h3>
        - unexpected value "hidden"

```

```yaml
- alert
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
  - group "Signed-in MedShield account": Workspace access Ads adrianbenedicto.11@gmail.com
  - button "Open help": Help
  - button "Sign out"
- main:
  - button "Collapse navigation" [expanded]:
    - img
  - heading "Sales Forecasts" [level=1]
  - text: Quarterly outlook, monthly estimates and historical accuracy Sales approved · 2017–2026
  - group: Source details
  - region "Review the outlook and past accuracy":
    - paragraph: Forecast evidence
    - heading "Review the outlook and past accuracy" [level=2]
    - group: Exports and links
    - group:
      - text: Forecast Retrospective evaluation
      - strong: "Forecast use:"
      - text: Check publication status and units. Past accuracy does not guarantee future accuracy or establish stock needs. Help
  - tablist "Forecast task":
    - tab "Outlook" [selected]
    - tab "Past accuracy"
    - tab "Research"
  - tabpanel "Outlook":
    - group "Outlook views":
      - button "Quarterly outlook" [pressed]
      - button "Monthly estimates"
      - button "Routine & large orders"
    - heading "Quarterly sales outlook" [level=2]
    - text: Oct–Dec 2026 Unpublished candidate
    - status: Recorded sales through Sep 2026
    - term: All sales
    - definition: ₱31.7M–₱113.2M Estimate ₱55.6M
    - term: Routine sales
    - definition: ₱15.6M–₱36.8M Excludes large orders · Estimate ₱22.3M
    - term: Past quarters in range
    - definition: 8 of 11 Jan–Mar 2024 – Jul–Sep 2026 · All sales
    - heading "Sales by quarter" [level=3]
    - text: Show
    - combobox "Show":
      - option "All sales" [selected]
      - option "Routine sales"
    - img "All sales by quarter, Oct–Dec 2026 candidate ₱55.6M, 80% range ₱31.7M to ₱113.2M"
    - text: Recorded sales 80% planning range Candidate estimate For revenue planning only
    - group: Quarterly values & method
    - heading "Month-end estimate on day 20" [level=2]
    - paragraph: November 2026 sales unavailable
    - button "See past accuracy"
    - heading "Monthly routine sales reference" [level=3]
    - strong: ₱7.4M
    - paragraph: Six-month average, excluding large orders
    - group: Details · 1 table
```

# Test source

```ts
  1   | import {test, expect} from '@playwright/test'
  2   | import path from 'node:path'
  3   | import {writeFile} from 'node:fs/promises'
  4   | import {openDashboardPage,signInToReadyDashboard} from './helpers/dashboard'
  5   | 
  6   | test.use({trace:'off',video:'off',screenshot:'off'})
  7   | 
  8   | test('signed-in Sales Forecasts binds gateway evidence across the redesigned views', async ({page}) => {
  9   |   test.setTimeout(300000)
  10  |   const shots = test.info().outputPath()
  11  |   await page.setViewportSize({width: 1440, height: 1000})
  12  |   await signInToReadyDashboard(page)
  13  |   const response = page.waitForResponse(r => r.url().endsWith('/api/sales/quarterly-range') && r.request().method() === 'GET', {timeout: 180000})
  14  |   const receiptResponse = page.waitForResponse(r => r.url().endsWith('/api/sales/receipt-forecast') && r.request().method() === 'GET', {timeout: 180000})
  15  |   await openDashboardPage(page,'forecast')
  16  |   const api = await (await response).json()
  17  |   const receipts = await (await receiptResponse).json()
  18  |   expect(receipts).toMatchObject({reproduces_registered: true, forecast_approved: false, latest_period: api.latest_period})
  19  |   const receiptCard = page.locator('#forecastQuarterlyView #rfReceipts')
  20  |   await expect(receiptCard).toBeVisible()
  21  |   await expect(receiptCard.locator('#rfQuarter')).toContainText(`${Math.round(receipts.quarter.next.low)}–${Math.round(receipts.quarter.next.high)} receipts`)
  22  |   await expect(receiptCard.locator('#rfError')).toContainText(`${receipts.month.backtest.wape_pct.toFixed(1)}% · ${receipts.quarter.backtest.wape_pct.toFixed(1)}%`)
  23  |   expect(api.reproduces_registered).toBe(true)
  24  |   expect(api.forecast_approved).toBe(false)
  25  |   const status = page.locator('#qrStatus')
  26  |   await expect(status).toContainText('Recorded sales through', {timeout: 60000})
  27  |   await expect(page.locator('#qrCandidate')).toHaveText('Unpublished candidate')
  28  |   const m = (v: number) => '₱' + (v / 1e6).toFixed(1) + 'M'
  29  |   await expect(page.locator('#qrTotal')).toContainText(`${m(api.total.next.low_php)}–${m(api.total.next.high_php)}`)
  30  |   await expect(page.locator('#qrRoutine')).toContainText(`${m(api.routine.next.low_php)}–${m(api.routine.next.high_php)}`)
  31  |   await expect(page.locator('#qrCoverage')).toContainText(`${api.total.covered} of ${api.total.test_quarters.length}`)
  32  |   await expect(page.locator('#qrTotal')).toContainText(m(api.total.next.point_php))
  33  |   await expect(page.locator('#qrTable tbody tr')).toHaveCount(api.total.test_quarters.length + 1)
  34  |   const card = page.locator('#qrRange')
  35  |   await card.scrollIntoViewIfNeeded()
  36  |   await card.screenshot({path: path.join(shots, 'quarterly-range-1440.png')})
  37  |   await page.setViewportSize({width: 390, height: 900})
  38  |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
  39  |   await card.scrollIntoViewIfNeeded()
  40  |   await card.screenshot({path: path.join(shots, 'quarterly-range-390.png')})
  41  | 
  42  |   await page.getByRole('button', {name: 'Monthly estimates', exact: true}).click()
  43  |   await expect(receiptCard).toBeHidden()
  44  |   await expect(page.locator('#forecastCalendar')).toHaveAttribute('data-last-actual', api.latest_period, {timeout: 60000})
  45  |   await expect(page.locator('#forecastChart')).toBeVisible()
  46  |   await page.selectOption('#forecastModel', 'seasonal_naive')
  47  |   const historicalPercent = Number((await page.locator('#forecastMonthlyError').textContent())?.replace(/[% ,]/g, ''))
  48  |   expect(historicalPercent).toBeGreaterThan(0)
  49  |   await expect(page.locator('#forecastMonthlyError')).toBeVisible()
  50  |   await expect(page.locator('#forecastMonthlyErrorExample')).toBeVisible()
  51  |   await expect(page.locator('#forecastMonthlyMetrics dd')).toHaveCount(3)
  52  |   await expect(page.locator('#forecastMonthlyDetails')).not.toHaveAttribute('open')
  53  |   for (const width of [1440, 390]) {
  54  |     await page.setViewportSize({width, height: 980})
  55  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
  56  |     await page.locator('#forecastOutlook').screenshot({path: path.join(shots, `monthly-${width}.png`), animations: 'disabled'})
  57  |   }
  58  |   await page.getByRole('button', {name: 'Routine & large orders', exact: true}).click()
  59  |   await expect(page.locator('#fgPlot')).toBeVisible({timeout: 60000})
  60  |   await expect(page.locator('#fgRangeScope')).not.toBeEmpty({timeout: 60000})
  61  |   await page.getByRole('tab', {name: 'Past accuracy', exact: true}).click()
  62  |   await expect(page.locator('#forecastMetrics')).toBeVisible()
  63  |   await expect(page.locator('#meComparison')).toBeVisible({timeout: 60000})
  64  |   await page.getByRole('button', {name: 'View monthly replay'}).click()
  65  |   await expect(page.locator('#meChart')).toBeVisible()
  66  |   await expect(page.getByRole('button', {name: 'Export replay CSV'})).toBeEnabled()
  67  |   await page.getByRole('tab', {name: 'Research', exact: true}).click()
  68  |   await expect(receiptCard).toBeHidden()
  69  |   await expect(page.locator('#modelRegisterRows tr')).toHaveCount(6, {timeout: 60000})
  70  |   await expect(page.locator('#modelRegisterDetail')).toBeVisible()
  71  |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
  72  | })
  73  | 
  74  | test('decision 035 segment receipt outlook agrees with the signed-in gateway', async ({page}, info) => {
  75  |   test.setTimeout(240000)
  76  |   await page.setViewportSize({width:1440,height:1000})
  77  |   await signInToReadyDashboard(page)
  78  |   const pending = page.waitForResponse(response =>
  79  |     new URL(response.url()).pathname === '/api/sales/segment-receipt-forecast' &&
  80  |     response.request().method() === 'GET', {timeout: 120000})
  81  |   await openDashboardPage(page,'forecast')
  82  |   const response = await pending
  83  |   expect(response.status()).toBe(200)
  84  |   const api = await response.json()
  85  |   expect(api).toMatchObject({latest_period:'2026-09',forecast_approved:false,planning_use_approved:true})
  86  |   await page.getByRole('button',{name:'Quarterly outlook',exact:true}).click()
  87  |   const heading = page.locator('#forecastQuarterlyView #rfSegHeading')
> 88  |   await expect(heading).toBeVisible({timeout:60000})
      |                         ^ Error: expect(locator).toBeVisible() failed
  89  |   await expect(heading).toHaveText('Next quarter by segment')
  90  |   await expect(page.locator('#rfSegStatus')).toHaveText('Routine receipts, recorded sales through Sep 2026')
  91  |   const expected = [
  92  |     {id:'private_accounts',label:'Private accounts',passed:true,forecast:135.5,low:109,high:158,wape:'9.7'},
  93  |     {id:'quezon',label:'Quezon',passed:false,forecast:95.5,low:81,high:125,wape:'15.6'},
  94  |     {id:'batangas',label:'Batangas',passed:false,forecast:40,low:28,high:60,wape:'18.8'},
  95  |   ]
  96  |   expect(api.segments).toHaveLength(expected.length)
  97  |   const list = page.locator('#rfSegments')
  98  |   await expect(list.locator('[data-segment]')).toHaveCount(expected.length)
  99  |   for (const segment of expected) {
  100 |     const record = api.segments.find((row: {id:string}) => row.id === segment.id)
  101 |     expect(record).toMatchObject({label:segment.label,study_rule_passed:segment.passed,
  102 |       next:{period:'2026Q4',forecast:segment.forecast},backtest:{covered:9,scored:11}})
  103 |     expect(record.backtest.wape_pct.toFixed(1)).toBe(segment.wape)
  104 |     expect(record.backtest.wape_pct).toBeLessThan(20)
  105 |     expect([Math.round(record.next.low),Math.round(record.next.high)]).toEqual([segment.low,segment.high])
  106 |     const row = list.locator(`[data-segment="${segment.id}"]`)
  107 |     await expect(row.locator('dt')).toHaveText(`${record.label} · Oct–Dec 2026`)
  108 |     await expect(row.locator('dd')).toContainText(`${segment.low}–${segment.high} receipts`)
  109 |     await expect(row.locator('dd')).toContainText(`Estimate ${record.next.forecast.toFixed(1)} · past error ${segment.wape}% · range held 9 of 11 quarters`)
  110 |   }
  111 |   await expect(page.locator('#rfSegNote')).toHaveText(`${api.notes.method} ${api.notes.approval} ${api.notes.limits}`)
  112 |   await expect(page.locator('#rfSegNote')).toContainText('under 20% (decision 035)')
  113 |   await expect(page.locator('#rfSegNote')).toContainText(/not a procurement quantity/i)
  114 |   await writeFile(info.outputPath('segment-parity.json'),JSON.stringify({status:response.status(),
  115 |     latest_period:api.latest_period,segments:api.segments,forecast_approved:false,planning_use_approved:true},null,2))
  116 | })
  117 | 
```