# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: analytics-output-hub.spec.ts >> all nine pages show truthful companions before source readiness, including actual markup
- Location: e2e\analytics-output-hub.spec.ts:68:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.analytics-output-hub')
Expected: 9
Received: 7
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" with timeout 5000ms
  - waiting for locator('.analytics-output-hub')
    14 × locator resolved to 7 elements
       - unexpected value "7"

```

# Page snapshot

```yaml
- main [ref=e2]:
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
      - generic [ref=e54]:
        - button "Toggle dark mode" [ref=e55] [cursor=pointer]
        - button "Open help" [ref=e58] [cursor=pointer]
        - button "Log Out" [ref=e62] [cursor=pointer]
      - generic [ref=e66]: v2.5 Enterprise Decision Support
  - main [ref=e67]:
    - generic [ref=e68]:
      - generic [ref=e69]:
        - button "Toggle navigation" [ref=e70] [cursor=pointer]
        - generic [ref=e72]:
          - generic [ref=e73]: Executive Overview
          - generic [ref=e74]: Centralized demand intelligence, forecasting, and stock actions
      - generic [ref=e77]:
        - generic [ref=e78]: Historical period
        - combobox "Historical period" [ref=e79]:
          - option "Last 3 Months"
          - option "Last 6 Months"
          - option "Last 12 Months"
          - option "All Time · Yearly" [selected]
          - option "Custom Date Range"
        - generic [ref=e80]:
          - generic [ref=e81]: Comparison view
          - combobox "Comparison view" [ref=e82]:
            - option "Period View" [selected]
            - option "Y/Y Compare"
    - generic [ref=e83]:
      - generic [ref=e84]:
        - generic [ref=e88]:
          - text: "Data source:"
          - strong [ref=e89]: Pending verification
        - generic [ref=e90]: "|"
        - generic [ref=e91]:
          - text: "Refresh schedule:"
          - strong [ref=e92]: Not configured
        - generic [ref=e93]: "|"
        - generic [ref=e94]:
          - text: "Last loaded:"
          - strong [ref=e95]: Unavailable
      - generic [ref=e96]: EXTERNAL SOURCES NOT VERIFIED
    - generic [ref=e98]:
      - generic [ref=e99]:
        - region [ref=e100]:
          - paragraph [ref=e101]: Recorded sales and review context
          - heading "What changed, and what needs a closer look?" [level=2] [ref=e102]
          - paragraph [ref=e103]: Sales summaries follow the selected period. Forecast research and planning assumptions keep their own scope.
          - generic [ref=e104]:
            - generic [ref=e105]:
              - term [ref=e106]: Recorded performance
              - status [ref=e107]: Waiting for source evidence.
            - generic [ref=e108]:
              - term [ref=e109]: Change to investigate
              - status [ref=e110]: Waiting for source evidence.
          - group "Overview outputs" [ref=e111]:
            - button "Download displayed summary" [disabled] [ref=e112]
            - button "Trend CSV" [disabled] [ref=e113]
            - button "Explore sales patterns" [disabled] [ref=e114]
            - button "Review the four analytics outputs" [disabled] [ref=e115]
          - paragraph [ref=e116]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
          - group [ref=e117]:
            - generic "How to interpret these outputs" [ref=e118] [cursor=pointer]
        - generic [ref=e119]:
          - generic [ref=e120]:
            - generic [ref=e121]: Total Cumulative Revenue
            - generic [ref=e128]: Loading…
            - generic [ref=e129]:
              - generic [ref=e130]: Historical sales from Databricks Gold
              - generic [ref=e131]: Candidate data
          - generic [ref=e132]:
            - generic [ref=e133]: Predictive Forecast
            - generic [ref=e139]: Not published
            - generic [ref=e140]:
              - generic [ref=e141]: Approved model evidence required
              - generic [ref=e142]: Baseline validation only
          - generic [ref=e143]:
            - generic [ref=e144]: Seasonality
            - generic [ref=e149]: Review trends
            - generic [ref=e150]:
              - generic [ref=e151]: Use the selected historical period
              - generic [ref=e152]: Observed sales only
          - generic [ref=e153]:
            - generic [ref=e154]: Buyer Geography
            - generic [ref=e159]: Derived mapping
            - generic [ref=e160]:
              - generic [ref=e161]: Owner review is pending
              - generic [ref=e162]: Candidate only
        - generic [ref=e166]:
          - strong [ref=e167]: "Scenario-Only Mode Warning:"
          - text: External DOH surveillance synchronization is currently pending. Analytics are operating in fallback local data mode.
        - generic [ref=e169]:
          - generic [ref=e170]:
            - generic [ref=e171]:
              - text: Net Sales Revenue & Gross Profit
              - generic [ref=e172]: VALIDATED (Local ERP)
            - generic [ref=e173]: Historical revenue vs gross profit (2021–2025) with currency metrics
          - generic [ref=e174]: Historical Outlook
        - generic [ref=e177]:
          - generic [ref=e178]:
            - generic [ref=e180]:
              - generic [ref=e181]: Model Publication Status
              - generic [ref=e182]: Calibration status of current DSS layer models
            - generic [ref=e183]:
              - generic [ref=e184]:
                - generic [ref=e185]: Descriptive Analytics Model
                - generic [ref=e186]: READY
              - generic [ref=e187]:
                - generic [ref=e188]: Predictive Time-Series Model (Prophet)
                - generic [ref=e189]: DRAFT
              - generic [ref=e190]:
                - generic [ref=e191]: Prescriptive Buffer Model (EOQ/ROP)
                - generic [ref=e192]: READY
          - generic [ref=e193]:
            - generic [ref=e195]:
              - generic [ref=e196]: Active Decision Focus
              - generic [ref=e197]: High-priority compliance and stock-out alerts
            - generic [ref=e198]:
              - generic [ref=e199]: "CRITICAL: Stock-out threat on Systemic Antipyretics (Non-NSAID) during monsoon peak."
              - generic [ref=e200]: "WARNING: Dengue Alert Level 3 Active in Quezon region. Monitor safety stocks."
      - generic [ref=e202]:
        - generic [ref=e203]: DSS Executive Takeaway
        - generic [ref=e204]: Baseline Stability & Epidemic Surge Readiness
        - generic [ref=e205]: Historical sales measure fulfilled orders. Compare net sales revenue and gross profit using the selected data period; operating expenses and unfulfilled demand are unavailable.
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import fs from 'node:fs'
  3   | import path from 'node:path'
  4   | import ts from 'typescript'
  5   | import { MEDSHIELD_MARKUP, MEDSHIELD_STYLE } from '../lib/medshieldReference'
  6   | 
  7   | const modulePath = path.resolve('services/api/analytics-output-hub.ts')
  8   | const compiled = ts.transpileModule(fs.readFileSync(modulePath, 'utf8'), {
  9   |   compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
  10  | }).outputText
  11  | const loadModule = '(function(){const exports={};' + compiled + ';window.outputHubModule=exports;})()'
  12  | 
  13  | async function setup(page: Page, actualMarkup = false) {
  14  |   await page.route('http://medshield.test/**', route => route.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }))
  15  |   await page.goto('http://medshield.test/')
  16  |   await page.setContent('<style>' + MEDSHIELD_STYLE + '</style><style>body{margin:0}.fixture-shell{max-width:1120px;margin:24px auto;padding:0 18px}.fixture-shell .page{display:none}.fixture-shell .page.active{display:block}.fixture-native{padding:16px;margin-top:24px;border:1px solid var(--border)}.fixture-native p{margin:8px 0}</style><main class="medshield-root fixture-shell" data-source-state="loading">' + (actualMarkup ? MEDSHIELD_MARKUP : '') + '</main>')
  17  |   await page.addScriptTag({ content: loadModule })
  18  |   await page.evaluate(({ actualMarkup }) => {
  19  |     const app = window as any
  20  |     const root = document.querySelector<HTMLElement>('.medshield-root')!
  21  |     const definitions = app.outputHubModule.TAB_ANALYTICS_PRESENTATION
  22  |     app.nativeClicks = []
  23  |     app.blobCreates = 0
  24  |     const originalCreate = URL.createObjectURL.bind(URL)
  25  |     URL.createObjectURL = (blob: Blob) => { app.blobCreates++; return originalCreate(blob) }
  26  |     if (!actualMarkup) for (const definition of definitions) {
  27  |       const section = document.createElement('section')
  28  |       section.id = 'page-' + definition.page
  29  |       section.className = 'page'
  30  |       const native = document.createElement('div')
  31  |       native.className = 'fixture-native'
  32  |       const insert = (selector: string, tag: string, text: string) => {
  33  |         if (section.querySelector(selector)) return
  34  |         const element = document.createElement(tag)
  35  |         if (selector.startsWith('#')) element.id = selector.slice(1)
  36  |         else element.setAttribute(selector.slice(1, -1), '')
  37  |         element.textContent = text
  38  |         native.append(element)
  39  |       }
  40  |       for (const [index, reading] of definition.readings.entries()) {
  41  |         insert(reading.selectors[0], 'p', index === 0
  42  |           ? 'Fixture — ₱0 recorded sales; a missing month is unavailable.'
  43  |           : 'Fixture — this panel keeps its own window and limitations.')
  44  |       }
  45  |       for (const output of definition.outputs) {
  46  |         insert(output.selector, 'button', output.label)
  47  |         section.querySelector(output.selector)!.addEventListener('click', () => app.nativeClicks.push({
  48  |           tab: definition.page, selector: output.selector, run: app.currentRun ?? 'run-A',
  49  |         }))
  50  |       }
  51  |       for (const target of definition.sections) insert(target.selector, 'div', target.label)
  52  |       section.append(native)
  53  |       root.append(section)
  54  |     }
  55  |     app.activateOutputTab = (name: string) => {
  56  |       root.querySelectorAll<HTMLElement>('.page').forEach(section => section.classList.toggle('active', section.id === 'page-' + name))
  57  |     }
  58  |     app.disposeOutputHub = app.outputHubModule.installAnalyticsOutputHub(root)
  59  |     app.activateOutputTab('overview')
  60  |   }, { actualMarkup })
  61  | }
  62  | 
  63  | async function activate(page: Page, name: string) {
  64  |   await page.evaluate(value => (window as any).activateOutputTab(value), name)
  65  |   await expect(page.locator('[data-analytics-tab="' + name + '"]')).toBeVisible()
  66  | }
  67  | 
  68  | test('all nine pages show truthful companions before source readiness, including actual markup', async ({ page }) => {
  69  |   await setup(page, true)
> 70  |   await expect(page.locator('.analytics-output-hub')).toHaveCount(9)
      |                                                       ^ Error: expect(locator).toHaveCount(expected) failed
  71  |   await expect(page.locator('[data-analytics-output-style]')).toHaveCount(1)
  72  |   for (const name of ['overview', 'revenue', 'products', 'territory', 'forecast', 'inventory', 'data', 'sales-data', 'weather-validation']) {
  73  |     await activate(page, name)
  74  |     const hub = page.locator('[data-analytics-tab="' + name + '"]')
  75  |     await expect(hub.locator('dd').first()).toHaveText('Waiting for source evidence.')
  76  |     await expect(hub.getByRole('button', { name: 'Download displayed summary' })).toBeDisabled()
  77  |     await expect(hub.locator('button:not(:disabled)')).toHaveCount(0)
  78  |   }
  79  | })
  80  | 
  81  | test('summaries update from current visible readouts and preserve zero, missingness and markup safety', async ({ page }) => {
  82  |   await setup(page)
  83  |   const hub = page.locator('[data-analytics-tab="overview"]')
  84  |   await page.evaluate(() => { document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'ready' })
  85  |   await expect(hub.locator('dd').first()).toContainText('₱0')
  86  |   await expect(hub.locator('dd').first()).toContainText('missing month is unavailable')
  87  |   await page.evaluate(() => { document.querySelector('#overview-descriptive-output')!.textContent = '<img src=x onerror=alert(1)> — ₱17, not an injected element' })
  88  |   await expect(hub.locator('dd').first()).toContainText('<img src=x')
  89  |   await expect(hub.locator('dd img')).toHaveCount(0)
  90  |   await page.evaluate(() => { document.querySelector<HTMLElement>('#overview-descriptive-output')!.hidden = true })
  91  |   await expect(hub.locator('dd').first()).toContainText('No current readout')
  92  |   await page.evaluate(() => { document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'loading' })
  93  |   await expect(hub.locator('dd').first()).toHaveText('Waiting for source evidence.')
  94  |   await expect(hub.getByRole('button', { name: 'Download displayed summary' })).toBeDisabled()
  95  |   await expect(hub).not.toContainText('₱17')
  96  | })
  97  | 
  98  | test('native exports honor changing disabled, hidden, source and run states', async ({ page }) => {
  99  |   await setup(page)
  100 |   await page.evaluate(() => { document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'ready' })
  101 |   const proxy = page.locator('[data-analytics-tab="overview"]').getByRole('button', { name: 'Trend CSV', exact: true })
  102 |   await expect(proxy).toBeEnabled()
  103 |   await proxy.press('Enter')
  104 |   expect(await page.evaluate(() => (window as any).nativeClicks)).toEqual([{ tab: 'overview', selector: '#overviewTrendExport', run: 'run-A' }])
  105 |   await page.evaluate(() => { (window as any).currentRun = 'run-B'; (document.querySelector('#overviewTrendExport') as HTMLButtonElement).disabled = true })
  106 |   await expect(proxy).toBeDisabled()
  107 |   await page.evaluate(() => { (document.querySelector('#overviewTrendExport') as HTMLButtonElement).disabled = false })
  108 |   await expect(proxy).toBeEnabled()
  109 |   await proxy.click()
  110 |   expect((await page.evaluate(() => (window as any).nativeClicks))[1].run).toBe('run-B')
  111 |   await page.evaluate(() => { document.querySelector<HTMLElement>('#overviewTrendExport')!.hidden = true })
  112 |   await expect(proxy).toBeDisabled()
  113 |   await page.evaluate(() => {
  114 |     document.querySelector<HTMLElement>('#overviewTrendExport')!.hidden = false
  115 |     document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'unavailable'
  116 |     ;(document.querySelector('[data-analytics-native-output]') as HTMLButtonElement).click()
  117 |   })
  118 |   expect(await page.evaluate(() => (window as any).nativeClicks.length)).toBe(2)
  119 | })
  120 | 
  121 | test('every tab downloads only current displayed text and clearly incomplete provenance', async ({ page }) => {
  122 |   await setup(page)
  123 |   await page.evaluate(() => { document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'ready' })
  124 |   for (const name of ['overview', 'revenue', 'products', 'territory', 'forecast', 'inventory', 'data', 'sales-data', 'weather-validation']) {
  125 |     await activate(page, name)
  126 |     const button = page.locator('[data-analytics-tab="' + name + '"]').getByRole('button', { name: 'Download displayed summary' })
  127 |     await expect(button).toBeEnabled()
  128 |     const downloadPromise = page.waitForEvent('download')
  129 |     await button.click()
  130 |     const download = await downloadPromise
  131 |     expect(download.suggestedFilename()).toBe('medshield-' + name + '-displayed-summary.json')
  132 |     const file = await download.path()
  133 |     const result = JSON.parse(fs.readFileSync(file!, 'utf8'))
  134 |     expect(result.schema_version).toBe('medshield_displayed_tab_summary_v1')
  135 |     expect(result.source_identity).toBeNull()
  136 |     expect(result.approval_granted_by_export).toBe(false)
  137 |     expect(result.timezone).toBe('Asia/Manila')
  138 |     expect(result.displayed_readouts[0].text).toContain('₱0')
  139 |     expect(result.provenance_note).toContain('displayed text')
  140 |   }
  141 |   await expect(page.locator('[data-analytics-tab="weather-validation"] [data-analytics-native-output]')).toHaveCount(0)
  142 | })
  143 | 
  144 | test('reinstallation and disposal remove styles, companions and stale callbacks', async ({ page }) => {
  145 |   await setup(page)
  146 |   await page.evaluate(() => {
  147 |     const app = window as any
  148 |     app.oldDispose = app.disposeOutputHub
  149 |     app.disposeOutputHub = app.outputHubModule.installAnalyticsOutputHub(document.querySelector('.medshield-root'))
  150 |     app.oldDispose()
  151 |   })
  152 |   await expect(page.locator('.analytics-output-hub')).toHaveCount(9)
  153 |   await expect(page.locator('[data-analytics-output-style]')).toHaveCount(1)
  154 |   await page.evaluate(() => { (window as any).disposeOutputHub(); document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'ready' })
  155 |   await expect(page.locator('.analytics-output-hub')).toHaveCount(0)
  156 |   await expect(page.locator('[data-analytics-output-style]')).toHaveCount(0)
  157 |   expect(await page.evaluate(() => (window as any).blobCreates)).toBe(0)
  158 | })
  159 | 
  160 | for (const width of [1440, 824, 390]) {
  161 |   test('all tab companions fit and remain readable at ' + width + 'px', async ({ page }, testInfo) => {
  162 |     await page.setViewportSize({ width, height: 1000 })
  163 |     await setup(page)
  164 |     await page.evaluate(() => { document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'ready' })
  165 |     for (const name of ['overview', 'revenue', 'products', 'territory', 'forecast', 'inventory', 'data', 'sales-data', 'weather-validation']) {
  166 |       await activate(page, name)
  167 |       const hub = page.locator('[data-analytics-tab="' + name + '"]')
  168 |       await expect(hub.locator('dd').first()).toContainText('Fixture')
  169 |       const boxes = await hub.locator('button').evaluateAll(nodes => nodes.map(node => {
  170 |         const box = node.getBoundingClientRect()
```