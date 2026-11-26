# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: growth-presentation.spec.ts >> growth spacing, header control and single margin frame at 390px
- Location: e2e\growth-presentation.spec.ts:30:3

# Error details

```
Error: expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 15
Received:    9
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
        - button "Open navigation" [ref=e69] [cursor=pointer]
        - generic [ref=e71]:
          - generic [ref=e72]: Sales Diagnostics
          - generic [ref=e73]: Revenue, growth, and margin trends
      - generic [ref=e74]:
        - generic [ref=e75]:
          - generic [ref=e76]:
            - heading "Recorded sales overview" [level=1] [ref=e77]
            - paragraph [ref=e78]: All buyers · Jan 2017–Jan 2026
          - generic [ref=e79]:
            - paragraph [ref=e80]: Approval pending
            - button "Export sector CSV" [disabled] [ref=e81] [cursor=pointer]
            - button "Filters" [ref=e82]
        - generic [ref=e86]:
          - generic [ref=e87]: Historical period
          - combobox "Historical period" [ref=e88]:
            - option "Last 3 Months"
            - option "Last 6 Months"
            - option "Last 12 Months"
            - option "All Time · Yearly" [selected]
            - option "Custom Date Range"
          - generic [ref=e89]:
            - generic [ref=e90]: Comparison view
            - combobox "Comparison view" [ref=e91]:
              - option "Period View" [selected]
              - option "Y/Y Compare"
    - generic [ref=e92]:
      - generic [ref=e93]:
        - generic [ref=e97]:
          - text: "Data source:"
          - strong [ref=e98]: Pending verification
        - generic [ref=e99]: "|"
        - generic [ref=e100]:
          - text: "Refresh schedule:"
          - strong [ref=e101]: Not configured
        - generic [ref=e102]: "|"
        - generic [ref=e103]:
          - text: "Last loaded:"
          - strong [ref=e104]: Unavailable
      - generic [ref=e105]: EXTERNAL SOURCES NOT VERIFIED
    - generic [ref=e108]:
      - group [ref=e109]:
        - generic "How these metrics are calculated" [ref=e110] [cursor=pointer]
      - generic [ref=e111]:
        - tablist "Sales analytical outputs" [ref=e112]:
          - tab "Sales trend" [ref=e113] [cursor=pointer]
          - tab "Growth & margin" [active] [selected] [ref=e114] [cursor=pointer]
          - tab "Seasonality" [ref=e115] [cursor=pointer]
          - tab "Disease & weather" [ref=e116] [cursor=pointer]
          - tab "Investigate changes" [ref=e117] [cursor=pointer]
          - tab "Territory baseline" [ref=e118] [cursor=pointer]
        - tabpanel "Growth & margin" [ref=e119]:
          - region "Latest sales comparison and gross margin" [ref=e120]:
            - generic [ref=e121]:
              - generic [ref=e122]:
                - heading "Latest sales comparison" [level=2] [ref=e123]
                - paragraph [ref=e124]: Jan 2026 vs Jan 2025 · 1 matched month
              - generic [ref=e125]:
                - generic [ref=e126]: View
                - group "Growth interval" [ref=e127]:
                  - button "Yearly" [pressed] [ref=e128] [cursor=pointer]
                  - button "Monthly" [ref=e129] [cursor=pointer]
            - generic [ref=e130]:
              - generic [ref=e131]:
                - heading "Net sales" [level=3] [ref=e132]
                - strong [ref=e133]: ₱990.00
                - paragraph [ref=e134]: Recorded sales in the matching periods
              - generic [ref=e135]:
                - heading "Sales growth" [level=3] [ref=e136]
                - strong [ref=e137]: +10.0%
                - paragraph [ref=e138]: +₱90.00 in sales
                - paragraph [ref=e139]: Compared with the same periods last year
              - generic [ref=e140]:
                - heading "Gross margin" [level=3] [ref=e141]
                - strong [ref=e142]: 50.0%
                - paragraph [ref=e143]: About ₱50 left from each ₱100 of sales
                - paragraph [ref=e144]: 2026 YTD · 1 recorded month
                - generic [ref=e145]: Sales with usable cost records. Before operating expenses.
          - generic [ref=e147]:
            - generic [ref=e148]:
              - generic [ref=e149]:
                - generic [ref=e150]: Are sales growing?
                - generic [ref=e151]: Change from the same recorded months last year · 9/10 comparisons available
              - button "Export Growth CSV" [ref=e152]
            - img "Mixed chart showing year-over-year net sales revenue growth percentage and annual net sales revenue in Philippine pesos." [ref=e154]
            - paragraph [ref=e155]: 2026 YTD · through Jan
            - group [ref=e156]:
              - generic "Exact values" [ref=e157] [cursor=pointer]
            - group [ref=e158]:
              - generic "Comparison notes" [ref=e159] [cursor=pointer]
          - generic [ref=e161]:
            - generic [ref=e162]:
              - generic [ref=e163]:
                - generic [ref=e164]: What is left after product costs?
                - generic [ref=e165]: Gross margin (%) · All selected recorded months with usable cost data · Before operating expenses · 10/10 periods available.
              - paragraph [ref=e166]: 50.0% · 2026 YTD · through Jan
            - img "Line chart showing gross margin over time; exact values are available in Details" [ref=e168]
            - group [ref=e169]:
              - generic "Margin calculation" [ref=e170] [cursor=pointer]
            - group [ref=e171]:
              - generic "Exact values" [ref=e172] [cursor=pointer]
          - group [ref=e173]:
            - generic "What changed in margins?" [ref=e174] [cursor=pointer]
          - group [ref=e175]:
            - generic "Where did sales growth come from?" [ref=e176] [cursor=pointer]
          - group [ref=e177]:
            - generic "Definitions, exact values & source notes" [ref=e178] [cursor=pointer]
      - group [ref=e179]:
        - generic "About this sales view" [ref=e180] [cursor=pointer]
```

# Test source

```ts
  1  | import {test,expect} from '@playwright/test'
  2  | import path from 'node:path'
  3  | import {readFile} from 'node:fs/promises'
  4  | import {MEDSHIELD_MARKUP,MEDSHIELD_STYLE} from '../lib/medshieldReference'
  5  | import {getExecutableDashboardScript} from '../services/api/dashboard-engine'
  6  | import ts from 'typescript'
  7  | 
  8  | test.beforeEach(async({page})=>{
  9  |   await page.route('http://medshield.test/**',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}))
  10 |   await page.goto('http://medshield.test/')
  11 |   const overrides=await readFile(path.resolve('app/overrides.css'),'utf8')
  12 |   await page.setContent(`<style>${MEDSHIELD_STYLE}\n${overrides}</style><div class="medshield-root">${MEDSHIELD_MARKUP}</div>`)
  13 |   await page.evaluate(()=>{window.fetch=async()=>new Response('{}',{status:503})})
  14 |   await page.addScriptTag({path:path.resolve('node_modules/chart.js/dist/chart.umd.js')})
  15 |   await page.evaluate(script=>new Function(script)(),getExecutableDashboardScript())
  16 |   // The current spacing is owned by this controller, which the bare runtime does not install.
  17 |   const layout=ts.transpileModule(await readFile(path.resolve('services/api/sales-growth-layout.ts'),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
  18 |   await page.evaluate(code=>{const exports:any={};new Function('exports',code)(exports);exports.installSalesGrowthLayout(document.querySelector('.medshield-root'))},layout)
  19 |   await page.evaluate(()=>{
  20 |     const app=window as any
  21 |     const revenue=[100,400,600,300,450,350,350,300,900,990]
  22 |     const margin=[68,63,70,70,65,67,56,39,55,50]
  23 |     app.applyDatasetPatch({monthly:revenue.map((value,i)=>({period:String(2017+i)+'-01',revenue:value,income:value*margin[i]/100,margin_revenue_basis:value})),year_summary:[]})
  24 |     app.showPage('revenue');app.setDescriptivePeriod('all');app.setDescriptiveGranularity('yearly')
  25 |   })
  26 |   await page.getByRole('tab',{name:'Growth & margin',exact:true}).click()
  27 | })
  28 | 
  29 | for(const width of [1440,390]) {
  30 |   test(`growth spacing, header control and single margin frame at ${width}px`,async({page},testInfo)=>{
  31 |     await page.setViewportSize({width,height:1100})
  32 |     await page.evaluate(()=>(window as any).buildCharts())
  33 |     await expect(page.locator('#marginChart')).toBeVisible()
  34 |     await expect(page.locator('#salesMarginSnapshot')).toContainText('50.0%')
  35 |     await expect(page.locator('#salesGrowthMeasureSelect')).toHaveCount(0)
  36 |     await expect(page.locator('[data-sales-output-panel="growth"]')).not.toContainText('DSS Executive Takeaway')
  37 |     const result=await page.evaluate(()=>{
  38 |       const app=window as any
  39 |       return ['growthChart','marginChart'].map(id=>{
  40 |         const canvas=document.getElementById(id)!,wrap=canvas.parentElement!,style=getComputedStyle(wrap),chart=app.Chart.getChart(canvas)
  41 |         return {background:style.backgroundColor,border:style.borderTopWidth,height:wrap.getBoundingClientRect().height,legend:chart.options.plugins.legend.display,values:chart.data.datasets[0].data,maxBar:chart.data.datasets[0].maxBarThickness}
  42 |       })
  43 |     })
  44 |     for(const chart of result){expect(chart.background).toBe('rgb(255, 255, 255)');expect(chart.border).toBe('0px');expect(chart.height).toBeGreaterThanOrEqual(240);expect(chart.maxBar).toBe(44)}
  45 |     expect(result.map(chart=>chart.legend)).toEqual([true,false])
  46 |     expect(result[0].values.slice(0,5)).toEqual([null,300,200,-300,150])
  47 |     result[1].values.forEach((value:number,i:number)=>expect(value).toBeCloseTo([68,63,70,70,65,67,56,39,55,50][i],8))
  48 |     await expect(page.locator('#salesMarginDetails .chart-card')).toHaveCount(0)
  49 |     const box=await page.locator('[data-sales-output-panel="growth"]').boundingBox()
  50 |     expect(box!.x+box!.width).toBeLessThanOrEqual(width+1)
  51 |     const growthBox=await page.locator('[data-sales-growth-chart]').boundingBox()
  52 |     const marginBox=await page.locator('#salesMarginDetails').boundingBox()
  53 |     expect(growthBox!.y).toBeLessThan(marginBox!.y)
> 54 |     expect(marginBox!.y-growthBox!.y-growthBox!.height).toBeGreaterThanOrEqual(15)
     |                                                         ^ Error: expect(received).toBeGreaterThanOrEqual(expected)
  55 |     expect(Math.abs(growthBox!.width - marginBox!.width)).toBeLessThanOrEqual(1)
  56 |     await expect(page.locator('#salesGrowthSummary')).not.toBeVisible()
  57 |     await page.locator('[data-sales-output-panel="growth"]').screenshot({path:testInfo.outputPath(`growth-${width}.png`),style:'.topbar{visibility:hidden!important;}'})
  58 |     expect(await page.evaluate(()=>(window as any).Chart.getChart('growthChart').data.datasets[0].data.slice(0,5))).toEqual([null,300,200,-300,150])
  59 |     await expect(page.locator('#salesMarginDetails .chart-subtitle')).toContainText('10/10 periods available')
  60 |     await page.locator('#salesGrowthMethod > summary').click()
  61 |     await expect(page.locator('#salesGrowthMethodText')).toContainText('zero or negative baselines')
  62 |     await page.locator('#salesMarginMethod > summary').click()
  63 |     await expect(page.locator('#salesMarginMethod')).toContainText('Transaction percentages are not averaged')
  64 |   })
  65 | }
  66 | 
  67 | test('margin snapshot clears and unavailable denominators stay null after refresh',async({page})=>{
  68 |   await page.evaluate(()=>{
  69 |     const app=window as any
  70 |     app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31');app.setDescriptiveGranularity('monthly')
  71 |     app.applyDatasetPatch({monthly:[{period:'2025-01',revenue:0,income:20,margin_revenue_basis:0}],year_summary:[]})
  72 |   })
  73 |   await expect(page.locator('#salesMarginSnapshot')).toHaveText('No interpretable margin')
  74 |   expect(await page.evaluate(()=>(window as any).Chart.getChart('marginChart').data.datasets[0].data)).toEqual([null])
  75 |   await expect(page.locator('#salesMarginDetails .chart-subtitle')).toContainText('0/1 periods available')
  76 | })
  77 | 
```