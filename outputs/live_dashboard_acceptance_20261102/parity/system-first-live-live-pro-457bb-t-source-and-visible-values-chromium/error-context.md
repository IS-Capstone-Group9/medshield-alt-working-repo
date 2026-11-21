# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: system-first-live.spec.ts >> live product, area and forecast native outputs retain current source and visible values
- Location: e2e\system-first-live.spec.ts:82:1

# Error details

```
TypeError: expect(received).toBeCloseTo(expected, precision)

Matcher error: received value must be a number

Received has value: null
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - button "Open Next.js Dev Tools" [ref=e7] [cursor=pointer]
  - alert [ref=e11]
  - generic [ref=e12]:
    - complementary [ref=e13]:
      - generic [ref=e15]:
        - img "MedShield logo" [ref=e17]
        - generic [ref=e18]:
          - generic [ref=e19]: MedShield
          - generic [ref=e20]: Pharma Corp.
      - navigation [ref=e21]:
        - generic [ref=e22]: Analytics
        - button "Overview" [ref=e23] [cursor=pointer]
        - button "Sales Diagnostics" [ref=e30] [cursor=pointer]
        - button "Product Prioritization" [ref=e34] [cursor=pointer]
        - button "Area Prioritization" [ref=e38] [cursor=pointer]
        - generic [ref=e43]: DSS
        - button "Forecast Modeling" [ref=e44] [cursor=pointer]
        - button "Prescriptive Planning" [ref=e47] [cursor=pointer]
        - button "Data Source" [ref=e51] [cursor=pointer]
        - button "View Sales Data" [ref=e56] [cursor=pointer]
        - button "Weather API Validation" [ref=e61] [cursor=pointer]
        - link "Itemized sales preview" [ref=e65] [cursor=pointer]:
          - /url: /itemized-preview
      - generic [ref=e70]:
        - group "Signed-in MedShield account" [ref=e72]:
          - generic [ref=e73]: MS
          - generic [ref=e74]:
            - generic [ref=e75]: Workspace access
            - generic [ref=e76]: Admin
            - generic [ref=e77]: admin@medshield.com
        - generic [ref=e80]:
          - button "Open help" [ref=e81] [cursor=pointer]
          - button "Log Out" [ref=e85] [cursor=pointer]
        - generic [ref=e89]: v2.5 Enterprise Decision Support
    - main [ref=e90]:
      - generic [ref=e92]:
        - button "Collapse navigation" [expanded] [ref=e93] [cursor=pointer]
        - generic [ref=e95]:
          - generic [ref=e96]: Area Prioritization
          - generic [ref=e97]: Geographic performance, concentration, and evidence quality
      - generic [ref=e98]:
        - generic [ref=e99]: Exclude Contracts · 2017–2026 · Approval pending
        - group [ref=e100]:
          - generic "Source details" [ref=e101]
      - generic [ref=e102]:
        - region [ref=e103]:
          - heading "Analysis filters" [level=2] [ref=e104]
          - generic [ref=e105]:
            - generic [ref=e106]:
              - generic [ref=e107]:
                - text: Financial scope
                - combobox "Financial scope" [ref=e108]:
                  - option "Exclude Contracts" [selected]
                  - option "Contracts Only"
                  - option "Include Contracts — unreconciled"
              - button "Refresh scope" [ref=e109] [cursor=pointer]
              - status [ref=e110]: Applies to financial totals. Product, area, quantity, diagnostic and model analyses remain itemized-only.
            - generic [ref=e111]:
              - generic [ref=e112]: Data range
              - combobox "Data range" [ref=e113]:
                - option "All available years" [selected]
                - option "Study · Jan 2017–Sep 2026"
            - generic [ref=e114]:
              - generic [ref=e115]: Date range
              - combobox "Date range" [ref=e116]:
                - option "Last 3 Months"
                - option "Last 6 Months"
                - option "Last 12 Months"
                - option "All recorded dates" [selected]
                - option "Custom Date Range"
            - generic [ref=e117]:
              - generic [ref=e118]: Chart interval
              - combobox "Chart interval" [ref=e119]:
                - option "Automatic · yearly" [selected]
                - option "Monthly"
                - option "Yearly"
          - status [ref=e120]: "1 Jan 2017 – 30 Sep 2026 · Yearly · Latest recorded month: 2026-09"
        - generic [ref=e121]:
          - region [ref=e122]:
            - paragraph [ref=e123]: Confirmed delivery areas and unallocated labels
            - heading "Where does delivery evidence support follow-up?" [level=2] [ref=e124]
            - paragraph [ref=e125]: The area review uses its selected year, region and matched observed months. Unallocated and channel labels stay separate.
            - generic [ref=e126]:
              - generic [ref=e127]:
                - term [ref=e128]: Area finding
                - definition [ref=e129]: 2 of 2 positive-net confirmed area labels contribute 100.00% of this ranking's positive area net. Review their recorded contributions first; this is not an instruction to allocate capital or reduce stock.
              - generic [ref=e130]:
                - term [ref=e131]: Coverage and allocation
                - definition [ref=e132]: "Unallocated recorded net: ₱134,420,263.16. Assigned records: 842 / 3,327. Allocation cards cover all labels in the selected year, independently of the region ranking filter. This is allocation, not completeness; signed shares may exceed 100% with offsetting returns."
            - group "Area Prioritization outputs" [ref=e133]:
              - button "Download displayed summary" [ref=e134] [cursor=pointer]
              - button "Area review CSV" [ref=e135] [cursor=pointer]
              - button "Inspect confirmed-area priorities" [ref=e136] [cursor=pointer]
              - button "Inspect unallocated evidence" [ref=e137] [cursor=pointer]
            - paragraph [ref=e138]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
            - group [ref=e139]:
              - generic "How to interpret these outputs" [ref=e140] [cursor=pointer]
          - generic [ref=e141]:
            - heading "Which delivery areas contribute most?" [level=2] [ref=e142]
            - paragraph [ref=e143]: Original itemized sales · Contracts excluded · All buyers and products. Use the year and region controls here; Analysis filters do not apply.
            - paragraph [ref=e144]: Only confirmed delivery labels enter these rankings. Unallocated sales stay visible below. Source labels are not client accounts, verified SKU demand or inventory slow movers.
            - status [ref=e145]: 2026 · All confirmed regions · Source through 2026-09. Observed financial review; no forecast approval.
            - generic [ref=e146]:
              - generic [ref=e147]:
                - text: Year
                - combobox "Year" [ref=e148]:
                  - option "Full recorded history"
                  - option "2017"
                  - option "2018"
                  - option "2019"
                  - option "2020"
                  - option "2021"
                  - option "2022"
                  - option "2023"
                  - option "2024"
                  - option "2025"
                  - option "2026" [selected]
              - generic [ref=e149]:
                - text: Region
                - combobox "Region" [ref=e150]:
                  - option "All confirmed regions" [selected]
                  - option "CALABARZON"
                  - option "MIMAROPA"
                  - option "Bicol"
              - button "Reload source" [ref=e151] [cursor=pointer]
              - button "Export area findings" [active] [ref=e152] [cursor=pointer]
            - generic [ref=e153]:
              - generic [ref=e154]:
                - term [ref=e155]: All recorded itemized net · selected year
                - definition [ref=e156]: ₱140,199,402.67
              - generic [ref=e157]:
                - term [ref=e158]: Confirmed regional net · selected year
                - definition [ref=e159]: ₱5,779,139.51
              - generic [ref=e160]:
                - term [ref=e161]: Confirmed share of recorded net
                - definition [ref=e162]: 4.12%
            - paragraph [ref=e163]: "Unallocated recorded net: ₱134,420,263.16. Assigned records: 842 / 3,327. Allocation cards cover all labels in the selected year, independently of the region ranking filter. This is allocation, not completeness; signed shares may exceed 100% with offsetting returns."
            - paragraph [ref=e164]: 2 of 2 positive-net confirmed area labels contribute 100.00% of this ranking's positive area net. Review their recorded contributions first; this is not an instruction to allocate capital or reduce stock.
            - region "Confirmed delivery area ranking" [ref=e165]:
              - table [ref=e166]:
                - rowgroup [ref=e167]:
                  - row [ref=e168]:
                    - columnheader "Delivery label" [ref=e169]
                    - columnheader "Region" [ref=e170]
                    - columnheader "Recorded net sales" [ref=e171]
                    - columnheader "Positive-area share" [ref=e172]
                    - columnheader "Observed ABC" [ref=e173]
                - rowgroup [ref=e174]:
                  - row [ref=e175]:
                    - cell "QUEZON" [ref=e176]
                    - cell "CALABARZON" [ref=e177]
                    - cell "₱4,176,874.21" [ref=e178]
                    - cell "72.28%" [ref=e179]
                    - cell "A" [ref=e180]
                  - row [ref=e181]:
                    - cell "BATANGAS" [ref=e182]
                    - cell "CALABARZON" [ref=e183]
                    - cell "₱1,602,265.30" [ref=e184]
                    - cell "27.72%" [ref=e185]
                    - cell "A" [ref=e186]
                  - row [ref=e187]:
                    - cell "ALBAY" [ref=e188]
                    - cell "Bicol" [ref=e189]
                    - cell "Unavailable" [ref=e190]
                    - cell "Unavailable" [ref=e191]
                    - cell "Unavailable" [ref=e192]
                  - row [ref=e193]:
                    - cell "CAM NORTE" [ref=e194]
                    - cell "Bicol" [ref=e195]
                    - cell "Unavailable" [ref=e196]
                    - cell "Unavailable" [ref=e197]
                    - cell "Unavailable" [ref=e198]
                  - row [ref=e199]:
                    - cell "CAM SUR" [ref=e200]
                    - cell "Bicol" [ref=e201]
                    - cell "Unavailable" [ref=e202]
                    - cell "Unavailable" [ref=e203]
                    - cell "Unavailable" [ref=e204]
                  - row [ref=e205]:
                    - cell "CAVITE" [ref=e206]
                    - cell "CALABARZON" [ref=e207]
                    - cell "Unavailable" [ref=e208]
                    - cell "Unavailable" [ref=e209]
                    - cell "Unavailable" [ref=e210]
                  - row [ref=e211]:
                    - cell "LAGUNA" [ref=e212]
                    - cell "CALABARZON" [ref=e213]
                    - cell "Unavailable" [ref=e214]
                    - cell "Unavailable" [ref=e215]
                    - cell "Unavailable" [ref=e216]
                  - row [ref=e217]:
                    - cell "LOWER CAVITE" [ref=e218]
                    - cell "CALABARZON" [ref=e219]
                    - cell "Unavailable" [ref=e220]
                    - cell "Unavailable" [ref=e221]
                    - cell "Unavailable" [ref=e222]
                  - row [ref=e223]:
                    - cell "MARINDUQUE" [ref=e224]
                    - cell "MIMAROPA" [ref=e225]
                    - cell "Unavailable" [ref=e226]
                    - cell "Unavailable" [ref=e227]
                    - cell "Unavailable" [ref=e228]
            - region [ref=e229]:
              - heading "Recommended next actions" [level=3] [ref=e230]
              - paragraph [ref=e231]: Sales follow-ups for up to three leading positive-net areas in this selection. Review recommendations; benefits have not been measured. Export area findings for every area's action, suggested owner and follow-up check.
              - generic [ref=e232]:
                - article [ref=e233]:
                  - heading "QUEZON · Prepare a service and customer-requirements review" [level=4] [ref=e234]
                  - paragraph [ref=e235]: "Recorded net sales: ₱4,176,874.21"
                  - paragraph [ref=e236]: "Suggested owner: Sales lead"
                  - paragraph [ref=e237]: "Next check: Sales lead confirms current customer requirements and delivery issues at the next sales review; inventory staff check stock before any commitment."
                  - group [ref=e238]:
                    - generic "Sales evidence" [ref=e239] [cursor=pointer]
                - article [ref=e240]:
                  - heading "BATANGAS · Investigate the recorded sales decline" [level=4] [ref=e241]
                  - paragraph [ref=e242]: "Recorded net sales: ₱1,602,265.30"
                  - paragraph [ref=e243]: "Suggested owner: Sales lead"
                  - paragraph [ref=e244]: "Next check: Review the matched-period invoices and delivery records; record supported causes and a sales follow-up. No cause is inferred from the decline."
                  - group [ref=e245]:
                    - generic "Sales evidence" [ref=e246] [cursor=pointer]
            - group [ref=e247]:
              - generic "Matching-month growth and cost support" [ref=e248] [cursor=pointer]
            - group [ref=e249]:
              - generic "Unallocated labels and evidence limits" [ref=e250] [cursor=pointer]
          - button "Investigate recorded sales for selected dates" [ref=e251] [cursor=pointer]
          - group [ref=e252]:
            - generic "Separate geographic priority model — ownership not established" [ref=e253]
```

# Test source

```ts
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
  23  |   await expect(button).toBeEnabled({timeout:90000})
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
> 103 |   for(let i=0;i<areaRows.length;i++){expect(areaRows[i][0]).toBe(area.rows[i].raw_area);expect(numberText(areaRows[i][2])!).toBeCloseTo(Number(area.rows[i].net_sales_php),2);expect(areaRows[i][4]).toBe(area.rows[i].observed_abc)}
      |                                                                                                                             ^ TypeError: expect(received).toBeCloseTo(expected, precision)
  104 |   receipts.push({name:'area',...area.receipt,rows:area.rows.length})
  105 |   await page.locator('[data-dashboard-page="forecast"]').click()
  106 |   const company=await download(page,page.locator('[data-tournament-export]'))
  107 |   await expect.poll(()=>!!tournament,{timeout:90000}).toBe(true)
  108 |   expect(company.rows.length).toBeGreaterThan(0)
  109 |   const stage=await page.locator('[data-tournament-stage]').inputValue(),lead=Number(await page.locator('[data-tournament-lead]').inputValue()),model=await page.locator('[data-tournament-model]').inputValue()
  110 |   const expected=tournament.points.filter((p:any)=>p.stage===stage&&p.lead_months===lead&&p.model_id===model).sort((a:any,b:any)=>a.origin_period.localeCompare(b.origin_period))
  111 |   expect(company.rows).toHaveLength(expected.length)
  112 |   for(let i=0;i<expected.length;i++){
  113 |     const row=company.rows[i],p=expected[i];expect(row.dataset_id).toBe(dataset);expect(row.fact_version).toBe('0');expect(row.target_month).toBe(p.target_period)
  114 |     expect(nullable(row.actual_php)).toBe(p.actual);expect(nullable(row.prediction_php)).toBe(p.prediction)
  115 |     if(p.prediction===null)expect(nullable(row.prediction_minus_actual_php)).toBeNull();else expect(Number(row.prediction_minus_actual_php)).toBeCloseTo(p.prediction-p.actual,5)
  116 |   }
  117 |   const forecastTable=await page.locator('[data-tournament-points] tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.querySelectorAll('td'),x=>x.textContent||'')))
  118 |   expect(forecastTable).toHaveLength(expected.length)
  119 |   for(let i=0;i<expected.length;i++){expect(forecastTable[i][1]).toBe(expected[i].target_period);expect(numberText(forecastTable[i][3])!).toBeCloseTo(expected[i].actual,2)}
  120 |   receipts.push({name:'company_tournament',...company.receipt,rows:company.rows.length,api_table_csv:true})
  121 |   for(const [name,selector] of [['regional_forecast','[data-regional-php-export]'],['unit_pilot','#unitResearchExport']] as const){
  122 |     const output=await download(page,page.locator(selector));expect(output.rows.length).toBeGreaterThan(0);receipts.push({name,...output.receipt,rows:output.rows.length})
  123 |   }
  124 |   await writeFile(info.outputPath('native-output-parity.json'),JSON.stringify({source:dataset,version:0,receipts,no_raw_downloads_retained:true},null,2))
  125 | })
  126 | 
```