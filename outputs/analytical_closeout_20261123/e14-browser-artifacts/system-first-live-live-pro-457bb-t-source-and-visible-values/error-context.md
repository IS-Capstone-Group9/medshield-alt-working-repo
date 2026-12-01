# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: system-first-live.spec.ts >> live product, area and forecast native outputs retain current source and visible values
- Location: e2e\system-first-live.spec.ts:85:1

# Error details

```
Test timeout of 240000ms exceeded.
```

```
Error: locator.evaluate: Test timeout of 240000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Selected product rows CSV', exact: true })

```

# Page snapshot

```yaml
- generic [ref=e1]:
  - alert [ref=e2]
  - generic [ref=e3]:
    - complementary [ref=e4]:
      - generic [ref=e6]:
        - img "MedShield logo" [ref=e8]
        - generic [ref=e9]:
          - generic [ref=e10]: MedShield
          - generic [ref=e11]: Pharma Corp.
      - navigation "Main navigation" [ref=e12]:
        - group "Overview" [ref=e13]:
          - button "Overview" [ref=e14] [cursor=pointer]
        - group "Sales" [ref=e21]:
          - button "Sales Analysis" [ref=e23] [cursor=pointer]
          - button "Product Sales" [ref=e28] [cursor=pointer]
          - button "Sales by Area" [ref=e33] [cursor=pointer]
        - group "Planning" [ref=e38]:
          - button "Sales Forecasts" [ref=e40] [cursor=pointer]
          - button "Inventory Planning" [ref=e45] [cursor=pointer]
        - group "Data & checks" [ref=e51]:
          - button "Data Sources" [ref=e53] [cursor=pointer]
          - button "Sales Records" [ref=e59] [cursor=pointer]
          - link "Itemized Sales Preview" [ref=e64] [cursor=pointer]:
            - /url: /itemized-preview
          - button "Weather Data Checks" [ref=e69] [cursor=pointer]
      - generic [ref=e73]:
        - group "Signed-in MedShield account" [ref=e75]:
          - generic [ref=e76]: MS
          - generic [ref=e77]:
            - generic [ref=e78]: Workspace access
            - generic [ref=e79]: Ads
            - generic [ref=e80]: adrianbenedicto.11@gmail.com
        - generic [ref=e83]:
          - button "Open help" [ref=e84] [cursor=pointer]:
            - generic [ref=e88]: Help
          - button "Sign out" [ref=e89] [cursor=pointer]
    - main [ref=e94]:
      - generic [ref=e96]:
        - button "Collapse navigation" [expanded] [ref=e97] [cursor=pointer]
        - generic [ref=e99]:
          - heading "Product Prioritization" [level=1] [ref=e100]
          - generic [ref=e101]: Descriptive product sales · Databricks candidate data
      - generic [ref=e102]:
        - generic "Review source details for coverage and publication limits." [ref=e103]: Sales approved · 2017–2026
        - group [ref=e104]:
          - generic "Source details" [ref=e105]
      - generic [ref=e106]:
        - generic [ref=e107]:
          - generic [ref=e108]:
            - heading "Product Prioritization" [level=1] [ref=e109]
            - paragraph [ref=e110]:
              - text: 1 Jan 2017 – 30 Sep 2026 · 2026 data through Sep 2026 · All categories · All labels
              - generic [ref=e111]: Sales approved
          - generic [ref=e112]:
            - region [ref=e113]:
              - generic [ref=e114]:
                - generic [ref=e115]:
                  - paragraph [ref=e116]: Product sales
                  - heading "Which products bring in the most sales?" [level=2] [ref=e117]
                - group [ref=e119]:
                  - generic "Exports" [active] [ref=e120] [cursor=pointer]
                  - group "Product Prioritization outputs" [ref=e121]:
                    - button "Download displayed summary" [ref=e122] [cursor=pointer]
                    - button "Export Selected product rows CSV" [ref=e123] [cursor=pointer]
                    - button "Export ABC evaluation metrics CSV" [ref=e124] [cursor=pointer]
                    - button "Export ABC evaluated cases CSV" [ref=e125] [cursor=pointer]
                    - paragraph [ref=e126]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
                    - paragraph [ref=e127]: Go to
                    - button "Inspect product contribution" [ref=e128] [cursor=pointer]
                    - button "Open commercial review" [ref=e129] [cursor=pointer]
                    - button "Open ABC classifier research" [ref=e130] [cursor=pointer]
                    - button "Read the product table" [ref=e131] [cursor=pointer]
                    - button "Investigate recorded sales for selected dates" [ref=e132] [cursor=pointer]
            - button "Filters" [ref=e133] [cursor=pointer]
        - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
        - generic [ref=e137]:
          - region "Product ranking and ABC concentration" [ref=e138]:
            - generic [ref=e139]:
              - generic [ref=e140]:
                - generic [ref=e141]:
                  - generic [ref=e142]: Top products by sales
                  - generic [ref=e143]: Top 6 selected names · Positive sales and adjustments in pesos
                - generic [ref=e144]: Candidate
              - generic [ref=e145]:
                - paragraph [ref=e146]: "All Time · 2017–2026 YTD · Yearly · All · Recorded net sales: ₱638,015,352 across 5623 names."
                - paragraph [ref=e147]: SPEEDA leads with ₱27,203,971 in sales before adjustments.
                - button "Export selected rows" [ref=e148] [cursor=pointer]
              - 'img "Top 6 product names: positive amounts and negative adjustments. Exact values follow the chart." [ref=e150]'
              - group [ref=e151]:
                - generic "Exact amounts and negative adjustments" [ref=e152] [cursor=pointer]
            - region [ref=e153]:
              - heading "How sales are spread" [level=3] [ref=e154]
              - paragraph [ref=e155]: All Time · 2017–2026 YTD · Yearly · All categories · Candidate ABC
              - status [ref=e156]: Positive sales before adjustments · All matching products
              - generic [ref=e157]:
                - generic [ref=e158]:
                  - img "Share of positive sales by ABC group" [ref=e159]
                  - generic:
                    - strong: ₱639.6M
                    - generic: Positive sales
                - list [ref=e160]:
                  - listitem [ref=e161]:
                    - generic [ref=e163]: A · Largest contributors
                    - strong [ref=e164]: 80.0%
                  - listitem [ref=e165]:
                    - generic [ref=e167]: B · Next contributors
                    - strong [ref=e168]: 15.0%
                  - listitem [ref=e169]:
                    - generic [ref=e171]: C · Remaining contributors
                    - strong [ref=e172]: 5.0%
              - group [ref=e173]:
                - generic "Exact shares and method" [ref=e174] [cursor=pointer]
          - group [ref=e175]:
            - generic "Search products and exact sales" [ref=e176] [cursor=pointer]
          - group [ref=e177]:
            - generic "Sales concentration details" [ref=e178] [cursor=pointer]
          - group [ref=e179]:
            - generic [ref=e180]:
              - heading "Products by area" [level=2] [ref=e181]
              - status [ref=e182]: Live data · top 10 products per area
              - paragraph [ref=e183]: "Government (buyer group): ₱74.3M in 2026 (53% of sales). Top product: SPEEDA (22%)."
              - button "View products by area" [ref=e184] [cursor=pointer]
          - group [ref=e185]:
            - generic [ref=e186]:
              - heading "Product catalog" [level=2] [ref=e187]
              - status [ref=e188]: "Live data · 2017–2026 (2026: Jan–Sep)"
              - generic [ref=e189]:
                - generic [ref=e190]:
                  - term [ref=e191]: Product names
                  - definition [ref=e192]: 5,623
                - generic [ref=e193]:
                  - term [ref=e194]: New in 2026
                  - definition [ref=e195]: 1,133
                - generic [ref=e196]:
                  - term [ref=e197]: Not sold since 2024
                  - definition [ref=e198]: 3,502
                - generic [ref=e199]:
                  - term [ref=e200]: Grouped
                  - definition [ref=e201]: 671 (64% of sales)
              - button "Download full list (CSV)" [ref=e203] [cursor=pointer]
              - group [ref=e204]:
                - generic "Browse catalog" [ref=e205] [cursor=pointer]
          - group [ref=e206]:
            - generic [ref=e207]:
              - heading "Sales by active ingredient" [level=2] [ref=e208]
              - status [ref=e209]: Itemized sales · 2017–2026 · Candidate mapping
              - paragraph [ref=e210]: Cefuroxime leads at ₱39.4M in net sales.
              - button "View ingredient sales" [ref=e211] [cursor=pointer]
          - group [ref=e212]:
            - generic "ABC research & methods Candidate research" [ref=e213] [cursor=pointer]
            - option "development validation"
            - option "retrospective test 2025" [selected]
            - option "partial 2026 extension"
            - option "majority"
            - option "prior_abc" [selected]
            - option "xgb_depth_2"
            - option "xgb_depth_3"
            - option "all" [selected]
            - option "no prior observation"
            - option "prior ineligible only"
            - option "low history 1 to 6 observed months"
            - option "more than 6 observed months"
          - heading "Sales overview" [level=2] [ref=e215]
          - heading "Sales review" [level=2] [ref=e217]
          - heading "Sales breakdowns" [level=2] [ref=e219]
          - heading "Planning evidence" [level=2] [ref=e221]
          - generic "Sales figures" [ref=e222]:
            - generic [ref=e223]:
              - term [ref=e224]: Net sales
              - definition [ref=e225]: ₱638,015,352
            - generic [ref=e226]:
              - term [ref=e227]: Gross margin
              - definition [ref=e228]: 59.03%
              - definition [ref=e229]: Sales with recorded costs
            - generic [ref=e230]:
              - term [ref=e231]: Margin record coverage
              - definition [ref=e232]: 91.60%
              - definition [ref=e233]: Share of net sales with cost records
          - region [ref=e234]:
            - heading "Products to review" [level=3] [ref=e235]
            - list "Products to review" [ref=e236]:
              - listitem [ref=e237]:
                - strong [ref=e238]: SPEEDA
                - generic [ref=e239]: Reconcile records missing paired cost support
              - listitem [ref=e240]:
                - strong [ref=e241]: PROFUREX 750MG
                - generic [ref=e242]: Reconcile records missing paired cost support
              - listitem [ref=e243]:
                - strong [ref=e244]: SHARJVAX
                - generic [ref=e245]: Reconcile records missing paired cost support
            - button "View sales evidence" [ref=e246] [cursor=pointer]
          - region [ref=e247]:
            - heading "Study results" [level=3] [ref=e248]
            - list [ref=e249]:
              - listitem [ref=e250]:
                - generic [ref=e251]: Ingredient planning
                - generic [ref=e252]: "Led by large orders: plan for readiness"
                - strong [ref=e253]: 59%51 ingredients
                - generic [ref=e254]: In Oct 2024–Sep 2026, 59% of medicine sales came from ingredients led by large orders, where a monthly forecast does not help; plan for r…
              - listitem [ref=e255]:
                - generic [ref=e256]: Product families
                - strong [ref=e257]: See finding
                - generic [ref=e258]: Most top families (91 of 112) sell irregularly, so plan to be ready rather than reorder on a schedule.
                - generic [ref=e259]: Candidate mapping
              - listitem [ref=e260]:
                - generic [ref=e261]: New-product retention
                - generic [ref=e262]: Still sold in year 2
                - strong [ref=e263]: 23.4%
                - generic [ref=e264]: "Most new products don't last: only 23% still sell in their second year."
              - listitem [ref=e265]:
                - generic [ref=e266]: Product-group sales
                - generic [ref=e267]: From big orders
                - strong [ref=e268]: 50%
                - generic [ref=e269]: 50% of recent sales come from big orders; only 2% from steady sellers.
            - button "View planning studies" [ref=e270] [cursor=pointer]
```

# Test source

```ts
  1   | import {test,expect,type Page,type Locator} from '@playwright/test'
  2   | import {readFile,writeFile} from 'node:fs/promises'
  3   | import {createHash} from 'node:crypto'
  4   | import {openDashboardFilters, selectOverviewFilter, signInToReadyDashboard} from './helpers/dashboard'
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
> 22  |   await button.evaluate(element=>{for(let p=element.parentElement;p;p=p.parentElement)if(p instanceof HTMLDetailsElement)p.open=true})
      |                ^ Error: locator.evaluate: Test timeout of 240000ms exceeded.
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
  39  |   await openDashboardFilters(page,'overviewFiltersButton')
  40  |   await selectOverviewFilter(page,'descriptivePeriodSelect','custom')
  41  |   await page.locator('#customDateStart').fill('2017-01-01')
  42  |   await page.locator('#customDateEnd').fill('2026-09-30')
  43  |   await page.locator('#customDateEnd').press('Tab')
  44  |   await page.locator('#ovmInterval').getByRole('button',{name:'Monthly',exact:true}).click()
  45  |   await selectOverviewFilter(page,'descriptiveComparisonSelect','single')
  46  |   await expect(page.locator('#overviewBuyerSector')).toHaveValue('All')
  47  |   expect(await page.evaluate(()=>(window as any).getDiagnosticScope())).toMatchObject({start_date:'2017-01-01',end_date:'2026-09-30'})
  48  |   const result=await download(page,page.locator('#overviewTrendExport'))
  49  |   expect(result.rows).toHaveLength(117)
  50  |   expect(result.rows.at(-1)!.period).toBe('2026-09')
  51  |   const api=new Map<string,{revenue:number|null;income:number|null}>()
  52  |   for(const day of financial.sectors.daily){
  53  |     if(day.sector!=='All'||day.date<'2017-01-01'||day.date>'2026-09-30')continue
  54  |     const current=api.get(day.period)??{revenue:null,income:null}
  55  |     for(const field of ['revenue','income'] as const)if(day[field]!=null)current[field]=(current[field]??0)+Number(day[field])
  56  |     api.set(day.period,current)
  57  |   }
  58  |   let observed=0,total=0
  59  |   for(const row of result.rows){
  60  |     expect(row.dataset_id).toBe(dataset);expect(row.fact_version).toBe('0')
  61  |     expect(row.study_end).toBe('2026-09-30');expect(row.missing_observation_policy).toBe('unavailable_not_zero')
  62  |     const expected=api.get(row.period)
  63  |     for(const [column,field] of [['net_sales','revenue'],['gross_profit','income']] as const){
  64  |       const actual=nullable(row[column]),wanted=expected?.[field]??null
  65  |       if(wanted===null)expect(actual).toBeNull();else expect(actual!).toBeCloseTo(wanted,5)
  66  |     }
  67  |     if(nullable(row.net_sales)!==null){observed++;total+=Number(row.net_sales)}
  68  |   }
  69  |   expect(observed).toBe(107);expect(total).toBeCloseTo(638015351.53,2)
  70  |   const chart=await page.locator('#overviewBaselineChart').evaluate(canvas=>{
  71  |     const c=(window as any).Chart.getChart(canvas);return {sales:c.data.datasets[0].data,profit:c.data.datasets[1].data}
  72  |   })
  73  |   expect(chart.sales).toEqual(result.rows.map(r=>nullable(r.net_sales)))
  74  |   expect(chart.profit).toEqual(result.rows.map(r=>nullable(r.gross_profit)))
  75  |   const table=await page.locator('#overviewSelectedTrendValues tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.querySelectorAll('td'),x=>x.textContent||'')))
  76  |   expect(table).toHaveLength(117)
  77  |   for(let i=0;i<table.length;i++)for(const [index,key] of [[2,'net_sales'],[3,'gross_profit']] as const){
  78  |     const expected=nullable(result.rows[i][key]),shown=numberText(table[i][index])
  79  |     if(expected===null)expect(shown).toBeNull();else expect(shown!).toBeCloseTo(expected,0)
  80  |   }
  81  |   await writeFile(info.outputPath('overview-parity.json'),JSON.stringify({source:dataset,version:0,scope:'2017-01-01/2026-09-30',calendar_slots:117,observed,total_net:total,api_chart_table_csv:true,download:result.receipt},null,2))
  82  |   await page.screenshot({path:info.outputPath('study-overview.png'),animations:'disabled'})
  83  | })
  84  | 
  85  | test('live product, area and forecast native outputs retain current source and visible values',async({page},info)=>{
  86  |   test.setTimeout(240000)
  87  |   let tournament:any,regional:any,unit:any
  88  |   const apiStatuses:Array<{path:string;status:number}>=[]
  89  |   page.on('response',async response=>{
  90  |     const path=new URL(response.url()).pathname
  91  |     if(path.startsWith('/api/sales/'))apiStatuses.push({path,status:response.status()})
  92  |     if(path==='/api/sales/tournament-research'&&response.status()===200)tournament=await response.json()
  93  |     if(path==='/api/sales/regional-php-research'&&response.status()===200)regional=await response.json()
  94  |     if(path==='/api/sales/unit-baseline-research'&&response.status()===200)unit=await response.json()
  95  |   })
  96  |   await signInToReadyDashboard(page)
  97  |   const receipts:any[]=[]
  98  |   await page.locator('[data-dashboard-page="products"]').click()
  99  |   await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  100 |   const products=await download(page,page.getByRole('button',{name:'Selected product rows CSV',exact:true}))
  101 |   await page.locator('#productLookupDetails > summary').click()
  102 |   expect(products.rows.length).toBeGreaterThan(0)
  103 |   expect(products.rows.every(r=>r['Dataset ID']===dataset&&r['Fact Delta version']==='0')).toBe(true)
  104 |   const visibleProduct=await page.locator('#productTable tbody tr').first().innerText()
  105 |   expect(visibleProduct).toContain(products.rows[0]['Source product label'])
  106 |   const visibleProducts=await page.locator('#productTable tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.querySelectorAll('td'),x=>x.textContent||'')))
  107 |   for(const row of visibleProducts){
  108 |     const exported=products.rows.find(p=>p['Source product label']===row[1])!
  109 |     expect(exported).toBeDefined();expect(numberText(row[2])!).toBeCloseTo(Number(exported['Net sales PHP']),2)
  110 |     expect(numberText(row[3])!).toBeCloseTo(Number(exported['Contribution share percent']),2)
  111 |   }
  112 |   receipts.push({name:'product',...products.receipt,rows:products.rows.length})
  113 |   await expect(page.locator('[data-abc-status]')).not.toContainText('Loading',{timeout:90000})
  114 |   const abcStatus=await page.locator('[data-abc-status]').innerText()
  115 |   await writeFile(info.outputPath('abc-before-export.json'),JSON.stringify({status:abcStatus,apiStatuses},null,2))
  116 |   if(abcStatus.startsWith('Source changed.'))await page.locator('[data-abc-reload]').click()
  117 |   expect(abcStatus,'ABC must load or explicitly request a source-change reload').not.toContain('unavailable')
  118 |   const abc=await download(page,page.locator('[data-abc-metric-export]'))
  119 |   expect(abc.rows.length).toBeGreaterThan(0);expect(await page.locator('[data-abc-source]').innerText()).toContain(dataset)
  120 |   const confusion=await page.locator('[data-abc-matrix] tbody tr').evaluateAll(rows=>rows.map(r=>Array.from(r.querySelectorAll('td')).slice(1).map(x=>Number(x.textContent))))
  121 |   for(let i=0;i<3;i++){
  122 |     const row=abc.rows.find(r=>r.class===['A','B','C'][i])!,support=confusion[i].reduce((a,b)=>a+b,0),predicted=confusion.reduce((sum,r)=>sum+r[i],0)
```