# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: overview-baseline-check.spec.ts >> HEAD baseline sector-overview >> exact-date and matched annual overlays keep sector and matching margin basis
- Location: e2e\overview-baseline-check.spec.ts:448:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.selectOption: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('#overviewBuyerSector')
    - locator resolved to <select disabled id="overviewBuyerSector">…</select>
  - attempting select option action
    2 × waiting for element to be visible and enabled
      - element is not enabled
    - retrying select option action
    - waiting 20ms
    2 × waiting for element to be visible and enabled
      - element is not enabled
    - retrying select option action
      - waiting 100ms
    55 × waiting for element to be visible and enabled
       - element is not enabled
     - retrying select option action
       - waiting 500ms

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
          - option "All Time · Yearly" [selected]
          - option "Custom Date Range"
        - generic [ref=e79]:
          - generic [ref=e80]: Comparison view
          - combobox "Comparison view" [ref=e81]:
            - option "Period View" [selected]
            - option "Y/Y Compare"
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
            - generic [ref=e116]: ₱530
          - generic [ref=e117]:
            - generic [ref=e118]: Gross profit
            - generic [ref=e119]: ₱58
          - generic [ref=e120]:
            - generic [ref=e121]: Latest-year sales growth
            - generic [ref=e122]: +45.0%
          - generic [ref=e123]:
            - generic [ref=e124]: Sales record coverage
            - generic [ref=e125]: 5/108
        - generic [ref=e129]:
          - strong [ref=e130]: "Scenario-Only Mode Warning:"
          - text: External DOH surveillance synchronization is currently pending. Analytics are operating in fallback local data mode.
        - generic [ref=e131]:
          - generic [ref=e132]:
            - generic [ref=e133]:
              - generic [ref=e134]:
                - text: Sales performance
                - generic [ref=e135]: VALIDATED (Local ERP)
              - generic [ref=e136]: All Time · 2017–2025 · Yearly
            - generic [ref=e137]: Yearly Detail
            - generic [ref=e138]:
              - text: Show
              - combobox "Show" [ref=e139]:
                - option "Sales and gross profit" [selected]
                - option "Net sales"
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
            - paragraph [ref=e146]: "All · Recorded periods — Sales: 3/9 · Gross profit: 4/9 · Year coverage varies"
            - 'img "All: Sales and gross profit (₱) over All Time · 2017–2025 · Yearly. Exact values and coverage in the following table." [ref=e148]'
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
                  - paragraph [ref=e165]: 5 observed months · estimates excluded
                - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e167]
                - group [ref=e168]:
                  - generic "Method and observed month counts" [ref=e169] [cursor=pointer]
              - region [ref=e170]:
                - generic [ref=e172]:
                  - heading "Observed months by year" [level=2] [ref=e173]
                  - paragraph [ref=e174]: 5/108 selected elapsed months observed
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
                    - rowheader "2017" [ref=e203]
                    - cell [ref=e204]:
                      - 'button "2017-01: No observation in selected scope" [ref=e205]': –
                    - cell [ref=e206]:
                      - 'button "2017-02: No observation in selected scope" [ref=e207]': –
                    - cell [ref=e208]:
                      - 'button "2017-03: No observation in selected scope" [ref=e209]': –
                    - cell [ref=e210]:
                      - 'button "2017-04: No observation in selected scope" [ref=e211]': –
                    - cell [ref=e212]:
                      - 'button "2017-05: No observation in selected scope" [ref=e213]': –
                    - cell [ref=e214]:
                      - 'button "2017-06: No observation in selected scope" [ref=e215]': –
                    - cell [ref=e216]:
                      - 'button "2017-07: No observation in selected scope" [ref=e217]': –
                    - cell [ref=e218]:
                      - 'button "2017-08: No observation in selected scope" [ref=e219]': –
                    - cell [ref=e220]:
                      - 'button "2017-09: No observation in selected scope" [ref=e221]': –
                    - cell [ref=e222]:
                      - 'button "2017-10: No observation in selected scope" [ref=e223]': –
                    - cell [ref=e224]:
                      - 'button "2017-11: No observation in selected scope" [ref=e225]': –
                    - cell [ref=e226]:
                      - 'button "2017-12: No observation in selected scope" [ref=e227]': –
                  - row [ref=e228]:
                    - rowheader "2018" [ref=e229]
                    - cell [ref=e230]:
                      - 'button "2018-01: ₱40 observed net sales" [ref=e231]'
                    - cell [ref=e232]:
                      - 'button "2018-02: No observation in selected scope" [ref=e233]': –
                    - cell [ref=e234]:
                      - 'button "2018-03: No observation in selected scope" [ref=e235]': –
                    - cell [ref=e236]:
                      - 'button "2018-04: No observation in selected scope" [ref=e237]': –
                    - cell [ref=e238]:
                      - 'button "2018-05: No observation in selected scope" [ref=e239]': –
                    - cell [ref=e240]:
                      - 'button "2018-06: No observation in selected scope" [ref=e241]': –
                    - cell [ref=e242]:
                      - 'button "2018-07: No observation in selected scope" [ref=e243]': –
                    - cell [ref=e244]:
                      - 'button "2018-08: No observation in selected scope" [ref=e245]': –
                    - cell [ref=e246]:
                      - 'button "2018-09: No observation in selected scope" [ref=e247]': –
                    - cell [ref=e248]:
                      - 'button "2018-10: No observation in selected scope" [ref=e249]': –
                    - cell [ref=e250]:
                      - 'button "2018-11: No observation in selected scope" [ref=e251]': –
                    - cell [ref=e252]:
                      - 'button "2018-12: No observation in selected scope" [ref=e253]': –
                  - row [ref=e254]:
                    - rowheader "2019" [ref=e255]
                    - cell [ref=e256]:
                      - 'button "2019-01: No observation in selected scope" [ref=e257]': –
                    - cell [ref=e258]:
                      - 'button "2019-02: No observation in selected scope" [ref=e259]': –
                    - cell [ref=e260]:
                      - 'button "2019-03: No observation in selected scope" [ref=e261]': –
                    - cell [ref=e262]:
                      - 'button "2019-04: No observation in selected scope" [ref=e263]': –
                    - cell [ref=e264]:
                      - 'button "2019-05: No observation in selected scope" [ref=e265]': –
                    - cell [ref=e266]:
                      - 'button "2019-06: No observation in selected scope" [ref=e267]': –
                    - cell [ref=e268]:
                      - 'button "2019-07: No observation in selected scope" [ref=e269]': –
                    - cell [ref=e270]:
                      - 'button "2019-08: No observation in selected scope" [ref=e271]': –
                    - cell [ref=e272]:
                      - 'button "2019-09: No observation in selected scope" [ref=e273]': –
                    - cell [ref=e274]:
                      - 'button "2019-10: No observation in selected scope" [ref=e275]': –
                    - cell [ref=e276]:
                      - 'button "2019-11: No observation in selected scope" [ref=e277]': –
                    - cell [ref=e278]:
                      - 'button "2019-12: No observation in selected scope" [ref=e279]': –
                  - row [ref=e280]:
                    - rowheader "2020" [ref=e281]
                    - cell [ref=e282]:
                      - 'button "2020-01: No observation in selected scope" [ref=e283]': –
                    - cell [ref=e284]:
                      - 'button "2020-02: No observation in selected scope" [ref=e285]': –
                    - cell [ref=e286]:
                      - 'button "2020-03: No observation in selected scope" [ref=e287]': –
                    - cell [ref=e288]:
                      - 'button "2020-04: No observation in selected scope" [ref=e289]': –
                    - cell [ref=e290]:
                      - 'button "2020-05: No observation in selected scope" [ref=e291]': –
                    - cell [ref=e292]:
                      - 'button "2020-06: No observation in selected scope" [ref=e293]': –
                    - cell [ref=e294]:
                      - 'button "2020-07: No observation in selected scope" [ref=e295]': –
                    - cell [ref=e296]:
                      - 'button "2020-08: No observation in selected scope" [ref=e297]': –
                    - cell [ref=e298]:
                      - 'button "2020-09: No observation in selected scope" [ref=e299]': –
                    - cell [ref=e300]:
                      - 'button "2020-10: No observation in selected scope" [ref=e301]': –
                    - cell [ref=e302]:
                      - 'button "2020-11: No observation in selected scope" [ref=e303]': –
                    - cell [ref=e304]:
                      - 'button "2020-12: No observation in selected scope" [ref=e305]': –
                  - row [ref=e306]:
                    - rowheader "2021" [ref=e307]
                    - cell [ref=e308]:
                      - 'button "2021-01: No observation in selected scope" [ref=e309]': –
                    - cell [ref=e310]:
                      - 'button "2021-02: No observation in selected scope" [ref=e311]': –
                    - cell [ref=e312]:
                      - 'button "2021-03: No observation in selected scope" [ref=e313]': –
                    - cell [ref=e314]:
                      - 'button "2021-04: No observation in selected scope" [ref=e315]': –
                    - cell [ref=e316]:
                      - 'button "2021-05: No observation in selected scope" [ref=e317]': –
                    - cell [ref=e318]:
                      - 'button "2021-06: No observation in selected scope" [ref=e319]': –
                    - cell [ref=e320]:
                      - 'button "2021-07: No observation in selected scope" [ref=e321]': –
                    - cell [ref=e322]:
                      - 'button "2021-08: No observation in selected scope" [ref=e323]': –
                    - cell [ref=e324]:
                      - 'button "2021-09: No observation in selected scope" [ref=e325]': –
                    - cell [ref=e326]:
                      - 'button "2021-10: No observation in selected scope" [ref=e327]': –
                    - cell [ref=e328]:
                      - 'button "2021-11: No observation in selected scope" [ref=e329]': –
                    - cell [ref=e330]:
                      - 'button "2021-12: No observation in selected scope" [ref=e331]': –
                  - row [ref=e332]:
                    - rowheader "2022" [ref=e333]
                    - cell [ref=e334]:
                      - 'button "2022-01: No observation in selected scope" [ref=e335]': –
                    - cell [ref=e336]:
                      - 'button "2022-02: No observation in selected scope" [ref=e337]': –
                    - cell [ref=e338]:
                      - 'button "2022-03: No observation in selected scope" [ref=e339]': –
                    - cell [ref=e340]:
                      - 'button "2022-04: No observation in selected scope" [ref=e341]': –
                    - cell [ref=e342]:
                      - 'button "2022-05: No observation in selected scope" [ref=e343]': –
                    - cell [ref=e344]:
                      - 'button "2022-06: No observation in selected scope" [ref=e345]': –
                    - cell [ref=e346]:
                      - 'button "2022-07: No observation in selected scope" [ref=e347]': –
                    - cell [ref=e348]:
                      - 'button "2022-08: No observation in selected scope" [ref=e349]': –
                    - cell [ref=e350]:
                      - 'button "2022-09: No observation in selected scope" [ref=e351]': –
                    - cell [ref=e352]:
                      - 'button "2022-10: No observation in selected scope" [ref=e353]': –
                    - cell [ref=e354]:
                      - 'button "2022-11: No observation in selected scope" [ref=e355]': –
                    - cell [ref=e356]:
                      - 'button "2022-12: No observation in selected scope" [ref=e357]': –
                  - row [ref=e358]:
                    - rowheader "2023" [ref=e359]
                    - cell [ref=e360]:
                      - 'button "2023-01: No observation in selected scope" [ref=e361]': –
                    - cell [ref=e362]:
                      - 'button "2023-02: No observation in selected scope" [ref=e363]': –
                    - cell [ref=e364]:
                      - 'button "2023-03: No observation in selected scope" [ref=e365]': –
                    - cell [ref=e366]:
                      - 'button "2023-04: No observation in selected scope" [ref=e367]': –
                    - cell [ref=e368]:
                      - 'button "2023-05: No observation in selected scope" [ref=e369]': –
                    - cell [ref=e370]:
                      - 'button "2023-06: No observation in selected scope" [ref=e371]': –
                    - cell [ref=e372]:
                      - 'button "2023-07: No observation in selected scope" [ref=e373]': –
                    - cell [ref=e374]:
                      - 'button "2023-08: No observation in selected scope" [ref=e375]': –
                    - cell [ref=e376]:
                      - 'button "2023-09: No observation in selected scope" [ref=e377]': –
                    - cell [ref=e378]:
                      - 'button "2023-10: No observation in selected scope" [ref=e379]': –
                    - cell [ref=e380]:
                      - 'button "2023-11: No observation in selected scope" [ref=e381]': –
                    - cell [ref=e382]:
                      - 'button "2023-12: No observation in selected scope" [ref=e383]': –
                  - row [ref=e384]:
                    - rowheader "2024" [ref=e385]
                    - cell [ref=e386]:
                      - 'button "2024-01: ₱50 observed net sales" [ref=e387]'
                    - cell [ref=e388]:
                      - 'button "2024-02: ₱150 observed net sales" [ref=e389]'
                    - cell [ref=e390]:
                      - 'button "2024-03: No observation in selected scope" [ref=e391]': –
                    - cell [ref=e392]:
                      - 'button "2024-04: No observation in selected scope" [ref=e393]': –
                    - cell [ref=e394]:
                      - 'button "2024-05: No observation in selected scope" [ref=e395]': –
                    - cell [ref=e396]:
                      - 'button "2024-06: No observation in selected scope" [ref=e397]': –
                    - cell [ref=e398]:
                      - 'button "2024-07: No observation in selected scope" [ref=e399]': –
                    - cell [ref=e400]:
                      - 'button "2024-08: No observation in selected scope" [ref=e401]': –
                    - cell [ref=e402]:
                      - 'button "2024-09: No observation in selected scope" [ref=e403]': –
                    - cell [ref=e404]:
                      - 'button "2024-10: No observation in selected scope" [ref=e405]': –
                    - cell [ref=e406]:
                      - 'button "2024-11: No observation in selected scope" [ref=e407]': –
                    - cell [ref=e408]:
                      - 'button "2024-12: No observation in selected scope" [ref=e409]': –
                  - row [ref=e410]:
                    - rowheader "2025" [ref=e411]
                    - cell [ref=e412]:
                      - 'button "2025-01: ₱200 observed net sales" [ref=e413]'
                    - cell [ref=e414]:
                      - 'button "2025-02: ₱90 observed net sales" [ref=e415]'
                    - cell [ref=e416]:
                      - 'button "2025-03: No observation in selected scope" [ref=e417]': –
                    - cell [ref=e418]:
                      - 'button "2025-04: No observation in selected scope" [ref=e419]': –
                    - cell [ref=e420]:
                      - 'button "2025-05: No observation in selected scope" [ref=e421]': –
                    - cell [ref=e422]:
                      - 'button "2025-06: No observation in selected scope" [ref=e423]': –
                    - cell [ref=e424]:
                      - 'button "2025-07: No observation in selected scope" [ref=e425]': –
                    - cell [ref=e426]:
                      - 'button "2025-08: No observation in selected scope" [ref=e427]': –
                    - cell [ref=e428]:
                      - 'button "2025-09: No observation in selected scope" [ref=e429]': –
                    - cell [ref=e430]:
                      - 'button "2025-10: No observation in selected scope" [ref=e431]': –
                    - cell [ref=e432]:
                      - 'button "2025-11: No observation in selected scope" [ref=e433]': –
                    - cell [ref=e434]:
                      - 'button "2025-12: No observation in selected scope" [ref=e435]': –
              - paragraph [ref=e436]: Select a month to inspect its observed net sales.
            - paragraph [ref=e437]:
              - generic [ref=e438]: "Blue: sales"
              - generic [ref=e439]: "Red: negative sales"
              - generic [ref=e440]: "White: zero"
              - generic [ref=e441]: "Gray: unavailable"
            - group [ref=e442]:
              - generic "How to read this calendar" [ref=e443] [cursor=pointer]
          - generic [ref=e444]:
            - generic [ref=e446]:
              - heading "How did gross margin change over time?" [level=2] [ref=e447]
              - paragraph [ref=e448]: All · All Time · 2017–2025 · Yearly · 4/9 periods have an interpretable margin
            - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=e450]
            - group [ref=e451]:
              - generic "Margin calculation, values and coverage" [ref=e452] [cursor=pointer]
      - generic [ref=e454]:
        - generic [ref=e455]: DSS Executive Takeaway
        - generic [ref=e456]: Baseline Stability & Epidemic Surge Readiness
        - generic [ref=e457]: Historical sales measure fulfilled orders. Compare net sales revenue and gross profit using the selected data period; operating expenses and unfulfilled demand are unavailable.
```

# Test source

```ts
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
> 449 |   await page.selectOption('#overviewBuyerSector','Government')
      |              ^ Error: page.selectOption: Test timeout of 30000ms exceeded.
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
  548 |   expect((await read()).map((values:unknown[])=>values.slice(0,2))).toEqual([[200,100],[null,100],[20,-10],[null,20]])
  549 |   await page.evaluate(()=>(window as any).setDescriptiveGranularity('yearly'))
```