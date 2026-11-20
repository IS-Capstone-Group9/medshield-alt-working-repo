# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: overview-baseline-check.spec.ts >> HEAD baseline sector-overview >> missing buyer scope stays unavailable while observed zero and negative sales remain values
- Location: e2e\overview-baseline-check.spec.ts:435:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('#kpiOverviewTotalRevenue')
Expected: "No observations"
Received: "₱40"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" with timeout 5000ms
  - waiting for locator('#kpiOverviewTotalRevenue')
    14 × locator resolved to <div class="kpi-value" id="kpiOverviewTotalRevenue">₱40</div>
       - unexpected value "₱40"

```

```yaml
- text: ₱40
```

# Test source

```ts
  337 |   })
  338 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('Unavailable')
  339 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('No prior-year matches')
  340 | })
  341 | })
  342 | 
  343 | test.describe('HEAD baseline sector-overview',()=>{
  344 | 
  345 | test.beforeEach(async({page})=>{
  346 |   await page.route('http://medshield.test/**',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}))
  347 |   await page.goto('http://medshield.test/')
  348 |   const overrides=await readFile(path.resolve('app/overrides.css'),'utf8')
  349 |   await page.setContent(`<style>${MEDSHIELD_STYLE}</style><style>${overrides}</style><div class="medshield-root">${MEDSHIELD_MARKUP}</div>`)
  350 |   await page.addScriptTag({path:path.resolve('node_modules/chart.js/dist/chart.umd.js')})
  351 |   await page.evaluate(script=>new Function(script)(),getExecutableDashboardScript())
  352 |   await page.evaluate(()=>{
  353 |     const app=window as any
  354 |     const entries=[['2017-01-15','Government',null,5,10],['2018-01-15','Private',40,10,40],['2024-01-15','Private',50,10,50],['2024-02-15','Government',100,20,80],['2024-02-15','Private',50,5,50],['2025-01-15','Government',200,20,100],['2025-01-15','Private',0,null,null],['2025-02-15','Government',100,-10,100],['2025-02-15','Internal',-10,-2,-10]]
  355 |     const daily:any[]=[], all=new Map<string,any>()
  356 |     for(const [date,sector,revenue,income,basis] of entries){
  357 |       const row={date,period:String(date).slice(0,7),sector,revenue,income,margin_revenue_basis:basis,evidence:'actual'};daily.push(row)
  358 |       const total=all.get(String(date))||{...row,sector:'All',revenue:null,income:null,margin_revenue_basis:null}
  359 |       for(const field of ['revenue','income','margin_revenue_basis'])if((row as any)[field]!=null)total[field]=(total[field]??0)+Number((row as any)[field])
  360 |       all.set(String(date),total)
  361 |     }
  362 |     daily.push(...all.values())
  363 |     const release={dataset_id:'isolated-sector-fixture',fact_delta_version:1,policy_version:'fixture'}
  364 |     app.setOverviewSectorData({daily,source:{release}})
  365 |     app.applyDatasetPatch({release,monthly:[...all.values()].map(r=>({...r,period:r.period})),year_summary:[]})
  366 |     app.showPage('overview');app.setDescriptivePeriod('all')
  367 |   })
  368 | })
  369 | 
  370 | test('dense monthly comparison hides repetitive markers and retains isolated observations',async({page})=>{
  371 |   await page.setViewportSize({width:1440,height:1000})
  372 |   await page.evaluate(()=>(window as any).setDescriptiveGranularity('monthly'))
  373 |   const result=await page.evaluate(()=>{
  374 |     const app=window as any
  375 |     return ['overviewBaselineChart'].map(id=>{
  376 |       const chart=app.Chart.getChart(document.getElementById(id))
  377 |       return {ticks:chart.options.scales.x.ticks.maxTicksLimit,
  378 |         legend:chart.options.plugins.legend.labels.pointStyle,
  379 |         points:chart.getDatasetMeta(0).data.map((point:any)=>point.options.radius),
  380 |         values:chart.data.datasets[0].data,
  381 |         min:chart.options.scales.y.min,max:chart.options.scales.y.max}
  382 |     })
  383 |   })
  384 |   for(const chart of result){
  385 |     expect(chart.ticks).toBe(5);expect(chart.legend).toBe('line')
  386 |     expect(chart.points).toContain(0);expect(chart.points).toContain(2.5)
  387 |   }
  388 |   expect(result[0].values).toContain(null);expect(result[0].values).toContain(200)
  389 |   await expect(page.locator('#overviewTrendComparison > .chart-header .chart-subtitle')).not.toContainText('Shared peso scale')
  390 |   await expect(page.locator('#overviewSelectedCoverage')).not.toContainText('All Time')
  391 |   expect(await page.locator('#overviewSelectedPanel .chart-wrap').evaluate(node=>getComputedStyle(node).borderTopWidth)).toBe('0px')
  392 |   await page.locator('#overviewTrendComparison').screenshot({path:'test-results-chart-cleanup/desktop.png'})
  393 |   await page.setViewportSize({width:390,height:844})
  394 |   await page.locator('#overviewTrendComparison').screenshot({path:'test-results-chart-cleanup/mobile.png'})
  395 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true)
  396 | })
  397 | 
  398 | test('2017–2025 study default, sector totals and matching margin denominator remain coherent',async({page})=>{
  399 |   await expect(page.locator('#overviewHistoryView')).toHaveCount(0)
  400 |   await expect(page.locator('#overviewStudyPeriod')).toHaveText('Study period · 2017–2025')
  401 |   expect(await page.locator('#overviewTrendValues tbody tr').count()).toBe(9)
  402 |   await expect(page.locator('#overviewTrendValues')).toContainText('2018')
  403 |   await expect(page.locator('#overviewSectorControls')).toContainText('Quezon and Batangas currently map to Private')
  404 |   await expect(page.locator('#overviewSectorControls')).toContainText('Totals use the client-provided sales records')
  405 |   await expect(page.locator('#overviewSectorControls')).not.toContainText('Partial')
  406 |   await page.selectOption('#overviewBuyerSector','Government')
  407 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱400')
  408 |   await expect(page.locator('#kpiOverviewGrossProfit')).toHaveText('₱35')
  409 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('0.0%')
  410 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('₱100 → ₱100')
  411 |   await expect(page.locator('#overviewObservationCoverageNote')).toContainText('105 months without sales records')
  412 |   const charts=await page.evaluate(()=>{
  413 |     const app=window as any,trend=app.Chart.getChart(document.getElementById('overviewBaselineChart')),margin=app.Chart.getChart(document.getElementById('overviewMarginChart'))
  414 |     return{trend:trend.data.datasets.map((d:any)=>d.data),margin:margin.data.datasets[0].data,labels:margin.data.labels}
  415 |   })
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
> 437 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('No observations')
      |                                                          ^ Error: expect(locator).toHaveText(expected) failed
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
```