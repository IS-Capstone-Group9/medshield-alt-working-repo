# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sector-overview.spec.ts >> single graph retains date overlays, full history and responsive filter placement
- Location: e2e\sector-overview.spec.ts:205:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 6
+ Received  + 6

  Array [
    Array [
      200,
-     100,
+     90,
    ],
    Array [
-     null,
-     100,
+     50,
+     150,
    ],
    Array [
      20,
-     -10,
+     -12,
    ],
    Array [
-     null,
-     20,
+     10,
+     25,
    ],
  ]
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - complementary [ref=e3]:
    - generic [ref=e5]:
      - img "MedShield logo" [ref=e7]
      - generic [ref=e8]:
        - generic [ref=e9]: MedShield
        - generic [ref=e10]: Pharma Corp.
    - navigation [ref=e11]:
      - generic [ref=e12]: Analytics
      - button "Overview" [ref=e13] [cursor=pointer]
      - button "Sales Diagnostics" [ref=e20] [cursor=pointer]
      - button "Product Prioritization" [ref=e24] [cursor=pointer]
      - button "Area Prioritization" [ref=e28] [cursor=pointer]
      - generic [ref=e33]: DSS
      - button "Forecast Modeling" [ref=e34] [cursor=pointer]
      - button "Prescriptive Planning" [ref=e37] [cursor=pointer]
      - button "Data Upload" [ref=e41] [cursor=pointer]
    - generic [ref=e46]:
      - group "Signed-in MedShield account" [ref=e48]:
        - generic [ref=e49]: MS
        - generic [ref=e50]:
          - generic [ref=e51]: Workspace access
          - generic [ref=e52]: MedShield Account
          - generic [ref=e53]: Secure session
      - generic [ref=e56]:
        - button "Open help" [ref=e57] [cursor=pointer]
        - button "Log Out" [ref=e61] [cursor=pointer]
      - generic [ref=e65]: v2.5 Enterprise Decision Support
  - main [ref=e66]:
    - generic [ref=e67]:
      - generic [ref=e68]:
        - button "Collapse navigation" [expanded] [ref=e69] [cursor=pointer]
        - generic [ref=e71]:
          - generic [ref=e72]: Recorded sales overview
          - generic [ref=e73]: Sales, profit and coverage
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
    - generic [ref=e97]:
      - generic [ref=e98]:
        - complementary "Evidence and publication status" [ref=e99]:
          - generic [ref=e100]: Financial scope · Itemized
          - generic [ref=e101]:
            - strong [ref=e102]: Forecast
            - text: · Unpublished
          - generic [ref=e103]:
            - strong [ref=e104]: Planning
            - text: · Scenarios only
          - group [ref=e105]:
            - generic "Publication limits" [ref=e106] [cursor=pointer]
        - generic [ref=e107]:
          - generic [ref=e108]:
            - generic [ref=e109]: Itemized net sales
            - generic [ref=e116]: ₱290
          - generic [ref=e117]:
            - generic [ref=e118]: Gross profit
            - generic [ref=e119]: ₱8
          - generic [ref=e120]:
            - generic [ref=e121]: Sales growth vs prior year
            - generic [ref=e122]: +45.0%
          - generic [ref=e123]:
            - generic [ref=e124]: Sales record coverage
            - generic [ref=e125]: 2/12
        - generic [ref=e126]:
          - region [ref=e127]:
            - generic [ref=e128]:
              - paragraph [ref=e129]: What happened?
              - heading "Descriptive" [level=2] [ref=e130]
            - paragraph [ref=e131]: ₱290 recorded net sales · 2/12 months observed.
            - paragraph [ref=e132]: Monthly net sales
            - img "Observed monthly net sales in pesos; missing months remain gaps." [ref=e134]
            - group [ref=e135]:
              - generic "Scope and interpretation" [ref=e136] [cursor=pointer]
            - button "Explore current metrics and trends" [ref=e138] [cursor=pointer]
          - region [ref=e139]:
            - generic [ref=e140]:
              - paragraph [ref=e141]: What changed, and what needs investigation?
              - heading "Diagnostic" [level=2] [ref=e142]
            - paragraph [ref=e143]: "Largest adjacent-month sales change: 2025-01 → 2025-02 · -₱110."
            - paragraph [ref=e144]: Change from the preceding observed month
            - img "Adjacent closed-month net-sales changes in pesos. Missing months excluded; not verified causes." [ref=e146]
            - group [ref=e147]:
              - generic "Scope and interpretation" [ref=e148] [cursor=pointer]
            - button "Investigate recorded change" [ref=e150] [cursor=pointer]
          - region [ref=e151]:
            - generic [ref=e152]:
              - paragraph [ref=e153]: What could happen next?
              - heading "Predictive" [level=2] [ref=e154]
            - paragraph [ref=e155]: Forecast evidence unavailable here. Load the forecast summary or open Forecast Modeling to review source-backed evidence.
            - paragraph [ref=e156]: Observed history and available forecast evidence
            - status [ref=e157]: Source evidence unavailable for this chart.
            - group [ref=e158]:
              - generic "Scope and interpretation" [ref=e159] [cursor=pointer]
            - generic [ref=e160]:
              - button "Review forecasts" [ref=e161] [cursor=pointer]
              - button "Refresh forecast chart" [ref=e162] [cursor=pointer]
          - region [ref=e163]:
            - generic [ref=e164]:
              - paragraph [ref=e165]: What should we review or do next?
              - heading "Prescriptive" [level=2] [ref=e166]
            - paragraph [ref=e167]: Review 10 months without sales records before interpreting trends or setting a planning scenario.
            - paragraph [ref=e168]: Sales-record coverage · planning readiness
            - img "Observed and unavailable selected months; review coverage before planning." [ref=e170]
            - group [ref=e171]:
              - generic "Scope and interpretation" [ref=e172] [cursor=pointer]
            - button "Review planning assumptions" [ref=e174] [cursor=pointer]
        - generic [ref=e178]:
          - strong [ref=e179]: "Scenario-Only Mode Warning:"
          - text: External DOH surveillance synchronization is currently pending. Analytics are operating in fallback local data mode.
        - generic [ref=e180]:
          - generic [ref=e181]:
            - generic [ref=e182]:
              - generic [ref=e183]:
                - text: Sales performance
                - generic [ref=e184]: VALIDATED (Local ERP)
              - generic [ref=e185]: Jan 1, 2025 – Dec 31, 2025
            - generic [ref=e186]: Y/Y Compare
            - generic [ref=e187]:
              - text: Show
              - combobox "Show" [ref=e188]:
                - option "Sales and gross profit"
                - option "Net sales" [selected]
                - option "Gross profit"
          - article [ref=e190]:
            - generic [ref=e191]:
              - heading "All sectors" [level=3] [ref=e192]
              - generic [ref=e193]:
                - text: Buyer sector
                - combobox "Buyer sector" [ref=e194]:
                  - option "All sectors" [selected]
                  - option "Government"
                  - option "Private"
                  - option "Internal"
            - paragraph [ref=e195]: "All · Recorded periods — Sales: 2/12 · Gross profit: 2/12 · prior-year overlay; missing matches stay unavailable"
            - 'img "All: Net sales (₱) over Jan 1, 2025 – Dec 31, 2025. Exact values and coverage in the following table." [ref=e197]'
            - button "Export CSV" [ref=e199] [cursor=pointer]
            - group [ref=e200]:
              - generic "Values and coverage" [ref=e201] [cursor=pointer]
          - group [ref=e202]:
            - generic "How to read this graph" [ref=e203] [cursor=pointer]
          - group [ref=e204]:
            - generic "Data coverage and comparison notes" [ref=e205] [cursor=pointer]
        - region "Observed sales patterns and coverage" [ref=e206]:
          - region [ref=e207]:
            - heading "Monthly averages and coverage" [level=2] [ref=e208]
            - generic [ref=e209]:
              - region [ref=e210]:
                - generic [ref=e212]:
                  - heading "Average sales by calendar month" [level=2] [ref=e213]
                  - paragraph [ref=e214]: 2 observed months · estimates excluded
                - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e216]
                - group [ref=e217]:
                  - generic "Method and observed month counts" [ref=e218] [cursor=pointer]
              - region [ref=e219]:
                - generic [ref=e221]:
                  - heading "Observed months by year" [level=2] [ref=e222]
                  - paragraph [ref=e223]: 2/12 selected elapsed months observed
                - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e225]
                - group [ref=e226]:
                  - generic "Coverage denominator and values" [ref=e227] [cursor=pointer]
          - generic [ref=e228]:
            - generic [ref=e230]:
              - heading "Monthly sales calendar" [level=2] [ref=e231]
              - paragraph [ref=e232]: "Highest observed month: 2025-01 · ₱200"
            - generic [ref=e233]:
              - table "Observed monthly net sales calendar" [ref=e234]:
                - rowgroup [ref=e235]:
                  - row [ref=e236]:
                    - columnheader "Year" [ref=e237]
                    - columnheader "Jan" [ref=e238]
                    - columnheader "Feb" [ref=e239]
                    - columnheader "Mar" [ref=e240]
                    - columnheader "Apr" [ref=e241]
                    - columnheader "May" [ref=e242]
                    - columnheader "Jun" [ref=e243]
                    - columnheader "Jul" [ref=e244]
                    - columnheader "Aug" [ref=e245]
                    - columnheader "Sep" [ref=e246]
                    - columnheader "Oct" [ref=e247]
                    - columnheader "Nov" [ref=e248]
                    - columnheader "Dec" [ref=e249]
                - rowgroup [ref=e250]:
                  - row [ref=e251]:
                    - rowheader "2025" [ref=e252]
                    - cell [ref=e253]:
                      - 'button "2025-01: ₱200 observed net sales" [ref=e254]'
                    - cell [ref=e255]:
                      - 'button "2025-02: ₱90 observed net sales" [ref=e256]'
                    - cell [ref=e257]:
                      - 'button "2025-03: No observation in selected scope" [ref=e258]': –
                    - cell [ref=e259]:
                      - 'button "2025-04: No observation in selected scope" [ref=e260]': –
                    - cell [ref=e261]:
                      - 'button "2025-05: No observation in selected scope" [ref=e262]': –
                    - cell [ref=e263]:
                      - 'button "2025-06: No observation in selected scope" [ref=e264]': –
                    - cell [ref=e265]:
                      - 'button "2025-07: No observation in selected scope" [ref=e266]': –
                    - cell [ref=e267]:
                      - 'button "2025-08: No observation in selected scope" [ref=e268]': –
                    - cell [ref=e269]:
                      - 'button "2025-09: No observation in selected scope" [ref=e270]': –
                    - cell [ref=e271]:
                      - 'button "2025-10: No observation in selected scope" [ref=e272]': –
                    - cell [ref=e273]:
                      - 'button "2025-11: No observation in selected scope" [ref=e274]': –
                    - cell [ref=e275]:
                      - 'button "2025-12: No observation in selected scope" [ref=e276]': –
              - paragraph [ref=e277]: Select a month to inspect its observed net sales.
            - paragraph [ref=e278]:
              - generic [ref=e279]: "Blue: sales"
              - generic [ref=e280]: "Red: negative sales"
              - generic [ref=e281]: "White: zero"
              - generic [ref=e282]: "Gray: unavailable"
            - group [ref=e283]:
              - generic "How to read this calendar" [ref=e284] [cursor=pointer]
          - generic [ref=e285]:
            - generic [ref=e287]:
              - heading "How did gross margin change over time?" [level=2] [ref=e288]
              - paragraph [ref=e289]: All · Jan 1, 2025 – Dec 31, 2025 · 2/12 periods have an interpretable margin
            - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=e291]
            - group [ref=e292]:
              - generic "Margin calculation, values and coverage" [ref=e293] [cursor=pointer]
      - generic [ref=e295]:
        - generic [ref=e296]: DSS Executive Takeaway
        - generic [ref=e297]: Baseline Stability & Epidemic Surge Readiness
        - generic [ref=e298]: Historical sales measure fulfilled orders. Compare net sales revenue and gross profit using the selected data period; operating expenses and unfulfilled demand are unavailable.
```

# Test source

```ts
  111 | test('exact-date and matched annual overlays keep sector and matching margin basis',async({page})=>{
  112 |   await page.selectOption('#overviewBuyerSector','Government')
  113 |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31');app.setDescriptiveGranularity('auto')})
  114 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱200')
  115 |   expect(await page.evaluate(()=>(window as any).getDiagnosticScope().sector)).toBe('Government')
  116 |   await page.evaluate(()=>{const app=window as any;app.setCustomDateRange('2025-01-01','2025-12-31');app.setDescriptiveGranularity('yearly');app.setDescriptiveComparisonMode('yoy')})
  117 |   expect(await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('overviewMarginChart')).data.datasets[0].data)).toEqual([-10])
  118 |   await expect(page.locator('#overviewTrendValues')).toContainText('1/12 observed months')
  119 | })
  120 | 
  121 | test('comparison retains sector in inspection and clears stale results on failure before same-scope retry',async({page})=>{
  122 |   const compiled=ts.transpileModule(await readFile(path.resolve('services/api/overview-sector-comparison.ts'),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
  123 |   await page.evaluate(compiled=>{
  124 |     const app=window as any;app.__comparisonFail=false;app.__inspections=[]
  125 |     window.addEventListener('medshield:diagnostic-open',(event:Event)=>app.__inspections.push((event as CustomEvent).detail))
  126 |     const release={dataset_id:'isolated-sector-fixture',fact_delta_version:1,policy_version:'fixture',financial_scope:{id:'itemized',label:'Itemized'}}
  127 |     const financial=(revenue:number)=>({revenue,income:10,margin_revenue_basis:50,margin_pct:20,rows:1,net_sales_eligible_rows:1,gross_margin_eligible_rows:1,original_source_rows:0,adjusted_estimated_rows:1,unresolved_product_rows:1,negative_sales:0})
  128 |     const sectors=[['Government',100,300],['Private',100,0],['Internal',0,-10]].map(([key,prior,current])=>({key,label:key,prior,current,delta:Number(current)-Number(prior),contribution_pct:(Number(current)-Number(prior))/90*100,prior_financial:financial(Number(prior)),current_financial:financial(Number(current))}))
  129 |     const compiledModule={exports:{} as any}
  130 |     new Function('require','module','exports',compiled)((name:string)=>{
  131 |       if(name!=='./diagnostics.service')throw new Error('Unexpected dependency')
  132 |       return{getSalesDiagnostics:async(scope:any)=>{if(app.__comparisonFail)throw new Error('Isolated comparison source unavailable');return{release,scope:{...scope,prior_start_date:scope.start_date.replace('2025','2024'),prior_end_date:scope.end_date.replace('2025','2024')},totals:{prior:200,current:290,delta:90,matched_months:2,expected_months:12,prior_financial:financial(200),current_financial:financial(290)},contributions:{sector:sectors}}}}
  133 |     },compiledModule,compiledModule.exports)
  134 |     compiledModule.exports.installOverviewSectorComparison(document.querySelector('.medshield-root'));app.buildCharts()
  135 |   },compiled)
  136 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  137 |   await expect(page.locator('#overviewSectorContributionTable tbody tr').last()).toContainText('Internal')
  138 |   await page.selectOption('#overviewBuyerSector','Government')
  139 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  140 |   await expect(page.locator('#overviewContributionVisual')).toBeVisible()
  141 |   await expect(page.locator('.contribution-row[data-sector=Government]')).toHaveAttribute('data-direction','increase')
  142 |   await expect(page.locator('.contribution-row[data-sector=Private]')).toHaveAttribute('data-direction','decrease')
  143 |   await expect(page.locator('.contribution-row[data-sector=Unknown], #overviewSectorContributionTable [data-sector=Unknown]')).toHaveCount(0)
  144 |   await expect(page.locator('#overviewContributionVisual')).toContainText('+₱90')
  145 |   await expect(page.locator('#overviewContributionVisual')).toContainText('222.22%')
  146 |   await page.locator('.contribution-row[data-sector=Government]').click()
  147 |   expect(await page.evaluate(()=>(window as any).__inspections.at(-1).sector)).toBe('Government')
  148 |   await page.evaluate(()=>{const app=window as any;app.__comparisonFail=true;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31')})
  149 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('Isolated comparison source unavailable')
  150 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(0)
  151 |   await expect(page.locator('#overviewContributionExport')).toBeDisabled()
  152 |   await expect(page.locator('#overviewContributionVisual')).toBeHidden()
  153 |   await page.evaluate(()=>(window as any).__comparisonFail=false)
  154 |   await page.locator('#overviewContributionRetry').click()
  155 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  156 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('Government · selected detail; table includes All sectors')
  157 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('2025-01-01 – 2025-01-31')
  158 |   await expect(page.locator('#overviewContributionExport')).toBeEnabled()
  159 |   const contributionDownload=page.waitForEvent('download')
  160 |   await page.locator('#overviewContributionExport').click()
  161 |   const contributionStream=await(await contributionDownload).createReadStream();let contributionCsv=''
  162 |   for await(const chunk of contributionStream!)contributionCsv+=chunk
  163 |   expect(contributionCsv).toContain('"Government","2024-01-01","2024-01-31","2025-01-01","2025-01-31","100","300","200"')
  164 |   const chartScale=await page.locator('.contribution-track').evaluateAll(nodes=>nodes.slice(0,2).map(node=>({zero:(node as HTMLElement).style.getPropertyValue('--zero'),width:(node.firstElementChild as HTMLElement).style.width})))
  165 |   expect(chartScale[0].zero).toBe(chartScale[1].zero)
  166 |   expect(parseFloat(chartScale[0].width)/parseFloat(chartScale[1].width)).toBeCloseTo(2)
  167 |   await page.locator('#overviewContributionDetails > summary').click()
  168 |   await expect(page.getByRole('button',{name:'Inspect Government',exact:true})).toBeVisible()
  169 |   await page.locator('#overviewContributionDetails > summary').click()
  170 |   await page.setViewportSize({width:1440,height:1100})
  171 |   await page.locator('#overviewSectorComparison').screenshot({path:'../outputs/sector_contribution_visual_20261025/desktop.png'})
  172 |   await page.setViewportSize({width:390,height:844})
  173 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  174 |   await expect(page.locator('.contribution-row[data-sector=Government]')).toBeVisible()
  175 |   await page.locator('#overviewSectorComparison').screenshot({path:'../outputs/sector_contribution_visual_20261025/mobile.png'})
  176 | })
  177 | 
  178 | test('one graph follows all buyer selections and preserves the filter on measure changes',async({page})=>{
  179 |   await expect(page.locator('#overviewBuyerSector')).toHaveValue('Government')
  180 |   await expect(page.locator('#overviewBuyerSector option')).toHaveText(['All sectors','Government','Private','Internal'])
  181 |   await expect(page.locator('#overviewTrendPanels canvas')).toHaveCount(1)
  182 |   await expect(page.locator('#page-overview > #overviewSectorControls')).toHaveCount(0)
  183 |   await expect(page.locator('[data-overview-trend-notes] #overviewSectorControls')).not.toBeVisible()
  184 |   await expect(page.locator('#overviewOutputSummary, #overviewPeriodCaption')).toHaveCount(0)
  185 |   await expect(page.locator('#overviewOverallPanel')).toHaveCount(0)
  186 |   await expect(page.locator('#overviewSelectedPanel #overviewBuyerSector')).toHaveCount(1)
  187 |   for(const sector of ['All','Government','Private','Internal']){
  188 |     await page.selectOption('#overviewBuyerSector',sector)
  189 |     await expect(page.locator('#overviewSelectedTitle')).toHaveText(sector==='All'?'All sectors':sector)
  190 |     await expect(page.locator('#overviewSelectedCoverage')).toContainText(sector+' ·')
  191 |     await expect(page.locator('#overviewSelectedTrendValues')).toContainText(sector)
  192 |     const pending=page.waitForEvent('download');await page.locator('#overviewTrendExport').click();const download=await pending
  193 |     expect(download.suggestedFilename()).toBe('medshield-trend-'+sector+'.csv')
  194 |     const stream=await download.createReadStream();let csv='';for await(const chunk of stream!)csv+=chunk
  195 |     expect(csv).toContain('"2025","'+sector+'",')
  196 |     if(sector==='All')expect(csv).toContain('"2025","All","290","8"')
  197 |   }
  198 |   await page.selectOption('#overviewBuyerSector','Internal')
  199 |   await page.selectOption('#overviewTrendMeasureSelect','profit')
  200 |   await expect(page.locator('#overviewBuyerSector')).toHaveValue('Internal')
  201 |   const profit=await page.evaluate(()=>{const c=(window as any).Chart.getChart('overviewBaselineChart');return{visible:c.data.datasets.map((_:unknown,i:number)=>c.isDatasetVisible(i)),min:c.scales.y.min}})
  202 |   expect(profit.visible).toEqual([false,true]);expect(profit.min).toBeLessThan(0)
  203 | })
  204 | 
  205 | test('single graph retains date overlays, full history and responsive filter placement',async({page})=>{
  206 |   const read=()=>page.evaluate(()=>{const c=(window as any).Chart.getChart('overviewBaselineChart');return c.data.datasets.map((d:any)=>d.data)})
  207 |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31')})
  208 |   expect((await read())[0].filter((v:unknown)=>v!=null)).toEqual([200])
  209 |   await expect(page.locator('#overviewTrendMeasureSelect')).toBeDisabled()
  210 |   await page.evaluate(()=>{const app=window as any;app.setCustomDateRange('2025-01-01','2025-12-31');app.setDescriptiveGranularity('monthly');app.setDescriptiveComparisonMode('yoy')})
> 211 |   expect((await read()).map((values:unknown[])=>values.slice(0,2))).toEqual([[200,100],[null,100],[20,-10],[null,20]])
      |                                                                     ^ Error: expect(received).toEqual(expected) // deep equality
  212 |   await page.evaluate(()=>(window as any).setDescriptiveGranularity('yearly'))
  213 |   expect(await read()).toEqual([[100],[100],[-10],[20]])
  214 |   await expect(page.locator('#overviewSelectedTrendValues')).toContainText('Prior sales')
  215 |   await page.evaluate(()=>{const app=window as any;app.setDescriptiveComparisonMode('single');app.setDescriptivePeriod('all')})
  216 |   await expect(page.locator('#overviewSelectedTrendValues')).toContainText('2018')
  217 |   for(const width of [1440,390]){
  218 |     await page.setViewportSize({width,height:1000})
  219 |     await expect(page.locator('#overviewTrendPanels > article')).toHaveCount(1)
  220 |     await expect(page.locator('#overviewBuyerSector')).toBeVisible()
  221 |     await expect(page.locator('#overviewBuyerSector')).toHaveValue('Government')
  222 |     await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
  223 |   }
  224 |   await expect(page.locator('#overviewTrendMeasureSelect')).toHaveCount(1)
  225 |   await expect(page.locator('#overviewBuyerSector')).toHaveCount(1)
  226 | })
  227 | 
```