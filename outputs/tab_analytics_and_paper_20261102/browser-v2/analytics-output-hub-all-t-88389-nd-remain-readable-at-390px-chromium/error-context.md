# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: analytics-output-hub.spec.ts >> all tab companions fit and remain readable at 390px
- Location: e2e\analytics-output-hub.spec.ts:162:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false
```

# Page snapshot

```yaml
- main [ref=e2]:
  - generic [ref=e3]:
    - region [ref=e4]:
      - paragraph [ref=e5]: Historical model-performance evaluation
      - heading "How well did the supported models predict?" [level=2] [ref=e6]
      - paragraph [ref=e7]: Check target, unit, evaluation window and actual lead. Fixed company, regional and unit research use their own controls.
      - generic [ref=e8]:
        - generic [ref=e9]:
          - term [ref=e10]: Model evaluation
          - status [ref=e11]: Fixture — ₱0 recorded sales; a missing month is unavailable.
        - generic [ref=e12]:
          - term [ref=e13]: Evaluation scope
          - status [ref=e14]: Fixture — this panel keeps its own window and limitations.
      - group "Forecast Modeling outputs" [ref=e15]:
        - button "Download displayed summary" [ref=e16] [cursor=pointer]
        - button "Forecast evaluation CSV" [ref=e17] [cursor=pointer]
        - button "Tournament CSV" [ref=e18] [cursor=pointer]
        - button "Regional research CSV" [ref=e19] [cursor=pointer]
        - button "Unit pilot CSV" [ref=e20] [cursor=pointer]
        - button "Read forecast errors" [ref=e21] [cursor=pointer]
        - button "Inspect target dates" [ref=e22] [cursor=pointer]
      - paragraph [ref=e23]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
      - group [ref=e24]:
        - generic "How to interpret these outputs" [ref=e25] [cursor=pointer]
    - generic [ref=e26]:
      - paragraph [ref=e27]: Fixture — ₱0 recorded sales; a missing month is unavailable.
      - paragraph [ref=e28]: Fixture — this panel keeps its own window and limitations.
      - button "Forecast evaluation CSV" [ref=e29]
      - button "Tournament CSV" [ref=e30]
      - button "Regional research CSV" [ref=e31]
      - button "Unit pilot CSV" [ref=e32]
      - generic [ref=e33]: Read forecast errors
      - generic [ref=e34]: Inspect target dates
```

# Test source

```ts
  75  |     const hub = page.locator('[data-analytics-tab="' + name + '"]')
  76  |     await expect(hub.locator('dd').first()).toHaveText('Waiting for source evidence.')
  77  |     await expect(hub.getByRole('button', { name: 'Download displayed summary' })).toBeDisabled()
  78  |     await expect(hub.locator('button:not(:disabled)')).toHaveCount(0)
  79  |   }
  80  | })
  81  | 
  82  | test('summaries update from current visible readouts and preserve zero, missingness and markup safety', async ({ page }) => {
  83  |   await setup(page)
  84  |   const hub = page.locator('[data-analytics-tab="overview"]')
  85  |   await page.evaluate(() => { document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'ready' })
  86  |   await expect(hub.locator('dd').first()).toContainText('₱0')
  87  |   await expect(hub.locator('dd').first()).toContainText('missing month is unavailable')
  88  |   await page.evaluate(() => { document.querySelector('#overview-descriptive-output')!.textContent = '<img src=x onerror=alert(1)> — ₱17, not an injected element' })
  89  |   await expect(hub.locator('dd').first()).toContainText('<img src=x')
  90  |   await expect(hub.locator('dd img')).toHaveCount(0)
  91  |   await page.evaluate(() => { document.querySelector<HTMLElement>('#overview-descriptive-output')!.hidden = true })
  92  |   await expect(hub.locator('dd').first()).toContainText('No current readout')
  93  |   await page.evaluate(() => { document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'loading' })
  94  |   await expect(hub.locator('dd').first()).toHaveText('Waiting for source evidence.')
  95  |   await expect(hub.getByRole('button', { name: 'Download displayed summary' })).toBeDisabled()
  96  |   await expect(hub).not.toContainText('₱17')
  97  | })
  98  | 
  99  | test('native exports honor changing disabled, hidden, source and run states', async ({ page }) => {
  100 |   await setup(page)
  101 |   await page.evaluate(() => { document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'ready' })
  102 |   const proxy = page.locator('[data-analytics-tab="overview"]').getByRole('button', { name: 'Trend CSV', exact: true })
  103 |   await expect(proxy).toBeEnabled()
  104 |   await proxy.press('Enter')
  105 |   expect(await page.evaluate(() => (window as any).nativeClicks)).toEqual([{ tab: 'overview', selector: '#overviewTrendExport', run: 'run-A' }])
  106 |   await page.evaluate(() => { (window as any).currentRun = 'run-B'; (document.querySelector('#overviewTrendExport') as HTMLButtonElement).disabled = true })
  107 |   await expect(proxy).toBeDisabled()
  108 |   await page.evaluate(() => { (document.querySelector('#overviewTrendExport') as HTMLButtonElement).disabled = false })
  109 |   await expect(proxy).toBeEnabled()
  110 |   await proxy.click()
  111 |   expect((await page.evaluate(() => (window as any).nativeClicks))[1].run).toBe('run-B')
  112 |   await page.evaluate(() => { document.querySelector<HTMLElement>('#overviewTrendExport')!.hidden = true })
  113 |   await expect(proxy).toBeDisabled()
  114 |   await page.evaluate(() => {
  115 |     document.querySelector<HTMLElement>('#overviewTrendExport')!.hidden = false
  116 |     document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'unavailable'
  117 |     ;(document.querySelector('[data-analytics-native-output]') as HTMLButtonElement).click()
  118 |   })
  119 |   expect(await page.evaluate(() => (window as any).nativeClicks.length)).toBe(2)
  120 | })
  121 | 
  122 | test('every tab downloads only current displayed text and clearly incomplete provenance', async ({ page }) => {
  123 |   await setup(page)
  124 |   await page.evaluate(() => { document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'ready' })
  125 |   for (const name of ['overview', 'revenue', 'products', 'territory', 'forecast', 'inventory', 'data', 'sales-data', 'weather-validation']) {
  126 |     await activate(page, name)
  127 |     const button = page.locator('[data-analytics-tab="' + name + '"]').getByRole('button', { name: 'Download displayed summary' })
  128 |     await expect(button).toBeEnabled()
  129 |     const downloadPromise = page.waitForEvent('download')
  130 |     await button.click()
  131 |     const download = await downloadPromise
  132 |     expect(download.suggestedFilename()).toBe('medshield-' + name + '-displayed-summary.json')
  133 |     const file = await download.path()
  134 |     const result = JSON.parse(fs.readFileSync(file!, 'utf8'))
  135 |     expect(result.schema_version).toBe('medshield_displayed_tab_summary_v1')
  136 |     expect(result.source_identity).toBeNull()
  137 |     expect(result.approval_granted_by_export).toBe(false)
  138 |     expect(result.timezone).toBe('Asia/Manila')
  139 |     expect(result.displayed_readouts[0].text).toContain('₱0')
  140 |     expect(result.provenance_note).toContain('displayed text')
  141 |   }
  142 |   await expect(page.locator('[data-analytics-tab="weather-validation"] [data-analytics-native-output]')).toHaveCount(0)
  143 | })
  144 | 
  145 | test('reinstallation and disposal remove styles, companions and stale callbacks', async ({ page }) => {
  146 |   await setup(page)
  147 |   await page.evaluate(() => {
  148 |     const app = window as any
  149 |     app.oldDispose = app.disposeOutputHub
  150 |     app.disposeOutputHub = app.outputHubModule.installAnalyticsOutputHub(document.querySelector('.medshield-root'))
  151 |     app.oldDispose()
  152 |   })
  153 |   await expect(page.locator('.analytics-output-hub')).toHaveCount(9)
  154 |   await expect(page.locator('[data-analytics-output-style]')).toHaveCount(1)
  155 |   await page.evaluate(() => { (window as any).disposeOutputHub(); document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'ready' })
  156 |   await expect(page.locator('.analytics-output-hub')).toHaveCount(0)
  157 |   await expect(page.locator('[data-analytics-output-style]')).toHaveCount(0)
  158 |   expect(await page.evaluate(() => (window as any).blobCreates)).toBe(0)
  159 | })
  160 | 
  161 | for (const width of [1440, 824, 390]) {
  162 |   test('all tab companions fit and remain readable at ' + width + 'px', async ({ page }, testInfo) => {
  163 |     await page.setViewportSize({ width, height: 1000 })
  164 |     await setup(page)
  165 |     await page.evaluate(() => { document.querySelector<HTMLElement>('.medshield-root')!.dataset.sourceState = 'ready' })
  166 |     for (const name of ['overview', 'revenue', 'products', 'territory', 'forecast', 'inventory', 'data', 'sales-data', 'weather-validation']) {
  167 |       await activate(page, name)
  168 |       const hub = page.locator('[data-analytics-tab="' + name + '"]')
  169 |       await expect(hub.locator('dd').first()).toContainText('Fixture')
  170 |       const boxes = await hub.locator('button').evaluateAll(nodes => nodes.map(node => {
  171 |         const box = node.getBoundingClientRect()
  172 |         return { left: box.left, right: box.right, height: box.height }
  173 |       }))
  174 |       expect(boxes.every(box => box.left >= 0 && box.right <= width + 1)).toBe(true)
> 175 |       if (width < 700) expect(boxes.every(box => box.height >= 44)).toBe(true)
      |                                                                     ^ Error: expect(received).toBe(expected) // Object.is equality
  176 |       await hub.screenshot({ path: testInfo.outputPath(name + '-' + width + '.png') })
  177 |     }
  178 |   })
  179 | }
  180 | 
```