# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: area-readability.spec.ts >> tabs and two-area summary sections have visible compact boundaries
- Location: e2e\area-readability.spec.ts:139:1

# Error details

```
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 24
Received:    25.0421142578125
```

# Page snapshot

```yaml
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
          - generic [ref=e79]: Fixture
          - generic [ref=e80]: fixture@example.test
      - generic [ref=e83]:
        - button "Open help" [ref=e84] [cursor=pointer]:
          - generic [ref=e88]: Help
        - button "Sign out" [ref=e89] [cursor=pointer]
  - main [ref=e94]:
    - generic [ref=e96]:
      - button "Collapse navigation" [expanded] [ref=e97] [cursor=pointer]
      - generic [ref=e99]:
        - heading "Area Prioritization" [active] [level=1] [ref=e100]
        - generic [ref=e101]: Geographic performance, concentration, and evidence quality
    - generic [ref=e102]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e103]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e104]:
        - generic "Source details" [ref=e105]
    - generic [ref=e106]:
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸ Candidate research
      - generic [ref=e107]:
        - region [ref=e108]:
          - generic [ref=e109]:
            - generic [ref=e110]:
              - paragraph [ref=e111]: Sales by delivery area
              - heading "Which areas sell the most?" [level=2] [ref=e112]
            - group [ref=e114]:
              - generic "Exports and links" [ref=e115] [cursor=pointer]
          - group [ref=e116]:
            - 'generic "Recorded Calculated Estimated context Area coverage: Rankings cover confirmed delivery areas. Sales totals do not measure disease risk. Help" [ref=e117] [cursor=pointer]':
              - generic [ref=e118]:
                - generic [ref=e119]: Recorded
                - generic [ref=e120]: Calculated
                - generic [ref=e121]: Estimated context
              - generic [ref=e122]:
                - strong [ref=e123]: "Area coverage:"
                - text: Rankings cover confirmed delivery areas. Sales totals do not measure disease risk.
              - generic [ref=e124]: Help
        - tablist "Area Prioritization views" [ref=e125]:
          - tab "Sales summary" [selected] [ref=e126] [cursor=pointer]
          - tab "Sales history" [ref=e127] [cursor=pointer]
          - tab "Seasonal context" [ref=e128] [cursor=pointer]
        - tabpanel "Sales summary" [ref=e129]:
          - generic [ref=e130]:
            - generic [ref=e131]:
              - generic [ref=e132]:
                - heading "Sales by confirmed area" [level=2] [ref=e133]
                - status [ref=e134]: Recorded sales · 2026
              - generic [ref=e135]:
                - generic [ref=e136]:
                  - text: Year
                  - combobox "Year" [ref=e137] [cursor=pointer]:
                    - option "Full recorded history"
                    - option "2019"
                    - option "2020"
                    - option "2021"
                    - option "2022"
                    - option "2023"
                    - option "2024"
                    - option "2025"
                    - option "2026" [selected]
                - generic [ref=e138]:
                  - text: Region
                  - combobox "Region" [ref=e139] [cursor=pointer]:
                    - option "All confirmed regions"
                    - option "CALABARZON"
                    - option "MIMAROPA"
                    - option "Bicol" [selected]
                - button "Refresh" [ref=e140] [cursor=pointer]
                - button "Export CSV" [ref=e141] [cursor=pointer]
            - generic [ref=e142]:
              - generic [ref=e143]:
                - term [ref=e144]: Recorded net sales
                - definition [ref=e145]: ₱24.00
              - generic [ref=e146]:
                - term [ref=e147]: Confirmed-area sales
                - definition [ref=e148]: ₱18.00
              - generic [ref=e149]:
                - term [ref=e150]: Area not confirmed
                - definition [ref=e151]: ₱6.00
            - paragraph [ref=e152]: Year totals cover all regions. Region filters the ranking only.
            - paragraph [ref=e153]: 75.00% of sales have a confirmed area. Rankings cover those sales only.
            - generic [ref=e154]:
              - region [ref=e155]:
                - heading "Area ranking" [level=3] [ref=e156]
                - paragraph [ref=e157]: 2 confirmed areas tie for the highest recorded sales (₱2.00 each).
                - figure "Confirmed area sales ranking" [ref=e158]:
                  - generic [ref=e159]: Recorded sales by confirmed delivery area
                  - list [ref=e160]:
                    - listitem [ref=e161]:
                      - generic [ref=e162]: CAMARINES NORTE
                      - strong [ref=e165]: ₱2.00
                    - listitem [ref=e166]:
                      - generic [ref=e167]: CAMARINES SUR
                      - strong [ref=e170]: ₱2.00
                  - paragraph [ref=e171]: 2 areas shown · Net sales includes returns. Exact amounts and missing areas are in Details.
              - region [ref=e172]:
                - heading "Suggested follow-ups" [level=3] [ref=e173]
                - generic [ref=e174]:
                  - article [ref=e175]:
                    - heading "CAMARINES NORTE — Review customer needs" [level=4] [ref=e176]
                    - paragraph [ref=e177]: Confirm requirements with the sales lead.
                    - group [ref=e178]:
                      - generic "Why this follow-up?" [ref=e179] [cursor=pointer]
                  - article [ref=e180]:
                    - heading "CAMARINES SUR — Review customer needs" [level=4] [ref=e181]
                    - paragraph [ref=e182]: Confirm requirements with the sales lead.
                    - group [ref=e183]:
                      - generic "Why this follow-up?" [ref=e184] [cursor=pointer]
                - paragraph [ref=e185]: Sales review only. Check stock before any purchase commitment.
            - group [ref=e186]:
              - generic "Details" [ref=e187] [cursor=pointer]
          - group [ref=e189]:
            - generic "Advanced ranking settings · Optional" [ref=e190] [cursor=pointer]
```

# Test source

```ts
  53  |   await expect(page.locator('#ewWarning')).toBeHidden()
  54  |   const before=await page.locator('#areaReviewBars').textContent()
  55  |   await advanced.locator(':scope > summary').click()
  56  |   await expect(page.locator('#mcdaWeightSalesValue')).toBeVisible()
  57  |   await expect(advanced).toContainText('does not change the confirmed-area sales above')
  58  |   await page.locator('#mcdaWeightSalesValue').focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight')
  59  |   await expect(page.locator('#mcdaWeightSalesValueLabel')).toHaveText('1%')
  60  |   await expect(page.locator('#mcdaWeightCoverageLabel')).toHaveText('99%')
  61  |   expect(await page.locator('#areaReviewBars').textContent()).toBe(before)
  62  | })
  63  |
  64  | test('source failure clears the visible ranking without substitute amounts',async({page})=>{
  65  |   await open(page)
  66  |   await page.route('http://fixture.gateway/api/sales/confirmed-area-priority*',route=>route.fulfill({status:503,body:'{}',contentType:'application/json'}))
  67  |   await page.locator('#areaReviewReload').click()
  68  |   await expect(page.locator('#areaReviewStatus')).toContainText('unavailable')
  69  |   await expect(page.locator('#areaReviewBars')).toBeEmpty()
  70  |   await expect(page.locator('#areaReviewCompany')).toHaveText('Unavailable')
  71  |   await expect(page.locator('#areaReviewCompany')).toHaveAttribute('title','Unavailable')
  72  | })
  73  |
  74  | test('phone uses balanced insets and has no page overflow',async({page})=>{
  75  |   await open(page,390)
  76  |   await expect(page.locator('#areaReviewRanking')).toBeVisible()
  77  |   const padding=await page.locator('#confirmedAreaReview').evaluate(el=>[getComputedStyle(el).paddingLeft,getComputedStyle(el).paddingRight])
  78  |   expect(padding).toEqual(['16px','16px'])
  79  |   expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1)
  80  |   await page.screenshot({path:test.info().outputPath('area-phone.png'),fullPage:true})
  81  | })
  82  |
  83  |
  84  | test('signed bars preserve negative sales and real zero without changing totals',async({page})=>{
  85  |   const data=areaFixture()
  86  |   data.area_months.find(r=>r.area==='BATANGAS'&&r.period==='2026-01')!.net_sales_php='-5.000000'
  87  |   data.area_months.find(r=>r.area==='RIZAL'&&r.period==='2026-01')!.net_sales_php='-1.000000'
  88  |   data.area_months[0].net_sales_php='638014328.530000' // offset eight synthetic pesos; validator envelope unchanged
  89  |   data.regional.months=data.regional.months.map(m=>sumRegional(data.area_months.filter(r=>r.region===m.region&&r.period===m.period),m.region,m.period))
  90  |   data.regional.summaries=data.regional.summaries.map(m=>sumRegional(data.regional.months.filter(r=>r.region===m.region),m.region))
  91  |   data.regional.company=sumRegional(data.regional.months)
  92  |   await mountDashboardHarness(page,{'/api/sales/confirmed-area-priority':data})
  93  |   await page.locator('[data-dashboard-page="territory"]').click()
  94  |   await expect(page.locator('#areaReviewBars li')).toHaveCount(9)
  95  |   const negative=page.locator('#areaReviewBars li').filter({hasText:'BATANGAS'})
  96  |   await expect(negative).toContainText('₱-4.00')
  97  |   await expect(negative.locator('i.negative')).toHaveCount(1)
  98  |   const zero=page.locator('#areaReviewBars li').filter({hasText:'RIZAL'})
  99  |   await expect(zero).toContainText('₱0.00')
  100 |   expect(await zero.locator('i').evaluate(el=>(el as HTMLElement).style.width)).toBe('0%')
  101 | })
  102 |
  103 | test('tabs support keyboard navigation and retain the summary selection',async({page})=>{
  104 |   await open(page)
  105 |   await page.selectOption('#areaReviewRegion','BICOL')
  106 |   const amount=await page.locator('#areaReviewCompany').textContent()
  107 |   const summary=page.getByRole('tab',{name:'Sales summary',exact:true})
  108 |   await summary.focus();await page.keyboard.press('ArrowRight')
  109 |   await expect(page.getByRole('tab',{name:'Sales history',exact:true})).toBeFocused()
  110 |   await expect(page.locator('#acWhere')).toBeVisible()
  111 |   await expect(page.locator('#areaPanel-summary')).toBeHidden()
  112 |   await expect(page.locator('#acTable')).toBeHidden()
  113 |   await page.keyboard.press('End')
  114 |   await expect(page.getByRole('tab',{name:'Seasonal context',exact:true})).toBeFocused()
  115 |   await expect(page.locator('#ewWarning')).toBeVisible()
  116 |   await expect(page.locator('#areaPanel-history')).toBeHidden()
  117 |   await page.keyboard.press('Home')
  118 |   await expect(summary).toBeFocused()
  119 |   await expect(page.locator('#areaReviewRegion')).toHaveValue('BICOL')
  120 |   await expect(page.locator('#areaReviewCompany')).toHaveText(amount!)
  121 |   await expect(page.locator('#areaReviewBars li')).toHaveCount(2)
  122 |   await expect(page.locator('#confirmedAreaReviewDetails')).not.toHaveAttribute('open','')
  123 |   await expect(page.locator('#areaReviewActions')).toBeVisible()
  124 | })
  125 |
  126 | test('each tab fits desktop and phone without page overflow',async({page})=>{
  127 |   await open(page)
  128 |   for(const width of [1440,390]){
  129 |     await page.setViewportSize({width,height:1000})
  130 |     for(const [name,id] of [['Sales summary','summary'],['Sales history','history'],['Seasonal context','seasonal']]){
  131 |       await page.getByRole('tab',{name,exact:true}).click()
  132 |       await expect(page.locator('#areaPanel-'+id)).toBeVisible()
  133 |       expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(1)
  134 |       await page.screenshot({path:test.info().outputPath(`area-${id}-${width}.png`),fullPage:true})
  135 |     }
  136 |   }
  137 | })
  138 |
  139 | test('tabs and two-area summary sections have visible compact boundaries',async({page})=>{
  140 |   await open(page)
  141 |   await page.selectOption('#areaReviewRegion','BICOL')
  142 |   const tabs=page.getByRole('tablist',{name:'Area Prioritization views'})
  143 |   const borders=await tabs.getByRole('tab').evaluateAll(nodes=>nodes.map(node=>{
  144 |     const style=getComputedStyle(node)
  145 |     return {width:parseFloat(style.borderTopWidth),style:style.borderTopStyle,background:style.backgroundColor}
  146 |   }))
  147 |   expect(borders.every(border=>border.width>=1&&border.style==='solid')).toBe(true)
  148 |   expect(borders[0].background).not.toBe(borders[1].background)
  149 |   const ranking=page.locator('.area-summary-grid > section').first()
  150 |   const inset=await ranking.evaluate(node=>parseFloat(getComputedStyle(node).borderBottomWidth))
  151 |   expect(inset).toBeGreaterThanOrEqual(1)
  152 |   const box=(await ranking.boundingBox())!, note=(await page.locator('#areaReviewRankNote').boundingBox())!
> 153 |   expect(box.y+box.height-(note.y+note.height)).toBeLessThanOrEqual(24)
      |                                                 ^ Error: expect(received).toBeLessThanOrEqual(expected)
  154 |   await page.screenshot({path:test.info().outputPath('area-two-areas-bounded.png'),fullPage:true})
  155 | })
  156 |
```