# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: overview-baseline-check.spec.ts >> HEAD baseline sector-overview >> single graph retains date overlays, full history and responsive filter placement
- Location: e2e\overview-baseline-check.spec.ts:542:1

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
        - generic [ref=e129]:
          - strong [ref=e130]: "Scenario-Only Mode Warning:"
          - text: External DOH surveillance synchronization is currently pending. Analytics are operating in fallback local data mode.
        - generic [ref=e131]:
          - generic [ref=e132]:
            - generic [ref=e133]:
              - generic [ref=e134]:
                - text: Sales performance
                - generic [ref=e135]: VALIDATED (Local ERP)
              - generic [ref=e136]: Jan 1, 2025 – Dec 31, 2025
            - generic [ref=e137]: Y/Y Compare
            - generic [ref=e138]:
              - text: Show
              - combobox "Show" [ref=e139]:
                - option "Sales and gross profit"
                - option "Net sales" [selected]
                - option "Gross profit"
          - article [ref=e141]:
            - generic [ref=e142]:
              - heading "All sectors" [level=3] [ref=e143]
              - generic [ref=e144]:
                - text: Buyer sector
                - combobox "Buyer sector" [disabled] [ref=e145]:
                  - option "All sectors" [selected]
                  - option "Government"
                  - option "Private"
                  - option "Internal"
            - paragraph [ref=e146]: "All · Recorded periods — Sales: 2/12 · Gross profit: 2/12 · prior-year overlay; missing matches stay unavailable"
            - 'img "All: Net sales (₱) over Jan 1, 2025 – Dec 31, 2025. Exact values and coverage in the following table." [ref=e148]'
            - button "Export CSV" [ref=e150] [cursor=pointer]
            - group [ref=e151]:
              - generic "Values and coverage" [ref=e152] [cursor=pointer]
          - group [ref=e153]:
            - generic "How to read this graph" [ref=e154] [cursor=pointer]
          - group [ref=e155]:
            - generic "Data coverage and comparison notes" [ref=e156] [cursor=pointer]
        - region "Observed sales patterns and coverage" [ref=e157]:
          - region [ref=e158]:
            - heading "Monthly averages and coverage" [level=2] [ref=e159]
            - generic [ref=e160]:
              - region [ref=e161]:
                - generic [ref=e163]:
                  - heading "Average sales by calendar month" [level=2] [ref=e164]
                  - paragraph [ref=e165]: 2 observed months · estimates excluded
                - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e167]
                - group [ref=e168]:
                  - generic "Method and observed month counts" [ref=e169] [cursor=pointer]
              - region [ref=e170]:
                - generic [ref=e172]:
                  - heading "Observed months by year" [level=2] [ref=e173]
                  - paragraph [ref=e174]: 2/12 selected elapsed months observed
                - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e176]
                - group [ref=e177]:
                  - generic "Coverage denominator and values" [ref=e178] [cursor=pointer]
          - generic [ref=e179]:
            - generic [ref=e181]:
              - heading "Monthly sales calendar" [level=2] [ref=e182]
              - paragraph [ref=e183]: "Highest observed month: 2025-01 · ₱200"
            - generic [ref=e184]:
              - table "Observed monthly net sales calendar" [ref=e185]:
                - rowgroup [ref=e186]:
                  - row [ref=e187]:
                    - columnheader "Year" [ref=e188]
                    - columnheader "Jan" [ref=e189]
                    - columnheader "Feb" [ref=e190]
                    - columnheader "Mar" [ref=e191]
                    - columnheader "Apr" [ref=e192]
                    - columnheader "May" [ref=e193]
                    - columnheader "Jun" [ref=e194]
                    - columnheader "Jul" [ref=e195]
                    - columnheader "Aug" [ref=e196]
                    - columnheader "Sep" [ref=e197]
                    - columnheader "Oct" [ref=e198]
                    - columnheader "Nov" [ref=e199]
                    - columnheader "Dec" [ref=e200]
                - rowgroup [ref=e201]:
                  - row [ref=e202]:
                    - rowheader "2025" [ref=e203]
                    - cell [ref=e204]:
                      - 'button "2025-01: ₱200 observed net sales" [ref=e205]'
                    - cell [ref=e206]:
                      - 'button "2025-02: ₱90 observed net sales" [ref=e207]'
                    - cell [ref=e208]:
                      - 'button "2025-03: No observation in selected scope" [ref=e209]': –
                    - cell [ref=e210]:
                      - 'button "2025-04: No observation in selected scope" [ref=e211]': –
                    - cell [ref=e212]:
                      - 'button "2025-05: No observation in selected scope" [ref=e213]': –
                    - cell [ref=e214]:
                      - 'button "2025-06: No observation in selected scope" [ref=e215]': –
                    - cell [ref=e216]:
                      - 'button "2025-07: No observation in selected scope" [ref=e217]': –
                    - cell [ref=e218]:
                      - 'button "2025-08: No observation in selected scope" [ref=e219]': –
                    - cell [ref=e220]:
                      - 'button "2025-09: No observation in selected scope" [ref=e221]': –
                    - cell [ref=e222]:
                      - 'button "2025-10: No observation in selected scope" [ref=e223]': –
                    - cell [ref=e224]:
                      - 'button "2025-11: No observation in selected scope" [ref=e225]': –
                    - cell [ref=e226]:
                      - 'button "2025-12: No observation in selected scope" [ref=e227]': –
              - paragraph [ref=e228]: Select a month to inspect its observed net sales.
            - paragraph [ref=e229]:
              - generic [ref=e230]: "Blue: sales"
              - generic [ref=e231]: "Red: negative sales"
              - generic [ref=e232]: "White: zero"
              - generic [ref=e233]: "Gray: unavailable"
            - group [ref=e234]:
              - generic "How to read this calendar" [ref=e235] [cursor=pointer]
          - generic [ref=e236]:
            - generic [ref=e238]:
              - heading "How did gross margin change over time?" [level=2] [ref=e239]
              - paragraph [ref=e240]: All · Jan 1, 2025 – Dec 31, 2025 · 2/12 periods have an interpretable margin
            - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=e242]
            - group [ref=e243]:
              - generic "Margin calculation, values and coverage" [ref=e244] [cursor=pointer]
      - generic [ref=e246]:
        - generic [ref=e247]: DSS Executive Takeaway
        - generic [ref=e248]: Baseline Stability & Epidemic Surge Readiness
        - generic [ref=e249]: Historical sales measure fulfilled orders. Compare net sales revenue and gross profit using the selected data period; operating expenses and unfulfilled demand are unavailable.
```

# Test source

```ts
  448 | test('exact-date and matched annual overlays keep sector and matching margin basis',async({page})=>{
  449 |   await page.selectOption('#overviewBuyerSector','Government')
  450 |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31');app.setDescriptiveGranularity('auto')})
  451 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱200')
  452 |   expect(await page.evaluate(()=>(window as any).getDiagnosticScope().sector)).toBe('Government')
  453 |   await page.evaluate(()=>{const app=window as any;app.setCustomDateRange('2025-01-01','2025-12-31');app.setDescriptiveGranularity('yearly');app.setDescriptiveComparisonMode('yoy')})
  454 |   expect(await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('overviewMarginChart')).data.datasets[0].data)).toEqual([-10])
  455 |   await expect(page.locator('#overviewTrendValues')).toContainText('1/12 observed months')
  456 | })
  457 | 
  458 | test('comparison retains sector in inspection and clears stale results on failure before same-scope retry',async({page})=>{
  459 |   const compiled=ts.transpileModule(await readFile(path.resolve('services/api/overview-sector-comparison.ts'),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
  460 |   await page.evaluate(compiled=>{
  461 |     const app=window as any;app.__comparisonFail=false;app.__inspections=[]
  462 |     window.addEventListener('medshield:diagnostic-open',(event:Event)=>app.__inspections.push((event as CustomEvent).detail))
  463 |     const release={dataset_id:'isolated-sector-fixture',fact_delta_version:1,policy_version:'fixture'}
  464 |     const financial=(revenue:number)=>({revenue,income:10,margin_revenue_basis:50,margin_pct:20,rows:1,net_sales_eligible_rows:1,gross_margin_eligible_rows:1,original_source_rows:0,adjusted_estimated_rows:1,unresolved_product_rows:1,negative_sales:0})
  465 |     const sectors=[['Government',100,300],['Private',100,0],['Internal',0,-10]].map(([key,prior,current])=>({key,label:key,prior,current,delta:Number(current)-Number(prior),contribution_pct:(Number(current)-Number(prior))/90*100,prior_financial:financial(Number(prior)),current_financial:financial(Number(current))}))
  466 |     const compiledModule={exports:{} as any}
  467 |     new Function('require','module','exports',compiled)((name:string)=>{
  468 |       if(name!=='./diagnostics.service')throw new Error('Unexpected dependency')
  469 |       return{getSalesDiagnostics:async(scope:any)=>{if(app.__comparisonFail)throw new Error('Isolated comparison source unavailable');return{release,scope:{...scope,prior_start_date:scope.start_date.replace('2025','2024'),prior_end_date:scope.end_date.replace('2025','2024')},totals:{prior:200,current:290,delta:90,matched_months:2,expected_months:12,prior_financial:financial(200),current_financial:financial(290)},contributions:{sector:sectors}}}}
  470 |     },compiledModule,compiledModule.exports)
  471 |     compiledModule.exports.installOverviewSectorComparison(document.querySelector('.medshield-root'));app.buildCharts()
  472 |   },compiled)
  473 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  474 |   await expect(page.locator('#overviewSectorContributionTable tbody tr').last()).toContainText('Internal')
  475 |   await page.selectOption('#overviewBuyerSector','Government')
  476 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  477 |   await expect(page.locator('#overviewContributionVisual')).toBeVisible()
  478 |   await expect(page.locator('.contribution-row[data-sector=Government]')).toHaveAttribute('data-direction','increase')
  479 |   await expect(page.locator('.contribution-row[data-sector=Private]')).toHaveAttribute('data-direction','decrease')
  480 |   await expect(page.locator('.contribution-row[data-sector=Unknown], #overviewSectorContributionTable [data-sector=Unknown]')).toHaveCount(0)
  481 |   await expect(page.locator('#overviewContributionVisual')).toContainText('+₱90')
  482 |   await expect(page.locator('#overviewContributionVisual')).toContainText('222.22%')
  483 |   await page.locator('.contribution-row[data-sector=Government]').click()
  484 |   expect(await page.evaluate(()=>(window as any).__inspections.at(-1).sector)).toBe('Government')
  485 |   await page.evaluate(()=>{const app=window as any;app.__comparisonFail=true;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31')})
  486 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('Isolated comparison source unavailable')
  487 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(0)
  488 |   await expect(page.locator('#overviewContributionExport')).toBeDisabled()
  489 |   await expect(page.locator('#overviewContributionVisual')).toBeHidden()
  490 |   await page.evaluate(()=>(window as any).__comparisonFail=false)
  491 |   await page.locator('#overviewContributionRetry').click()
  492 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  493 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('Government · selected detail; table includes All sectors')
  494 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('2025-01-01 – 2025-01-31')
  495 |   await expect(page.locator('#overviewContributionExport')).toBeEnabled()
  496 |   const contributionDownload=page.waitForEvent('download')
  497 |   await page.locator('#overviewContributionExport').click()
  498 |   const contributionStream=await(await contributionDownload).createReadStream();let contributionCsv=''
  499 |   for await(const chunk of contributionStream!)contributionCsv+=chunk
  500 |   expect(contributionCsv).toContain('"Government","2024-01-01","2024-01-31","2025-01-01","2025-01-31","100","300","200"')
  501 |   const chartScale=await page.locator('.contribution-track').evaluateAll(nodes=>nodes.slice(0,2).map(node=>({zero:(node as HTMLElement).style.getPropertyValue('--zero'),width:(node.firstElementChild as HTMLElement).style.width})))
  502 |   expect(chartScale[0].zero).toBe(chartScale[1].zero)
  503 |   expect(parseFloat(chartScale[0].width)/parseFloat(chartScale[1].width)).toBeCloseTo(2)
  504 |   await page.locator('#overviewContributionDetails > summary').click()
  505 |   await expect(page.getByRole('button',{name:'Inspect Government',exact:true})).toBeVisible()
  506 |   await page.locator('#overviewContributionDetails > summary').click()
  507 |   await page.setViewportSize({width:1440,height:1100})
  508 |   await page.locator('#overviewSectorComparison').screenshot({path:'../outputs/sector_contribution_visual_20261025/desktop.png'})
  509 |   await page.setViewportSize({width:390,height:844})
  510 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  511 |   await expect(page.locator('.contribution-row[data-sector=Government]')).toBeVisible()
  512 |   await page.locator('#overviewSectorComparison').screenshot({path:'../outputs/sector_contribution_visual_20261025/mobile.png'})
  513 | })
  514 | 
  515 | test('one graph follows all buyer selections and preserves the filter on measure changes',async({page})=>{
  516 |   await expect(page.locator('#overviewBuyerSector')).toHaveValue('Government')
  517 |   await expect(page.locator('#overviewBuyerSector option')).toHaveText(['All sectors','Government','Private','Internal'])
  518 |   await expect(page.locator('#overviewTrendPanels canvas')).toHaveCount(1)
  519 |   await expect(page.locator('#page-overview > #overviewSectorControls')).toHaveCount(0)
  520 |   await expect(page.locator('[data-overview-trend-notes] #overviewSectorControls')).not.toBeVisible()
  521 |   await expect(page.locator('#overviewOutputSummary, #overviewPeriodCaption')).toHaveCount(0)
  522 |   await expect(page.locator('#overviewOverallPanel')).toHaveCount(0)
  523 |   await expect(page.locator('#overviewSelectedPanel #overviewBuyerSector')).toHaveCount(1)
  524 |   for(const sector of ['All','Government','Private','Internal']){
  525 |     await page.selectOption('#overviewBuyerSector',sector)
  526 |     await expect(page.locator('#overviewSelectedTitle')).toHaveText(sector==='All'?'All sectors':sector)
  527 |     await expect(page.locator('#overviewSelectedCoverage')).toContainText(sector+' ·')
  528 |     await expect(page.locator('#overviewSelectedTrendValues')).toContainText(sector)
  529 |     const pending=page.waitForEvent('download');await page.locator('#overviewTrendExport').click();const download=await pending
  530 |     expect(download.suggestedFilename()).toBe('medshield-trend-'+sector+'.csv')
  531 |     const stream=await download.createReadStream();let csv='';for await(const chunk of stream!)csv+=chunk
  532 |     expect(csv).toContain('"2025","'+sector+'",')
  533 |     if(sector==='All')expect(csv).toContain('"2025","All","290","8"')
  534 |   }
  535 |   await page.selectOption('#overviewBuyerSector','Internal')
  536 |   await page.selectOption('#overviewTrendMeasureSelect','profit')
  537 |   await expect(page.locator('#overviewBuyerSector')).toHaveValue('Internal')
  538 |   const profit=await page.evaluate(()=>{const c=(window as any).Chart.getChart('overviewBaselineChart');return{visible:c.data.datasets.map((_:unknown,i:number)=>c.isDatasetVisible(i)),min:c.scales.y.min}})
  539 |   expect(profit.visible).toEqual([false,true]);expect(profit.min).toBeLessThan(0)
  540 | })
  541 | 
  542 | test('single graph retains date overlays, full history and responsive filter placement',async({page})=>{
  543 |   const read=()=>page.evaluate(()=>{const c=(window as any).Chart.getChart('overviewBaselineChart');return c.data.datasets.map((d:any)=>d.data)})
  544 |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31')})
  545 |   expect((await read())[0].filter((v:unknown)=>v!=null)).toEqual([200])
  546 |   await expect(page.locator('#overviewTrendMeasureSelect')).toBeDisabled()
  547 |   await page.evaluate(()=>{const app=window as any;app.setCustomDateRange('2025-01-01','2025-12-31');app.setDescriptiveGranularity('monthly');app.setDescriptiveComparisonMode('yoy')})
> 548 |   expect((await read()).map((values:unknown[])=>values.slice(0,2))).toEqual([[200,100],[null,100],[20,-10],[null,20]])
      |                                                                     ^ Error: expect(received).toEqual(expected) // deep equality
  549 |   await page.evaluate(()=>(window as any).setDescriptiveGranularity('yearly'))
  550 |   expect(await read()).toEqual([[100],[100],[-10],[20]])
  551 |   await expect(page.locator('#overviewSelectedTrendValues')).toContainText('Prior sales')
  552 |   await page.evaluate(()=>{const app=window as any;app.setDescriptiveComparisonMode('single');app.setDescriptivePeriod('all')})
  553 |   await expect(page.locator('#overviewSelectedTrendValues')).toContainText('2018')
  554 |   for(const width of [1440,390]){
  555 |     await page.setViewportSize({width,height:1000})
  556 |     await expect(page.locator('#overviewTrendPanels > article')).toHaveCount(1)
  557 |     await expect(page.locator('#overviewBuyerSector')).toBeVisible()
  558 |     await expect(page.locator('#overviewBuyerSector')).toHaveValue('Government')
  559 |     await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
  560 |   }
  561 |   await expect(page.locator('#overviewTrendMeasureSelect')).toHaveCount(1)
  562 |   await expect(page.locator('#overviewBuyerSector')).toHaveCount(1)
  563 | })
  564 | })
  565 | 
```