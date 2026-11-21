# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: overview-baseline-check.spec.ts >> HEAD baseline overview-evidence >> overview matched growth excludes an open month instead of comparing a partial snapshot to a full month
- Location: e2e\overview-baseline-check.spec.ts:269:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('#kpiOverviewMatchedGrowth')
Expected: "+100.0%"
Received: "+500.0%"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" with timeout 5000ms
  - waiting for locator('#kpiOverviewMatchedGrowth')
    14 × locator resolved to <div class="kpi-value" id="kpiOverviewMatchedGrowth">+500.0%</div>
       - unexpected value "+500.0%"

```

```yaml
- text: +500.0%
```

# Test source

```ts
  180 |   await expect(page.locator('#overviewBaselineChart').locator('xpath=ancestor::*[contains(@class,"chart-card")][1]')).toContainText('source coverage 2024-01–2025-03')
  181 |   await page.evaluate(() => (window as any).setCustomDateRange('2025-01-01', '2025-01-31'))
  182 |   await expect(page.locator('#overviewRevenueEvidence')).toContainText('gap estimates excluded')
  183 |   await page.evaluate(() => (window as any).setCustomDateRange('2025-02-01', '2025-02-28'))
  184 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('No observations')
  185 |   await expect(page.locator('#overviewRevenueEvidence')).toContainText('Gap estimate: ₱200')
  186 | })
  187 | 
  188 | test('real zero remains observed and missing income does not erase revenue or become zero profit', async ({ page }) => {
  189 |   await page.evaluate(() => {
  190 |     const app = window as any
  191 |     app.applyDatasetPatch({ monthly: [
  192 |       { period: '2025-01', revenue: 0, income: 0, margin_revenue_basis: 0 },
  193 |       { period: '2025-02', revenue: 300, income: null, margin_revenue_basis: null },
  194 |       { period: '2025-03', revenue: null, income: null, missing: true },
  195 |     ], year_summary: [] })
  196 |     app.setDescriptivePeriod('custom')
  197 |     app.setDescriptiveGranularity('monthly')
  198 |     app.setCustomDateRange('2025-01-01', '2025-03-31')
  199 |   })
  200 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱300')
  201 |   const series = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('overviewBaselineChart')).data.datasets.map((d: any) => d.data))
  202 |   expect(series[0]).toEqual([0, 300, null])
  203 |   expect(series[1]).toEqual([0, null, null])
  204 |   await page.evaluate(() => (window as any).showPage('revenue'))
  205 |   await expect(page.locator('#salesGrossProfit')).toHaveText('Unavailable')
  206 |   await expect(page.locator('#salesGrossMargin')).toHaveText('Unavailable')
  207 |   await page.waitForFunction(() => Boolean((window as any).Chart.getChart(document.getElementById('growthChart'))))
  208 |   const growth = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('growthChart')).data.datasets[0].data)
  209 |   expect(growth).toEqual([null, null, null])
  210 | })
  211 | 
  212 | test('a partial historical date range does not consume full boundary-month totals', async ({ page }) => {
  213 |   await page.evaluate(() => {
  214 |     const app = window as any
  215 |     app.applyDatasetPatch({ monthly: [
  216 |       { period: '2025-01', revenue: 1000, income: 100 },
  217 |       { period: '2025-02', revenue: 2000, income: 200 },
  218 |       { period: '2025-03', revenue: 3000, income: 300 },
  219 |     ] })
  220 |     app.setDescriptivePeriod('custom'); app.setDescriptiveGranularity('monthly')
  221 |     app.setCustomDateRange('2025-01-15', '2025-03-15')
  222 |   })
  223 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱2,000')
  224 |   const values = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('overviewBaselineChart')).data.datasets[0].data)
  225 |   expect(values).toEqual([null, 2000, null])
  226 | })
  227 | 
  228 | test('overview decision cards reconcile observed profit, matched growth and missing month coverage', async ({page}) => {
  229 |   await page.evaluate(() => {
  230 |     const app = window as any
  231 |     app.applyDatasetPatch({monthly:[
  232 |       {period:'2024-01',revenue:100,income:20},{period:'2024-02',revenue:200,income:40},
  233 |       {period:'2025-01',revenue:300,income:60},{period:'2025-02',revenue:0,income:0},
  234 |       {period:'2025-03',revenue:null,income:null,missing:true},
  235 |     ],year_summary:[]})
  236 |     app.setDescriptivePeriod('custom');app.setDescriptiveGranularity('monthly')
  237 |     app.setCustomDateRange('2025-01-01','2025-03-31')
  238 |   })
  239 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱300')
  240 |   await expect(page.locator('#kpiOverviewGrossProfit')).toHaveText('₱60')
  241 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('0.0%')
  242 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('2/2 observed month pairs matched')
  243 |   await expect(page.locator('#kpiOverviewObservationCoverage')).toHaveText('2/3')
  244 |   await expect(page.locator('#overviewDecisionReview')).toHaveCount(0)
  245 |   await expect(page.locator('#overviewPublicationStrip')).toContainText(/business approval (?:is )?pending/)
  246 |   await expect(page.locator('#page-overview .kpi-grid > .kpi-card')).toHaveCount(4)
  247 |   await page.evaluate(() => (window as any).setDescriptivePeriod('all'))
  248 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('0.0%')
  249 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('2025 vs 2024')
  250 |   await expect(page.locator('#kpiOverviewMatchedGrowth').locator('..')).toContainText('Latest-year sales growth')
  251 |   await expect(page.locator('#overviewObservationCoverageNote')).toContainText('months without sales records')
  252 | })
  253 | 
  254 | test('overview withholds incomplete profit and growth with a nonpositive prior total', async ({page}) => {
  255 |   await page.evaluate(() => {
  256 |     const app = window as any
  257 |     app.applyDatasetPatch({monthly:[
  258 |       {period:'2024-01',revenue:-100,income:20},
  259 |       {period:'2025-01',revenue:200,income:null},
  260 |     ],year_summary:[]})
  261 |     app.setDescriptivePeriod('custom');app.setDescriptiveGranularity('monthly')
  262 |     app.setCustomDateRange('2025-01-01','2025-01-31')
  263 |   })
  264 |   await expect(page.locator('#kpiOverviewGrossProfit')).toHaveText('Unavailable')
  265 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('Unavailable')
  266 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('positive prior sales')
  267 | })
  268 | 
  269 | test('overview matched growth excludes an open month instead of comparing a partial snapshot to a full month', async ({page}) => {
  270 |   await page.clock.install({time:new Date('2026-10-03T04:00:00Z')})
  271 |   await page.evaluate(() => {
  272 |     const app = window as any
  273 |     app.applyDatasetPatch({monthly:[
  274 |       {period:'2025-09',revenue:100,income:20},{period:'2025-10',revenue:100,income:20},
  275 |       {period:'2026-09',revenue:200,income:40},{period:'2026-10',revenue:1000,income:200},
  276 |     ],year_summary:[]})
  277 |     app.setDescriptivePeriod('custom');app.setDescriptiveGranularity('monthly')
  278 |     app.setCustomDateRange('2026-09-01','2026-10-31')
  279 |   })
> 280 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('+100.0%')
      |                                                           ^ Error: expect(locator).toHaveText(expected) failed
  281 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('1/1 observed month pairs matched')
  282 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('Open current month')
  283 | })
  284 | 
  285 | test('sales sections retain the shared period, support keyboard navigation and resize reopened charts', async ({page}) => {
  286 |   await page.addStyleTag({content:await readFile(path.resolve('app/overrides.css'),'utf8')})
  287 |   await page.evaluate(() => {
  288 |     const app = window as any
  289 |     app.applyDatasetPatch({monthly:[{period:'2024-01',revenue:100,income:20},{period:'2025-01',revenue:300,income:60}]})
  290 |     app.showPage('revenue');app.setDescriptivePeriod('custom');app.setDescriptiveGranularity('monthly')
  291 |     app.setCustomDateRange('2025-01-01','2025-01-31')
  292 |   })
  293 |   await expect(page.getByRole('tabpanel',{name:'Sales Trend',exact:true})).toBeVisible()
  294 |   const growth = page.getByRole('tab',{name:'Growth',exact:true})
  295 |   await growth.click()
  296 |   await expect(page.getByRole('tabpanel',{name:'Growth',exact:true})).toBeVisible()
  297 |   await expect(page.locator('[data-sales-growth-detail] #growthChart')).toBeVisible()
  298 |   await expect(page.locator('#salesGrowthMeasureSelect')).toHaveCount(0)
  299 |   await expect.poll(()=>page.evaluate(()=>(window as any).Chart.getChart('growthChart').chartArea.width)).toBeGreaterThan(100)
  300 |   expect(await page.evaluate(()=>(window as any).Chart.getChart('growthChart').data.datasets[0].data)).toEqual([200])
  301 |   await page.screenshot({path:test.info().outputPath('growth-comparison-desktop.png'),fullPage:true})
  302 |   await page.setViewportSize({width:390,height:844})
  303 |   await expect(page.locator('[data-sales-growth-detail] #growthChart')).toBeVisible()
  304 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  305 |   await page.screenshot({path:test.info().outputPath('growth-comparison-mobile.png'),fullPage:true})
  306 |   await page.setViewportSize({width:1280,height:900})
  307 |   await page.evaluate(() => (window as any).setCustomDateRange('2024-01-01','2025-01-31'))
  308 |   await expect(growth).toHaveAttribute('aria-selected','true')
  309 |   await expect(page.locator('#salesOutputScope')).toContainText('Jan 1, 2024')
  310 |   await growth.focus();await page.keyboard.press('ArrowRight')
  311 |   await expect(page.getByRole('tab',{name:'Quantities',exact:true})).toBeFocused()
  312 |   await page.keyboard.press('Home')
  313 |   await expect(page.getByRole('tab',{name:'Sales Trend',exact:true})).toBeFocused()
  314 |   await expect.poll(() => page.evaluate(() => (window as any).Chart.getChart(document.getElementById('revenueDetailChart')).chartArea.width)).toBeGreaterThan(100)
  315 |   await expect(page.locator('#salesOutputSections')).toHaveCount(1)
  316 | })
  317 | 
  318 | 
  319 | test('all-time growth uses only the latest closed observed year and explains absent matches', async ({page}) => {
  320 |   await page.clock.install({time:new Date('2026-10-25T04:00:00Z')})
  321 |   await page.evaluate(() => {
  322 |     const app=window as any
  323 |     app.applyDatasetPatch({monthly:[
  324 |       {period:'2024-09',revenue:1000,income:200},
  325 |       {period:'2025-09',revenue:100,income:20},
  326 |       {period:'2026-09',revenue:150,income:30},
  327 |       {period:'2026-10',revenue:9000,income:1800},
  328 |     ],year_summary:[]})
  329 |     app.setDescriptivePeriod('all')
  330 |   })
  331 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('+50.0%')
  332 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('2026 vs 2025')
  333 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('₱100 → ₱150 (+₱50)')
  334 |   await page.evaluate(() => {
  335 |     const app=window as any
  336 |     app.applyDatasetPatch({monthly:[{period:'2026-09',revenue:150,income:30}],year_summary:[]})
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
```