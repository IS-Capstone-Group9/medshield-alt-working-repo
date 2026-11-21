# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard-filter-placement.spec.ts >> all recorded dates and monthly/yearly grouping remain independent of data range
- Location: e2e\dashboard-filter-placement.spec.ts:165:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.selectOption: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('#overviewBuyerSector')
    - locator resolved to <select disabled id="overviewBuyerSector">…</select>
  - attempting select option action
    2 × waiting for element to be visible and enabled
      - element is not enabled
    - retrying select option action
    - waiting 20ms
    2 × waiting for element to be visible and enabled
      - element is not enabled
    - retrying select option action
      - waiting 100ms
    56 × waiting for element to be visible and enabled
       - element is not enabled
     - retrying select option action
       - waiting 500ms

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - complementary [ref=e2]:
    - generic [ref=e4]:
      - img "MedShield logo" [ref=e6]
      - generic [ref=e7]:
        - generic [ref=e8]: MedShield
        - generic [ref=e9]: Pharma Corp.
    - navigation [ref=e10]:
      - generic [ref=e11]: Analytics
      - button "Overview" [ref=e12] [cursor=pointer]
      - button "Sales Diagnostics" [ref=e19] [cursor=pointer]
      - button "Product Prioritization" [ref=e23] [cursor=pointer]
      - button "Area Prioritization" [ref=e27] [cursor=pointer]
      - generic [ref=e32]: DSS
      - button "Forecast Modeling" [ref=e33] [cursor=pointer]
      - button "Prescriptive Planning" [ref=e36] [cursor=pointer]
      - button "Data Source" [ref=e40] [cursor=pointer]
      - button "View Sales Data" [ref=e45] [cursor=pointer]
      - button "Weather API Validation" [ref=e50] [cursor=pointer]
    - generic [ref=e54]:
      - group "Signed-in MedShield account" [ref=e56]:
        - generic [ref=e57]: MS
        - generic [ref=e58]:
          - generic [ref=e59]: Workspace access
          - generic [ref=e60]: MedShield Account
          - generic [ref=e61]: Secure session
      - generic [ref=e64]:
        - button "Open help" [ref=e65] [cursor=pointer]
        - button "Log Out" [ref=e69] [cursor=pointer]
      - generic [ref=e73]: v2.5 Enterprise Decision Support
  - main [ref=e74]:
    - generic [ref=e76]:
      - button "Collapse navigation" [expanded] [ref=e77] [cursor=pointer]
      - generic [ref=e79]:
        - generic [ref=e80]: Recorded sales overview
        - generic [ref=e81]: Sales, profit and coverage
    - generic [ref=e82]:
      - generic [ref=e83]:
        - generic [ref=e87]:
          - text: "Data source:"
          - strong [ref=e88]: Pending verification
        - generic [ref=e89]: "|"
        - generic [ref=e90]:
          - text: "Refresh schedule:"
          - strong [ref=e91]: Not configured
        - generic [ref=e92]: "|"
        - generic [ref=e93]:
          - text: "Last loaded:"
          - strong [ref=e94]: Unavailable
      - generic [ref=e95]: EXTERNAL SOURCES NOT VERIFIED
    - generic [ref=e97]:
      - heading "Recorded sales overview" [level=1] [ref=e98]
      - region [ref=e99]:
        - heading "Analysis filters" [level=2] [ref=e100]
        - generic [ref=e101]:
          - generic [ref=e102]:
            - generic [ref=e103]: Data range
            - combobox "Data range" [ref=e104]:
              - option "All available years" [selected]
              - option "Study · Jan 2017–Sep 2026"
          - generic [ref=e105]:
            - generic [ref=e106]: Date range
            - combobox "Date range" [ref=e107]:
              - option "Last 3 Months"
              - option "Last 6 Months" [selected]
              - option "Last 12 Months"
              - option "All recorded dates"
              - option "Custom Date Range"
          - generic [ref=e109]:
            - generic [ref=e110]: Chart comparison
            - combobox "Chart comparison" [ref=e111]:
              - option "No prior-year overlay" [selected]
              - option "Same dates last year"
          - generic [ref=e112]:
            - generic [ref=e113]: Chart interval
            - combobox "Chart interval" [ref=e114]:
              - option "Automatic · monthly" [selected]
              - option "Monthly"
              - option "Yearly"
        - status [ref=e115]: "1 Apr 2026 – 30 Sep 2026 · Monthly · Latest recorded month: 2026-09"
      - generic [ref=e116]:
        - complementary "Evidence and publication status" [ref=e117]:
          - generic [ref=e118]: Sales · Candidate
          - generic [ref=e119]:
            - strong [ref=e120]: Forecast
            - text: · Unpublished
          - generic [ref=e121]:
            - strong [ref=e122]: Planning
            - text: · Scenarios only
          - group [ref=e123]:
            - generic "Publication limits" [ref=e124] [cursor=pointer]
        - generic [ref=e125]:
          - generic [ref=e126]:
            - generic [ref=e127]: Net sales
            - generic [ref=e134]: ₱1,830
          - generic [ref=e135]:
            - generic [ref=e136]: Gross profit
            - generic [ref=e137]: ₱366
          - generic [ref=e138]:
            - generic [ref=e139]: Sales growth vs prior year
            - generic [ref=e140]: +64.9%
          - generic [ref=e141]:
            - generic [ref=e142]: Sales record coverage
            - generic [ref=e143]: 6/6
        - generic [ref=e144]:
          - region [ref=e145]:
            - generic [ref=e146]:
              - paragraph [ref=e147]: What happened?
              - heading "Descriptive" [level=2] [ref=e148]
            - paragraph [ref=e149]: ₱1,830 recorded net sales · 6/6 months observed.
            - paragraph [ref=e150]: Monthly net sales
            - img "Observed monthly net sales in pesos; missing months remain gaps." [ref=e152]
            - group [ref=e153]:
              - generic "Scope and interpretation" [ref=e154] [cursor=pointer]
            - button "Explore current metrics and trends" [ref=e156] [cursor=pointer]
          - region [ref=e157]:
            - generic [ref=e158]:
              - paragraph [ref=e159]: What changed, and what needs investigation?
              - heading "Diagnostic" [level=2] [ref=e160]
            - paragraph [ref=e161]: "Largest adjacent-month sales change: 2026-04 → 2026-05 · +₱10."
            - paragraph [ref=e162]: Change from the preceding observed month
            - img "Adjacent closed-month net-sales changes in pesos. Missing months excluded; not verified causes." [ref=e164]
            - group [ref=e165]:
              - generic "Scope and interpretation" [ref=e166] [cursor=pointer]
            - button "Investigate recorded change" [ref=e168] [cursor=pointer]
          - region [ref=e169]:
            - generic [ref=e170]:
              - paragraph [ref=e171]: What could happen next?
              - heading "Predictive" [level=2] [ref=e172]
            - paragraph [ref=e173]: Forecast evidence unavailable here. Load the forecast summary or open Forecast Modeling to review source-backed evidence.
            - paragraph [ref=e174]: Observed history and available forecast evidence
            - status [ref=e175]: Source evidence unavailable for this chart.
            - group [ref=e176]:
              - generic "Scope and interpretation" [ref=e177] [cursor=pointer]
            - generic [ref=e178]:
              - button "Review forecasts" [ref=e179] [cursor=pointer]
              - button "Refresh forecast chart" [ref=e180] [cursor=pointer]
          - region [ref=e181]:
            - generic [ref=e182]:
              - paragraph [ref=e183]: What should we review or do next?
              - heading "Prescriptive" [level=2] [ref=e184]
            - paragraph [ref=e185]: Review the largest recorded changes and validate stock, supplier, lead-time and expiry inputs before comparing planning scenarios.
            - paragraph [ref=e186]: Sales-record coverage · planning readiness
            - img "Observed and unavailable selected months; review coverage before planning." [ref=e188]
            - group [ref=e189]:
              - generic "Scope and interpretation" [ref=e190] [cursor=pointer]
            - button "Review planning assumptions" [ref=e192] [cursor=pointer]
        - generic [ref=e193]:
          - generic [ref=e194]:
            - generic [ref=e195]:
              - generic [ref=e196]:
                - text: Sales performance
                - generic [ref=e197]: DATABRICKS GOLD · CANDIDATE
              - generic [ref=e198]: Last 6 Months · through Sep 2026
            - generic [ref=e199]: Monthly Detail
            - generic [ref=e200]:
              - text: Show
              - combobox "Show" [ref=e201]:
                - option "Sales and gross profit" [selected]
                - option "Net sales"
                - option "Gross profit"
          - article [ref=e203]:
            - generic [ref=e204]:
              - heading "All sectors" [level=3] [ref=e205]
              - generic [ref=e206]:
                - text: Buyer sector
                - combobox "Buyer sector" [disabled] [ref=e207]:
                  - option "All sectors" [selected]
                  - option "Government"
                  - option "Private"
                  - option "Internal"
            - paragraph [ref=e208]: "All · Recorded periods — Sales: 6/6 · Gross profit: 6/6"
            - 'img "All: Sales and gross profit (₱) over Last 6 Months · through Sep 2026. Exact values and coverage in the following table." [ref=e210]'
            - button "Export CSV" [ref=e212] [cursor=pointer]
            - group [ref=e213]:
              - generic "Values and coverage" [ref=e214] [cursor=pointer]
          - group [ref=e215]:
            - generic "How to read this graph" [ref=e216] [cursor=pointer]
          - group [ref=e217]:
            - generic "Data coverage and comparison notes" [ref=e218] [cursor=pointer]
        - region "Observed sales patterns and coverage" [ref=e219]:
          - region [ref=e220]:
            - heading "Monthly averages and coverage" [level=2] [ref=e221]
            - generic [ref=e222]:
              - region [ref=e223]:
                - generic [ref=e225]:
                  - heading "Average sales by calendar month" [level=2] [ref=e226]
                  - paragraph [ref=e227]: 6 observed months · estimates excluded
                - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e229]
                - group [ref=e230]:
                  - generic "Method and observed month counts" [ref=e231] [cursor=pointer]
              - region [ref=e232]:
                - generic [ref=e234]:
                  - heading "Observed months by year" [level=2] [ref=e235]
                  - paragraph [ref=e236]: 6/6 selected elapsed months observed
                - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e238]
                - group [ref=e239]:
                  - generic "Coverage denominator and values" [ref=e240] [cursor=pointer]
          - generic [ref=e241]:
            - generic [ref=e243]:
              - heading "Monthly sales calendar" [level=2] [ref=e244]
              - paragraph [ref=e245]: "Highest observed month: 2026-09 · ₱330"
            - generic [ref=e246]:
              - table "Observed monthly net sales calendar" [ref=e247]:
                - rowgroup [ref=e248]:
                  - row [ref=e249]:
                    - columnheader "Year" [ref=e250]
                    - columnheader "Jan" [ref=e251]
                    - columnheader "Feb" [ref=e252]
                    - columnheader "Mar" [ref=e253]
                    - columnheader "Apr" [ref=e254]
                    - columnheader "May" [ref=e255]
                    - columnheader "Jun" [ref=e256]
                    - columnheader "Jul" [ref=e257]
                    - columnheader "Aug" [ref=e258]
                    - columnheader "Sep" [ref=e259]
                    - columnheader "Oct" [ref=e260]
                    - columnheader "Nov" [ref=e261]
                    - columnheader "Dec" [ref=e262]
                - rowgroup [ref=e263]:
                  - row [ref=e264]:
                    - rowheader "2026" [ref=e265]
                    - cell [ref=e266]:
                      - 'button "2026-01: No observation in selected scope" [ref=e267]': –
                    - cell [ref=e268]:
                      - 'button "2026-02: No observation in selected scope" [ref=e269]': –
                    - cell [ref=e270]:
                      - 'button "2026-03: No observation in selected scope" [ref=e271]': –
                    - cell [ref=e272]:
                      - 'button "2026-04: ₱280 observed net sales" [ref=e273]'
                    - cell [ref=e274]:
                      - 'button "2026-05: ₱290 observed net sales" [ref=e275]'
                    - cell [ref=e276]:
                      - 'button "2026-06: ₱300 observed net sales" [ref=e277]'
                    - cell [ref=e278]:
                      - 'button "2026-07: ₱310 observed net sales" [ref=e279]'
                    - cell [ref=e280]:
                      - 'button "2026-08: ₱320 observed net sales" [ref=e281]'
                    - cell [ref=e282]:
                      - 'button "2026-09: ₱330 observed net sales" [ref=e283]'
                    - cell [ref=e284]:
                      - 'button "2026-10: No observation in selected scope" [ref=e285]': –
                    - cell [ref=e286]:
                      - 'button "2026-11: No observation in selected scope" [ref=e287]': –
                    - cell [ref=e288]:
                      - 'button "2026-12: No observation in selected scope" [ref=e289]': –
              - paragraph [ref=e290]: Select a month to inspect its observed net sales.
            - paragraph [ref=e291]:
              - generic [ref=e292]: "Blue: sales"
              - generic [ref=e293]: "Red: negative sales"
              - generic [ref=e294]: "White: zero"
              - generic [ref=e295]: "Gray: unavailable"
            - group [ref=e296]:
              - generic "How to read this calendar" [ref=e297] [cursor=pointer]
          - generic [ref=e298]:
            - generic [ref=e300]:
              - heading "How did gross margin change over time?" [level=2] [ref=e301]
              - paragraph [ref=e302]: All · Last 6 Months · through Sep 2026 · 6/6 periods have an interpretable margin
            - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=e304]
            - group [ref=e305]:
              - generic "Margin calculation, values and coverage" [ref=e306] [cursor=pointer]
```

# Test source

```ts
  67  |   page.on('pageerror', error => errors.push(error.message))
  68  |   page.on('console', message => { if (message.type() === 'error' && !message.text().includes('503')) errors.push(message.text()) })
  69  |   await page.evaluate(() => {
  70  |     const app = window as any
  71  |     app.applyDatasetPatch({ monthly: [
  72  |       { period: '2025-01', revenue: 100, income: 20 },
  73  |       { period: '2025-02', revenue: 0, income: 0 },
  74  |       { period: '2025-03', revenue: -20, income: -5 },
  75  |       { period: '2025-04', revenue: 50, income: null },
  76  |     ], year_summary: [] })
  77  |     app.setDescriptiveGranularity('monthly')
  78  |     app.buildCharts()
  79  |     app.buildCharts()
  80  |   })
  81  |   await expect(page.locator('#overviewSalesCalendar button[aria-label="2025-01: ₱100 observed net sales"]')).toBeVisible()
  82  |   await expect(page.locator('#descriptivePeriodSelect')).toHaveValue('all')
  83  |   await expect(page.locator('#overviewCalendarMethod')).toContainText('All Time')
  84  |   await expect(page.locator('#overviewCalendarNote')).toContainText('Highest observed month: 2025-01 · ₱100')
  85  |   await expect(page.locator('#overviewSalesCalendar button[aria-label="2025-02: ₱0 observed net sales"]')).toBeVisible()
  86  |   await page.locator('#overviewSalesCalendar button[aria-label^="2025-03:"]').click()
  87  |   await expect(page.locator('#overviewCalendarValue')).toContainText('-₱20')
  88  |   await expect(page.locator('#overviewSalesCalendar button[aria-label="2025-05: No observation in selected scope"]')).toBeVisible()
  89  |   const values = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('overviewBaselineChart')).data.datasets.map((d:any)=>d.data.filter((value:number|null)=>value!==null)))
  90  |   expect(values).toEqual([[100,0,-20,50],[20,0,-5]])
  91  |   expect(errors).toEqual([])
  92  |   await page.locator('#overviewAnalyticalViews').screenshot({ path: 'test-results-filter-placement/overview-analytics.png' })
  93  | })
  94  | 
  95  | test('filter card fits a narrow screen including custom dates', async ({ page }) => {
  96  |   await page.setViewportSize({ width: 375, height: 900 })
  97  |   await page.getByLabel('Date range', { exact: true }).selectOption('custom')
  98  |   await page.evaluate(() => {
  99  |     const app = window as any
  100 |     app.applyDatasetPatch({ monthly: [{ period: '2025-01', revenue: 100, income: 20 }], year_summary: [] })
  101 |     app.setCustomDateRange('2025-01-01', '2025-03-31')
  102 |   })
  103 |   for (const id of ['analysisScopeSelect', 'descriptivePeriodSelect', 'descriptiveComparisonSelect', 'chartGranularitySelect', 'customDateStart', 'customDateEnd']) {
  104 |     const box = await page.locator(`#${id}`).boundingBox()
  105 |     expect(box).not.toBeNull()
  106 |     expect(box!.x).toBeGreaterThanOrEqual(0)
  107 |     expect(box!.x + box!.width).toBeLessThanOrEqual(375)
  108 |   }
  109 |   await page.locator('#dashboardFilterTitle').click()
  110 |   await expect(page.locator('#overviewBaselineChart')).toBeVisible()
  111 |   const chartSize = await page.locator('#overviewBaselineChart').boundingBox()
  112 |   expect(chartSize!.width).toBeLessThanOrEqual(375)
  113 |   expect(chartSize!.height).toBeLessThanOrEqual(300)
  114 |   expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  115 |   await page.screenshot({ path: 'test-results-filter-placement/mobile.png' })
  116 | })
  117 | 
  118 | async function load2026FilterFixture(page: Page) {
  119 |   await page.clock.setFixedTime(new Date('2026-10-25T04:00:00Z'))
  120 |   await page.evaluate(() => {
  121 |     const app = window as any
  122 |     const monthly = Array.from({length:33},(_,i) => ({period:`${2024+Math.floor(i/12)}-${String(i%12+1).padStart(2,'0')}`,revenue:(i+1)*10,income:(i+1)*2,margin_revenue_basis:(i+1)*10}))
  123 |     const daily = monthly.flatMap(row => ['All','Government','Private'].map(sector => {
  124 |       const weight = sector === 'All' ? 1 : sector === 'Government' ? 0.6 : 0.4
  125 |       return {...row,date:row.period+'-15',sector,revenue:row.revenue*weight,income:row.income*weight,margin_revenue_basis:row.margin_revenue_basis*weight}
  126 |     }))
  127 |     const release={dataset_id:'filter-fixture',fact_delta_version:0,policy_version:'filter-fixture'}
  128 |     app.setOverviewSectorData({daily,source:{release},observations:{start:'2024-01-15',end:'2026-09-30'}})
  129 |     app.applyDatasetPatch({monthly,release,year_summary:[]})
  130 |     app.showPage('overview')
  131 |     app.setDescriptivePeriod('6',false)
  132 |   })
  133 | }
  134 | 
  135 | test('108 filter combinations preserve selected dates, real totals and prior-year overlays', async ({page}) => {
  136 |   test.setTimeout(120_000)
  137 |   await load2026FilterFixture(page)
  138 |   await page.selectOption('#overviewBuyerSector','All')
  139 |   for (const scope of ['extended','capstone']) {
  140 |     await page.selectOption('#analysisScopeSelect',scope)
  141 |     for (const months of [3,6,12]) {
  142 |       await page.selectOption('#descriptivePeriodSelect',String(months))
  143 |       const lastIndex=32
  144 |       const total=Array.from({length:months},(_,i)=>(lastIndex-i+1)*10).reduce((a,b)=>a+b,0)
  145 |       for (const grain of ['auto','monthly','yearly']) {
  146 |         await page.selectOption('#chartGranularitySelect',grain)
  147 |         for (const compare of ['single','yoy']) {
  148 |           await page.selectOption('#descriptiveComparisonSelect',compare)
  149 |           const value=await page.evaluate(()=>{
  150 |             const chart=(window as any).Chart.getChart(document.getElementById('overviewBaselineChart'))
  151 |             return {scope:(window as any).getDiagnosticScope(),firstPeriod:document.querySelector('#overviewSelectedTrendValues tbody tr td')?.textContent,sum:chart.data.datasets[0].data.reduce((a:number,b:number|null)=>a+(b??0),0),prior:chart.data.datasets.some((d:any)=>d.label.startsWith('Prior-year'))}
  152 |           })
  153 |           expect(value.sum,`${scope}/${months}/${grain}/${compare}`).toBe(total)
  154 |           expect(value.scope.end_date).toBe('2026-09-30')
  155 |           const startIndex=lastIndex-months+1
  156 |           expect(value.scope.start_date).toBe(`${2024+Math.floor(startIndex/12)}-${String(startIndex%12+1).padStart(2,'0')}-01`)
  157 |           expect(value.prior).toBe(compare==='yoy')
  158 |           if(grain==='yearly'&&months<12)expect(value.firstPeriod).toContain('selected dates')
  159 |           await expect(page.locator('#descriptivePeriodSelect')).toHaveValue(String(months))
  160 |         }
  161 |       }
  162 |     }
  163 |   }
  164 | })
  165 | 
  166 | test('all recorded dates and monthly/yearly grouping remain independent of data range',async({page})=>{
> 167 |   await load2026FilterFixture(page)
      |              ^ Error: page.selectOption: Test timeout of 30000ms exceeded.
  168 |   await page.selectOption('#overviewBuyerSector','All')
  169 |   await page.selectOption('#descriptivePeriodSelect','all')
  170 |   for(const scope of ['extended','capstone']) {
  171 |     await page.selectOption('#analysisScopeSelect',scope)
  172 |     for(const grain of ['monthly','yearly']) {
  173 |       await page.selectOption('#chartGranularitySelect',grain)
  174 |       const chart=await page.evaluate(()=>{const c=(window as any).Chart.getChart(document.getElementById('overviewBaselineChart'));return {labels:c.data.labels,total:c.data.datasets[0].data.reduce((a:number,b:number|null)=>a+(b??0),0)}})
  175 |       expect(chart.total).toBe(5610)
  176 |       expect(chart.labels).toHaveLength(grain==='monthly'?33:3)
  177 |       await expect(page.locator('#kpiOverviewObservationCoverage')).toHaveText('33/33')
  178 |       await expect(page.locator('#descriptivePeriodSelect')).toHaveValue('all')
  179 |       await expect(page.locator('#descriptivePeriodSelect option[value="all"]')).not.toContainText('Yearly')
  180 |     }
  181 |   }
  182 | })
  183 | 
  184 | test('custom dates honor permanent study bounds and reject invalid dates visibly',async({page})=>{
  185 |   await load2026FilterFixture(page)
  186 |   await page.selectOption('#overviewBuyerSector','All')
  187 |   await page.selectOption('#descriptivePeriodSelect','custom')
  188 |   await page.keyboard.press('Escape')
  189 |   await page.evaluate(()=>(window as any).setCustomDateRange('2025-02-01','2026-10-01'))
  190 |   await page.selectOption('#analysisScopeSelect','capstone')
  191 |   await expect(page.locator('#customDateStart')).toHaveValue('2025-02-01')
  192 |   await expect(page.locator('#customDateEnd')).toHaveValue('2026-09-30')
  193 |   for(const dates of [['2025-02-30','2025-03-31'],['2025-04-01','2025-03-31'],['2025-01-01','2026-10-01']]) {
  194 |     expect(await page.evaluate(([start,end])=>(window as any).setCustomDateRange(start,end),dates)).toBe(false)
  195 |     await expect(page.locator('#customDateError')).toContainText('Choose valid dates')
  196 |     await expect(page.locator('#customDateEnd')).toHaveValue('2026-09-30')
  197 |   }
  198 |   await page.evaluate(()=>(window as any).setCustomDateRange('2025-01-01','2025-12-31'))
  199 |   await expect(page.locator('#customDateError')).toBeEmpty()
  200 |   await page.selectOption('#descriptivePeriodSelect','6')
  201 |   await expect(page.locator('#dashboardFilterSummary')).toContainText('30 Sep 2026')
  202 |   await page.selectOption('#analysisScopeSelect','extended')
  203 |   await expect(page.locator('#descriptivePeriodSelect')).toHaveValue('6')
  204 |   await expect(page.locator('#dashboardFilterSummary')).toContainText('30 Sep 2026')
  205 | })
  206 | 
  207 | test('filter export, visible date summary and chart use the same six recorded months',async({page})=>{
  208 |   await load2026FilterFixture(page)
  209 |   await page.selectOption('#overviewBuyerSector','All')
  210 |   await page.selectOption('#chartGranularitySelect','monthly')
  211 |   await page.selectOption('#descriptiveComparisonSelect','yoy')
  212 |   await expect(page.locator('#dashboardFilterSummary')).toContainText('1 Apr 2026')
  213 |   await expect(page.locator('#dashboardFilterSummary')).toContainText('30 Sep 2026')
  214 |   const download=page.waitForEvent('download')
  215 |   await page.locator('#overviewTrendExport').click()
  216 |   const csv=await readFile((await (await download).path())!,'utf8')
  217 |   const lines=csv.trim().replace(/^\uFEFF/,'').split('\r\n').map(line=>[...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replace(/""/g,'"')))
  218 |   const keys=lines.shift()!, rows=lines.map(line=>Object.fromEntries(keys.map((key,i)=>[key,line[i]])))
  219 |   expect(rows.map(row=>row.period)).toEqual(['2026-04','2026-05','2026-06','2026-07','2026-08','2026-09'])
  220 |   expect(rows.reduce((sum,row)=>sum+Number(row.net_sales),0)).toBe(1830)
  221 |   expect(rows.every(row=>row.comparison_mode==='yoy'&&row.dataset_id==='filter-fixture')).toBe(true)
  222 | })
  223 | 
  224 | test('cross-year comparisons keep every selected month and entering Custom cannot escape study bounds',async({page})=>{
  225 |   await load2026FilterFixture(page)
  226 |   await page.selectOption('#overviewBuyerSector','All')
  227 |   await page.selectOption('#descriptivePeriodSelect','12')
  228 |   expect(await page.evaluate(()=>(window as any).getOverviewComparisonScope())).toMatchObject({start_date:'2025-10-01',end_date:'2026-09-30'})
  229 |   await page.selectOption('#analysisScopeSelect','capstone')
  230 |   await expect(page.locator('#descriptivePeriodSelect')).toHaveValue('12')
  231 |   await page.selectOption('#descriptivePeriodSelect','custom')
  232 |   await page.keyboard.press('Escape')
  233 |   await expect(page.locator('#customDateEnd')).toHaveValue('2026-09-30')
  234 |   const scope=await page.evaluate(()=>(window as any).getDiagnosticScope())
  235 |   expect(scope.start_date>='2017-01-01'&&scope.end_date<='2026-09-30').toBe(true)
  236 | })
  237 | 
  238 | test('comparison only appears where supported and empty buyers keep the company date anchor',async({page},testInfo)=>{
  239 |   await load2026FilterFixture(page)
  240 |   await page.selectOption('#overviewBuyerSector','All')
  241 |   await page.selectOption('#overviewBuyerSector','Internal')
  242 |   await expect(page.locator('#dashboardFilterSummary')).toContainText('2026-09')
  243 |   await expect(page.locator('#overviewSelectedCoverage')).toContainText('0/6')
  244 |   await page.evaluate(()=>(window as any).showPage('products'))
  245 |   await expect(page.locator('#descriptiveComparisonSelect')).toBeHidden()
  246 |   await page.evaluate(()=>(window as any).showPage('territory'))
  247 |   await expect(page.locator('#descriptiveComparisonSelect')).toBeHidden()
  248 |   await page.evaluate(()=>(window as any).showPage('overview'))
  249 |   await expect(page.locator('#descriptiveComparisonSelect')).toBeVisible()
  250 |   await page.setViewportSize({width:390,height:844})
  251 |   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  252 |   await page.locator('#filterBar').screenshot({path:testInfo.outputPath('repaired-filters-mobile.png')})
  253 | })
  254 | 
  255 | 
  256 | test('study cutoff stays fixed while all available years accepts future recorded years', async ({page}) => {
  257 |   await load2026FilterFixture(page)
  258 |   await page.clock.setFixedTime(new Date('2028-02-15T04:00:00Z'))
  259 |   await page.evaluate(() => {
  260 |     const app=window as any
  261 |     const monthly=[{period:'2026-09',revenue:100,income:20,margin_revenue_basis:100},{period:'2027-12',revenue:300,income:60,margin_revenue_basis:300}]
  262 |     const release={dataset_id:'future-filter-fixture',fact_delta_version:0,policy_version:'candidate'}
  263 |     app.setOverviewSectorData({daily:monthly.map(row=>({...row,date:row.period+'-15',sector:'All'})),source:{release},observations:{start:'2026-09-15',end:'2027-12-31'}})
  264 |     app.applyDatasetPatch({monthly,release,year_summary:[]})
  265 |     app.setDescriptivePeriod('all',false)
  266 |   })
  267 |   await page.selectOption('#analysisScopeSelect','extended')
```