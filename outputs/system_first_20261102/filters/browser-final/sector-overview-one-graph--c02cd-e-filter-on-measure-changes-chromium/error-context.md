# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sector-overview.spec.ts >> one graph follows all buyer selections and preserves the filter on measure changes
- Location: e2e\sector-overview.spec.ts:178:1

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator:  locator('#overviewBuyerSector')
Expected: "Government"
Received: "All"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" with timeout 5000ms
  - waiting for locator('#overviewBuyerSector')
    13 × locator resolved to <select id="overviewBuyerSector">…</select>
       - unexpected value "All"

```

```yaml
- combobox "Buyer sector":
  - option "All sectors" [selected]
  - option "Government"
  - option "Private"
  - option "Internal"
```

# Test source

```ts
  79  |   expect(charts.trend[0]).toEqual([null,null,null,null,null,null,null,100,300]);expect(charts.trend[1]).toEqual([5,null,null,null,null,null,null,20,10])
  80  |   expect(charts.margin).toEqual([50,null,null,null,null,null,null,25,5])
  81  |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('5.00%')
  82  |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('₱5')
  83  |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('Unavailable')
  84  |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('1/12 profit months')
  85  |   await expect(page.locator('#overviewSelectedTrendValues')).not.toContainText('Partial')
  86  |   await expect(page.locator('#overviewSelectedTrendValues tbody tr').last().locator('td').first()).toHaveText('2025')
  87  |   await expect(page.locator('#overviewSelectedTrendValues tbody tr').last()).toContainText('2/12 observed sales months')
  88  |   await expect(page.locator('#overviewTrendReading')).toContainText('Totals use client-provided records')
  89  |   await expect(page.locator('#overviewProfitScatter')).toHaveCount(0)
  90  |   const download=page.waitForEvent('download');await page.locator('#overviewTrendExport').click()
  91  |   const stream=await(await download).createReadStream();let csv='';for await(const chunk of stream!)csv+=chunk
  92  |   expect(csv).toContain('"2025","Government","300","10","200","5"')
  93  |   await expect(page.locator('#overviewTrendValues')).toContainText('2018')
  94  |   expect(csv).toContain('All available years')
  95  |   expect(csv).not.toContain('additional context')
  96  | })
  97  | 
  98  | test('missing buyer scope stays unavailable while observed zero and negative sales remain values',async({page})=>{
  99  |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2018-01-01','2018-12-31');app.setDescriptiveGranularity('yearly')})
  100 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('No observations')
  101 |   await expect(page.locator('#overviewObservationCoverageNote')).toContainText('12 months without sales records')
  102 |   expect(await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('overviewBaselineChart')).data.datasets[0].data)).toEqual([null])
  103 |   await page.evaluate(()=>(window as any).setDescriptivePeriod('all'))
  104 |   await page.selectOption('#overviewBuyerSector','Private')
  105 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('₱0')
  106 |   await page.selectOption('#overviewBuyerSector','Internal')
  107 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('-₱10')
  108 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('Unavailable')
  109 | })
  110 | 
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
> 179 |   await expect(page.locator('#overviewBuyerSector')).toHaveValue('Government')
      |                                                      ^ Error: expect(locator).toHaveValue(expected) failed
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
  211 |   expect((await read()).map((values:unknown[])=>values.slice(0,2))).toEqual([[200,100],[null,100],[20,-10],[null,20]])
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