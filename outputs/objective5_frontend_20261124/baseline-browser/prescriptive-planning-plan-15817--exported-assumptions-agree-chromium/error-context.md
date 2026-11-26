# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: prescriptive-planning.spec.ts >> planning inputs, real solver allocation, chart and exported assumptions agree
- Location: e2e\prescriptive-planning.spec.ts:14:1

# Error details

```
Error: Command failed: python -c import json; from services.tests.test_prescriptive_planning import planning_fixture; from services.analytics_service.prescriptive_planning import solve_plan; s,b=planning_fixture(); print(json.dumps(dict(shortlist=s,body=b,result=solve_plan(b,s))))
python-dotenv could not parse statement starting at line 12
python-dotenv could not parse statement starting at line 22
python-dotenv could not parse statement starting at line 25
python-dotenv could not parse statement starting at line 12
python-dotenv could not parse statement starting at line 22
python-dotenv could not parse statement starting at line 25
Traceback (most recent call last):
  File "<string>", line 1, in <module>
    import json; from services.tests.test_prescriptive_planning import planning_fixture; from services.analytics_service.prescriptive_planning import solve_plan; s,b=planning_fixture(); print(json.dumps(dict(shortlist=s,body=b,result=solve_plan(b,s))))
                                                                                                                                                                                                                                          ~~~~~~~~~~^^^^^
  File "D:\Medshield_Main\services\analytics_service\prescriptive_planning.py", line 61, in solve_plan
    from scipy.optimize import Bounds, LinearConstraint, milp
ModuleNotFoundError: No module named 'scipy'

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - complementary [ref=e2]:
    - generic [ref=e4]:
      - img "MedShield logo" [ref=e6]
      - generic [ref=e7]:
        - generic [ref=e8]: MedShield
        - generic [ref=e9]: Pharma Corp.
    - navigation [ref=e10]:
      - generic [ref=e11]: Analytics
      - button "Overview" [ref=e12] [cursor=pointer]
      - button "Sales Diagnostics" [ref=e19] [cursor=pointer]
      - button "Product Prioritization" [ref=e23] [cursor=pointer]
      - button "Area Prioritization" [ref=e27] [cursor=pointer]
      - generic [ref=e32]: DSS
      - button "Forecast Modeling" [ref=e33] [cursor=pointer]
      - button "Prescriptive Planning" [ref=e36] [cursor=pointer]
      - button "Data Upload" [ref=e40] [cursor=pointer]
    - generic [ref=e45]:
      - group "Signed-in MedShield account" [ref=e47]:
        - generic [ref=e48]: MS
        - generic [ref=e49]:
          - generic [ref=e50]: Workspace access
          - generic [ref=e51]: MedShield Account
          - generic [ref=e52]: Secure session
      - generic [ref=e53]:
        - button "Toggle dark mode" [ref=e54] [cursor=pointer]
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
      - generic [ref=e74]:
        - generic [ref=e75]:
          - generic [ref=e76]:
            - heading "Recorded sales overview" [level=1] [ref=e77]
            - paragraph [ref=e78]: All buyers · Jan 2017–Nov 2026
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
    - generic [ref=e106]:
      - generic [ref=e107]:
        - generic [ref=e108]:
          - generic [ref=e109]:
            - generic [ref=e110]: Net sales
            - generic [ref=e112]: No observations
          - generic [ref=e113]:
            - generic [ref=e114]: Gross profit
            - generic [ref=e115]: Unavailable
          - generic [ref=e116]:
            - generic [ref=e117]: Latest-year sales growth
            - generic [ref=e118]: Unavailable
            - paragraph [ref=e119]: vs. the same recorded months last year
            - group [ref=e120]:
              - generic "Month pairs" [ref=e121]
          - generic [ref=e122]:
            - generic [ref=e123]: Sales record coverage
            - generic [ref=e124]: 0 of 119
        - generic [ref=e125]:
          - generic [ref=e126]:
            - generic [ref=e127]:
              - generic [ref=e128]:
                - text: How did sales and gross profit change?
                - generic [ref=e129]: VALIDATED (Local ERP)
              - generic [ref=e130]: All Time · 2017–2026 YTD · Yearly · 0/10 periods observed. Observed sales and gross profit.
            - generic [ref=e131]: Yearly Detail
            - generic [ref=e132]:
              - text: Show
              - combobox "Show" [ref=e133]:
                - option "Net sales"
                - option "Gross profit"
                - option "Sales and gross profit" [selected]
          - img "Sales and gross profit (₱) over All Time · 2017–2026 YTD · Yearly; observed values and labeled gap estimates" [ref=e135]
          - group [ref=e136]:
            - generic "Trend summary and reading notes" [ref=e137] [cursor=pointer]
          - group [ref=e138]:
            - generic "Data coverage and comparison notes" [ref=e139] [cursor=pointer]
            - option "All sectors" [selected]
            - option "Government"
            - option "Private"
            - option "Internal"
          - generic "Evidence and publication status" [ref=e140]:
            - generic [ref=e141]: Sales · Candidate
            - generic [ref=e142]:
              - strong [ref=e143]: Forecast
              - text: · Unpublished
            - generic [ref=e144]:
              - strong [ref=e145]: Planning
              - text: · Scenarios only
            - group [ref=e146]:
              - generic "Publication limits" [ref=e147] [cursor=pointer]
        - group [ref=e148]:
          - generic "Explore sales, forecasts and planning" [ref=e149]
        - generic [ref=e153]:
          - strong [ref=e154]: "Scenario-Only Mode Warning:"
          - text: External DOH surveillance synchronization is currently pending. Analytics are operating in fallback local data mode.
        - region "Observed sales patterns and coverage" [ref=e155]:
          - region [ref=e156]:
            - heading "Monthly averages and coverage" [level=2] [ref=e157]
            - generic [ref=e158]:
              - region [ref=e159]:
                - generic [ref=e161]:
                  - heading "Average net sales by month" [level=2] [ref=e162]
                  - paragraph [ref=e163]: 0 recorded months · Estimates excluded
                - status [ref=e164]: No observed net sales in this selection. Missing months are excluded from averages.
                - group [ref=e165]:
                  - generic "Method and observed month counts" [ref=e166] [cursor=pointer]
              - region [ref=e167]:
                - generic [ref=e169]:
                  - heading "Sales record coverage by year" [level=2] [ref=e170]
                  - paragraph [ref=e171]: 0 of 119 elapsed months recorded
                - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e173]
                - group [ref=e174]:
                  - generic "Coverage denominator and values" [ref=e175] [cursor=pointer]
          - generic [ref=e176]:
            - generic [ref=e178]:
              - heading "Monthly sales calendar" [level=2] [ref=e179]
              - paragraph [ref=e180]: No observed monthly sales in this selection.
            - paragraph [ref=e182]: Try a period with observed sales.
            - paragraph [ref=e183]: Colour bands show sales amounts, not performance targets. Missing months have no recorded value.
            - group [ref=e184]:
              - generic "How to read this calendar" [ref=e185] [cursor=pointer]
          - generic [ref=e186]:
            - generic [ref=e188]:
              - heading "Gross margin over time" [level=2] [ref=e189]
              - paragraph [ref=e190]: All · All Time · 2017–2026 YTD · Yearly · 0/10 periods have an interpretable margin
            - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=e192]
            - paragraph
            - group [ref=e193]:
              - generic "Margin calculation, values and coverage" [ref=e194] [cursor=pointer]
      - generic [ref=e196]:
        - generic [ref=e197]: DSS Executive Takeaway
        - generic [ref=e198]: Baseline Stability & Epidemic Surge Readiness
        - generic [ref=e199]: Historical sales measure fulfilled orders. Compare net sales revenue and gross profit using the selected data period; operating expenses and unfulfilled demand are unavailable.
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | import path from 'node:path'
  3  | import { execFileSync } from 'node:child_process'
  4  | import { readFile } from 'node:fs/promises'
  5  | import { MEDSHIELD_MARKUP, MEDSHIELD_STYLE } from '../lib/medshieldReference'
  6  | import { getExecutableDashboardScript } from '../services/api/dashboard-engine'
  7  | 
  8  | function fixture() {
> 9  |   const data = JSON.parse(execFileSync('python', ['-c', "import json; from services.tests.test_prescriptive_planning import planning_fixture; from services.analytics_service.prescriptive_planning import solve_plan; s,b=planning_fixture(); print(json.dumps(dict(shortlist=s,body=b,result=solve_plan(b,s))))"], { cwd: path.resolve('..'), encoding: 'utf8' }))
     |                           ^ Error: Command failed: python -c import json; from services.tests.test_prescriptive_planning import planning_fixture; from services.analytics_service.prescriptive_planning import solve_plan; s,b=planning_fixture(); print(json.dumps(dict(shortlist=s,body=b,result=solve_plan(b,s))))
  10 |   data.result.status = 'scenario_allocation'
  11 |   return data
  12 | }
  13 | 
  14 | test('planning inputs, real solver allocation, chart and exported assumptions agree', async ({ page }) => {
  15 |   await page.route('http://medshield.test/**', r => r.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }))
  16 |   await page.goto('http://medshield.test/')
  17 |   await page.setContent(`<style>${MEDSHIELD_STYLE}</style>${MEDSHIELD_MARKUP}`)
  18 |   await page.evaluate(() => { window.fetch = async () => new Response('{}', { status: 503 }) })
  19 |   await page.addScriptTag({ path: path.resolve('node_modules/chart.js/dist/chart.umd.js') })
  20 |   await page.evaluate(script => new Function(script)(), getExecutableDashboardScript())
  21 |   const data = fixture()
  22 |   await page.evaluate(d => { const w = window as any; w.showPage('inventory'); w.setPlanningData(d.shortlist) }, data)
  23 |   await expect(page.locator('#planInputs tbody tr')).toHaveCount(2)
  24 | 
  25 |   // Verify scenario chip switching
  26 |   await page.locator('[data-plan-index="0"][data-plan-field="demand"]').fill('0')
  27 |   await page.locator('#chipScenarioSurge').click()
  28 |   await expect(page.locator('[data-plan-index="0"][data-plan-field="demand"]')).toHaveValue('0')
  29 |   await expect(page.locator('#kpiPlanServiceLevel')).toHaveText('Not solved')
  30 |   await page.locator('#chipScenarioNormal').click()
  31 |   await expect(page.locator('#kpiPlanServiceLevel')).toHaveText('Not solved')
  32 |   await expect(page.locator('#kpiPlanExpiryRate')).toHaveText('Unavailable')
  33 |   await expect(page.locator('#planCalculatedResults')).not.toBeVisible()
  34 | 
  35 |   for (let i = 0; i < 2; i++) for (const key of ['demand', 'stock', 'reserve', 'pack', 'pack_cost', 'max_packs']) await page.locator(`[data-plan-index="${i}"][data-plan-field="${key}"]`).fill(String(data.body.items[i][key]))
  36 |   await page.locator('#planBudget').fill('100')
  37 |   await page.locator('#planAcknowledged').check()
  38 |   const request = await page.evaluate(() => (window as any).getPlanningRequest())
  39 |   expect(request.items[0].pack).toBe('3')
  40 |   expect(request.acknowledged).toBe(true)
  41 | 
  42 |   await page.evaluate(() => { (window as any).solveEvents = 0; window.addEventListener('medshield:planning-solve', () => { (window as any).solveEvents++ }) })
  43 |   await page.locator('#planSolve').click()
  44 |   expect(await page.evaluate(() => (window as any).solveEvents)).toBe(1)
  45 | 
  46 |   await page.evaluate(d => (window as any).setPlanningResult(d.result), data)
  47 |   await expect(page.locator('#planResultStatus')).toContainText('Scenario allocation calculated')
  48 |   await expect(page.locator('#planCalculatedResults')).toBeVisible()
  49 |   expect(await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('planFulfillmentChart')).data.datasets[0].data)).toEqual(data.result.rows.map((r: any) => r.fulfillment_pct))
  50 | 
  51 |   const download = page.waitForEvent('download')
  52 |   await page.locator('#planExport').click()
  53 |   const csv = await readFile((await (await download).path())!, 'utf8')
  54 |   expect(csv).toContain('Scenario allocation for review')
  55 |   expect(csv).toContain('"fixture"')
  56 |   expect(csv).toContain('units_per_pack')
  57 | 
  58 |   await page.evaluate(() => window.scrollTo(0, 0))
  59 |   await page.screenshot({ path: 'test-results/section-7-planning.png', fullPage: true })
  60 | 
  61 |   await page.locator('#planBudget').fill('50')
  62 |   await expect(page.locator('#planExport')).toBeDisabled()
  63 |   await expect(page.locator('#planResults')).toBeEmpty()
  64 |   await expect(page.locator('#planCalculatedResults')).not.toBeVisible()
  65 |   await expect(page.locator('#kpiPlanServiceLevel')).toHaveText('Not solved')
  66 |   expect(await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('planFulfillmentChart')) === undefined)).toBe(true)
  67 | 
  68 |   await page.evaluate(() => (window as any).setPlanningResult({ status: 'infeasible', conflicts: ['Budget cannot meet minimum'], rows: [] }))
  69 |   await expect(page.locator('#planResultStatus')).toContainText('No scenario allocation calculated')
  70 | 
  71 |   await page.setViewportSize({ width: 390, height: 844 })
  72 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  73 |   await page.evaluate(() => window.scrollTo(0, 0))
  74 |   await page.screenshot({ path: 'test-results/section-7-planning-mobile.png', fullPage: true })
  75 | 
  76 |   await page.evaluate(() => (window as any).setPlanningData(null, 'Service unavailable'))
  77 |   await expect(page.locator('#planInputs')).toBeEmpty()
  78 |   await expect(page.locator('#planSolve')).toBeDisabled()
  79 | })
  80 | 
```