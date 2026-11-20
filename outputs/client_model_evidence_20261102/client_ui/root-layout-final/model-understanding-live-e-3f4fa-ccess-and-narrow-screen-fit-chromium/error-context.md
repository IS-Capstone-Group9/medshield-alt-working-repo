# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: model-understanding.spec.ts >> live existing gateway evidence readouts retain scope, keyboard access and narrow-screen fit
- Location: e2e\model-understanding.spec.ts:95:1

# Error details

```
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  locator('body')
Expected: "collapsed"
Received: "hidden"
Timeout:  5000ms

Call log:
  - Expect "toHaveAttribute" with timeout 5000ms
  - waiting for locator('body')
    12 × locator resolved to <body class="nav-hidden" data-nav-state="hidden">…</body>
       - unexpected value "hidden"

```

```yaml
- alert
- complementary:
  - img "MedShield logo"
  - text: MedShield Pharma Corp.
  - navigation
  - group "Signed-in MedShield account": Workspace access Admin admin@medshield.com
  - button "Open help"
  - button "Log Out"
  - text: v2.5 Enterprise Decision Support
- main:
  - button "Open navigation"
  - text: Forecast Modeling Actual sales, baseline forecasts and historical validation Exclude Contracts · 2017–2026 · Approval pending
  - group: Source details
  - region "How well did the supported models predict?"
  - region "Current-source financial research"
  - region "Monthly-refresh itemized financial research"
  - region "Lead 1, 3 and 6 PHP tournament research"
  - region "Regional PHP forecast research"
  - region "BUPIRIGHT HOSPITAL channel research review"
  - text: Monthly forecast evidence Observed sales, historical evaluation and publication status
  - button "Export displayed evidence CSV"
  - group "Buyer scope"
  - text: Product scope
  - combobox "Product scope"
  - text: Target measure
  - combobox "Target measure"
  - text: Model
  - combobox "Model"
  - text: Display window
  - combobox "Display window"
  - region "Forecast finding and evidence quality"
  - region "Unpublished revenue baseline estimates"
  - text: Historical MAE ₱7,353,357.60 Mean absolute error in target units Historical WAPE 32.85% Absolute error / absolute actuals Historical RMSE ₱8,499,797.93 Root mean squared error in target units Historical signed bias ₱-7,353,357.60 Mean prediction minus actual in target units
  - img "Last observed value · monthly ₱ net sales · All · All products · ₱ net sales · observed values, historical backtest and available future evidence"
  - status: "Chart: available actuals and predictions through 2027-01. Missing months stay blank; full requested months remain in the evidence table and CSV."
  - group: Compare historical models
  - group: Backtest error and bias by forecast lead
  - group: Monthly actuals, predictions and historical errors
  - group: Validation methods, coverage and source
  - group: Stored predictive research · Unpublished
  - group: Disease and weather analysis · Mapping review required
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { writeFile } from 'node:fs/promises'
  3   | import { tournamentUnderstanding, type TournamentResearch } from '../services/api/tournament-research'
  4   | import { abcUnderstanding } from '../services/api/abc-research-panel'
  5   | import { abcReviewView, type AbcResearch } from '../services/api/abc-research-model'
  6   | import { unitUnderstanding, type UnitResearch } from '../services/api/unit-research-panel'
  7   | import { signInToReadyDashboard } from './helpers/dashboard'
  8   | 
  9   | test('sales explanation keeps money, zero error and unavailable predictions distinct', () => {
  10  |   // Hand-solvable presentation fixture: a zero miss is available; an unfitted model is not.
  11  |   const data = {
  12  |     scope: { source_end: '2026-09' },
  13  |     groups: [
  14  |       { stage: 'development', lead_months: 1, model_id: 'last_value', mae: 0, n: 2, expected_cases: 2 },
  15  |       { stage: 'development', lead_months: 1, model_id: 'seasonal_naive', mae: 25, n: 2, expected_cases: 2 },
  16  |       { stage: 'development', lead_months: 1, model_id: 'unavailable', mae: null, n: 0, expected_cases: 2 },
  17  |     ],
  18  |     points: [
  19  |       { stage: 'development', lead_months: 1, model_id: 'last_value', target_period: '2024-02' },
  20  |       { stage: 'development', lead_months: 1, model_id: 'last_value', target_period: '2024-01' },
  21  |     ],
  22  |     selections: [{ lead_months: 1, model_id: 'seasonal_naive', status: 'NO_PROMOTION_RETAIN_BASELINE' }],
  23  |   } as TournamentResearch
  24  |   const zero = tournamentUnderstanding(data, 'development', 1, 'last_value')
  25  |   expect(zero.summary).toContain('average absolute miss ₱0.00 across 2/2')
  26  |   expect(zero.summary).toContain('pesos, not medicine units')
  27  |   expect(zero.detail).toContain('2024-01–2024-02')
  28  |   expect(zero.detail).toContain('Seasonal naive MAE is ₱25.00')
  29  |   expect(zero.detail).toContain('baseline retained; no challenger qualified')
  30  |   expect(zero.detail).toContain('not a percent-correct score')
  31  |   const missing = tournamentUnderstanding(data, 'development', 1, 'unavailable')
  32  |   expect(missing.summary).toContain('miss Unavailable across 0/2')
  33  |   expect(missing.summary).not.toContain('miss ₱0')
  34  |   expect(missing.detail).toContain('unavailable predictions are not zero error')
  35  | })
  36  | 
  37  | test('ABC explanation distinguishes class support, zero recall and an unevaluated challenger', () => {
  38  |   const group: AbcResearch['groups'][number] = { stage: 'retrospective_test_2025', model_id: 'prior_abc', cohort: 'all', samples: 4,
  39  |     coverage_of_stage: 1, class_order: ['A', 'B', 'C'], confusion_matrix: [[0, 2, 0], [0, 1, 0], [0, 0, 1]],
  40  |     macro_f1: 0.5, balanced_accuracy: 2 / 3, accuracy: 0.5, per_class: {
  41  |       A: { support: 2, predicted: 0, precision: null, recall: 0, f1: 0 },
  42  |       B: { support: 1, predicted: 3, precision: 1 / 3, recall: 1, f1: 0.5 },
  43  |       C: { support: 1, predicted: 1, precision: 1, recall: 1, f1: 1 },
  44  |     } }
  45  |   const data = { selection: { model_id: 'prior_abc', best_baseline: 'prior_abc' }, groups: [group] } as Pick<AbcResearch, 'selection' | 'groups'>
  46  |   const view = { group, status: 'evaluated', cases: [{ target_window_end: '2025-12-31' }] } as ReturnType<typeof abcReviewView>
  47  |   const evaluated = abcUnderstanding(data, 'retrospective_test_2025', 'prior_abc', 'all', view)
  48  |   expect(evaluated.summary).toContain('Carry forward prior ABC: macro-F1 0.500; A recall 0.00% across 4')
  49  |   expect(evaluated.summary).toContain('not medicine quantities or clinical priority')
  50  |   expect(evaluated.detail).toContain('2025-12-31')
  51  |   expect(evaluated.detail).toContain('do not provide calibrated confidence')
  52  |   const absent = abcUnderstanding(data, 'retrospective_test_2025', 'xgb_depth_2', 'all', { group: null, status: 'model_not_evaluated', cases: [] })
  53  |   expect(absent.summary).toContain('macro-F1 Unavailable; A recall Unavailable')
  54  |   expect(absent.summary).toContain('no result for the selected period')
  55  |   expect(absent.summary).not.toContain('0.000')
  56  |   const noA = { ...group, per_class: { ...group.per_class, A: { ...group.per_class.A, support: 0, recall: null } } }
  57  |   expect(abcUnderstanding(data, 'retrospective_test_2025', 'prior_abc', 'all', { ...view, group: noA }).summary).toContain('A recall Unavailable')
  58  | })
  59  | 
  60  | test('unit explanation uses the selected baseline and does not turn WAPE into accuracy', () => {
  61  |   const data = {
  62  |     scope: { product: 'Synthetic pilot', recorded_channel: 'HOSPITAL' }, evidence: { research_window_end: '2026-09' },
  63  |     metrics: [{ method: 'last_value', lead: 1, mae: 0, wape: null, n: 2 }, { method: 'mean_3', lead: 1, mae: 12.5, wape: 125, n: 2 }],
  64  |     points: [{ method: 'last_value', lead: 1, target_month: '2026-08' }, { method: 'mean_3', lead: 1, target_month: '2026-09' }],
  65  |   } as UnitResearch
  66  |   const zero = unitUnderstanding(data, 1, 'last_value')
  67  |   expect(zero.summary).toContain('miss 0.00 ampoules across 2')
  68  |   expect(zero.detail).toContain('WAPE Unavailable')
  69  |   const selected = unitUnderstanding(data, 1, 'mean_3')
  70  |   expect(selected.summary).toContain('Three-month mean')
  71  |   expect(selected.summary).toContain('miss 12.50 ampoules')
  72  |   expect(selected.detail).toContain('WAPE 125.00%')
  73  |   expect(selected.detail).toContain('not percent correct')
  74  |   expect(selected.detail).not.toContain('-25')
  75  |   expect(selected.summary).toContain('One product/channel pilot; operational forecasting is not approved')
  76  |   expect(selected.detail).toContain('No operational method is selected')
  77  | })
  78  | 
  79  | async function openPage(page: Page, name: string) {
  80  |   const width = page.viewportSize()!.width
  81  |   // Await the debounced shell state; tablet CSS can hide a logically collapsed drawer.
> 82  |   await expect(page.locator('body')).toHaveAttribute('data-nav-state', width <= 760 ? 'hidden' : width <= 1180 ? 'collapsed' : 'expanded')
      |                                      ^ Error: expect(locator).toHaveAttribute(expected) failed
  83  |   const target = page.locator(`[data-dashboard-page="${name}"]`)
  84  |   const inViewport = () => target.evaluate(element => {
  85  |     const box = element.getBoundingClientRect()
  86  |     return box.width > 0 && box.left >= 0 && box.right <= innerWidth
  87  |   })
  88  |   if (!await inViewport()) {
  89  |     await page.locator('.nav-toggle').click({ timeout: 10000 })
  90  |     await expect.poll(inViewport, { timeout: 10000 }).toBe(true)
  91  |   }
  92  |   await target.click({ timeout: 10000 })
  93  | }
  94  | 
  95  | test('live existing gateway evidence readouts retain scope, keyboard access and narrow-screen fit', async ({ page }, info) => {
  96  |   test.skip(process.env.MEDSHIELD_MODEL_EVIDENCE_LIVE !== '1', 'Explicit local live evidence run; fixtures above require no server')
  97  |   test.setTimeout(300000)
  98  |   await signInToReadyDashboard(page)
  99  |   await page.emulateMedia({ reducedMotion: 'reduce' })
  100 |   const abcResponse = page.waitForResponse(response => response.url().includes('/api/sales/abc-research') && response.ok())
  101 |   await openPage(page, 'products')
  102 |   const abc = await (await abcResponse).json() as AbcResearch
  103 |   await expect(page.locator('[data-abc-understandingbox]')).toBeVisible({ timeout: 90000 })
  104 |   const abcGroup = abc.groups.find(group => group.stage === 'retrospective_test_2025' && group.model_id === abc.selection.model_id && group.cohort === 'all')!
  105 |   await expect(page.locator('[data-abc-understanding]')).toContainText(`macro-F1 ${abcGroup.macro_f1!.toFixed(3)}`)
  106 |   await page.selectOption('[data-abc-model]', 'xgb_depth_2')
  107 |   await expect(page.locator('[data-abc-understanding]')).toContainText('no result for the selected period')
  108 |   await expect(page.locator('[data-abc-understanding]')).toContainText('macro-F1 Unavailable')
  109 |   await page.selectOption('[data-abc-model]', abc.selection.model_id)
  110 | 
  111 |   const tournamentResponse = page.waitForResponse(response => response.url().includes('/api/sales/tournament-research') && response.ok())
  112 |   const unitResponse = page.waitForResponse(response => response.url().includes('/api/sales/unit-baseline-research') && response.ok())
  113 |   await openPage(page, 'forecast')
  114 |   const [tournament, unit] = await Promise.all([tournamentResponse.then(r => r.json() as Promise<TournamentResearch>), unitResponse.then(r => r.json() as Promise<UnitResearch>)])
  115 |   await expect(page.locator('[data-tournament-understandingbox]')).toBeVisible({ timeout: 90000 })
  116 |   await expect(page.locator('#unitResearchUnderstandingBox')).toBeVisible({ timeout: 90000 })
  117 |   const selected = tournament.selections.find(selection => selection.lead_months === 1)!.model_id
  118 |   const group = tournament.groups.find(row => row.stage === 'inspected_extension' && row.lead_months === 1 && row.model_id === selected)!
  119 |   await expect(page.locator('[data-tournament-understanding]')).toContainText(`₱${group.mae!.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)
  120 |   await page.locator('#unitResearchChartDetails > summary').click()
  121 |   await expect(page.locator('#unitResearchMethod')).toBeVisible()
  122 |   await page.selectOption('#unitResearchMethod', 'mean_3')
  123 |   const metric = unit.metrics.find(row => row.lead === 1 && row.method === 'mean_3')!
  124 |   await expect(page.locator('#unitResearchUnderstanding')).toContainText(`miss ${metric.mae.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ampoules`)
  125 | 
  126 |   const records: unknown[] = []
  127 |   for (const width of [1440, 824, 390, 320, 720]) {
  128 |     await page.setViewportSize({ width, height: 1000 })
  129 |     // A 720 CSS-pixel viewport represents reflow of a 1440px desktop at 200% browser zoom.
  130 |     for (const tab of ['products', 'forecast']) {
  131 |       await openPage(page, tab)
  132 |       const selectors = tab === 'products' ? ['[data-abc-understandingbox]'] : ['[data-tournament-understandingbox]', '#unitResearchUnderstandingBox']
  133 |       for (const selector of selectors) {
  134 |         const note = page.locator(selector)
  135 |         const summary = note.locator('summary')
  136 |         await summary.focus()
  137 |         await expect(summary).toBeFocused()
  138 |         if (!await note.locator('details').evaluate(element => (element as HTMLDetailsElement).open)) await summary.press('Enter')
  139 |         await expect(note.locator('details')).toHaveAttribute('open', '')
  140 |         const geometry = await note.evaluate(element => ({ client: element.clientWidth, content: element.scrollWidth,
  141 |           doc: document.documentElement.scrollWidth, viewport: innerWidth }))
  142 |         expect(geometry.content).toBeLessThanOrEqual(geometry.client + 1)
  143 |         expect(geometry.doc).toBeLessThanOrEqual(width + 1)
  144 |         await expect(note).toContainText('Model owner')
  145 |         records.push({ tab, selector, width, ...geometry, keyboard_open: true, zoom_scope: width === 720 ? '200% equivalent CSS viewport reflow; native browser zoom not asserted' : 'normal CSS viewport' })
  146 |       }
  147 |     }
  148 |   }
  149 |   await writeFile(info.outputPath('layout-keyboard.json'), JSON.stringify({ source: 'existing authenticated gateway/Gold', records,
  150 |     metric_assertions: ['current ABC macro-F1 and unevaluated challenger', 'current tournament selected group MAE', 'selected unit baseline MAE'], actual_client_comprehension_measured: false }, null, 2))
  151 |   await page.locator('#unitResearchUnderstandingBox').screenshot({ path: info.outputPath('unit-understanding.png') })
  152 | })
  153 | 
  154 | test('live panel failures and source changes clear all model understanding readouts', async ({ page }, info) => {
  155 |   test.skip(process.env.MEDSHIELD_MODEL_EVIDENCE_LIVE !== '1', 'Explicit local live evidence run')
  156 |   test.setTimeout(240000)
  157 |   await signInToReadyDashboard(page)
  158 |   const panels = [
  159 |     { tab: 'products', box: '[data-abc-understandingbox]', text: '[data-abc-understanding]', reload: '[data-abc-reload]', endpoint: '**/api/sales/abc-research*' },
  160 |     { tab: 'forecast', box: '[data-tournament-understandingbox]', text: '[data-tournament-understanding]', reload: '[data-tournament-reload]', endpoint: '**/api/sales/tournament-research*' },
  161 |     { tab: 'forecast', box: '#unitResearchUnderstandingBox', text: '#unitResearchUnderstanding', reload: '#unitResearchReload', endpoint: '**/api/sales/unit-baseline-research*' },
  162 |   ]
  163 |   for (const panel of panels) {
  164 |     await openPage(page, panel.tab)
  165 |     await expect(page.locator(panel.box)).toBeVisible({ timeout: 90000 })
  166 |     await page.route(panel.endpoint, route => route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Browser-only source failure probe"}' }))
  167 |     await page.locator(panel.reload).click()
  168 |     await expect(page.locator(panel.box)).toBeHidden()
  169 |     await expect(page.locator(panel.text)).toBeEmpty()
  170 |     await page.unroute(panel.endpoint)
  171 |     await page.locator(panel.reload).click()
  172 |     await expect(page.locator(panel.box)).toBeVisible({ timeout: 90000 })
  173 |   }
  174 |   await page.locator('.medshield-root').evaluate(root => root.dispatchEvent(new Event('medshield:source-reloaded')))
  175 |   for (const panel of panels) {
  176 |     await expect(page.locator(panel.box)).toBeHidden()
  177 |     await expect(page.locator(panel.text)).toBeEmpty()
  178 |   }
  179 |   await writeFile(info.outputPath('failure-clearing.json'), JSON.stringify({ panels_checked: 3, browser_only_503: true,
  180 |     recovered_from_real_gateway: true, source_event_clears_all: true, warehouse_disrupted: false, actual_client_comprehension_measured: false }, null, 2))
  181 | })
  182 | 
```