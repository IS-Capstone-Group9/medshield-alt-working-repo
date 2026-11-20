# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: system-first-live.spec.ts >> live product, area and forecast native outputs retain current source and visible values
- Location: e2e\system-first-live.spec.ts:82:1

# Error details

```
Error: expect(locator).toBeEnabled() failed

Locator:  locator('[data-abc-metric-export]')
Expected: enabled
Received: disabled
Timeout:  90000ms

Call log:
  - Expect "toBeEnabled" with timeout 90000ms
  - waiting for locator('[data-abc-metric-export]')
    178 × locator resolved to <button disabled type="button" class="btn btn-secondary" data-abc-metric-export="">Export ABC metrics</button>
        - unexpected value "disabled"

```

```yaml
- button "Export ABC metrics" [disabled]
```

# Test source

```ts
  1   | import {test,expect,type Page,type Locator} from '@playwright/test'
  2   | import {readFile,writeFile} from 'node:fs/promises'
  3   | import {createHash} from 'node:crypto'
  4   | import {signInToReadyDashboard} from './helpers/dashboard'
  5   | 
  6   | test.use({trace:'off',video:'off',screenshot:'off'})
  7   | const dataset='e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10'
  8   | function csv(text:string){
  9   |   const rows:string[][]=[];let row:string[]=[],cell='',quoted=false
  10  |   for(let i=0;i<text.length;i++){
  11  |     const c=text[i]
  12  |     if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++}else quoted=!quoted}
  13  |     else if(c===','&&!quoted){row.push(cell);cell=''}
  14  |     else if(c==='\n'&&!quoted){row.push(cell.replace(/\r$/,''));rows.push(row);row=[];cell=''}
  15  |     else cell+=c
  16  |   }
  17  |   if(cell||row.length){row.push(cell.replace(/\r$/,''));rows.push(row)}
  18  |   const header=rows.shift()!;header[0]=header[0].replace(/^\uFEFF/,'')
  19  |   return rows.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(header.map((h,i)=>[h,r[i]??''])))
  20  | }
  21  | async function download(page:Page,button:Locator){
  22  |   await button.evaluate(element=>{for(let p=element.parentElement;p;p=p.parentElement)if(p instanceof HTMLDetailsElement)p.open=true})
> 23  |   await expect(button).toBeEnabled({timeout:90000})
      |                        ^ Error: expect(locator).toBeEnabled() failed
  24  |   const event=page.waitForEvent('download');await button.click();const file=await event
  25  |   const bytes=await readFile((await file.path())!)
  26  |   return {rows:csv(bytes.toString('utf8')),receipt:{filename:file.suggestedFilename(),bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}}
  27  | }
  28  | const nullable=(s:string)=>s===''?null:Number(s)
  29  | const numberText=(s:string)=>s.includes('Unavailable')?null:Number(s.replace(/[^\d.−-]/g,'').replace('−','-'))
  30  | 
  31  | test('live study API, chart, table and native CSV agree through September 2026',async({page},info)=>{
  32  |   test.setTimeout(180000)
  33  |   let financial:any
  34  |   page.on('response',async response=>{if(response.url().includes('/api/financial/dashboard?financial_scope=itemized')&&response.status()===200)financial=await response.json()})
  35  |   await signInToReadyDashboard(page)
  36  |   await expect.poll(()=>!!financial,{timeout:90000}).toBe(true)
  37  |   expect(financial.snapshot.data_status.release.dataset_id).toBe(dataset)
  38  |   expect(financial.snapshot.data_status.release.fact_delta_version).toBe(0)
  39  |   await page.selectOption('#analysisScopeSelect','capstone')
  40  |   await page.selectOption('#descriptivePeriodSelect','all')
  41  |   await page.selectOption('#chartGranularitySelect','monthly')
  42  |   await page.selectOption('#descriptiveComparisonSelect','single')
  43  |   await page.selectOption('#overviewBuyerSector','All')
  44  |   expect(await page.evaluate(()=>(window as any).getDiagnosticScope())).toMatchObject({start_date:'2017-01-01',end_date:'2026-09-30'})
  45  |   const result=await download(page,page.locator('#overviewTrendExport'))
  46  |   expect(result.rows).toHaveLength(117)
  47  |   expect(result.rows.at(-1)!.period).toBe('2026-09')
  48  |   const api=new Map<string,{revenue:number|null;income:number|null}>()
  49  |   for(const day of financial.sectors.daily){
  50  |     if(day.sector!=='All'||day.date<'2017-01-01'||day.date>'2026-09-30')continue
  51  |     const current=api.get(day.period)??{revenue:null,income:null}
  52  |     for(const field of ['revenue','income'] as const)if(day[field]!=null)current[field]=(current[field]??0)+Number(day[field])
  53  |     api.set(day.period,current)
  54  |   }
  55  |   let observed=0,total=0
  56  |   for(const row of result.rows){
  57  |     expect(row.dataset_id).toBe(dataset);expect(row.fact_version).toBe('0')
  58  |     expect(row.study_end).toBe('2026-09-30');expect(row.missing_observation_policy).toBe('unavailable_not_zero')
  59  |     const expected=api.get(row.period)
  60  |     for(const [column,field] of [['net_sales','revenue'],['gross_profit','income']] as const){
  61  |       const actual=nullable(row[column]),wanted=expected?.[field]??null
  62  |       if(wanted===null)expect(actual).toBeNull();else expect(actual!).toBeCloseTo(wanted,5)
  63  |     }
  64  |     if(nullable(row.net_sales)!==null){observed++;total+=Number(row.net_sales)}
  65  |   }
  66  |   expect(observed).toBe(107);expect(total).toBeCloseTo(638015351.53,2)
  67  |   const chart=await page.locator('#overviewBaselineChart').evaluate(canvas=>{
  68  |     const c=(window as any).Chart.getChart(canvas);return {sales:c.data.datasets[0].data,profit:c.data.datasets[1].data}
  69  |   })
  70  |   expect(chart.sales).toEqual(result.rows.map(r=>nullable(r.net_sales)))
  71  |   expect(chart.profit).toEqual(result.rows.map(r=>nullable(r.gross_profit)))
  72  |   const table=await page.locator('#overviewSelectedTrendValues tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.querySelectorAll('td'),x=>x.textContent||'')))
  73  |   expect(table).toHaveLength(117)
  74  |   for(let i=0;i<table.length;i++)for(const [index,key] of [[2,'net_sales'],[3,'gross_profit']] as const){
  75  |     const expected=nullable(result.rows[i][key]),shown=numberText(table[i][index])
  76  |     if(expected===null)expect(shown).toBeNull();else expect(shown!).toBeCloseTo(expected,0)
  77  |   }
  78  |   await writeFile(info.outputPath('overview-parity.json'),JSON.stringify({source:dataset,version:0,scope:'2017-01-01/2026-09-30',calendar_slots:117,observed,total_net:total,api_chart_table_csv:true,download:result.receipt},null,2))
  79  |   await page.screenshot({path:info.outputPath('study-overview.png'),animations:'disabled'})
  80  | })
  81  | 
  82  | test('live product, area and forecast native outputs retain current source and visible values',async({page},info)=>{
  83  |   test.setTimeout(240000)
  84  |   let tournament:any
  85  |   page.on('response',async response=>{if(response.url().includes('/api/sales/tournament-research')&&response.status()===200)tournament=await response.json()})
  86  |   await signInToReadyDashboard(page)
  87  |   const receipts:any[]=[]
  88  |   await page.locator('[data-dashboard-page="products"]').click()
  89  |   const products=await download(page,page.locator('#productPriorityExport'))
  90  |   expect(products.rows.length).toBeGreaterThan(0)
  91  |   expect(products.rows.every(r=>r['Dataset ID']===dataset&&r['Fact Delta version']==='0')).toBe(true)
  92  |   const visibleProduct=await page.locator('#productTable tbody tr').first().innerText()
  93  |   expect(visibleProduct).toContain(products.rows[0]['Source product label'])
  94  |   receipts.push({name:'product',...products.receipt,rows:products.rows.length})
  95  |   const abc=await download(page,page.locator('[data-abc-metric-export]'))
  96  |   expect(abc.rows.length).toBeGreaterThan(0);expect(await page.locator('[data-abc-source]').innerText()).toContain(dataset)
  97  |   receipts.push({name:'abc_metrics',...abc.receipt,rows:abc.rows.length})
  98  |   await page.locator('[data-dashboard-page="territory"]').click()
  99  |   const area=await download(page,page.locator('#areaReviewExport'))
  100 |   expect(area.rows.length).toBeGreaterThan(0);expect(area.rows.every(r=>r.dataset_id===dataset&&r.source_delta_version==='0')).toBe(true)
  101 |   const areaRows=await page.locator('#areaReviewTable tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.querySelectorAll('td'),x=>x.textContent||'')))
  102 |   expect(areaRows).toHaveLength(area.rows.length)
  103 |   for(let i=0;i<areaRows.length;i++){
  104 |     expect(areaRows[i][0]).toBe(area.rows[i].raw_area)
  105 |     const expected=nullable(area.rows[i].net_sales_php),shown=numberText(areaRows[i][2])
  106 |     if(expected===null)expect(shown).toBeNull();else expect(shown!).toBeCloseTo(expected,2)
  107 |     expect(areaRows[i][4]).toBe(area.rows[i].observed_abc)
  108 |   }
  109 |   receipts.push({name:'area',...area.receipt,rows:area.rows.length})
  110 |   await page.locator('[data-dashboard-page="forecast"]').click()
  111 |   const company=await download(page,page.locator('[data-tournament-export]'))
  112 |   await expect.poll(()=>!!tournament,{timeout:90000}).toBe(true)
  113 |   expect(company.rows.length).toBeGreaterThan(0)
  114 |   const stage=await page.locator('[data-tournament-stage]').inputValue(),lead=Number(await page.locator('[data-tournament-lead]').inputValue()),model=await page.locator('[data-tournament-model]').inputValue()
  115 |   const expected=tournament.points.filter((p:any)=>p.stage===stage&&p.lead_months===lead&&p.model_id===model).sort((a:any,b:any)=>a.origin_period.localeCompare(b.origin_period))
  116 |   expect(company.rows).toHaveLength(expected.length)
  117 |   for(let i=0;i<expected.length;i++){
  118 |     const row=company.rows[i],p=expected[i];expect(row.dataset_id).toBe(dataset);expect(row.fact_version).toBe('0');expect(row.target_month).toBe(p.target_period)
  119 |     expect(nullable(row.actual_php)).toBe(p.actual);expect(nullable(row.prediction_php)).toBe(p.prediction)
  120 |     if(p.prediction===null)expect(nullable(row.prediction_minus_actual_php)).toBeNull();else expect(Number(row.prediction_minus_actual_php)).toBeCloseTo(p.prediction-p.actual,5)
  121 |   }
  122 |   const forecastTable=await page.locator('[data-tournament-points] tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.querySelectorAll('td'),x=>x.textContent||'')))
  123 |   expect(forecastTable).toHaveLength(expected.length)
```