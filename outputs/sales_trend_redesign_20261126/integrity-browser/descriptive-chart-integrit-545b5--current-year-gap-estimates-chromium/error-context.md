# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: descriptive-chart-integrity.spec.ts >> initial history uses observed annual sales rather than current-year gap estimates
- Location: e2e\descriptive-chart-integrity.spec.ts:139:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('#overviewRevenueEvidence')
Expected substring: "no gap estimates"
Received string:    "All Time · 2024–2025 · Yearly · Recorded net sales; gap estimates excluded"
Timeout: 5000ms

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for locator('#overviewRevenueEvidence')
    13 × locator resolved to <div id="overviewRevenueEvidence">All Time · 2024–2025 · Yearly · Recorded net sale…</div>
       - unexpected value "All Time · 2024–2025 · Yearly · Recorded net sales; gap estimates excluded"

```

```yaml
- complementary:
  - img "MedShield logo"
  - text: MedShield Pharma Corp.
  - navigation:
    - text: Analytics
    - button "Overview":
      - img
      - text: Overview
    - button "Sales Diagnostics":
      - img
      - text: Sales Diagnostics
    - button "Product Prioritization":
      - img
      - text: Product Prioritization
    - button "Area Prioritization":
      - img
      - text: Area Prioritization
    - text: DSS
    - button "Forecast Modeling":
      - img
      - text: Forecast Modeling
    - button "Prescriptive Planning":
      - img
      - text: Prescriptive Planning
    - button "Data Upload":
      - img
      - text: Data Upload
  - group "Signed-in MedShield account": Workspace access MedShield Account Secure session
  - button "Toggle dark mode":
    - img
  - button "Open help":
    - img
  - button "Log Out":
    - img
  - text: v2.5 Enterprise Decision Support
- main:
  - button "Collapse navigation" [expanded]:
    - img
  - text: Recorded sales overview Sales, profit and coverage
  - heading "Recorded sales overview" [level=1]
  - paragraph: All buyers · Jan 2024–Jan 2025
  - paragraph: Approval pending
  - button "Export sector CSV" [disabled]
  - button "Filters"
  - text: Historical period
  - combobox "Historical period":
    - option "Last 3 Months"
    - option "Last 6 Months"
    - option "Last 12 Months"
    - option "All Time · Yearly" [selected]
    - option "Custom Date Range"
  - text: Comparison view
  - combobox "Comparison view":
    - option "Period View" [selected]
    - option "Y/Y Compare"
  - img
  - text: "Data source:"
  - strong: Pending verification
  - text: "| Refresh schedule:"
  - strong: Not configured
  - text: "| Last loaded:"
  - strong: Unavailable
  - text: EXTERNAL SOURCES NOT VERIFIED Net sales ₱300 Gross profit ₱60 Latest-year sales growth +100.0%
  - paragraph: Jan 2025 vs Jan 2024 · 1 of 1 months matched
  - group: Month pairs
  - text: Sales record coverage 2 of 13 How did sales and gross profit change? VALIDATED (Local ERP) All Time · 2024–2025 · Yearly · 2/2 periods observed. Observed sales and gross profit. Yearly Detail Show
  - combobox "Show":
    - option "Net sales"
    - option "Gross profit"
    - option "Sales and gross profit" [selected]
  - img "Sales and gross profit (₱) over All Time · 2024–2025 · Yearly; observed values and labeled gap estimates"
  - group: Trend summary and reading notes
  - group: Data coverage and comparison notes
  - text: Sales · Candidate
  - strong: Forecast
  - text: · Unpublished
  - strong: Planning
  - text: · Scenarios only
  - group: Publication limits
  - group: Explore sales, forecasts and planning
  - img
  - strong: "Scenario-Only Mode Warning:"
  - text: External DOH surveillance synchronization is currently pending. Analytics are operating in fallback local data mode.
  - region "Observed sales patterns and coverage":
    - region "Monthly averages and coverage":
      - heading "Monthly averages and coverage" [level=2]
      - region "Average net sales by month":
        - heading "Average net sales by month" [level=2]
        - paragraph: 2 recorded months · Estimates excluded
        - img "Average observed net sales by calendar month; values and sample counts in the table below"
        - group: Method and observed month counts
      - region "Sales record coverage by year":
        - heading "Sales record coverage by year" [level=2]
        - paragraph: 2 of 13 elapsed months recorded
        - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below"
        - group: Coverage denominator and values
    - heading "Monthly sales calendar" [level=2]
    - paragraph: "Highest observed month: 2025-01 · ₱200"
    - table "Monthly net sales calendar. Colour bands show sales amounts, not performance targets.":
      - rowgroup:
        - row "Year Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec":
          - columnheader "Year"
          - columnheader "Jan"
          - columnheader "Feb"
          - columnheader "Mar"
          - columnheader "Apr"
          - columnheader "May"
          - columnheader "Jun"
          - columnheader "Jul"
          - columnheader "Aug"
          - columnheader "Sep"
          - columnheader "Oct"
          - columnheader "Nov"
          - columnheader "Dec"
      - rowgroup:
        - 'row "2024 2024-01: ₱100 observed net sales 2024-02: No observation in selected scope 2024-03: No observation in selected scope 2024-04: No observation in selected scope 2024-05: No observation in selected scope 2024-06: No observation in selected scope 2024-07: No observation in selected scope 2024-08: No observation in selected scope 2024-09: No observation in selected scope 2024-10: No observation in selected scope 2024-11: No observation in selected scope 2024-12: No observation in selected scope"':
          - rowheader "2024"
          - 'cell "2024-01: ₱100 observed net sales"':
            - 'button "2024-01: ₱100 observed net sales"'
          - 'cell "2024-02: No observation in selected scope"':
            - 'button "2024-02: No observation in selected scope"': –
          - 'cell "2024-03: No observation in selected scope"':
            - 'button "2024-03: No observation in selected scope"': –
          - 'cell "2024-04: No observation in selected scope"':
            - 'button "2024-04: No observation in selected scope"': –
          - 'cell "2024-05: No observation in selected scope"':
            - 'button "2024-05: No observation in selected scope"': –
          - 'cell "2024-06: No observation in selected scope"':
            - 'button "2024-06: No observation in selected scope"': –
          - 'cell "2024-07: No observation in selected scope"':
            - 'button "2024-07: No observation in selected scope"': –
          - 'cell "2024-08: No observation in selected scope"':
            - 'button "2024-08: No observation in selected scope"': –
          - 'cell "2024-09: No observation in selected scope"':
            - 'button "2024-09: No observation in selected scope"': –
          - 'cell "2024-10: No observation in selected scope"':
            - 'button "2024-10: No observation in selected scope"': –
          - 'cell "2024-11: No observation in selected scope"':
            - 'button "2024-11: No observation in selected scope"': –
          - 'cell "2024-12: No observation in selected scope"':
            - 'button "2024-12: No observation in selected scope"': –
        - 'row "2025 2025-01: ₱200 observed net sales 2025-02: Outside the selected period 2025-03: Outside the selected period 2025-04: Outside the selected period 2025-05: Outside the selected period 2025-06: Outside the selected period 2025-07: Outside the selected period 2025-08: Outside the selected period 2025-09: Outside the selected period 2025-10: Outside the selected period 2025-11: Outside the selected period 2025-12: Outside the selected period"':
          - rowheader "2025"
          - 'cell "2025-01: ₱200 observed net sales"':
            - 'button "2025-01: ₱200 observed net sales"'
          - 'cell "2025-02: Outside the selected period"':
            - 'button "2025-02: Outside the selected period"'
          - 'cell "2025-03: Outside the selected period"':
            - 'button "2025-03: Outside the selected period"'
          - 'cell "2025-04: Outside the selected period"':
            - 'button "2025-04: Outside the selected period"'
          - 'cell "2025-05: Outside the selected period"':
            - 'button "2025-05: Outside the selected period"'
          - 'cell "2025-06: Outside the selected period"':
            - 'button "2025-06: Outside the selected period"'
          - 'cell "2025-07: Outside the selected period"':
            - 'button "2025-07: Outside the selected period"'
          - 'cell "2025-08: Outside the selected period"':
            - 'button "2025-08: Outside the selected period"'
          - 'cell "2025-09: Outside the selected period"':
            - 'button "2025-09: Outside the selected period"'
          - 'cell "2025-10: Outside the selected period"':
            - 'button "2025-10: Outside the selected period"'
          - 'cell "2025-11: Outside the selected period"':
            - 'button "2025-11: Outside the selected period"'
          - 'cell "2025-12: Outside the selected period"':
            - 'button "2025-12: Outside the selected period"'
    - paragraph: Hover or focus a month to see its exact value or status.
    - paragraph: Low >₱0 and <₱5M Mid ₱5M–<₱10M High ≥₱10M 0Zero −Negative –Missing Outside period
    - paragraph: Colour bands show sales amounts, not performance targets. Missing months have no recorded value.
    - group: How to read this calendar
    - heading "Gross margin over time" [level=2]
    - paragraph: All · All Time · 2024–2025 · Yearly · 0/2 periods have an interpretable margin
    - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below"
    - paragraph
    - group: Margin calculation, values and coverage
  - text: DSS Executive Takeaway Baseline Stability & Epidemic Surge Readiness Historical sales measure fulfilled orders. Compare net sales revenue and gross profit using the selected data period; operating expenses and unfulfilled demand are unavailable.
```

# Test source

```ts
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
  89  |   expect(result).toEqual([100,null])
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
> 153 |   await expect(page.locator('#overviewRevenueEvidence')).toContainText('no gap estimates')
      |                                                          ^ Error: expect(locator).toContainText(expected) failed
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
  190 | })
  191 | 
  192 | test('STL breaks gaps, explains full-history components, and keeps export free of plot-only gaps', async ({page})=>{
  193 |   // Compile the actual component into this isolated fixture page; no API credentials or app server.
  194 |   const sources=await Promise.all(['analytical-scope-csv.ts','stl-view-model.ts','stl-panel.ts'].map(name=>readFile(path.resolve('services/api',name),'utf8')))
  195 |   const compiled=ts.transpileModule(sources.map(source=>source.replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n'),{reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.None}})
  196 |   expect(compiled.diagnostics?.filter(d=>d.category===ts.DiagnosticCategory.Error)).toEqual([])
  197 |   const script=compiled.outputText
  198 |   await page.evaluate(()=>{
  199 |     const app=window as any;app.showPage('revenue')
  200 |     app.getJson=async()=>({release:{fact_delta_version:16,dataset_id:'fixture',policy_version:'fixture'},parameters:{period:12,seasonal_window:13,robust:true,missing_policy:'no fill'},rows:[
  201 |       {period:'2024-01',observed:12,trend:10,seasonal:2,residual:0,segment_start:'2024-01',segment_end:'2024-01'},
  202 |       {period:'2024-03',observed:18,trend:20,seasonal:3,residual:-5,segment_start:'2024-03',segment_end:'2024-03'},
  203 |     ]})
  204 |   })
  205 |   await page.addScriptTag({content:script})
  206 |   await page.evaluate(()=>(window as any).installStlPanel(document.body))
  207 |   await page.getByRole('tab', {name:'Seasonality',exact:true}).click()
  208 |   await expect(page.locator('#descriptiveStlPanel canvas')).toHaveCount(3)
  209 |   const plots=await page.locator('#descriptiveStlPanel canvas').evaluateAll(canvases=>canvases.map(canvas=>{
  210 |     const c=(window as any).Chart.getChart(canvas);return {labels:c.data.labels,values:c.data.datasets[0].data,span:c.data.datasets[0].spanGaps}
  211 |   }))
  212 |   expect(plots[0]).toEqual({labels:['2024-01','2024-02','2024-03'],values:[12,null,18],span:false})
  213 |   expect(plots[1].values).toEqual([2,null,3])
  214 |   await expect(page.locator('#descriptiveStlPanel')).toContainText('Independent of the date filter')
  215 |   await expect(page.locator('#descriptiveStlPanel')).toContainText('Largest unusual difference')
  216 |   await expect(page.locator('.sales-seasonal-extremes li')).toHaveCount(2)
  217 |   await page.getByText('See all monthly effects', { exact: true }).click()
  218 |   await expect(page.getByText('See all monthly effects', { exact: true }).locator('..').locator('canvas')).toBeVisible()
  219 |   await page.locator('#stlResidualDetail summary').click()
  220 |   await expect(page.locator('#stlResidualDetail canvas')).toBeVisible()
  221 |   const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export STL components'}).click()
  222 |   const csv=await readFile((await(await download).path())!,'utf8')
  223 |   expect(csv).not.toContain('2024-02')
  224 |   expect(csv.trim().split('\r\n')).toHaveLength(3)
  225 |   await page.locator('#descriptiveStlPanel').screenshot({path:test.info().outputPath('stl.png')})
  226 | })
  227 | 
```