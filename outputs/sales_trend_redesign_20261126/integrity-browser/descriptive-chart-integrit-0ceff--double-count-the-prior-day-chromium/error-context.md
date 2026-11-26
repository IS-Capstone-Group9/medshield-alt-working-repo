# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: descriptive-chart-integrity.spec.ts >> leap-day comparison clamps once and does not double-count the prior day
- Location: e2e\descriptive-chart-integrity.spec.ts:74:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
-   100,
+   10,
    null,
  ]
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
      - button "Data Upload" [ref=e40] [cursor=pointer]
    - generic [ref=e45]:
      - group "Signed-in MedShield account" [ref=e47]:
        - generic [ref=e48]: MS
        - generic [ref=e49]:
          - generic [ref=e50]: Workspace access
          - generic [ref=e51]: MedShield Account
          - generic [ref=e52]: Secure session
      - generic [ref=e53]:
        - button "Toggle dark mode" [ref=e54] [cursor=pointer]
        - button "Open help" [ref=e57] [cursor=pointer]
        - button "Log Out" [ref=e61] [cursor=pointer]
      - generic [ref=e65]: v2.5 Enterprise Decision Support
  - main [ref=e66]:
    - generic [ref=e67]:
      - generic [ref=e68]:
        - button "Collapse navigation" [expanded] [ref=e69] [cursor=pointer]
        - generic [ref=e71]:
          - generic [ref=e72]: Sales Diagnostics
          - generic [ref=e73]: Revenue, growth, and margin trends
      - generic [ref=e76]:
        - generic [ref=e77]: Historical period
        - combobox "Historical period" [ref=e78]:
          - option "Last 3 Months"
          - option "Last 6 Months"
          - option "Last 12 Months"
          - option "All Time · Yearly"
          - option "Custom Date Range" [selected]
        - generic [ref=e79]:
          - generic [ref=e80]: Comparison view
          - combobox "Comparison view" [ref=e81]:
            - option "Period View"
            - option "Y/Y Compare" [selected]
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
    - generic [ref=e98]:
      - group [ref=e99]:
        - generic "How these metrics are calculated" [ref=e100] [cursor=pointer]
      - generic [ref=e101]:
        - generic [ref=e102]:
          - generic [ref=e103]: Net Sales Revenue
          - generic "₱50.00" [ref=e104]: ₱50
          - generic [ref=e105]: Feb 28, 2024–Feb 29, 2024 · Selected-period total
        - generic [ref=e106]:
          - generic [ref=e107]: Gross Profit
          - generic "Unavailable" [ref=e108]
          - generic [ref=e109]: Feb 28, 2024–Feb 29, 2024 · Before operating expenses
          - paragraph [ref=e110]: Margin-eligible net sales unavailable
        - generic [ref=e111]:
          - generic [ref=e112]: Gross Margin %
          - generic [ref=e113]: Unavailable
          - generic [ref=e114]: Feb 28, 2024–Feb 29, 2024 · Gross profit ÷ net sales from the same margin-eligible records
      - generic [ref=e115]:
        - tablist "Sales analytical outputs" [ref=e116]:
          - tab "Sales trend" [selected] [ref=e117] [cursor=pointer]
          - tab "Growth & margin" [ref=e118] [cursor=pointer]
          - tab "Seasonality" [ref=e119] [cursor=pointer]
          - tab "Disease & weather" [ref=e120] [cursor=pointer]
          - tab "Investigate changes" [ref=e121] [cursor=pointer]
          - tab "Territory baseline" [ref=e122] [cursor=pointer]
        - tabpanel "Sales trend" [ref=e123]:
          - generic [ref=e124]:
            - generic [ref=e125]:
              - generic [ref=e126]:
                - generic [ref=e127]:
                  - generic [ref=e128]: Daily Net Sales
                  - generic [ref=e129]: Feb 28, 2024 – Feb 29, 2024 · Values in pesos; blank periods are unavailable. Sales only; dated gross-profit evidence is unavailable. Leap-day alignment counts each prior-year day once.
                - generic [ref=e130]:
                  - text: Show
                  - combobox "Show" [disabled] [ref=e131]:
                    - option "Net sales" [selected]
                    - option "Gross profit"
                    - option "Sales + profit"
              - paragraph [ref=e132]: From Feb 28 to Feb 29, recorded sales rose by ₱10.00.
              - img "Line chart showing detailed monthly net sales revenue and gross profit movement." [ref=e134]
              - group [ref=e135]:
                - generic "Exact values" [ref=e136] [cursor=pointer]
              - group [ref=e137]:
                - generic "Scope and calculation notes" [ref=e138] [cursor=pointer]
            - complementary [ref=e139]:
              - heading "Compare the same periods" [level=3] [ref=e140]
              - paragraph [ref=e141]: +₱10.00
              - paragraph [ref=e142]: +100.0%
              - paragraph [ref=e143]: Feb 28 vs 2023-02-28. Uses the same recorded periods.
              - button "Explore growth & margin" [ref=e144] [cursor=pointer]
          - generic [ref=e145]:
            - generic [ref=e147]:
              - heading "Monthly sales change" [level=2] [ref=e148]
              - paragraph [ref=e149]: No adjacent observed full-month pairs in this selection. Missing months remain unavailable.
            - paragraph [ref=e150]: No adjacent recorded full months are available to compare.
            - group [ref=e151]:
              - generic "Calculation and exact values" [ref=e152] [cursor=pointer]
      - group [ref=e153]:
        - generic "About this sales view" [ref=e154]
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import path from 'node:path'
  3   | import { readFile } from 'node:fs/promises'
  4   | import ts from 'typescript'
  5   | import { MEDSHIELD_MARKUP, MEDSHIELD_STYLE } from '../lib/medshieldReference'
  6   | import { getExecutableDashboardScript } from '../services/api/dashboard-engine'
  7   | 
  8   | test.beforeEach(async ({ page }) => {
  9   |   await page.route('http://medshield.test/**', route => route.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }))
  10  |   await page.goto('http://medshield.test/')
  11  |   await page.setContent(`<style>${MEDSHIELD_STYLE}</style>${MEDSHIELD_MARKUP}`)
  12  |   await page.evaluate(() => { window.fetch = async () => new Response('{}', { status: 503 }) })
  13  |   await page.addScriptTag({ path: path.resolve('node_modules/chart.js/dist/chart.umd.js') })
  14  |   await page.evaluate(script => new Function(script)(), getExecutableDashboardScript())
  15  | })
  16  | 
  17  | async function financialFixture(page: Page) {
  18  |   await page.evaluate(() => {
  19  |     const app = window as any
  20  |     app.showPage('revenue')
  21  |     app.applyDatasetPatch({ monthly: [
  22  |       {period:'2024-01',revenue:100,income:20}, {period:'2024-02',revenue:100,income:20},
  23  |       {period:'2025-01',revenue:200,income:40}, {period:'2025-02',revenue:200,income:40},
  24  |     ], year_summary: [] })
  25  |     app.setSalesSectorsData({ rows: ['2024','2025'].flatMap(year => [
  26  |       {date:year+'-01-20',period:year+'-01',revenue:10,income:2,margin_revenue_basis:10},
  27  |       {date:year+'-02-10',period:year+'-02',revenue:10,income:2,margin_revenue_basis:10},
  28  |     ]), source:{file:'synthetic regression fixture',excluded:{}} })
  29  |     app.setDescriptivePeriod('custom')
  30  |     app.setCustomDateRange('2025-01-15','2025-02-15')
  31  |     app.setDescriptiveGranularity('yearly')
  32  |     app.setDescriptiveComparisonMode('yoy')
  33  |   })
  34  | }
  35  | 
  36  | test('yearly custom comparison uses exact dates for both overlays and growth', async ({ page }) => {
  37  |   await financialFixture(page)
  38  |   const result = await page.evaluate(() => {
  39  |     const app = window as any
  40  |     const detail = app.Chart.getChart(document.getElementById('revenueDetailChart'))
  41  |     return { current:detail.data.datasets[0].data,
  42  |       prior:detail.data.datasets.find((d:any)=>d.label.startsWith('Prior-year Net Sales')).data,
  43  |       growth:app.Chart.getChart(document.getElementById('growthChart')).data.datasets[0].data }
  44  |   })
  45  |   expect(result).toEqual({current:[20],prior:[20],growth:[0]})
  46  |   await expect(page.locator('#salesGrowthTable')).toContainText('2/12 months matched')
  47  | })
  48  | 
  49  | test('one peso scale includes prior values and margin rejects a negative revenue basis', async ({ page }) => {
  50  |   await financialFixture(page)
  51  |   await page.evaluate(() => {
  52  |     const app=window as any
  53  |     app.setSalesSectorsData({rows:[
  54  |       {date:'2024-01-20',period:'2024-01',revenue:1000,income:200,margin_revenue_basis:1000},
  55  |       {date:'2025-01-20',period:'2025-01',revenue:100,income:-10,margin_revenue_basis:-100},
  56  |     ],source:{file:'synthetic regression fixture',excluded:{}}})
  57  |     app.setCustomDateRange('2025-01-01','2025-01-31')
  58  |     app.setDescriptiveGranularity('monthly')
  59  |   })
  60  |   await page.selectOption('#salesTrendMeasureSelect', 'both')
  61  |   const result=await page.evaluate(()=>{
  62  |     const app=window as any, detail=app.Chart.getChart(document.getElementById('revenueDetailChart'))
  63  |     return {max:detail.scales.revenue.max,min:detail.scales.revenue.min,
  64  |       axes:[...new Set(detail.data.datasets.map((d:any)=>d.yAxisID))],
  65  |       margin:app.Chart.getChart(document.getElementById('marginChart')).data.datasets[0].data}
  66  |   })
  67  |   expect(result.max).toBeGreaterThanOrEqual(1000)
  68  |   expect(result.min).toBeLessThanOrEqual(-10)
  69  |   expect(result.axes).toEqual(['revenue'])
  70  |   expect(result.margin).toEqual([null])
  71  |   await page.screenshot({path:test.info().outputPath('sales.png'),fullPage:true})
  72  | })
  73  | 
  74  | test('leap-day comparison clamps once and does not double-count the prior day', async ({ page }) => {
  75  |   await financialFixture(page)
  76  |   await page.evaluate(() => {
  77  |     const app=window as any
  78  |     app.setSalesSectorsData({rows:[
  79  |       {date:'2023-02-28',period:'2023-02',revenue:10},
  80  |       {date:'2024-02-28',period:'2024-02',revenue:20},
  81  |       {date:'2024-02-29',period:'2024-02',revenue:30},
  82  |     ],source:{file:'synthetic regression fixture',excluded:{}}})
  83  |     app.setCustomDateRange('2024-02-28','2024-02-29');app.setDescriptiveGranularity('auto')
  84  |   })
  85  |   const result=await page.evaluate(()=>{
  86  |     const app=window as any, chart=app.Chart.getChart(document.getElementById('growthChart'))
  87  |     return chart.data.datasets[0].data
  88  |   })
> 89  |   expect(result).toEqual([100,null])
      |                  ^ Error: expect(received).toEqual(expected) // deep equality
  90  |   await expect(page.locator('#salesGrowthTable')).not.toContainText('2023-02-29')
  91  |   await expect(page.locator('#salesComparisonSubtitle')).toContainText('each prior-year day once')
  92  | })
  93  | 
  94  | test('regional net sales retain negative areas and withhold invalid concentration shares', async ({ page }) => {
  95  |   await page.evaluate(() => {
  96  |     const app=window as any
  97  |     app.showPage('territory');app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-12-31')
  98  |     const row=(territory:string,region:string|null,revenue:number)=>({date:'2025-02-15',period:'2025-02',territory,region,revenue,row_count:1,product:'Fixture',sector:'Private'})
  99  |     app.setSalesSectorsData({rows:[row('Quezon','CALABARZON',100),row('Batangas','CALABARZON',-20),row('Camarines Sur','Bicol',-10),row('Unassigned geography',null,7)],source:{file:'synthetic regression fixture',excluded:{}}})
  100 |   })
  101 |   const result=await page.evaluate(()=>{
  102 |     const app=window as any, chart=app.Chart.getChart(document.getElementById('sectorRevenueChart'))
  103 |     return {labels:chart.data.labels,net:chart.data.datasets[0].data,
  104 |       share:app.Chart.getChart(document.getElementById('sectorParetoChart')).data.datasets[1].data}
  105 |   })
  106 |   expect(result).toEqual({labels:['CALABARZON','Bicol'],net:[80,-10],share:[null,null]})
  107 |   await expect(page.locator('#areaMappedRevenue')).toContainText('70')
  108 |   await expect(page.locator('#areaMappedRevenueNote')).toContainText('₱7')
  109 |   await expect(page.locator('#sectorProfileTable tbody tr')).toHaveCount(3)
  110 |   await expect(page.locator('#sectorProfileTable tfoot')).toContainText('1 / 12')
  111 |   await expect(page.locator('#areaTopThreeShare')).toHaveText('Unavailable')
  112 |   await page.screenshot({path:test.info().outputPath('areas.png'),fullPage:true})
  113 | })
  114 | 
  115 | test('product presentation reconciles returns and all ABC classes', async ({ page }) => {
  116 |   await page.evaluate(() => {
  117 |     const app=window as any
  118 |     app.showPage('products');app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-12-31')
  119 |     app.setSalesSectorsData({rows:[
  120 |       {product:'Dominant',revenue:96,positive_sales:96,returns_value:0,period:'2025-02'},
  121 |       {product:'Small',revenue:4,positive_sales:4,returns_value:0,period:'2025-02'},
  122 |       {product:'Return only',revenue:-1,positive_sales:0,returns_value:-1,period:'2025-02'},
  123 |     ],source:{file:'synthetic regression fixture',excluded:{}}})
  124 |   })
  125 |   const result=await page.evaluate(()=>{
  126 |     const app=window as any, abc=app.Chart.getChart(document.getElementById('abcChart')),
  127 |       bar=app.Chart.getChart(document.getElementById('productBarChart'))
  128 |     return {labels:abc.data.labels,counts:abc.data.datasets[0].data,
  129 |       amounts:bar.data.datasets.map((d:any)=>d.data),min:app.Chart.getChart(document.getElementById('paretoCurveChart')).scales.y.min}
  130 |   })
  131 |   expect(result).toEqual({labels:['A · Largest contributors','B · Next contributors','C · Remaining contributors','Unclassified · Not grouped'],counts:[1,0,1,1],amounts:[[96,4,0],[0,0,-1]],min:0})
  132 |   await expect(page.locator('#productDisplayScope')).toContainText('Sales groups: all 3 names in this period and category')
  133 |   await expect(page.locator('#abcChart').locator('xpath=ancestor::div[contains(@class,"chart-card")]')).toContainText('A: 96.0%')
  134 |   await page.screenshot({path:test.info().outputPath('products.png'),fullPage:true})
  135 |   await page.setViewportSize({width:390,height:844})
  136 |   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  137 | })
  138 | 
  139 | test('initial history uses observed annual sales rather than current-year gap estimates', async ({page})=>{
  140 |   await page.evaluate(()=>{
  141 |     const app=window as any
  142 |     app.applyDatasetPatch({monthly:[{period:'2024-01',revenue:100,income:20},{period:'2025-01',revenue:200,income:40}],year_summary:[]})
  143 |     app.showPage('overview')
  144 |   })
  145 |   await expect(page.locator('#descriptivePeriodSelect')).toHaveValue('all')
  146 |   const chart=await page.evaluate(()=>{
  147 |     const c=(window as any).Chart.getChart(document.getElementById('overviewBaselineChart'))
  148 |     return {labels:c.data.labels,values:c.data.datasets[0].data,curvature:c.data.datasets[0].tension}
  149 |   })
  150 |   expect(chart.values).toEqual([100,200])
  151 |   expect(chart.labels).toHaveLength(2)
  152 |   expect(chart.curvature).toBe(0)
  153 |   await expect(page.locator('#overviewRevenueEvidence')).toContainText('no gap estimates')
  154 |   await expect(page.locator('#overviewBaselineChart').locator('xpath=ancestor::div[contains(@class,"chart-card")]')).toContainText('Observed endpoints')
  155 | })
  156 | 
  157 | test('observations and estimates form one connected line with marked transition segments', async ({page})=>{
  158 |   await page.evaluate(()=>{
  159 |     const app=window as any
  160 |     app.applyDatasetPatch({monthly:[
  161 |       {period:'2024-01',revenue:100,income:20}, {period:'2024-02',revenue:200,income:40},
  162 |       {period:'2024-03',revenue:150,income:30}, {period:'2025-01',revenue:300,income:60},
  163 |       {period:'2025-03',revenue:450,income:90},
  164 |     ],year_summary:[]})
  165 |     app.setDescriptivePeriod('custom');app.setDescriptiveGranularity('monthly');app.setCustomDateRange('2025-01-01','2025-03-31')
  166 |   })
  167 |   for (const pageName of ['overview','revenue']) {
  168 |     await page.evaluate(name=>(window as any).showPage(name),pageName)
  169 |     const id=pageName==='overview'?'overviewBaselineChart':'revenueDetailChart'
  170 |     await page.waitForFunction(id => Boolean((window as any).Chart.getChart(document.getElementById(id))?.data.datasets.length), id)
  171 |     const result=await page.evaluate(id=>{
  172 |       const chart=(window as any).Chart.getChart(document.getElementById(id))
  173 |       const data=chart.data.datasets[0]
  174 |       const raw=chart.config.data.datasets[0]
  175 |       return {values:data.data,points:data.pointStyle,evidence:data.evidence,
  176 |         segments:chart.getDatasetMeta(0).dataset.segments.map((s:any)=>({start:s.start,end:s.end})),
  177 |         firstDash:raw.segment.borderDash({p0DataIndex:0,p1DataIndex:1}),
  178 |         secondDash:raw.segment.borderDash({p0DataIndex:1,p1DataIndex:2}),
  179 |         tooltip:chart.config.options.plugins.tooltip.callbacks.label({dataset:data,dataIndex:1,raw:200})}
  180 |     },id)
  181 |     expect(result.values).toEqual([300,200,450])
  182 |     expect(result.points).toEqual(['circle','triangle','circle'])
  183 |     expect(result.evidence).toEqual(['actual','estimate','actual'])
  184 |     expect(result.firstDash).toEqual([6,4]);expect(result.secondDash).toEqual([6,4])
  185 |     expect(result.segments).toEqual([{start:0,end:2}])
  186 |     expect(result.tooltip).toContain('Gap estimate')
  187 |   }
  188 |   await expect(page.locator('#salesNetRevenue')).toHaveText('₱750')
  189 |   await page.locator('#revenueDetailChart').locator('xpath=ancestor::div[contains(@class,"chart-card")]').screenshot({path:test.info().outputPath('connected-estimates.png')})
```