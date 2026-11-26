# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: historical-comparison.spec.ts >> verified warehouse capture agrees across all chart points, exact table cells and exported CSV
- Location: e2e\historical-comparison.spec.ts:85:1

# Error details

```
Error: ENOENT: no such file or directory, open 'D:\Medshield_Main\outputs\historical_comparison_ui_20261025\gateway-live.json'
```

# Page snapshot

```yaml
- generic [ref=e4]:
  - tablist "Sales analytical outputs" [ref=e5]:
    - tab "Sales Trend" [ref=e6] [cursor=pointer]
    - tab "Growth" [ref=e7] [cursor=pointer]
    - tab "Quantities" [ref=e8] [cursor=pointer]
    - tab "Seasonality" [ref=e9] [cursor=pointer]
    - tab "Disease & weather" [active] [selected] [ref=e10] [cursor=pointer]
    - tab "Change investigation" [ref=e11] [cursor=pointer]
    - tab "Territory baseline" [ref=e12] [cursor=pointer]
  - tabpanel "Disease & weather" [ref=e13]:
    - heading "Disease & weather" [level=2] [ref=e14]
    - paragraph [ref=e15]: Historical Quezon pilot · All buyer groups · 2017–2025. This tab has its own year selection; topbar filters do not change its fixed study scope.
    - generic [ref=e16]:
      - generic [ref=e17]: How do recorded sales, disease and weather vary over time?
      - paragraph [ref=e18]: Quezon · All buyer groups · Historical monthly observations. Sources share calendar months; each keeps its own units and geographic limits.
      - generic [ref=e19]:
        - generic [ref=e20]:
          - text: Historical year
          - combobox "Historical year" [ref=e21]:
            - option "Study · 2017–2025" [selected]
            - option "2017"
            - option "2018"
            - option "2019"
            - option "2020"
            - option "2021"
            - option "2022"
            - option "2023"
            - option "2024"
            - option "2025"
        - button "Reload sources" [ref=e22] [cursor=pointer]
        - button "Export comparison CSV" [ref=e23] [cursor=pointer]
      - status [ref=e24]: Historical sources loaded · No live alerts or model predictions.
      - generic [ref=e25]:
        - paragraph [ref=e26]: 108 calendar months · 84 with recorded sales, Dengue and Tayabas rainfall. Missing observations stay unavailable.
        - paragraph [ref=e27]: Same-month comparison · 2017-01 to 2025-12 · Quezon · All buyers. Topbar filters do not change this pilot.
        - generic [ref=e28]:
          - region "Recorded Quezon net sales" [ref=e29]:
            - heading "Recorded Quezon net sales" [level=3] [ref=e30]
            - paragraph [ref=e31]: 108/108 observed months · PHP
            - paragraph [ref=e32]: "Highest recorded value: ₱207.00 in 2025-12."
            - img "Recorded Quezon net sales in PHP; exact monthly values in the table" [ref=e34]
          - region "DOH Dengue surveillance cases" [ref=e35]:
            - heading "DOH Dengue surveillance cases" [level=3] [ref=e36]
            - paragraph [ref=e37]: 96/108 observed months · reported cases
            - paragraph [ref=e38]: "Highest recorded value: 107 reported cases in 2025-12."
            - img "DOH Dengue surveillance cases in reported cases; exact monthly values in the table" [ref=e40]
          - region "PAGASA Tayabas station rainfall" [ref=e41]:
            - heading "PAGASA Tayabas station rainfall" [level=3] [ref=e42]
            - paragraph [ref=e43]: 96/108 observed months · mm
            - paragraph [ref=e44]: "Highest recorded value: 115 mm in 2024-12."
            - img "PAGASA Tayabas station rainfall in mm; exact monthly values in the table" [ref=e46]
          - region "PAGASA Alabat station rainfall" [ref=e47]:
            - heading "PAGASA Alabat station rainfall" [level=3] [ref=e48]
            - paragraph [ref=e49]: 96/108 observed months · mm
            - paragraph [ref=e50]: "Highest recorded value: 135 mm in 2024-12."
            - img "PAGASA Alabat station rainfall in mm; exact monthly values in the table" [ref=e52]
          - region "NASA POWER rainfall proxy" [ref=e53]:
            - heading "NASA POWER rainfall proxy" [level=3] [ref=e54]
            - paragraph [ref=e55]: 60/108 observed months · mm
            - paragraph [ref=e56]: "Highest recorded value: 167 mm in 2025-12."
            - img "NASA POWER rainfall proxy in mm; exact monthly values in the table" [ref=e58]
        - group [ref=e59]:
          - generic "Exact monthly values" [ref=e60]
        - group [ref=e61]:
          - generic "Source coverage and interpretation" [ref=e62]
```

# Test source

```ts
  1   | import {test,expect} from '@playwright/test'
  2   | import {readFile} from 'node:fs/promises'
  3   | import path from 'node:path'
  4   | import ts from 'typescript'
  5   | import {MEDSHIELD_STYLE} from '../lib/medshieldReference'
  6   | 
  7   | const keys=['sales','disease','tayabas','alabat','nasa']
  8   | const fixture=()=>{
  9   |   const rows=Array.from({length:108},(_,i)=>({period:(2017+Math.floor(i/12))+'-'+String(i%12+1).padStart(2,'0'),sales:i===0?-12.34:i===84?0:100+i,disease:i<12?null:i===84?0:i,
  10  |     tayabas:i>=96?null:20+i,alabat:i>=96?null:40+i,nasa:i<48?null:60+i}))
  11  |   return {scope:{territory:'Quezon',buyer_scope:'All',start:'2017-01',end:'2025-12',alignment:'same_calendar_month'},rows,
  12  |     coverage:keys.map(key=>({key,observed_months:rows.filter(r=>(r as any)[key]!==null).length,total_months:108,first_period:rows.find(r=>(r as any)[key]!==null)?.period,last_period:rows.filter(r=>(r as any)[key]!==null).at(-1)?.period})),
  13  |     coobserved_months:84,checksum:'context-fixture',loaded_at:'2026-10-25',interpretation:'Historical descriptive comparison only.',limitations:['No causality or forecast-time availability claim.'],
  14  |     release:{dataset_id:'fixture-source',fact_delta_version:0,policy_version:'v8',financial_publication:{publication_id:'financial-fixture',manifest_sha256:'manifest-hash'}},
  15  |     sources:{sales:{table:'approved-fact',version:0,dataset_id:'fixture-source'},doh:{table:'doh-context',checksum:'doh-hash',identities:['DOH']},pagasa:{table:'station-months',version:2,checksum:'station-hash'},nasa:{table:'nasa-months',checksum:'nasa-hash',last_fetched_at:'2026-09-17'}}}
  16  | }
  17  | test.beforeEach(async({page})=>{
  18  |   await page.route('http://historical.test/**',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}))
  19  |   await page.goto('http://historical.test/')
  20  |   const overrides=await readFile(path.resolve('app/overrides.css'),'utf8')
  21  |   await page.setContent('<style>'+MEDSHIELD_STYLE+'\n'+overrides+'</style><div class="medshield-root"><div id="page-revenue"></div></div>')
  22  |   await page.addScriptTag({path:path.resolve('node_modules/chart.js/dist/chart.umd.js')})
  23  |   const scripts=Object.fromEntries(await Promise.all(['sales-output-sections','historical-comparison-panel'].map(async name=>[name,ts.transpileModule(await readFile(path.resolve('services/api/'+name+'.ts'),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText])))
  24  |   await page.evaluate(({scripts,data})=>{
  25  |     const app=window as any;app.__historyFail=false;app.__historyInvalid=false
  26  |     const modules:Record<string,any>={'chart.js/auto':{default:app.Chart},'./api-client':{getJson:async()=>{if(app.__historyFail)throw Error('outage');return app.__historyInvalid?{...data,scope:{...data.scope,territory:'Other'}}:(app.__historyPayload??data)}}}
  27  |     const load=(name:string)=>{if(modules[name])return modules[name];const module={exports:{} as any};new Function('require','module','exports',scripts[name])(load,module,module.exports);return module.exports}
  28  |     const root=document.querySelector<HTMLElement>('.medshield-root')!
  29  |     load('sales-output-sections').installSalesOutputSections(root)
  30  |     app.__disposeHistorical=load('historical-comparison-panel').installHistoricalComparisonPanel(root)
  31  |   },{scripts,data:fixture()})
  32  |   await page.getByRole('tab',{name:'Disease & weather',exact:true}).click()
  33  |   await expect(page.locator('#historicalContextStatus')).toContainText('Historical sources loaded')
  34  | })
  35  | 
  36  | for(const width of [1440,390])test(`historical comparison preserves independent units and CSV at ${width}px`,async({page},info)=>{
  37  |   await page.setViewportSize({width,height:1000})
  38  |   await expect(page.locator('#historicalContextScope')).toContainText('Topbar filters do not change this pilot')
  39  |   await expect(page.locator('#historicalContextCharts canvas')).toHaveCount(5)
  40  |   const values=await page.evaluate(()=>['sales','disease','tayabas','alabat','nasa'].map(key=>{const chart=(window as any).Chart.getChart(document.getElementById('historicalChart-'+key));return {values:chart.data.datasets[0].data,unit:chart.options.scales.y.title.text,spanGaps:chart.data.datasets[0].spanGaps}}))
  41  |   expect(values.map(v=>v.unit)).toEqual(['PHP','reported cases','mm','mm','mm'])
  42  |   expect(values[0].values[0]).toBe(-12.34);expect(values[1].values[0]).toBeNull();expect(values.every(v=>v.spanGaps===false)).toBe(true)
  43  |   await page.selectOption('#historicalContextYear','2025')
  44  |   await expect(page.locator('#historicalContextTable tbody tr')).toHaveCount(12)
  45  |   await expect(page.getByRole('region',{name:'PAGASA Tayabas station rainfall'})).toContainText('No observations')
  46  |   await expect(page.locator('#historicalContextCharts canvas')).toHaveCount(3)
  47  |   const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export comparison CSV'}).click()
  48  |   const csv=await readFile((await(await download).path())!,'utf8')
  49  |   const cells=csv.trim().replace(/^\uFEFF/,'').split('\r\n').map(row=>[...row.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replace(/""/g,'"')))
  50  |   expect(cells).toHaveLength(13);expect(cells[1][0]).toBe('2025-01');expect(cells[1][3]).toBe('');expect(cells[1][5]).toBe('156')
  51  |   expect(cells[1][cells[0].indexOf('financial_publication_id')]).toBe('financial-fixture')
  52  |   expect(cells[1][cells[0].indexOf('alignment')]).toBe('same_calendar_month')
  53  |   await page.selectOption('#historicalContextYear','2024')
  54  |   await expect(page.locator('#historicalContextTable tbody tr').first()).toContainText('₱0.00')
  55  |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  56  |   await page.locator('#historicalComparisonPanel').screenshot({path:info.outputPath('historical-'+width+'.png')})
  57  | })
  58  | 
  59  | test('source failure and wrong scope clear stale tables, plots and exports; reload recovers',async({page})=>{
  60  |   await page.evaluate(()=>{(window as any).__historyFail=true})
  61  |   await page.getByRole('button',{name:'Reload sources'}).click()
  62  |   await expect(page.locator('#historicalContextStatus')).toContainText('unavailable from Databricks')
  63  |   await expect(page.locator('#historicalContextTable tbody tr')).toHaveCount(0)
  64  |   await expect(page.locator('#historicalContextCharts canvas')).toHaveCount(0)
  65  |   await expect(page.getByRole('button',{name:'Export comparison CSV'})).toBeDisabled()
  66  |   await page.evaluate(()=>{(window as any).__historyFail=false;(window as any).__historyInvalid=true})
  67  |   await page.getByRole('button',{name:'Reload sources'}).click()
  68  |   await expect(page.locator('#historicalContextStatus')).toContainText('unavailable from Databricks')
  69  |   await page.evaluate(()=>{(window as any).__historyInvalid=false})
  70  |   await page.getByRole('button',{name:'Reload sources'}).click()
  71  |   await expect(page.locator('#historicalContextTable tbody tr')).toHaveCount(108)
  72  |   await page.evaluate(()=>(window as any).__disposeHistorical())
  73  |   await expect(page.locator('#historicalComparisonPanel')).toHaveCount(0)
  74  | })
  75  | 
  76  | test('keyboard tab activation loads context and retains year selection across navigation',async({page})=>{
  77  |   await page.selectOption('#historicalContextYear','2023')
  78  |   await page.getByRole('tab',{name:'Seasonality',exact:true}).click()
  79  |   await page.getByRole('tab',{name:'Seasonality',exact:true}).press('ArrowRight')
  80  |   await expect(page.getByRole('tab',{name:'Disease & weather',exact:true})).toHaveAttribute('aria-selected','true')
  81  |   await expect(page.locator('#historicalContextYear')).toHaveValue('2023')
  82  |   await expect(page.locator('#historicalContextTable tbody tr')).toHaveCount(12)
  83  | })
  84  | 
  85  | test('verified warehouse capture agrees across all chart points, exact table cells and exported CSV',async({page},info)=>{
> 86  |   const recorded=JSON.parse(await readFile(path.resolve('../outputs/historical_comparison_ui_20261025/gateway-live.json'),'utf8'))
      |                             ^ Error: ENOENT: no such file or directory, open 'D:\Medshield_Main\outputs\historical_comparison_ui_20261025\gateway-live.json'
  87  |   await page.evaluate(value=>{(window as any).__historyPayload=value},recorded)
  88  |   await page.getByRole('button',{name:'Reload sources'}).click()
  89  |   await expect(page.locator('#historicalContextSummary')).toContainText('78 with recorded sales')
  90  |   const charts=await page.evaluate(()=>['sales','disease','tayabas','alabat','nasa'].map(key=>(window as any).Chart.getChart(document.getElementById('historicalChart-'+key)).data.datasets[0].data))
  91  |   for(let key=0;key<keys.length;key++)expect(charts[key]).toEqual(recorded.rows.map((row:any)=>row[keys[key]]))
  92  |   const cells=await page.locator('#historicalContextTable tbody tr').evaluateAll(rows=>rows.map(row=>Array.from(row.querySelectorAll('td')).map(cell=>cell.textContent)))
  93  |   expect(cells).toHaveLength(108)
  94  |   for(let index=0;index<108;index++){
  95  |     expect(cells[index][0]).toBe(recorded.rows[index].period)
  96  |     for(let key=0;key<keys.length;key++){
  97  |       const raw=recorded.rows[index][keys[key]],text=cells[index][key+1]
  98  |       if(raw===null)expect(text).toBe('Unavailable')
  99  |       else expect(Number(text!.replace(/[₱,]/g,''))).toBeCloseTo(raw,2)
  100 |     }
  101 |   }
  102 |   const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Export comparison CSV'}).click()
  103 |   const csv=await readFile((await(await pending).path())!,'utf8')
  104 |   const parsed=csv.replace(/^\uFEFF/,'').split('\r\n').map(row=>[...row.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m=>m[1].replace(/""/g,'"')))
  105 |   expect(parsed).toHaveLength(109)
  106 |   for(let index=0;index<108;index++){
  107 |     expect(parsed[index+1][0]).toBe(recorded.rows[index].period)
  108 |     for(let key=0;key<keys.length;key++)expect(parsed[index+1][key+1]).toBe(recorded.rows[index][keys[key]]===null?'':String(recorded.rows[index][keys[key]]))
  109 |     expect(parsed[index+1][parsed[0].indexOf('financial_publication_id')]).toBe(recorded.release.financial_publication.publication_id)
  110 |     expect(parsed[index+1][parsed[0].indexOf('context_checksum')]).toBe(recorded.checksum)
  111 |   }
  112 |   await page.setViewportSize({width:1440,height:1000})
  113 |   await page.selectOption('#historicalContextYear','2024')
  114 |   await page.locator('#historicalComparisonPanel').screenshot({path:info.outputPath('warehouse-history-desktop.png')})
  115 |   await page.setViewportSize({width:490,height:900})
  116 |   await page.locator('#historicalComparisonPanel').screenshot({path:info.outputPath('warehouse-history-side-panel.png')})
  117 | })
  118 | 
```