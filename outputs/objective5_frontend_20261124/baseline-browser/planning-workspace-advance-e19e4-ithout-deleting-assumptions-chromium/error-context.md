# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: planning-workspace.spec.ts >> advanced fields follow selected method and shared cap without deleting assumptions
- Location: e2e\planning-workspace.spec.ts:82:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('[data-plan-weighted]')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('[data-plan-weighted]')

```

```yaml
- complementary:
  - img "MedShield logo"
  - text: MedShield Pharma Corp.
  - navigation "Main navigation":
    - group "Overview":
      - button "Overview"
    - group "Sales":
      - text: Sales
      - button "Sales Analysis"
      - button "Product Sales"
      - button "Sales by Area"
    - group "Planning":
      - text: Planning
      - button "Sales Forecasts"
      - button "Inventory Planning"
    - group "Data & checks":
      - text: Data & checks
      - button "Data Sources"
      - button "Sales Records"
      - link "Itemized Sales Preview":
        - /url: /itemized-preview
      - button "Weather Data Checks"
  - group "Signed-in MedShield account": Workspace access Fixture fixture@example.test
  - button "Open help": Help
  - button "Sign out"
- main:
  - button "Collapse navigation" [expanded]:
    - img
  - heading "Prescriptive Planning" [level=1]
  - text: Priority products, constrained allocation and scenario review Candidate data · 2017–2026 · Approval pending
  - group: Source details
  - region "Review stock estimates or build a scenario":
    - paragraph: Planning
    - heading "Review stock estimates or build a scenario" [level=2]
    - group: Exports and links
    - group:
      - text: Scenario Derived
      - strong: "Scenario assumptions:"
      - text: Stock estimates are in pesos, not packs. Check scenario stock, lead time, costs and expiry. This is not an approved purchase. Help
  - heading "Next quarter at a glance" [level=2]
  - paragraph: Based on past sales records. These are planning guides, not purchase approvals.
  - article "1. Orders coming":
    - heading "1. Orders coming" [level=3]
    - paragraph: How busy will we be?
    - paragraph: Unavailable right now. No substitute figure is shown.
  - article "2. Money to have ready":
    - heading "2. Money to have ready" [level=3]
    - paragraph: How much cash or credit should we prepare?
    - paragraph: "Regular sales range: Unavailable right now. No substitute figure is shown."
    - paragraph: "Government big-order range: Unavailable right now. No substitute figure is shown."
    - paragraph: "Ranges, not exact amounts: big orders make peso sales hard to predict."
  - article "3. When to prepare":
    - heading "3. When to prepare" [level=3]
    - paragraph: Which months need extra attention?
    - paragraph: Unavailable right now. No substitute figure is shown.
  - heading "How ready do you want to be for big orders?" [level=2]
  - article "4. Big-order readiness":
    - heading "4. Big-order readiness" [level=3]
    - paragraph: Being ready more often means more money sitting idle. You choose.
    - paragraph: Unavailable right now. No substitute figure is shown.
  - heading "What to stock" [level=2]
  - article "5. Products to watch":
    - heading "5. Products to watch" [level=3]
    - paragraph: What should we have on hand first?
    - paragraph: "A list of product families likely to sell next month, ranked from past sales (it passed its test: right far more often than chance)."
    - paragraph:
      - link "Open Medicine watchlist below":
        - /url: "#"
    - paragraph: Shows past months only; confirm current stock before buying.
  - article "6. New products":
    - heading "6. New products" [level=3]
    - paragraph: Should we keep stocking a new item?
    - paragraph: Unavailable right now. No substitute figure is shown.
  - heading "What would make this better" [level=2]
  - article "7. The one thing to ask the client for":
    - heading "7. The one thing to ask the client for" [level=3]
    - paragraph: What information would improve planning the most?
    - paragraph: Record big orders when they are issued
    - paragraph:
      - text: For each tender or purchase order, write down the
      - strong: expected amount
      - text: and
      - strong: delivery month
      - text: .
    - paragraph:
      - text: Past records show this would cut the money forecast error from about
      - strong: 50% to about 21%
      - text: . Knowing only the month barely helps (about 46%).
    - paragraph: From the pipeline-value study (23 Nov 2026), a best-case estimate on past months.
  - tablist "Planning task":
    - tab "Stock estimates"
    - tab "Build a scenario" [selected]
  - tabpanel "Build a scenario":
    - heading "Purchase allocation scenario" [level=2]:
      - img
      - text: Purchase allocation scenario
    - text: Enter demand, stock, packaging and supplier costs.
    - button "Export scenario CSV" [disabled]:
      - img
      - text: Export scenario CSV
    - region "Planning finding and evidence quality":
      - paragraph: Inputs changed. Calculate the scenario again to refresh allocations.
      - paragraph: Historical shortlist unavailable · scenario has no source evidence.
    - paragraph: Scenario only · Entered assumptions · No purchase is executed.
    - group: Try example inputs
    - text: Buyer Cluster
    - combobox "Buyer Cluster":
      - option "All" [selected]
      - option "Unknown"
      - option "Government"
      - option "Private"
      - option "Internal"
    - text: Territory Scope
    - combobox "Territory Scope":
      - option "All within selected cluster"
      - option "Quezon" [selected]
    - text: Planning Horizon
    - combobox "Planning Horizon":
      - option "1 month"
      - option "3 months" [selected]
      - option "6 months"
      - option "12 months"
    - text: Purchase Budget Cap (₱)
    - spinbutton "Purchase Budget Cap (₱)": "20000000"
    - text: Minimum Fulfillment Target (%)
    - spinbutton "Minimum Fulfillment Target (%)": "0"
    - text: Allocation method
    - combobox "Allocation method":
      - option "Balance fulfillment (greedy)"
      - option "Weighted priority (integer packs)" [selected]
    - group: Optional shared purchase capacity
    - group: Weights for weighted allocation
    - status: Shortlist unavailable from Databricks Gold; no demonstration products were substituted.
    - paragraph
    - group: Historical sales contribution
    - heading "Review scenario inputs" [level=3]
    - region "Scenario input table, scroll horizontally for all fields":
      - table "Product evidence and required scenario inputs"
    - group: Dated stock, receipt and demand timeline review
    - region "Planning draft files":
      - button "Save input draft"
      - button "Load input draft"
      - paragraph: Save incomplete inputs for later. Loading needs the same source and shortlist; it clears calculated results and your review acknowledgment.
      - status
    - checkbox "I reviewed these inputs as scenario assumptions. MedShield has not verified the demand, inventory or supplier values."
    - text: I reviewed these inputs as scenario assumptions. MedShield has not verified the demand, inventory or supplier values.
    - button "Calculate scenario" [disabled]:
      - img
      - text: Calculate scenario
    - status: Inputs changed. Calculate the scenario again to refresh allocations.
    - paragraph
    - status
    - paragraph
    - status
    - status
    - group: Scenario assumptions, allocation method and source
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { readFile } from 'node:fs/promises'
  3   | import { execFileSync } from 'node:child_process'
  4   | import path from 'node:path'
  5   | import { pathToFileURL } from 'node:url'
  6   | import { mountDashboardHarness } from './helpers/dashboard-harness'
  7   | 
  8   | const shortlist = {
  9   |   source: { checksum: 'synthetic-workspace', file: 'Synthetic fixture', excluded: {} },
  10  |   scope: { sector: 'Unknown', territory: 'Quezon' },
  11  |   products: [{ product: 'SYNTHETIC ITEM', revenue: 1000, quantity: 100, observed_months: 12, revenue_share_pct: 100 }],
  12  |   territories: ['Quezon'], period_start: '2025-01', period_end: '2025-12', months_stale: 0,
  13  |   eligible_products: 1, excluded_nonpositive_products: 0, shortlist_share_pct: 100,
  14  | }
  15  | const stock = {
  16  |   origin_period: '2026-09', class_year: 2025, lead_days: 14,
  17  |   families: [{ family: 'SYNTHETIC FAMILY', xyz_class: 'X', service_target: .95, monthly_demand_php: 1000, safety_stock_php: 200, order_up_to_php: 1200, months_of_cover: 1.2 }],
  18  |   totals: { families: 1, monthly_demand_php: 1000, safety_stock_php: 200, order_up_to_php: 1200 },
  19  |   backtest: { first_origin: '2024-01', last_origin: '2025-12', family_months: 24, cycle_service: .95, fill_rate: .98, pooled_target: .95, by_class: {}, uniform_rule: null },
  20  |   mapping: { sha256: 'a'.repeat(64) },
  21  | }
  22  | async function setup(page: Page, available = true) {
  23  |   await mountDashboardHarness(page, available ? { '/api/sales/prescriptive-policy': stock } : {})
  24  |   await page.locator('[data-dashboard-page="inventory"]').click()
  25  |   await page.evaluate(data => (window as any).setPlanningData(data), shortlist)
  26  | }
  27  | 
  28  | for (const width of [1440, 824, 390]) test(`Planning shows one task with visible limits and fits at ${width}px`, async ({ page }, info) => {
  29  |   await setup(page)
  30  |   await page.setViewportSize({ width, height: 900 })
  31  |   const estimates = page.getByRole('tab', { name: 'Stock estimates', exact: true })
  32  |   const scenario = page.getByRole('tab', { name: 'Build a scenario', exact: true })
  33  |   await expect(estimates).toHaveAttribute('aria-selected', 'true')
  34  |   await expect(page.locator('#stockPolicy')).toBeVisible()
  35  |   await expect(page.locator('[data-planning]')).toBeHidden()
  36  |   await expect(page.locator('#page-inventory > .analytics-output-hub dd')).toHaveCount(0)
  37  |   await expect(page.locator('#page-inventory .analytics-reading-guide__limit')).toBeVisible()
  38  |   await expect(page.locator('#page-inventory .analytics-reading-guide__limit')).toContainText('pesos, not packs')
  39  |   await page.screenshot({ path: info.outputPath(`stock-estimates-${width}.png`), fullPage: true, animations: 'disabled' })
  40  |   await estimates.focus()
  41  |   await estimates.press('ArrowRight')
  42  |   await expect(scenario).toBeFocused()
  43  |   await expect(scenario).toHaveAttribute('aria-selected', 'true')
  44  |   await expect(page.locator('[data-planning]')).toBeVisible()
  45  |   await expect(page.locator('#stockPolicy')).toBeHidden()
  46  |   await expect(page.locator('#planTakeaway')).toBeVisible()
  47  |   await expect(page.locator('#planScope')).toBeVisible()
  48  |   await expect(page.locator('#planningExampleInputs')).not.toHaveAttribute('open', '')
  49  |   await expect(page.locator('.plan-hero-grid')).toBeHidden()
  50  |   await expect(page.locator('#planWeights')).toBeHidden()
  51  |   await expect(page.locator('[data-plan-shared-unit]').first()).toBeHidden()
  52  |   expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  53  |   await page.screenshot({ path: info.outputPath(`scenario-${width}.png`), fullPage: true, animations: 'disabled' })
  54  |   await scenario.press('Home')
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
> 87  |   await expect(page.locator('[data-plan-weighted]')).toBeVisible()
      |                                                      ^ Error: expect(locator).toBeVisible() failed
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
  155 |     await page.locator(`[data-plan-field="${field}"]`).fill(value)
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
```