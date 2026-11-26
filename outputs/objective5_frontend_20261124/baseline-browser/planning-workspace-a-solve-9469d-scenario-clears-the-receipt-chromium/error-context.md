# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: planning-workspace.spec.ts >> a solved scenario can record one review and an edited scenario clears the receipt
- Location: e2e\planning-workspace.spec.ts:151:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.fill: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('[data-plan-field="demand"]')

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
        - heading "Prescriptive Planning" [level=1] [ref=e100]
        - generic [ref=e101]: Priority products, constrained allocation and scenario review
    - generic [ref=e102]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e103]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e104]:
        - generic "Source details" [ref=e105]
    - generic [ref=e106]:
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
      - generic [ref=e107]:
        - region [ref=e108]:
          - generic [ref=e109]:
            - generic [ref=e110]:
              - paragraph [ref=e111]: Planning
              - heading "Review stock estimates or build a scenario" [level=2] [ref=e112]
            - group [ref=e114]:
              - generic "Exports and links" [ref=e115] [cursor=pointer]
          - group [ref=e116]:
            - 'generic "Scenario Derived Scenario assumptions: Stock estimates are in pesos, not packs. Check scenario stock, lead time, costs and expiry. This is not an approved purchase. Help" [ref=e117] [cursor=pointer]':
              - generic [ref=e118]:
                - generic [ref=e119]: Scenario
                - generic [ref=e120]: Derived
              - generic [ref=e121]:
                - strong [ref=e122]: "Scenario assumptions:"
                - text: Stock estimates are in pesos, not packs. Check scenario stock, lead time, costs and expiry. This is not an approved purchase.
              - generic [ref=e123]: Help
        - generic [ref=e124]:
          - heading "Next quarter at a glance" [level=2] [ref=e125]
          - paragraph [ref=e126]: Based on past sales records. These are planning guides, not purchase approvals.
          - generic [ref=e127]:
            - article [ref=e128]:
              - heading "1. Orders coming" [level=3] [ref=e129]
              - paragraph [ref=e130]: How busy will we be?
              - paragraph [ref=e132]: Unavailable right now. No substitute figure is shown.
            - article [ref=e133]:
              - heading "2. Money to have ready" [level=3] [ref=e134]
              - paragraph [ref=e135]: How much cash or credit should we prepare?
              - generic [ref=e136]:
                - paragraph [ref=e137]: "Regular sales range: Unavailable right now. No substitute figure is shown."
                - paragraph [ref=e138]: "Government big-order range: Unavailable right now. No substitute figure is shown."
                - paragraph [ref=e139]: "Ranges, not exact amounts: big orders make peso sales hard to predict."
            - article [ref=e140]:
              - heading "3. When to prepare" [level=3] [ref=e141]
              - paragraph [ref=e142]: Which months need extra attention?
              - paragraph [ref=e144]: Unavailable right now. No substitute figure is shown.
          - heading "How ready do you want to be for big orders?" [level=2] [ref=e145]
          - article [ref=e147]:
            - heading "4. Big-order readiness" [level=3] [ref=e148]
            - paragraph [ref=e149]: Being ready more often means more money sitting idle. You choose.
            - paragraph [ref=e151]: Unavailable right now. No substitute figure is shown.
          - heading "What to stock" [level=2] [ref=e152]
          - generic [ref=e153]:
            - article [ref=e154]:
              - heading "5. Products to watch" [level=3] [ref=e155]
              - paragraph [ref=e156]: What should we have on hand first?
              - generic [ref=e157]:
                - paragraph [ref=e158]: "A list of product families likely to sell next month, ranked from past sales (it passed its test: right far more often than chance)."
                - paragraph [ref=e159]:
                  - link "Open Medicine watchlist below" [ref=e160] [cursor=pointer]:
                    - /url: "#"
                - paragraph [ref=e161]: Shows past months only; confirm current stock before buying.
            - article [ref=e162]:
              - heading "6. New products" [level=3] [ref=e163]
              - paragraph [ref=e164]: Should we keep stocking a new item?
              - paragraph [ref=e166]: Unavailable right now. No substitute figure is shown.
          - heading "What would make this better" [level=2] [ref=e167]
          - article [ref=e169]:
            - heading "7. The one thing to ask the client for" [level=3] [ref=e170]
            - paragraph [ref=e171]: What information would improve planning the most?
            - generic [ref=e172]:
              - paragraph [ref=e173]: Record big orders when they are issued
              - paragraph [ref=e174]:
                - text: For each tender or purchase order, write down the
                - strong [ref=e175]: expected amount
                - text: and
                - strong [ref=e176]: delivery month
                - text: .
              - paragraph [ref=e177]:
                - text: Past records show this would cut the money forecast error from about
                - strong [ref=e178]: 50% to about 21%
                - text: . Knowing only the month barely helps (about 46%).
              - paragraph [ref=e179]: From the pipeline-value study (23 Nov 2026), a best-case estimate on past months.
        - tablist "Planning task" [ref=e180]:
          - tab "Stock estimates" [ref=e181]
          - tab "Build a scenario" [active] [selected] [ref=e182]
        - tabpanel "Build a scenario" [ref=e183]:
          - generic [ref=e184]:
            - generic [ref=e185]:
              - heading "Purchase allocation scenario" [level=2] [ref=e186]
              - generic [ref=e189]: Enter demand, stock, packaging and supplier costs.
            - button "Export scenario CSV" [disabled] [ref=e191]
          - region "Planning finding and evidence quality" [ref=e195]:
            - paragraph [ref=e196]: Planning source evidence unavailable.
            - paragraph [ref=e197]: Historical shortlist unavailable · scenario has no source evidence.
          - paragraph [ref=e198]: Scenario only · Entered assumptions · No purchase is executed.
          - group [ref=e199]:
            - generic "Try example inputs" [ref=e200] [cursor=pointer]
          - generic [ref=e201]:
            - generic [ref=e202]:
              - text: Buyer Cluster
              - combobox "Buyer Cluster" [ref=e203] [cursor=pointer]:
                - option "All" [selected]
                - option "Unknown"
                - option "Government"
                - option "Private"
                - option "Internal"
            - generic [ref=e204]:
              - text: Territory Scope
              - combobox "Territory Scope" [ref=e205] [cursor=pointer]:
                - option "All within selected cluster"
                - option "Quezon" [selected]
            - generic [ref=e206]:
              - text: Planning Horizon
              - combobox "Planning Horizon" [ref=e207] [cursor=pointer]:
                - option "1 month"
                - option "3 months" [selected]
                - option "6 months"
                - option "12 months"
            - generic [ref=e208]:
              - text: Purchase Budget Cap (₱)
              - spinbutton "Purchase Budget Cap (₱)" [ref=e209]: "20000000"
            - generic [ref=e210]:
              - text: Minimum Fulfillment Target (%)
              - spinbutton "Minimum Fulfillment Target (%)" [ref=e211]: "0"
            - generic [ref=e212]:
              - text: Allocation method
              - combobox "Allocation method" [ref=e213] [cursor=pointer]:
                - option "Balance fulfillment (greedy)" [selected]
                - option "Weighted priority (integer packs)"
          - group [ref=e214]:
            - generic "Optional shared purchase capacity" [ref=e215] [cursor=pointer]
          - status [ref=e216]: Shortlist unavailable from Databricks Gold; no demonstration products were substituted.
          - paragraph
          - group [ref=e217]:
            - generic "Historical sales contribution" [ref=e218] [cursor=pointer]
          - heading "Review scenario inputs" [level=3] [ref=e219]
          - region "Scenario input table, scroll horizontally for all fields" [ref=e220]:
            - table "Product evidence and required scenario inputs"
          - group [ref=e221]:
            - generic "Dated stock, receipt and demand timeline review" [ref=e222] [cursor=pointer]
          - region "Planning draft files" [ref=e223]:
            - generic [ref=e224]:
              - button "Save input draft" [ref=e225] [cursor=pointer]
              - button "Load input draft" [ref=e226] [cursor=pointer]
            - paragraph [ref=e227]: Save incomplete inputs for later. Loading needs the same source and shortlist; it clears calculated results and your review acknowledgment.
            - status
          - generic [ref=e229] [cursor=pointer]:
            - checkbox "I reviewed these inputs as scenario assumptions. MedShield has not verified the demand, inventory or supplier values." [ref=e230]
            - text: I reviewed these inputs as scenario assumptions. MedShield has not verified the demand, inventory or supplier values.
          - generic [ref=e231]:
            - button "Calculate scenario" [disabled]
          - status
          - paragraph
          - status
          - paragraph
          - status
          - status
          - group [ref=e232]:
            - generic "Scenario assumptions, allocation method and source" [ref=e233] [cursor=pointer]
```

# Test source

```ts
  55  |   await expect(estimates).toBeFocused()
  56  |   await expect(estimates).toHaveAttribute('aria-selected', 'true')
  57  | })
  58  | 
  59  | test('task changes retain entered assumptions, draft identity and complete policy output', async ({ page }) => {
  60  |   await setup(page)
  61  |   await expect(page.locator('#stockPolicyExport')).toBeEnabled()
  62  |   const event = page.waitForEvent('download')
  63  |   await page.locator('#stockPolicyExport').click()
  64  |   const csv = await readFile((await (await event).path())!, 'utf8')
  65  |   expect(csv).toContain('SYNTHETIC FAMILY,X,0.95,1000.00,200.00,1200.00')
  66  |   await page.getByRole('tab', { name: 'Build a scenario', exact: true }).click()
  67  |   await page.locator('[data-plan-field="demand"]').fill('25')
  68  |   await page.locator('#planBudget').fill('300')
  69  |   const before = await page.evaluate(() => (window as any).getPlanningRequest(true))
  70  |   await page.getByRole('tab', { name: 'Stock estimates', exact: true }).click()
  71  |   await page.getByRole('tab', { name: 'Build a scenario', exact: true }).click()
  72  |   expect(await page.evaluate(() => (window as any).getPlanningRequest(true))).toEqual(before)
  73  |   await expect(page.locator('#planAcknowledged')).not.toBeChecked()
  74  |   await expect(page.locator('#planExport')).toBeDisabled()
  75  |   const draftEvent = page.waitForEvent('download')
  76  |   await page.locator('[data-draft-save]').click()
  77  |   const draft = JSON.parse(await readFile((await (await draftEvent).path())!, 'utf8'))
  78  |   expect(draft.request).toEqual({ ...before, acknowledged: false })
  79  |   expect(draft.classification).toBe('unverified_scenario_assumptions')
  80  | })
  81  | 
  82  | test('advanced fields follow selected method and shared cap without deleting assumptions', async ({ page }) => {
  83  |   await setup(page)
  84  |   await page.getByRole('tab', { name: 'Build a scenario', exact: true }).click()
  85  |   await page.locator('#planAllocationMethod').selectOption('weighted')
  86  |   await expect(page.locator('#planWeights')).toBeVisible()
  87  |   await expect(page.locator('[data-plan-weighted]')).toBeVisible()
  88  |   await page.locator('#planWeights > summary').click()
  89  |   await page.locator('#planRevenueWeight').fill('100')
  90  |   await page.locator('#planAllocationMethod').selectOption('balanced')
  91  |   await expect(page.locator('#planWeights')).toBeHidden()
  92  |   await page.locator('#planAllocationMethod').selectOption('weighted')
  93  |   await expect(page.locator('#planRevenueWeight')).toHaveValue('100')
  94  |   await page.getByText('Optional shared purchase capacity', { exact: true }).click()
  95  |   await page.locator('#planPurchaseCapacity').fill('0')
  96  |   await expect(page.locator('[data-plan-shared-unit]').first()).toBeVisible()
  97  |   await page.locator('[data-plan-field="unit_label"]').fill('ampoules')
  98  |   await page.locator('#planPurchaseCapacity').fill('')
  99  |   await expect(page.locator('[data-plan-shared-unit]').first()).toBeHidden()
  100 |   await page.locator('#planPurchaseCapacity').fill('5')
  101 |   await expect(page.locator('[data-plan-field="unit_label"]')).toHaveValue('ampoules')
  102 |   await page.locator('#planningExampleInputs > summary').click()
  103 |   await page.locator('#chipScenarioNormal').click()
  104 |   await expect(page.locator('#planAcknowledged')).not.toBeChecked()
  105 | })
  106 | 
  107 | test('source failure stays explicit and page shortcuts open the right task', async ({ page }) => {
  108 |   await setup(page, false)
  109 |   await expect(page.locator('#stockPolicyStatus')).toContainText('unavailable')
  110 |   await expect(page.locator('#stockPolicyExport')).toBeDisabled()
  111 |   const menu = page.locator('#page-inventory .analytics-output-hub__menu')
  112 |   await menu.locator('> summary').click()
  113 |   await menu.getByRole('button', { name: 'Review entered assumptions', exact: true }).click()
  114 |   await expect(page.getByRole('tab', { name: 'Build a scenario', exact: true })).toHaveAttribute('aria-selected', 'true')
  115 |   await expect(page.locator('#planAssumptions')).toBeVisible()
  116 |   await expect(page.locator('#planAssumptions')).toBeFocused()
  117 |   await menu.locator('> summary').click()
  118 |   await menu.getByRole('button', { name: 'Review stock estimates', exact: true }).click()
  119 |   await expect(page.getByRole('tab', { name: 'Stock estimates', exact: true })).toHaveAttribute('aria-selected', 'true')
  120 |   await expect(page.locator('#stockPolicyStatus')).toContainText('unavailable')
  121 | })
  122 | 
  123 | test('real solver result survives task changes and an edited input clears it', async ({ page }) => {
  124 |   await setup(page)
  125 |   await page.getByRole('tab', { name: 'Build a scenario', exact: true }).click()
  126 |   for (const [field, value] of Object.entries({ demand: '4', stock: '0', reserve: '0', pack: '2', pack_cost: '1', max_packs: '2' })) {
  127 |     await page.locator(`[data-plan-field="${field}"]`).fill(value)
  128 |   }
  129 |   await page.locator('#planBudget').fill('100')
  130 |   await page.locator('#planAcknowledged').check()
  131 |   const request = await page.evaluate(() => (window as any).getPlanningRequest())
  132 |   const result = JSON.parse(execFileSync(process.execPath, ['--import', pathToFileURL(path.resolve('../backend/node_modules/tsx/dist/loader.mjs')).href, path.resolve('e2e/support/solve-planning.cjs')], {
  133 |     input: JSON.stringify({ body: request, shortlist }), encoding: 'utf8', cwd: path.resolve('..'),
  134 |   }))
  135 |   expect(result.status).toBe('scenario_allocation')
  136 |   expect(result.rows[0].purchase_packs).toBe(2)
  137 |   await page.evaluate(result => (window as any).setPlanningResult(result), result)
  138 |   await expect(page.locator('.plan-hero-grid')).toBeVisible()
  139 |   await expect(page.locator('#planExport')).toBeEnabled()
  140 |   const before = await page.locator('#planTakeaway').textContent()
  141 |   await page.getByRole('tab', { name: 'Stock estimates', exact: true }).click()
  142 |   await page.getByRole('tab', { name: 'Build a scenario', exact: true }).click()
  143 |   await expect(page.locator('#planTakeaway')).toHaveText(before!)
  144 |   await expect(page.locator('#planExport')).toBeEnabled()
  145 |   await page.locator('#planBudget').fill('50')
  146 |   await expect(page.locator('#planExport')).toBeDisabled()
  147 |   await expect(page.locator('.plan-hero-grid')).toBeHidden()
  148 |   await expect(page.locator('#planAcknowledged')).not.toBeChecked()
  149 | })
  150 | 
  151 | test('a solved scenario can record one review and an edited scenario clears the receipt', async ({ page }) => {
  152 |   await setup(page)
  153 |   await page.getByRole('tab', { name: 'Build a scenario', exact: true }).click()
  154 |   for (const [field, value] of Object.entries({ demand: '4', stock: '0', reserve: '0', pack: '2', pack_cost: '1', max_packs: '2' })) {
> 155 |     await page.locator(`[data-plan-field="${field}"]`).fill(value)
      |                                                        ^ Error: locator.fill: Test timeout of 30000ms exceeded.
  156 |   }
  157 |   await page.locator('#planBudget').fill('100')
  158 |   await page.locator('#planAcknowledged').check()
  159 |   const checksum = 'a'.repeat(64)
  160 |   const calls: unknown[] = []
  161 |   const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }
  162 |   await page.route('http://fixture.gateway/api/sales/planning-solve', async route => {
  163 |     if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
  164 |     const body = route.request().postDataJSON()
  165 |     const result = JSON.parse(execFileSync(process.execPath, [
  166 |       '--import', pathToFileURL(path.resolve('../backend/node_modules/tsx/dist/loader.mjs')).href, path.resolve('e2e/support/solve-planning.cjs'),
  167 |     ], { input: JSON.stringify({ body, shortlist }), encoding: 'utf8', cwd: path.resolve('..') }))
  168 |     return route.fulfill({ headers: cors, json: { ...result, decision_receipt: { token: 'fixture-receipt', scenario_checksum: checksum } } })
  169 |   })
  170 |   await page.route('http://fixture.gateway/api/planning/decisions', async route => {
  171 |     if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
  172 |     calls.push(route.request().postDataJSON())
  173 |     if (calls.length === 1) return route.fulfill({ status: 503, headers: cors, json: { error: 'Decision store unavailable' } })
  174 |     return route.fulfill({ headers: cors, json: { id: 'fixture-id', scenario_checksum: checksum, decision: 'deferred' } })
  175 |   })
  176 |   await expect(page.locator('#planDecisionPanel')).toBeHidden()
  177 |   await page.locator('#planSolve').click()
  178 |   await page.locator('#planDecisionPanel > summary').click()
  179 |   await page.getByLabel('Decision', { exact: true }).selectOption('deferred')
  180 |   await page.getByLabel('Review note (optional)').fill('Verify stock counts')
  181 |   const save = page.getByRole('button', { name: 'Save decision' })
  182 |   await save.click()
  183 |   await expect(page.locator('#planDecisionStatus')).toHaveText('Decision store unavailable')
  184 |   await save.click()
  185 |   await expect(page.locator('#planDecisionStatus')).toHaveText('Decision recorded.')
  186 |   await expect(save).toBeDisabled()
  187 |   expect(calls).toEqual(Array(2).fill({ receipt: 'fixture-receipt', decision: 'deferred', note: 'Verify stock counts' }))
  188 |   await page.locator('#planBudget').fill('50')
  189 |   await expect(page.locator('#planDecisionPanel')).toBeHidden()
  190 |   await expect(page.locator('#planDecisionStatus')).toBeEmpty()
  191 | })
  192 | 
  193 | test('trade-price stock cost, tiered unit references and surge-to-scenario preset work while keeping inputs unacknowledged', async ({ page }) => {
  194 |   const enrichedStock = {
  195 |     ...stock,
  196 |     families: [{
  197 |       ...stock.families[0],
  198 |       cost_share: 0.3577, cost_basis: 'recorded_family_tp',
  199 |       safety_stock_cost_php: 71.54, order_up_to_cost_php: 429.24,
  200 |       unit_reference: {
  201 |         tier: 'confirmed_scope', badge: 'Confirmed scope (HOSPITAL)',
  202 |         presentation: '1 ampoule/box (confirmed HOSPITAL scope, ₱620 modal CP)',
  203 |         reference_price_php: 620, units_per_pack: 1, implied_order_up_to_units: 2,
  204 |       },
  205 |     }],
  206 |     totals: { ...stock.totals, safety_stock_cost_php: 71.54, order_up_to_cost_php: 429.24 },
  207 |     unit_cost_reference: {
  208 |       sha256: 'b'.repeat(64),
  209 |       product_references: {
  210 |         'SYNTHETIC ITEM': {
  211 |           monthly_recorded_qty: 20, observed_months_12m: 12, median_tp_php: 85.5, median_cp_php: 120,
  212 |           assumed_units_per_pack: 10, assumed_pack_cost_php: 855, assumed_unit_label: 'ampules',
  213 |           reference_basis: '2026 Price List (Box of 10s) + recorded TP',
  214 |         },
  215 |       },
  216 |     },
  217 |   }
  218 |   const surgeFixture = {
  219 |     preparedness_window_months: [6, 7, 8, 9, 10, 11], surge_index_rule: 1.2, uplifts: [20, 40, 60], cover_months: 1,
  220 |     calendar: [{ disease: 'Leptospirosis', geography: 'Territory', seasonal_index: Array(12).fill(1.3), surge_months: [8, 9], total_cases_2021_2025: 6000, pandemic_flag: false }],
  221 |     weather: { cyclones_entering_par_by_month: Array(12).fill(2), cyclones_total: 24, rainfall_mm_mean_by_month: Array(12).fill(200), wet_months: [7, 8, 9], rainfall_stations: 'Tayabas' },
  222 |     alerts: [], alert_note: 'Retrospective note.',
  223 |     scenarios: [{ category: 'ANTIBACTERIAL', diseases: ['Leptospirosis'], surge_months: [8, 9], months_used: 10, mean_routine_php: 100000, extra_stock_php: { '20': 20000, '40': 40000, '60': 60000 } }],
  224 |     source: { payload_sha256: 'c'.repeat(64), dataset_id: 'synthetic-dataset' },
  225 |   }
  226 |   await mountDashboardHarness(page, { '/api/sales/prescriptive-policy': enrichedStock, '/api/sales/surge-preparedness': surgeFixture })
  227 |   await page.locator('[data-dashboard-page="inventory"]').click()
  228 |   await page.evaluate(data => (window as any).setPlanningData(data), shortlist)
  229 | 
  230 |   await expect(page.locator('#stockPolicyHero .policy-cost-summary')).toContainText('₱429 at recorded trade price')
  231 |   await page.locator('#stockPolicyFamilyDetails > summary').click()
  232 |   await expect(page.locator('#stockPolicyTable thead')).toContainText('Est. stock cost (TP)')
  233 |   await expect(page.locator('#stockPolicyTable thead')).toContainText('Pack / unit reference')
  234 |   await expect(page.locator('#stockPolicyTable tbody')).toContainText('~2 · Confirmed scope (HOSPITAL)')
  235 | 
  236 |   const csvDownload = page.waitForEvent('download')
  237 |   await page.locator('#stockPolicyExport').click()
  238 |   const csvText = await readFile((await (await csvDownload).path())!, 'utf8')
  239 |   expect(csvText).toContain('order_up_to_cost_php')
  240 |   expect(csvText).toContain('429.24,71.54,0.3577,recorded_family_tp,confirmed_scope')
  241 | 
  242 |   await expect(page.locator('#surgePrepApplyScenario')).toBeEnabled()
  243 |   await page.locator('#surgePrepApplyScenario').click()
  244 |   await expect(page.getByRole('tab', { name: 'Build a scenario', exact: true })).toHaveAttribute('aria-selected', 'true')
  245 |   await expect(page.locator('[data-plan-field="demand"]')).toHaveValue('84')
  246 |   await expect(page.locator('[data-plan-field="pack"]')).toHaveValue('10')
  247 |   await expect(page.locator('[data-plan-field="pack_cost"]')).toHaveValue('855.00')
  248 |   await expect(page.locator('#planPresetNote')).toContainText('+40% seasonal buffer')
  249 |   await expect(page.locator('#planPresetNote')).toContainText('not audited demand, stock or supplier quotes')
  250 |   await expect(page.locator('#planAcknowledged')).not.toBeChecked()
  251 | })
  252 | 
```