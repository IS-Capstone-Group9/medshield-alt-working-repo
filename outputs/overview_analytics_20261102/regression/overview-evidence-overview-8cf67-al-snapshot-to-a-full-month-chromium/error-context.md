# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: overview-evidence.spec.ts >> overview matched growth excludes an open month instead of comparing a partial snapshot to a full month
- Location: e2e\overview-evidence.spec.ts:258:1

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
    13 × locator resolved to <div class="kpi-value" id="kpiOverviewMatchedGrowth">+500.0%</div>
       - unexpected value "+500.0%"

```

```yaml
- text: +500.0%
```

# Test source

```ts
  169 |   await expect(page.locator('#overviewBaselineChart').locator('xpath=ancestor::*[contains(@class,"chart-card")][1]')).toContainText('source coverage 2024-01–2025-03')
  170 |   await page.evaluate(() => (window as any).setCustomDateRange('2025-01-01', '2025-01-31'))
  171 |   await expect(page.locator('#overviewRevenueEvidence')).toContainText('gap estimates excluded')
  172 |   await page.evaluate(() => (window as any).setCustomDateRange('2025-02-01', '2025-02-28'))
  173 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('No observations')
  174 |   await expect(page.locator('#overviewRevenueEvidence')).toContainText('Gap estimate: ₱200')
  175 | })
  176 | 
  177 | test('real zero remains observed and missing income does not erase revenue or become zero profit', async ({ page }) => {
  178 |   await page.evaluate(() => {
  179 |     const app = window as any
  180 |     app.applyDatasetPatch({ monthly: [
  181 |       { period: '2025-01', revenue: 0, income: 0, margin_revenue_basis: 0 },
  182 |       { period: '2025-02', revenue: 300, income: null, margin_revenue_basis: null },
  183 |       { period: '2025-03', revenue: null, income: null, missing: true },
  184 |     ], year_summary: [] })
  185 |     app.setDescriptivePeriod('custom')
  186 |     app.setDescriptiveGranularity('monthly')
  187 |     app.setCustomDateRange('2025-01-01', '2025-03-31')
  188 |   })
  189 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱300')
  190 |   const series = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('overviewBaselineChart')).data.datasets.map((d: any) => d.data))
  191 |   expect(series[0]).toEqual([0, 300, null])
  192 |   expect(series[1]).toEqual([0, null, null])
  193 |   await page.evaluate(() => (window as any).showPage('revenue'))
  194 |   await expect(page.locator('#salesGrossProfit')).toHaveText('Unavailable')
  195 |   await expect(page.locator('#salesGrossMargin')).toHaveText('Unavailable')
  196 |   await page.waitForFunction(() => Boolean((window as any).Chart.getChart(document.getElementById('growthChart'))))
  197 |   const growth = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('growthChart')).data.datasets[0].data)
  198 |   expect(growth).toEqual([null, null, null])
  199 | })
  200 | 
  201 | test('a partial historical date range does not consume full boundary-month totals', async ({ page }) => {
  202 |   await page.evaluate(() => {
  203 |     const app = window as any
  204 |     app.applyDatasetPatch({ monthly: [
  205 |       { period: '2025-01', revenue: 1000, income: 100 },
  206 |       { period: '2025-02', revenue: 2000, income: 200 },
  207 |       { period: '2025-03', revenue: 3000, income: 300 },
  208 |     ] })
  209 |     app.setDescriptivePeriod('custom'); app.setDescriptiveGranularity('monthly')
  210 |     app.setCustomDateRange('2025-01-15', '2025-03-15')
  211 |   })
  212 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱2,000')
  213 |   const values = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('overviewBaselineChart')).data.datasets[0].data)
  214 |   expect(values).toEqual([null, 2000, null])
  215 | })
  216 | 
  217 | test('overview decision cards reconcile observed profit, matched growth and missing month coverage', async ({page}) => {
  218 |   await page.evaluate(() => {
  219 |     const app = window as any
  220 |     app.applyDatasetPatch({monthly:[
  221 |       {period:'2024-01',revenue:100,income:20},{period:'2024-02',revenue:200,income:40},
  222 |       {period:'2025-01',revenue:300,income:60},{period:'2025-02',revenue:0,income:0},
  223 |       {period:'2025-03',revenue:null,income:null,missing:true},
  224 |     ],year_summary:[]})
  225 |     app.setDescriptivePeriod('custom');app.setDescriptiveGranularity('monthly')
  226 |     app.setCustomDateRange('2025-01-01','2025-03-31')
  227 |   })
  228 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱300')
  229 |   await expect(page.locator('#kpiOverviewGrossProfit')).toHaveText('₱60')
  230 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('0.0%')
  231 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('2/2 observed month pairs matched')
  232 |   await expect(page.locator('#kpiOverviewObservationCoverage')).toHaveText('2/3')
  233 |   await expect(page.locator('#overviewDecisionReview')).toHaveCount(0)
  234 |   await expect(page.locator('#overviewPublicationStrip')).toContainText(/business approval (?:is )?pending/)
  235 |   await expect(page.locator('#page-overview .kpi-grid > .kpi-card')).toHaveCount(4)
  236 |   await page.evaluate(() => (window as any).setDescriptivePeriod('all'))
  237 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('0.0%')
  238 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('2025 vs 2024')
  239 |   await expect(page.locator('#kpiOverviewMatchedGrowth').locator('..')).toContainText('Latest-year sales growth')
  240 |   await expect(page.locator('#overviewObservationCoverageNote')).toContainText('months without sales records')
  241 | })
  242 | 
  243 | test('overview withholds incomplete profit and growth with a nonpositive prior total', async ({page}) => {
  244 |   await page.evaluate(() => {
  245 |     const app = window as any
  246 |     app.applyDatasetPatch({monthly:[
  247 |       {period:'2024-01',revenue:-100,income:20},
  248 |       {period:'2025-01',revenue:200,income:null},
  249 |     ],year_summary:[]})
  250 |     app.setDescriptivePeriod('custom');app.setDescriptiveGranularity('monthly')
  251 |     app.setCustomDateRange('2025-01-01','2025-01-31')
  252 |   })
  253 |   await expect(page.locator('#kpiOverviewGrossProfit')).toHaveText('Unavailable')
  254 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('Unavailable')
  255 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('positive prior sales')
  256 | })
  257 | 
  258 | test('overview matched growth excludes an open month instead of comparing a partial snapshot to a full month', async ({page}) => {
  259 |   await page.clock.install({time:new Date('2026-10-03T04:00:00Z')})
  260 |   await page.evaluate(() => {
  261 |     const app = window as any
  262 |     app.applyDatasetPatch({monthly:[
  263 |       {period:'2025-09',revenue:100,income:20},{period:'2025-10',revenue:100,income:20},
  264 |       {period:'2026-09',revenue:200,income:40},{period:'2026-10',revenue:1000,income:200},
  265 |     ],year_summary:[]})
  266 |     app.setDescriptivePeriod('custom');app.setDescriptiveGranularity('monthly')
  267 |     app.setCustomDateRange('2026-09-01','2026-10-31')
  268 |   })
> 269 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('+100.0%')
      |                                                           ^ Error: expect(locator).toHaveText(expected) failed
  270 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('1/1 observed month pairs matched')
  271 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('Open current month')
  272 | })
  273 | 
  274 | test('sales sections retain the shared period, support keyboard navigation and resize reopened charts', async ({page}) => {
  275 |   await page.addStyleTag({content:await readFile(path.resolve('app/overrides.css'),'utf8')})
  276 |   await page.evaluate(() => {
  277 |     const app = window as any
  278 |     app.applyDatasetPatch({monthly:[{period:'2024-01',revenue:100,income:20},{period:'2025-01',revenue:300,income:60}]})
  279 |     app.showPage('revenue');app.setDescriptivePeriod('custom');app.setDescriptiveGranularity('monthly')
  280 |     app.setCustomDateRange('2025-01-01','2025-01-31')
  281 |   })
  282 |   await expect(page.getByRole('tabpanel',{name:'Sales Trend',exact:true})).toBeVisible()
  283 |   const growth = page.getByRole('tab',{name:'Growth',exact:true})
  284 |   await growth.click()
  285 |   await expect(page.getByRole('tabpanel',{name:'Growth',exact:true})).toBeVisible()
  286 |   await expect(page.locator('[data-sales-growth-detail] #growthChart')).toBeVisible()
  287 |   await expect(page.locator('#salesGrowthMeasureSelect')).toHaveCount(0)
  288 |   await expect.poll(()=>page.evaluate(()=>(window as any).Chart.getChart('growthChart').chartArea.width)).toBeGreaterThan(100)
  289 |   expect(await page.evaluate(()=>(window as any).Chart.getChart('growthChart').data.datasets[0].data)).toEqual([200])
  290 |   await page.screenshot({path:test.info().outputPath('growth-comparison-desktop.png'),fullPage:true})
  291 |   await page.setViewportSize({width:390,height:844})
  292 |   await expect(page.locator('[data-sales-growth-detail] #growthChart')).toBeVisible()
  293 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  294 |   await page.screenshot({path:test.info().outputPath('growth-comparison-mobile.png'),fullPage:true})
  295 |   await page.setViewportSize({width:1280,height:900})
  296 |   await page.evaluate(() => (window as any).setCustomDateRange('2024-01-01','2025-01-31'))
  297 |   await expect(growth).toHaveAttribute('aria-selected','true')
  298 |   await expect(page.locator('#salesOutputScope')).toContainText('Jan 1, 2024')
  299 |   await growth.focus();await page.keyboard.press('ArrowRight')
  300 |   await expect(page.getByRole('tab',{name:'Quantities',exact:true})).toBeFocused()
  301 |   await page.keyboard.press('Home')
  302 |   await expect(page.getByRole('tab',{name:'Sales Trend',exact:true})).toBeFocused()
  303 |   await expect.poll(() => page.evaluate(() => (window as any).Chart.getChart(document.getElementById('revenueDetailChart')).chartArea.width)).toBeGreaterThan(100)
  304 |   await expect(page.locator('#salesOutputSections')).toHaveCount(1)
  305 | })
  306 | 
  307 | 
  308 | test('all-time growth uses only the latest closed observed year and explains absent matches', async ({page}) => {
  309 |   await page.clock.install({time:new Date('2026-10-25T04:00:00Z')})
  310 |   await page.evaluate(() => {
  311 |     const app=window as any
  312 |     app.applyDatasetPatch({monthly:[
  313 |       {period:'2024-09',revenue:1000,income:200},
  314 |       {period:'2025-09',revenue:100,income:20},
  315 |       {period:'2026-09',revenue:150,income:30},
  316 |       {period:'2026-10',revenue:9000,income:1800},
  317 |     ],year_summary:[]})
  318 |     app.setDescriptivePeriod('all')
  319 |   })
  320 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('+50.0%')
  321 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('2026 vs 2025')
  322 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('₱100 → ₱150 (+₱50)')
  323 |   await page.evaluate(() => {
  324 |     const app=window as any
  325 |     app.applyDatasetPatch({monthly:[{period:'2026-09',revenue:150,income:30}],year_summary:[]})
  326 |   })
  327 |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('Unavailable')
  328 |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('No prior-year matches')
  329 | })
  330 | 
```