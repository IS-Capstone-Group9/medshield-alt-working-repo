# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: planning-guidance.spec.ts >> real scenario comparison, CSV, edits, infeasibility and source recovery form one usable flow
- Location: e2e\planning-guidance.spec.ts:78:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('tab', { name: 'Build a scenario', exact: true })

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
      - button "Close navigation" [ref=e12]
    - navigation "Main navigation" [ref=e15]:
      - group "Overview" [ref=e16]:
        - button "Overview" [ref=e17] [cursor=pointer]
      - group "Sales" [ref=e24]:
        - button "Sales Analysis" [ref=e26] [cursor=pointer]
        - button "Product Sales" [ref=e31] [cursor=pointer]
        - button "Sales by Area" [ref=e36] [cursor=pointer]
      - group "Planning" [ref=e41]:
        - button "Sales Forecasts" [ref=e43] [cursor=pointer]
        - button "Inventory Planning" [ref=e48] [cursor=pointer]
      - group "Data & checks" [ref=e54]:
        - button "Data Sources" [ref=e56] [cursor=pointer]
        - button "Sales Records" [ref=e62] [cursor=pointer]
        - link "Itemized Sales Preview" [ref=e67] [cursor=pointer]:
          - /url: /itemized-preview
        - button "Weather Data Checks" [ref=e72] [cursor=pointer]
    - generic [ref=e76]:
      - group "Signed-in MedShield account" [ref=e78]:
        - generic [ref=e79]: MS
        - generic [ref=e80]:
          - generic [ref=e81]: Workspace access
          - generic [ref=e82]: Fixture
          - generic [ref=e83]: fixture@example.test
      - generic [ref=e86]:
        - button "Open help" [ref=e87] [cursor=pointer]:
          - generic [ref=e91]: Help
        - button "Sign out" [ref=e92] [cursor=pointer]
  - main [ref=e97]:
    - generic [ref=e99]:
      - button "Open navigation" [ref=e100] [cursor=pointer]
      - generic [ref=e102]:
        - heading "Inventory Planning" [active] [level=1] [ref=e103]
        - generic [ref=e104]: Stock review, medicine watchlist and seasonal plans
    - generic [ref=e105]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e106]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e107]:
        - generic "Source details" [ref=e108]
    - generic [ref=e109]:
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
      - generic [ref=e110]:
        - region [ref=e111]:
          - generic [ref=e112]:
            - generic [ref=e113]:
              - paragraph [ref=e114]: Planning
              - heading "Review stock estimates or build a scenario" [level=2] [ref=e115]
            - group [ref=e117]:
              - generic "Exports and links" [ref=e118] [cursor=pointer]
          - group [ref=e119]:
            - 'generic "Scenario Derived Planning limits: Stock estimates are in pesos, not packs. Check stock, delivery times, costs and expiry before buying. Help" [ref=e120] [cursor=pointer]':
              - generic [ref=e121]:
                - generic [ref=e122]: Scenario
                - generic [ref=e123]: Derived
              - generic [ref=e124]:
                - strong [ref=e125]: "Planning limits:"
                - text: Stock estimates are in pesos, not packs. Check stock, delivery times, costs and expiry before buying.
              - generic [ref=e126]: Help
        - tablist "Planning task" [ref=e127]:
          - tab "Stock review" [selected] [ref=e128]
          - tab "Medicine watchlist" [ref=e129]
          - tab "Seasonal plan" [ref=e130]
          - tab "Growth scenario" [ref=e131]
        - generic [ref=e132]:
          - heading "Next quarter at a glance" [level=2] [ref=e133]
          - paragraph [ref=e134]: Based on past sales records. These are planning guides, not purchase approvals.
          - generic [ref=e135]:
            - article [ref=e136]:
              - heading "1. Orders coming" [level=3] [ref=e137]
              - paragraph [ref=e138]: How busy will we be?
              - paragraph [ref=e140]: Unavailable right now. No substitute figure is shown.
            - article [ref=e141]:
              - heading "2. Money to have ready" [level=3] [ref=e142]
              - paragraph [ref=e143]: How much cash or credit should we prepare?
              - generic [ref=e144]:
                - paragraph [ref=e145]: "Regular sales range: Unavailable right now. No substitute figure is shown."
                - paragraph [ref=e146]: "Government big-order range: Unavailable right now. No substitute figure is shown."
                - paragraph [ref=e147]: "Ranges, not exact amounts: big orders make peso sales hard to predict."
            - article [ref=e148]:
              - heading "3. When to prepare" [level=3] [ref=e149]
              - paragraph [ref=e150]: Which months need extra attention?
              - paragraph [ref=e152]: Unavailable right now. No substitute figure is shown.
          - heading "What to stock" [level=2] [ref=e153]
          - generic [ref=e154]:
            - article [ref=e155]:
              - heading "4. Products to watch" [level=3] [ref=e156]
              - paragraph [ref=e157]: What should we have on hand first?
              - generic [ref=e158]:
                - paragraph [ref=e159]: "A list of product families likely to sell next month, ranked from past sales (it passed its test: right far more often than chance)."
                - paragraph [ref=e160]:
                  - link "Open Medicine watchlist below" [ref=e161] [cursor=pointer]:
                    - /url: "#"
                - paragraph [ref=e162]: Shows past months only; confirm current stock before buying.
            - article [ref=e163]:
              - heading "5. New products" [level=3] [ref=e164]
              - paragraph [ref=e165]: Should we keep stocking a new item?
              - paragraph [ref=e167]: Unavailable right now. No substitute figure is shown.
          - heading "What would make this better" [level=2] [ref=e168]
          - article [ref=e170]:
            - heading "6. The one thing to ask the client for" [level=3] [ref=e171]
            - paragraph [ref=e172]: What information would improve planning the most?
            - generic [ref=e173]:
              - paragraph [ref=e174]: Record big orders when they are issued
              - paragraph [ref=e175]:
                - text: For each tender or purchase order, write down the
                - strong [ref=e176]: expected amount
                - text: and
                - strong [ref=e177]: delivery month
                - text: .
              - paragraph [ref=e178]:
                - text: Past records show this would cut the money forecast error from about
                - strong [ref=e179]: 50% to about 21%
                - text: . Knowing only the month barely helps (about 46%).
              - paragraph [ref=e180]: From the pipeline-value study (23 Nov 2026), a best-case estimate on past months.
        - tabpanel "Stock review" [ref=e181]:
          - generic [ref=e182]:
            - generic [ref=e183]:
              - heading "Estimated stock value" [level=2] [ref=e184]
              - paragraph [ref=e185]: Review estimates from past sales. Amounts are in pesos; pack and unit references have their own review status.
              - generic [ref=e186]: Draft estimate
            - status [ref=e187]: Recommended stock levels unavailable (the family mapping or Gold sales could not be verified). No substitute values were used.
            - generic [ref=e188]:
              - generic [ref=e189]:
                - text: Assumed supplier delivery time
                - combobox "Assumed supplier delivery time" [ref=e190] [cursor=pointer]:
                  - option "7 days"
                  - option "14 days" [selected]
                  - option "30 days"
              - button "Export CSV" [disabled] [ref=e191]
```

# Test source

```ts
  1   | import {test, expect, type Page} from '@playwright/test'
  2   | import {execFileSync} from 'node:child_process'
  3   | import {readFile} from 'node:fs/promises'
  4   | import path from 'node:path'
  5   | import {pathToFileURL} from 'node:url'
  6   | import {mountDashboardHarness} from './helpers/dashboard-harness'
  7   | import {parseCsvRecords} from '../lib/utils/csv-parser'
  8   | 
  9   | // Invented transport inputs; calculation uses the actual TypeScript gateway solver.
  10  | const shortlist = {source: {checksum: 'guidance-fixture', file: 'Synthetic planning fixture', excluded: {}}, scope: {sector: 'All', territory: 'all'},
  11  |   products: [{product: 'SYNTHETIC ITEM', revenue: 1000, quantity: 100, observed_months: 12, revenue_share_pct: 100}],
  12  |   territories: ['Quezon'], period_start: '2025-01', period_end: '2025-12', months_stale: 0, eligible_products: 1, excluded_nonpositive_products: 0, shortlist_share_pct: 100}
  13  | async function setup(page: Page, width = 1440) {
  14  |   await page.setViewportSize({width, height: 900})
  15  |   await mountDashboardHarness(page, {'/api/sales/planning-shortlist': shortlist})
  16  |   if (width <= 1024) await page.getByRole('button', {name: 'Open navigation', exact: true}).click()
  17  |   await page.locator('[data-dashboard-page="inventory"]').click()
  18  |   await expect(page.locator('#planInputs tbody tr')).toHaveCount(1)
  19  | }
  20  | async function fillRequired(page: Page, overrides: Record<string, string> = {}) {
  21  |   for (const [field, value] of Object.entries({demand: '4', stock: '0', reserve: '0', pack: '2', pack_cost: '1', max_packs: '2', ...overrides})) {
  22  |     await page.locator(`[data-plan-field="${field}"]`).fill(value)
  23  |   }
  24  |   await page.locator('#planBudget').fill('100')
  25  | }
  26  | async function solverRoute(page: Page, calls: unknown[]) {
  27  |   const headers = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS'}
  28  |   await page.route('http://fixture.gateway/api/sales/planning-solve', async route => {
  29  |     if (route.request().method() === 'OPTIONS') return route.fulfill({status: 204, headers})
  30  |     const body = route.request().postDataJSON(); calls.push(body)
  31  |     const result = JSON.parse(execFileSync(process.execPath, ['--import', pathToFileURL(path.resolve('../backend/node_modules/tsx/dist/loader.mjs')).href, path.resolve('e2e/support/solve-planning.cjs')],
  32  |       {input: JSON.stringify({body, shortlist}), encoding: 'utf8', cwd: path.resolve('..')}))
  33  |     return route.fulfill({headers, json: result})
  34  |   })
  35  | }
  36  | for (const width of [320, 390, 1440]) test(`Planning starts with a clear task and keeps scenarios focused at ${width}px`, async ({page}, info) => {
  37  |   await setup(page, width)
  38  |   const tabs = page.locator('.planning-task-tabs')
  39  |   await expect(tabs).toBeVisible()
  40  |   const positions = await page.evaluate(() => ({tabs: document.querySelector('.planning-task-tabs')!.getBoundingClientRect().top, summary: document.querySelector('#planningSummary')!.getBoundingClientRect().top}))
  41  |   expect(positions.tabs).toBeLessThan(positions.summary)
  42  |   await page.getByRole('tab', {name: 'Build a scenario', exact: true}).click()
  43  |   await expect(page.locator('#planningSummary')).toBeHidden()
  44  |   await expect(page.locator('#planningSteps li')).toHaveCount(3)
  45  |   await expect(page.locator('#planningInputHelp')).toContainText('a blank is unknown')
  46  |   await expect(page.locator('#planningInputHelp')).toContainText('editable example')
  47  |   await expect(page.locator('#planningNextStep')).toContainText('Export becomes available after a valid result')
  48  |   await expect(page.locator('#planSolve')).toBeEnabled()
  49  |   await expect(page.locator('#planExport')).toBeDisabled()
  50  |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  51  |   await page.screenshot({path: info.outputPath(`planning-scenario-${width}.png`), fullPage: true, animations: 'disabled'})
  52  |   await page.getByRole('tab', {name: 'Stock estimates', exact: true}).click()
  53  |   await expect(page.locator('#planningSummary')).toBeVisible()
  54  |   await expect(page.locator('#planningStockPurpose')).toContainText('Amount')
  55  | })
  56  | for (const width of [390, 1440]) test(`missing inputs link to fields and explicit zeros reach the gateway at ${width}px`, async ({page}) => {
  57  |   await setup(page, width)
  58  |   const calls: unknown[] = []; await solverRoute(page, calls)
  59  |   await page.getByRole('tab', {name: 'Build a scenario', exact: true}).click()
  60  |   await page.locator('#planSolve').press('Enter')
  61  |   await expect(page.locator('#planningInputErrors')).toBeVisible()
  62  |   await expect(page.locator('[data-plan-field="demand"]')).toBeFocused()
  63  |   await expect(page.locator('[data-plan-field="demand"]')).toHaveAttribute('aria-invalid', 'true')
  64  |   await expect(page.locator('#planAcknowledged')).toHaveAttribute('aria-invalid', 'true')
  65  |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  66  |   expect(calls).toHaveLength(0)
  67  |   await page.locator('#planningInputErrors button').last().click()
  68  |   await expect(page.locator('#planAcknowledged')).toBeFocused()
  69  |   await fillRequired(page, {max_packs: '0'})
  70  |   await expect(page.locator('#planningInputErrors')).toBeHidden()
  71  |   await expect(page.locator('[data-plan-field="demand"]')).not.toHaveAttribute('aria-invalid', 'true')
  72  |   await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  73  |   await expect(page.locator('#planExport')).toBeEnabled()
  74  |   expect(calls).toHaveLength(1)
  75  |   expect(calls[0]).toMatchObject({budget: '100', acknowledged: true, items: [{stock: '0', reserve: '0', max_packs: '0'}]})
  76  |   await expect(page.locator('#kpiPlanSolvedSpend')).toContainText('₱0')
  77  | })
  78  | test('real scenario comparison, CSV, edits, infeasibility and source recovery form one usable flow', async ({page}, info) => {
  79  |   await setup(page, 390)
  80  |   const calls: unknown[] = []; await solverRoute(page, calls)
> 81  |   await page.getByRole('tab', {name: 'Build a scenario', exact: true}).click()
      |                                                                        ^ Error: locator.click: Test timeout of 30000ms exceeded.
  82  |   await fillRequired(page); await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  83  |   await expect(page.locator('#planExport')).toBeEnabled()
  84  |   await expect(page.locator('#planBaselineSummary')).toContainText('from 0% to 100% (+100 percentage points)')
  85  |   const download = page.waitForEvent('download'); await page.locator('#planExport').click()
  86  |   const csvPath = info.outputPath('synthetic-planning-scenario.csv')
  87  |   await (await download).saveAs(csvPath)
  88  |   const rows = parseCsvRecords(await readFile(csvPath, 'utf8'))
  89  |   const exported = Object.fromEntries(rows[0].map((name, index) => [name, rows[1][index]]))
  90  |   expect(exported.buy_packs).toBe('2'); expect(exported.fulfilled).toBe('4'); expect(exported.spend_pesos).toBe('2')
  91  |   await page.locator('[data-plan-field="demand"]').fill('6')
  92  |   await expect(page.locator('#planExport')).toBeDisabled(); await expect(page.locator('#planBaselineSummary')).toBeEmpty()
  93  |   await expect(page.locator('#planAcknowledged')).not.toBeChecked()
  94  |   await page.locator('#planMinimum').fill('100'); await page.locator('[data-plan-field="max_packs"]').fill('0')
  95  |   await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  96  |   await expect(page.locator('#planResultStatus')).toContainText('supplier limit cannot meet minimum fulfillment')
  97  |   await expect(page.locator('#planExport')).toBeDisabled()
  98  |   const sourceUrl = 'http://fixture.gateway/api/sales/planning-shortlist**'
  99  |   await page.route(sourceUrl, route => route.fulfill({status: 503, headers: {'Access-Control-Allow-Origin': '*'}, json: {error: 'Synthetic source failure'}}))
  100 |   await page.evaluate(() => window.dispatchEvent(new CustomEvent('medshield:planning-change')))
  101 |   await expect(page.locator('#planningReloadSource')).toBeVisible()
  102 |   await expect(page.locator('#planInputs')).toBeEmpty(); await expect(page.locator('#planSolve')).toBeDisabled()
  103 |   await page.route(sourceUrl, route => route.fulfill({headers: {'Access-Control-Allow-Origin': '*'}, json: shortlist}))
  104 |   await page.locator('#planningReloadSource').click()
  105 |   await expect(page.locator('#planInputs tbody tr')).toHaveCount(1)
  106 |   await expect(page.locator('#planningReloadSource')).toBeHidden()
  107 |   await expect(page.locator('[data-plan-field="demand"]')).toHaveValue('')
  108 |   await expect(page.locator('#planExport')).toBeDisabled()
  109 | })
  110 | test('weighted and shared-cap mistakes open the affected field without replacing assumptions', async ({page}) => {
  111 |   await setup(page)
  112 |   await page.getByRole('tab', {name: 'Build a scenario', exact: true}).click()
  113 |   await fillRequired(page, {stock: '2', reserve: '3'})
  114 |   await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  115 |   await expect(page.locator('[data-plan-field="reserve"]')).toBeFocused()
  116 |   await expect(page.locator('#planningInputErrors')).toContainText('Reserve cannot be more than usable stock')
  117 |   await page.locator('[data-plan-field="reserve"]').fill('0')
  118 |   await page.locator('#planAllocationMethod').selectOption('weighted')
  119 |   await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  120 |   await expect(page.locator('#planRevenueWeight')).toBeFocused()
  121 |   await expect(page.locator('#planWeights')).toHaveAttribute('open', '')
  122 |   for (const [id, value] of [['planRevenueWeight', '90'], ['planGrowthWeight', '0'], ['planOutbreakWeight', '0']]) await page.locator('#' + id).fill(value)
  123 |   await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  124 |   await expect(page.locator('#planningInputErrors')).toContainText('add to 100%')
  125 |   await expect(page.locator('[data-plan-field="demand"]')).toHaveValue('4')
  126 |   await page.locator('#planAllocationMethod').selectOption('balanced')
  127 |   await page.getByText('Optional shared purchase capacity', {exact: true}).click()
  128 |   await page.locator('#planPurchaseCapacity').fill('-1')
  129 |   await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  130 |   await expect(page.locator('#planPurchaseCapacity')).toBeFocused()
  131 |   await page.locator('#planPurchaseCapacity').fill('0')
  132 |   await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  133 |   await expect(page.locator('#planCapacityUnit')).toBeFocused()
  134 |   await page.locator('#planCapacityUnit').fill('ampoules')
  135 |   await page.locator('[data-plan-field="unit_label"]').fill('boxes')
  136 |   await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  137 |   await expect(page.locator('[data-plan-field="unit_label"]')).toBeFocused()
  138 |   await expect(page.locator('#planningInputErrors')).toContainText('same unit label')
  139 |   await expect(page.locator('#planPurchaseCapacity')).toHaveValue('0')
  140 |   await expect(page.locator('#planExport')).toBeDisabled()
  141 | })
  142 | 
  143 | test('source refresh clears field errors tied to the previous product list', async ({page}) => {
  144 |   await setup(page)
  145 |   await page.getByRole('tab', {name: 'Build a scenario', exact: true}).click()
  146 |   await page.locator('#planSolve').click()
  147 |   await expect(page.locator('#planningInputErrors')).toBeVisible()
  148 |   await page.route('http://fixture.gateway/api/sales/planning-shortlist**', route => route.fulfill({status: 503, headers: {'Access-Control-Allow-Origin': '*'}, json: {error: 'Synthetic outage'}}))
  149 |   await page.evaluate(() => window.dispatchEvent(new CustomEvent('medshield:planning-change')))
  150 |   await expect(page.locator('#planningReloadSource')).toBeVisible()
  151 |   await expect(page.locator('#planningInputErrors')).toBeHidden()
  152 |   await expect(page.locator('#planAcknowledged')).not.toHaveAttribute('aria-invalid', 'true')
  153 |   await expect(page.locator('#planExport')).toBeDisabled()
  154 | })
  155 | 
  156 | test('moving to another module retains the selected Planning task and calculated scenario', async ({page}) => {
  157 |   await setup(page)
  158 |   const calls: unknown[] = []; await solverRoute(page, calls)
  159 |   await page.getByRole('tab', {name: 'Build a scenario', exact: true}).click()
  160 |   await fillRequired(page); await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  161 |   await expect(page.locator('#planExport')).toBeEnabled()
  162 |   await page.locator('[data-dashboard-page="products"]').click()
  163 |   await page.locator('[data-dashboard-page="inventory"]').click()
  164 |   await expect(page.getByRole('tab', {name: 'Build a scenario', exact: true})).toHaveAttribute('aria-selected', 'true')
  165 |   await expect(page.locator('[data-plan-field="demand"]')).toHaveValue('4')
  166 |   await expect(page.locator('#planExport')).toBeEnabled()
  167 |   expect(calls).toHaveLength(1)
  168 | })
  169 | 
```