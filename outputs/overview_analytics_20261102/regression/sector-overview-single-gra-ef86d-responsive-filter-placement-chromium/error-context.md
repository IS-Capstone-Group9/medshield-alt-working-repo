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
          - generic [ref=e100]: Sales · Candidate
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
            - generic [ref=e109]: Net sales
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
            - paragraph [ref=e132]: All · Jan 1, 2025 – Dec 31, 2025. Trends, gross margin and coverage below use the selected financial scope; estimates are excluded.
            - button "Explore current metrics and trends" [ref=e133] [cursor=pointer]
          - region [ref=e134]:
            - generic [ref=e135]:
              - paragraph [ref=e136]: What changed, and what needs investigation?
              - heading "Diagnostic" [level=2] [ref=e137]
            - paragraph [ref=e138]: "Largest adjacent-month sales change: 2025-01 → 2025-02 · -₱110."
            - paragraph [ref=e139]: All · Jan 1, 2025 – Dec 31, 2025. This localizes a recorded change, not its business cause. Investigate itemized product and area contributions; contract amounts cannot establish itemized drivers. Partial boundary months can affect comparisons.
            - button "Investigate recorded change" [ref=e140] [cursor=pointer]
          - region [ref=e141]:
            - generic [ref=e142]:
              - paragraph [ref=e143]: What could happen next?
              - heading "Predictive" [level=2] [ref=e144]
            - paragraph [ref=e145]: Forecast evidence unavailable here. Open Forecast Modeling to load source-backed forecasts and validation.
            - paragraph [ref=e146]: Independent Forecast Modeling scope; Overview filters do not change it. No approved published forecast is established by this overview. Research and baseline estimates require separate model acceptance.
            - button "Review forecasts" [ref=e147] [cursor=pointer]
          - region [ref=e148]:
            - generic [ref=e149]:
              - paragraph [ref=e150]: What should we review or do next?
              - heading "Prescriptive" [level=2] [ref=e151]
            - paragraph [ref=e152]: Review 10 months without sales records before interpreting trends or setting a planning scenario.
            - paragraph [ref=e153]: Review guidance based on selected coverage, not an optimized order. Prescriptive Planning has its own scope and entered assumptions. Scenarios do not authorize procurement or execute purchases.
            - button "Review planning assumptions" [ref=e154] [cursor=pointer]
        - generic [ref=e158]:
          - strong [ref=e159]: "Scenario-Only Mode Warning:"
          - text: External DOH surveillance synchronization is currently pending. Analytics are operating in fallback local data mode.
        - generic [ref=e160]:
          - generic [ref=e161]:
            - generic [ref=e162]:
              - generic [ref=e163]:
                - text: Sales performance
                - generic [ref=e164]: VALIDATED (Local ERP)
              - generic [ref=e165]: Jan 1, 2025 – Dec 31, 2025
            - generic [ref=e166]: Y/Y Compare
            - generic [ref=e167]:
              - text: Show
              - combobox "Show" [ref=e168]:
                - option "Sales and gross profit"
                - option "Net sales" [selected]
                - option "Gross profit"
          - article [ref=e170]:
            - generic [ref=e171]:
              - heading "All sectors" [level=3] [ref=e172]
              - generic [ref=e173]:
                - text: Buyer sector
                - combobox "Buyer sector" [disabled] [ref=e174]:
                  - option "All sectors" [selected]
                  - option "Government"
                  - option "Private"
                  - option "Internal"
            - paragraph [ref=e175]: "All · Recorded periods — Sales: 2/12 · Gross profit: 2/12 · prior-year overlay; missing matches stay unavailable"
            - 'img "All: Net sales (₱) over Jan 1, 2025 – Dec 31, 2025. Exact values and coverage in the following table." [ref=e177]'
            - button "Export CSV" [ref=e179] [cursor=pointer]
            - group [ref=e180]:
              - generic "Values and coverage" [ref=e181] [cursor=pointer]
          - group [ref=e182]:
            - generic "How to read this graph" [ref=e183] [cursor=pointer]
          - group [ref=e184]:
            - generic "Data coverage and comparison notes" [ref=e185] [cursor=pointer]
        - region "Observed sales patterns and coverage" [ref=e186]:
          - region [ref=e187]:
            - heading "Monthly averages and coverage" [level=2] [ref=e188]
            - generic [ref=e189]:
              - region [ref=e190]:
                - generic [ref=e192]:
                  - heading "Average sales by calendar month" [level=2] [ref=e193]
                  - paragraph [ref=e194]: 2 observed months · estimates excluded
                - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e196]
                - group [ref=e197]:
                  - generic "Method and observed month counts" [ref=e198] [cursor=pointer]
              - region [ref=e199]:
                - generic [ref=e201]:
                  - heading "Observed months by year" [level=2] [ref=e202]
                  - paragraph [ref=e203]: 2/12 selected elapsed months observed
                - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e205]
                - group [ref=e206]:
                  - generic "Coverage denominator and values" [ref=e207] [cursor=pointer]
          - generic [ref=e208]:
            - generic [ref=e210]:
              - heading "Monthly sales calendar" [level=2] [ref=e211]
              - paragraph [ref=e212]: "Highest observed month: 2025-01 · ₱200"
            - generic [ref=e213]:
              - table "Observed monthly net sales calendar" [ref=e214]:
                - rowgroup [ref=e215]:
                  - row [ref=e216]:
                    - columnheader "Year" [ref=e217]
                    - columnheader "Jan" [ref=e218]
                    - columnheader "Feb" [ref=e219]
                    - columnheader "Mar" [ref=e220]
                    - columnheader "Apr" [ref=e221]
                    - columnheader "May" [ref=e222]
                    - columnheader "Jun" [ref=e223]
                    - columnheader "Jul" [ref=e224]
                    - columnheader "Aug" [ref=e225]
                    - columnheader "Sep" [ref=e226]
                    - columnheader "Oct" [ref=e227]
                    - columnheader "Nov" [ref=e228]
                    - columnheader "Dec" [ref=e229]
                - rowgroup [ref=e230]:
                  - row [ref=e231]:
                    - rowheader "2025" [ref=e232]
                    - cell [ref=e233]:
                      - 'button "2025-01: ₱200 observed net sales" [ref=e234]'
                    - cell [ref=e235]:
                      - 'button "2025-02: ₱90 observed net sales" [ref=e236]'
                    - cell [ref=e237]:
                      - 'button "2025-03: No observation in selected scope" [ref=e238]': –
                    - cell [ref=e239]:
                      - 'button "2025-04: No observation in selected scope" [ref=e240]': –
                    - cell [ref=e241]:
                      - 'button "2025-05: No observation in selected scope" [ref=e242]': –
                    - cell [ref=e243]:
                      - 'button "2025-06: No observation in selected scope" [ref=e244]': –
                    - cell [ref=e245]:
                      - 'button "2025-07: No observation in selected scope" [ref=e246]': –
                    - cell [ref=e247]:
                      - 'button "2025-08: No observation in selected scope" [ref=e248]': –
                    - cell [ref=e249]:
                      - 'button "2025-09: No observation in selected scope" [ref=e250]': –
                    - cell [ref=e251]:
                      - 'button "2025-10: No observation in selected scope" [ref=e252]': –
                    - cell [ref=e253]:
                      - 'button "2025-11: No observation in selected scope" [ref=e254]': –
                    - cell [ref=e255]:
                      - 'button "2025-12: No observation in selected scope" [ref=e256]': –
              - paragraph [ref=e257]: Select a month to inspect its observed net sales.
            - paragraph [ref=e258]:
              - generic [ref=e259]: "Blue: sales"
              - generic [ref=e260]: "Red: negative sales"
              - generic [ref=e261]: "White: zero"
              - generic [ref=e262]: "Gray: unavailable"
            - group [ref=e263]:
              - generic "How to read this calendar" [ref=e264] [cursor=pointer]
          - generic [ref=e265]:
            - generic [ref=e267]:
              - heading "How did gross margin change over time?" [level=2] [ref=e268]
              - paragraph [ref=e269]: All · Jan 1, 2025 – Dec 31, 2025 · 2/12 periods have an interpretable margin
            - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=e271]
            - group [ref=e272]:
              - generic "Margin calculation, values and coverage" [ref=e273] [cursor=pointer]
      - generic [ref=e275]:
        - generic [ref=e276]: DSS Executive Takeaway
        - generic [ref=e277]: Baseline Stability & Epidemic Surge Readiness
        - generic [ref=e278]: Historical sales measure fulfilled orders. Compare net sales revenue and gross profit using the selected data period; operating expenses and unfulfilled demand are unavailable.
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
  126 |     const release={dataset_id:'isolated-sector-fixture',fact_delta_version:1,policy_version:'fixture'}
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