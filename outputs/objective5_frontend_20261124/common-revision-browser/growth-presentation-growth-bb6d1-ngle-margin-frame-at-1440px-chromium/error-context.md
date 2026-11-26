# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: growth-presentation.spec.ts >> growth spacing, header control and single margin frame at 1440px
- Location: e2e\growth-presentation.spec.ts:26:3

# Error details

```
Error: expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 15
Received:    -35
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
          - generic [ref=e72]: Sales Diagnostics
          - generic [ref=e73]: Revenue, growth, and margin trends
      - generic [ref=e74]:
        - generic [ref=e75]:
          - generic [ref=e76]:
            - heading "Recorded sales overview" [level=1] [ref=e77]
            - paragraph [ref=e78]: All buyers · Jan 2017–Jan 2026
          - generic [ref=e79]:
            - paragraph [ref=e80]: Approval pending
            - button "Filters" [ref=e81]
        - generic [ref=e85]:
          - generic [ref=e86]: Historical period
          - combobox "Historical period" [ref=e87]:
            - option "Last 3 Months"
            - option "Last 6 Months"
            - option "Last 12 Months"
            - option "All Time · Yearly" [selected]
            - option "Custom Date Range"
          - generic [ref=e88]:
            - generic [ref=e89]: Comparison view
            - combobox "Comparison view" [ref=e90]:
              - option "Period View" [selected]
              - option "Y/Y Compare"
    - generic [ref=e91]:
      - generic [ref=e92]:
        - generic [ref=e96]:
          - text: "Data source:"
          - strong [ref=e97]: Pending verification
        - generic [ref=e98]: "|"
        - generic [ref=e99]:
          - text: "Refresh schedule:"
          - strong [ref=e100]: Not configured
        - generic [ref=e101]: "|"
        - generic [ref=e102]:
          - text: "Last loaded:"
          - strong [ref=e103]: Unavailable
      - generic [ref=e104]: EXTERNAL SOURCES NOT VERIFIED
    - generic [ref=e107]:
      - group [ref=e108]:
        - generic "How these metrics are calculated" [ref=e109] [cursor=pointer]
      - generic [ref=e110]:
        - generic [ref=e111]:
          - generic [ref=e112]: Net Sales Revenue
          - generic [ref=e113]: ₱4,740
          - generic [ref=e114]: "Selected period: All Time · 2017–2026 YTD · Yearly"
        - generic [ref=e115]:
          - generic [ref=e116]: Gross Profit
          - generic [ref=e117]: ₱2,780
          - generic [ref=e118]: Before operating expenses
          - paragraph [ref=e119]: ₱4,740 margin-eligible net sales · 100.00% of recorded net sales
        - generic [ref=e120]:
          - generic [ref=e121]: Gross Margin %
          - generic [ref=e122]: 58.65%
          - generic [ref=e123]: Gross profit ÷ revenue from the same margin-eligible records
      - generic [ref=e124]:
        - tablist "Sales analytical outputs" [ref=e125]:
          - tab "Sales Trend" [ref=e126] [cursor=pointer]
          - tab "Growth" [active] [selected] [ref=e127] [cursor=pointer]
          - tab "Quantities" [ref=e128] [cursor=pointer]
          - tab "Seasonality" [ref=e129] [cursor=pointer]
          - tab "Disease & weather" [ref=e130] [cursor=pointer]
          - tab "Change investigation" [ref=e131] [cursor=pointer]
          - tab "Territory baseline" [ref=e132] [cursor=pointer]
        - paragraph [ref=e133]: All Time · 2017–2026 YTD · Yearly · Philippine pesos
        - tabpanel "Growth" [ref=e134]:
          - heading "Growth" [level=2] [ref=e135]
          - paragraph [ref=e136]: Matched prior-year comparisons and the exact growth values.
          - generic [ref=e137]:
            - generic [ref=e138]:
              - generic [ref=e139]:
                - generic [ref=e140]: Year-over-year sales change
                - generic [ref=e141]: Matched calendar periods · 9/10 comparisons available
              - button "Export Growth CSV" [ref=e142]
            - paragraph [ref=e143]: "Above 0: increase · Below 0: decrease · Blank: unavailable"
            - img "Mixed chart showing year-over-year net sales revenue growth percentage and annual net sales revenue in Philippine pesos." [ref=e145]
            - paragraph [ref=e146]: 2026 YTD · through Jan
            - group [ref=e147]:
              - generic "Exact values" [ref=e148] [cursor=pointer]
            - group [ref=e149]:
              - generic "Comparison notes" [ref=e150] [cursor=pointer]
          - generic [ref=e152]:
            - generic [ref=e153]:
              - generic [ref=e154]:
                - generic [ref=e155]: Yearly Gross Margin %
                - generic [ref=e156]: Yearly · Gross profit ÷ eligible net sales · 10/10 periods available.
              - paragraph [ref=e157]: 50.0% · 2026 YTD · through Jan
            - img "Bar chart comparing workbook gross margin percentage by year, calculated as gross profit divided by net sales revenue." [ref=e159]
            - group [ref=e160]:
              - generic "Margin calculation" [ref=e161] [cursor=pointer]
      - group [ref=e162]:
        - generic "About this sales view" [ref=e163] [cursor=pointer]
```

# Test source

```ts
  1  | import {test,expect} from '@playwright/test'
  2  | import path from 'node:path'
  3  | import {readFile} from 'node:fs/promises'
  4  | import {MEDSHIELD_MARKUP,MEDSHIELD_STYLE} from '../lib/medshieldReference'
  5  | import {getExecutableDashboardScript} from '../services/api/dashboard-engine'
  6  | 
  7  | test.beforeEach(async({page})=>{
  8  |   await page.route('http://medshield.test/**',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}))
  9  |   await page.goto('http://medshield.test/')
  10 |   const overrides=await readFile(path.resolve('app/overrides.css'),'utf8')
  11 |   await page.setContent(`<style>${MEDSHIELD_STYLE}\n${overrides}</style><div class="medshield-root">${MEDSHIELD_MARKUP}</div>`)
  12 |   await page.evaluate(()=>{window.fetch=async()=>new Response('{}',{status:503})})
  13 |   await page.addScriptTag({path:path.resolve('node_modules/chart.js/dist/chart.umd.js')})
  14 |   await page.evaluate(script=>new Function(script)(),getExecutableDashboardScript())
  15 |   await page.evaluate(()=>{
  16 |     const app=window as any
  17 |     const revenue=[100,400,600,300,450,350,350,300,900,990]
  18 |     const margin=[68,63,70,70,65,67,56,39,55,50]
  19 |     app.applyDatasetPatch({monthly:revenue.map((value,i)=>({period:String(2017+i)+'-01',revenue:value,income:value*margin[i]/100,margin_revenue_basis:value})),year_summary:[]})
  20 |     app.showPage('revenue');app.setDescriptivePeriod('all');app.setDescriptiveGranularity('yearly')
  21 |   })
  22 |   await page.getByRole('tab',{name:'Growth',exact:true}).click()
  23 | })
  24 | 
  25 | for(const width of [1440,390]) {
  26 |   test(`growth spacing, header control and single margin frame at ${width}px`,async({page},testInfo)=>{
  27 |     await page.setViewportSize({width,height:1100})
  28 |     await page.evaluate(()=>(window as any).buildCharts())
  29 |     await expect(page.locator('#marginChart')).toBeVisible()
  30 |     await expect(page.locator('#salesMarginSnapshot')).toContainText('50.0%')
  31 |     await expect(page.locator('#salesGrowthMeasureSelect')).toHaveCount(0)
  32 |     await expect(page.locator('[data-sales-output-panel="growth"]')).not.toContainText('DSS Executive Takeaway')
  33 |     const result=await page.evaluate(()=>{
  34 |       const app=window as any
  35 |       return ['growthChart','marginChart'].map(id=>{
  36 |         const canvas=document.getElementById(id)!,wrap=canvas.parentElement!,style=getComputedStyle(wrap),chart=app.Chart.getChart(canvas)
  37 |         return {background:style.backgroundColor,border:style.borderTopWidth,height:wrap.getBoundingClientRect().height,legend:chart.options.plugins.legend.display,values:chart.data.datasets[0].data,maxBar:chart.data.datasets[0].maxBarThickness}
  38 |       })
  39 |     })
  40 |     for(const chart of result){expect(chart.background).toBe('rgb(255, 255, 255)');expect(chart.border).toBe('0px');expect(chart.height).toBeGreaterThanOrEqual(240);expect(chart.maxBar).toBe(44)}
  41 |     expect(result.map(chart=>chart.legend)).toEqual([true,false])
  42 |     expect(result[0].values.slice(0,5)).toEqual([null,300,200,-300,150])
  43 |     result[1].values.forEach((value:number,i:number)=>expect(value).toBeCloseTo([68,63,70,70,65,67,56,39,55,50][i],8))
  44 |     await expect(page.locator('#salesMarginDetails .chart-card')).toHaveCount(0)
  45 |     const box=await page.locator('[data-sales-output-panel="growth"]').boundingBox()
  46 |     expect(box!.x+box!.width).toBeLessThanOrEqual(width+1)
  47 |     const growthBox=await page.locator('[data-sales-growth-chart]').boundingBox()
  48 |     const marginBox=await page.locator('#salesMarginDetails').boundingBox()
  49 |     expect(growthBox!.y).toBeLessThan(marginBox!.y)
> 50 |     expect(marginBox!.y-growthBox!.y-growthBox!.height).toBeGreaterThanOrEqual(15)
     |                                                         ^ Error: expect(received).toBeGreaterThanOrEqual(expected)
  51 |     await expect(page.locator('#salesGrowthSummary')).not.toBeVisible()
  52 |     await page.locator('[data-sales-output-panel="growth"]').screenshot({path:testInfo.outputPath(`growth-${width}.png`),style:'.topbar{visibility:hidden!important;}'})
  53 |     expect(await page.evaluate(()=>(window as any).Chart.getChart('growthChart').data.datasets[0].data.slice(0,5))).toEqual([null,300,200,-300,150])
  54 |     await expect(page.locator('#salesMarginDetails .chart-subtitle')).toContainText('10/10 periods available')
  55 |     await page.locator('#salesGrowthMethod > summary').click()
  56 |     await expect(page.locator('#salesGrowthMethodText')).toContainText('zero or negative baselines')
  57 |     await page.locator('#salesMarginMethod > summary').click()
  58 |     await expect(page.locator('#salesMarginMethod')).toContainText('Transaction percentages are not averaged')
  59 |   })
  60 | }
  61 | 
  62 | test('margin snapshot clears and unavailable denominators stay null after refresh',async({page})=>{
  63 |   await page.evaluate(()=>{
  64 |     const app=window as any
  65 |     app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31');app.setDescriptiveGranularity('monthly')
  66 |     app.applyDatasetPatch({monthly:[{period:'2025-01',revenue:0,income:20,margin_revenue_basis:0}],year_summary:[]})
  67 |   })
  68 |   await expect(page.locator('#salesMarginSnapshot')).toHaveText('No interpretable margin')
  69 |   expect(await page.evaluate(()=>(window as any).Chart.getChart('marginChart').data.datasets[0].data)).toEqual([null])
  70 |   await expect(page.locator('#salesMarginDetails .chart-subtitle')).toContainText('0/1 periods available')
  71 | })
  72 | 
```