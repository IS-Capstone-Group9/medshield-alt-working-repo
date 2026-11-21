# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: overview-baseline-check.spec.ts >> HEAD baseline sector-overview >> one graph follows all buyer selections and preserves the filter on measure changes
- Location: e2e\overview-baseline-check.spec.ts:515:1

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
    13 × locator resolved to <select disabled id="overviewBuyerSector">…</select>
       - unexpected value "All"

```

```yaml
- combobox "Buyer sector" [disabled]:
  - option "All sectors" [selected]
  - option "Government"
  - option "Private"
  - option "Internal"
```

# Test source

```ts
  416 |   expect(charts.trend[0]).toEqual([null,null,null,null,null,null,null,100,300]);expect(charts.trend[1]).toEqual([5,null,null,null,null,null,null,20,10])
  417 |   expect(charts.margin).toEqual([50,null,null,null,null,null,null,25,5])
  418 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('5.00%')
  419 |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('₱5')
  420 |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('Unavailable')
  421 |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('1/12 profit months')
  422 |   await expect(page.locator('#overviewSelectedTrendValues')).not.toContainText('Partial')
  423 |   await expect(page.locator('#overviewSelectedTrendValues tbody tr').last().locator('td').first()).toHaveText('2025')
  424 |   await expect(page.locator('#overviewSelectedTrendValues tbody tr').last()).toContainText('2/12 observed sales months')
  425 |   await expect(page.locator('#overviewTrendReading')).toContainText('Totals use client-provided records')
  426 |   await expect(page.locator('#overviewProfitScatter')).toHaveCount(0)
  427 |   const download=page.waitForEvent('download');await page.locator('#overviewTrendExport').click()
  428 |   const stream=await(await download).createReadStream();let csv='';for await(const chunk of stream!)csv+=chunk
  429 |   expect(csv).toContain('"2025","Government","300","10","200","5"')
  430 |   await expect(page.locator('#overviewTrendValues')).toContainText('2018')
  431 |   expect(csv).toContain('All available years')
  432 |   expect(csv).not.toContain('additional context')
  433 | })
  434 | 
  435 | test('missing buyer scope stays unavailable while observed zero and negative sales remain values',async({page})=>{
  436 |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2018-01-01','2018-12-31');app.setDescriptiveGranularity('yearly')})
  437 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('No observations')
  438 |   await expect(page.locator('#overviewObservationCoverageNote')).toContainText('12 months without sales records')
  439 |   expect(await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('overviewBaselineChart')).data.datasets[0].data)).toEqual([null])
  440 |   await page.evaluate(()=>(window as any).setDescriptivePeriod('all'))
  441 |   await page.selectOption('#overviewBuyerSector','Private')
  442 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('₱0')
  443 |   await page.selectOption('#overviewBuyerSector','Internal')
  444 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('-₱10')
  445 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('Unavailable')
  446 | })
  447 | 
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
> 516 |   await expect(page.locator('#overviewBuyerSector')).toHaveValue('Government')
      |                                                      ^ Error: expect(locator).toHaveValue(expected) failed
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
  548 |   expect((await read()).map((values:unknown[])=>values.slice(0,2))).toEqual([[200,100],[null,100],[20,-10],[null,20]])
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