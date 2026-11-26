# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: research-outcomes.spec.ts >> study results and archived research keep their related views on mobile
- Location: e2e\research-outcomes.spec.ts:107:1

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator:  locator('#surgePrep h2').first()
Expected: focused
Received: inactive
Timeout:  5000ms

Call log:
  - Expect "toBeFocused" with timeout 5000ms
  - waiting for locator('#surgePrep h2').first()
    14 × locator resolved to <h2 tabindex="-1" class="chart-title" id="surgePrepTitle">Outbreak and typhoon season</h2>
       - unexpected value "inactive"

```

```yaml
- heading "Outbreak and typhoon season" [level=2]
```

# Test source

```ts
  30  |     await expect(page.locator('#outcomesFinding')).toHaveText(m.finding)
  31  |     await expect(page.locator('#outcomesNext')).toHaveText(m.improvement.next_action)
  32  |     const pending = page.waitForEvent('download'); await page.locator('#outcomesExport').click()
  33  |     const rows = parseCsvRecords(await readFile((await (await pending).path())!, 'utf8'))
  34  |     expect(rows.length).toBe(researchOutcomeCsv(data, m.id, 'comparison').length)
  35  |     expect(Number(rows[1][4])).toBe(m.views[0].observed[0])
  36  |     expect(Number(rows[1][6])).toBe(m.views[0].reference[0])
  37  |     await page.locator('#outcomesDetails').evaluate((el: HTMLDetailsElement) => {el.open = true})
  38  |     await expect(page.locator('#outcomesTable tbody tr')).toHaveCount(m.detail.rows.length)
  39  |     const exact = page.waitForEvent('download'); await page.locator('#outcomesEvidenceExport').click()
  40  |     const exported = parseCsvRecords(await readFile((await (await exact).path())!, 'utf8'))
  41  |     expect(exported.length).toBe(m.detail.rows.length + 1)
  42  |     expect(exported[1].at(-1)).toBe('false')
  43  |     await page.locator('#outcomesDetails').evaluate((el: HTMLDetailsElement) => {el.open = false})
  44  |   }
  45  |   await page.locator('#outcomesMethod').selectOption('surge_alerts')
  46  |   await expect(page.locator('#outcomesFinding')).toContainText('raw diarrhoeal statistical pass')
  47  |   await page.setViewportSize({width: 390, height: 900})
  48  |   for (const m of data.methods) {
  49  |     await page.locator('#outcomesMethod').selectOption(m.id)
  50  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  51  |   }
  52  | })
  53  | test('each study result opens its original test with keyboard focus', async ({page}) => {
  54  |   await mountDashboardHarness(page, {'/api/sales/research-outcomes': fullReview, '/api/models/register': register})
  55  |   await page.locator('[data-dashboard-page="forecast"]').click()
  56  |   for (const id of ['split_total', 'surge_alerts', 'abc_classifiers']) {
  57  |     await page.getByRole('tab', {name: 'Past accuracy', exact: true}).click()
  58  |     await page.locator(`[data-open-research-method="${id}"]`).press('Enter')
  59  |     await expect(page.getByRole('tab', {name: 'Research', exact: true})).toHaveAttribute('aria-selected', 'true')
  60  |     await expect(page.locator('#researchOutcomes h2')).toBeFocused()
  61  |     await expect(page.locator('#outcomesMethod')).toHaveValue(id)
  62  |     await expect(page.locator('#outcomesFinding')).toBeVisible()
  63  |   }
  64  | })
  65  | test('eleven retired tests are absent from the register and remain accessible in Research', async ({page}) => {
  66  |   await mountDashboardHarness(page, {'/api/sales/research-outcomes': fullReview, '/api/models/register': register})
  67  |   await page.locator('[data-dashboard-page="forecast"]').click()
  68  |   await page.getByRole('tab', {name: 'Past accuracy', exact: true}).click()
  69  |   const filters = page.locator('#modelRegisterFilter')
  70  |   const rows = page.locator('#modelRegisterRows tr')
  71  |   await expect(filters.locator('[data-filter="focus"]')).toHaveAttribute('aria-pressed', 'true')
  72  |   await expect(rows.locator('td:nth-child(3)')).toHaveText([
  73  |     'SO1 · Recorded breakdown', 'SO3 · Seasonal preparedness', 'SO2 · ABC comparison',
  74  |   ])
  75  |   await expect(rows.locator('td:first-child')).toHaveText([
  76  |     'Sales by delivery size', 'Disease and weather preparedness calendar', 'Prior-year ABC versus XGBoost',
  77  |   ])
  78  |   await expect(page.locator('#modelRegisterResultHeading')).toHaveText('Current result')
  79  |   await expect(rows.getByRole('button', {name: 'View original test'})).toHaveCount(3)
  80  |   await expect(page.locator('#modelRegister')).not.toContainText(/failed|failure/i)
  81  | 
  82  |   await filters.locator('[data-filter="all"]').click()
  83  |   await expect(rows).toHaveCount(25)
  84  |   const archived = ['day15', 'signals', 'category_link', 'weather_ranges', 'typhoon_disruption', 'segment_chance',
  85  |     'product_survival', 'readiness_reserve', 'calendar_timing', 'demand_profile', 'volatility_ranges']
  86  |   for (const id of archived) {
  87  |     await expect(rows.locator(`[data-open-research-method="${id}"]`)).toHaveCount(0)
  88  |   }
  89  |   await expect(rows.getByText('Sales by delivery size', {exact: true})).toBeVisible()
  90  |   const search = page.locator('#modelRegisterSearch')
  91  |   await search.fill('DII and RSI')
  92  |   await expect(rows).toHaveText('No models match.')
  93  |   await page.getByRole('button', {name: 'Open test archive'}).press('Enter')
  94  |   await expect(page.locator('#researchOutcomes h2')).toBeFocused()
  95  |   const methods = page.locator('#outcomesMethod')
  96  |   await expect(methods.locator('option')).toHaveCount(36)
  97  |   for (const id of archived) {
  98  |     await methods.selectOption(id)
  99  |     await expect(page.locator('#outcomesFinding')).toHaveText(fullReview.methods.find(m => m.id === id)!.finding)
  100 |     await expect(page.locator('#outcomesVerdict')).toHaveText('Original test failed')
  101 |     await expect(page.locator('#outcomesVerdict')).toBeVisible()
  102 |   }
  103 |   await methods.selectOption('mean6_reference')
  104 |   await expect(page.locator('#outcomesVerdict')).toBeHidden()
  105 | })
  106 | 
  107 | test('study results and archived research keep their related views on mobile', async ({page}) => {
  108 |   test.setTimeout(60_000)
  109 |   await page.setViewportSize({width: 390, height: 900})
  110 |   await mountDashboardHarness(page, {'/api/sales/research-outcomes': data, '/api/models/register': register})
  111 |   const openPage = async (name: string) => {
  112 |     await page.getByRole('button', {name: 'Open navigation', exact: true}).click()
  113 |     await page.locator(`[data-dashboard-page="${name}"]`).click()
  114 |   }
  115 |   await openPage('inventory')
  116 |   await page.getByRole('tab', {name: 'Build a scenario'}).click()
  117 |   const rows = page.locator('#modelRegisterRows')
  118 |   const destinations = [
  119 |     ['split_total', '#salesStreams', 'forecast', 'SO1 · Recorded breakdown'],
  120 |     ['surge_alerts', '#surgePrep', 'inventory', 'SO3 · Seasonal preparedness'],
  121 |     ['abc_classifiers', '[data-abc-research]', 'products', 'SO2 · ABC comparison'],
  122 |   ]
  123 |   for (const [id, target, destination, status] of destinations) {
  124 |     await openPage('forecast')
  125 |     await page.getByRole('tab', {name: 'Past accuracy'}).click()
  126 |     const row = rows.locator('tr').filter({has: page.locator(`[data-open-research-method="${id}"]`)})
  127 |     await expect(row.locator('td').nth(2)).toHaveText(status)
  128 |     await row.locator('[data-open-model-workaround]').press('Enter')
  129 |     await expect(page.locator(`#page-${destination}`)).toHaveClass(/\bactive\b/)
> 130 |     await expect(page.locator(`${target} h2`).first()).toBeFocused()
      |                                                        ^ Error: expect(locator).toBeFocused() failed
  131 |     if (id === 'split_total') await expect(page.locator('#salesStreamsContext')).toHaveAttribute('open', '')
  132 |     if (id === 'surge_alerts') await expect(page.getByRole('tab', {name: 'Stock estimates'})).toHaveAttribute('aria-selected', 'true')
  133 |     if (id === 'abc_classifiers') {
  134 |       await expect(page.getByRole('tab', {name: 'Planning studies', exact: true})).toHaveAttribute('aria-selected', 'true')
  135 |       await expect(page.locator('#productResearchDetails')).toHaveAttribute('open', '')
  136 |       await expect(page.locator('[data-abc-research]')).toBeVisible()
  137 |     }
  138 |   }
  139 |   for (const [id, target, destination] of [
  140 |     ['day15', '#monthEndEstimate', 'forecast'],
  141 |     ['signals', '#ewWarning', 'territory'],
  142 |     ['category_link', '#dsDiseaseSales', 'weather-validation'],
  143 |     ['weather_ranges', '#qrRange', 'forecast'],
  144 |     ['typhoon_disruption', '#surgePrep', 'inventory'],
  145 |     ['segment_chance', '#readinessPanel', 'forecast'],
  146 |   ]) {
  147 |     await openPage('forecast')
  148 |     await page.getByRole('tab', {name: 'Past accuracy'}).click()
  149 |     await page.getByRole('button', {name: 'Open test archive'}).press('Enter')
  150 |     await page.locator('#outcomesMethod').selectOption(id)
  151 |     await page.locator('#outcomesWorkaround button').press('Enter')
  152 |     await expect(page.locator(`#page-${destination}`)).toHaveClass(/\bactive\b/)
  153 |     await expect(page.locator(`${target} h2`).first()).toBeFocused()
  154 |     if (destination === 'forecast') await expect(page.getByRole('tab', {name: 'Outlook'})).toHaveAttribute('aria-selected', 'true')
  155 |     if (id === 'signals') await expect(page.getByRole('tab', {name: 'Seasonal context'})).toHaveAttribute('aria-selected', 'true')
  156 |   }
  157 |   await expect(page.locator('#readinessStatus')).toContainText('Readiness outputs unavailable')
  158 |   await expect(page.locator('#readinessBody')).toBeHidden()
  159 |   await page.getByRole('tab', {name: 'Past accuracy'}).click()
  160 |   await page.getByRole('button', {name: 'Open test archive'}).click()
  161 |   await page.locator('#outcomesMethod').selectOption('weather_ranges')
  162 |   await expect(page.locator('#outcomesWorkaround')).toBeVisible()
  163 |   await expect(page.locator('#outcomesFinding')).toHaveText(data.methods.find(m => m.id === 'weather_ranges')!.finding)
  164 |   await page.locator('#outcomesMethod').selectOption('product_survival')
  165 |   await expect(page.locator('#outcomesWorkaround')).toBeHidden()
  166 |   await page.locator('#outcomesMethod').selectOption('weather_ranges')
  167 |   await page.locator('#outcomesWorkaround button').press('Enter')
  168 |   await expect(page.locator('#qrRange h2')).toBeFocused()
  169 |   await expect(page.getByRole('tab', {name: 'Outlook'})).toHaveAttribute('aria-selected', 'true')
  170 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  171 | })
  172 | test('source failure clears stale study values and exports, then retry restores selection', async ({page}) => {
  173 |   await mountDashboardHarness(page, {'/api/sales/research-outcomes': data})
  174 |   await page.locator('[data-dashboard-page="forecast"]').click()
  175 |   await page.getByRole('tab', {name: 'Research', exact: true}).click()
  176 |   await page.locator('#researchOutcomes').locator('..').locator('> summary').click()
  177 |   await page.locator('#outcomesMethod').selectOption('product_survival')
  178 |   await page.route('http://fixture.gateway/api/sales/research-outcomes', route => route.fulfill({status: 503, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: '{"error":"synthetic source failure"}'}))
  179 |   await page.locator('#outcomesReload').click()
  180 |   await expect(page.locator('#outcomesStatus')).toContainText('No substitute results')
  181 |   await expect(page.locator('#outcomesBody')).toBeHidden(); await expect(page.locator('#outcomesTable')).toBeEmpty()
  182 |   await expect(page.locator('#outcomesExport')).toBeDisabled(); await expect(page.locator('#outcomesEvidenceExport')).toBeDisabled()
  183 |   await page.route('http://fixture.gateway/api/sales/research-outcomes', route => route.fulfill({status: 200, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: JSON.stringify(data)}))
  184 |   await page.locator('#outcomesReload').click()
  185 |   await expect(page.locator('#outcomesMethod')).toHaveValue('product_survival')
  186 |   await expect(page.locator('#outcomesExport')).toBeEnabled()
  187 | })
  188 | test('contract/export reject activation, malformed series and unknown methods', () => {
  189 |   expect(validResearchOutcomes(data)).toBe(true)
  190 |   expect(validResearchOutcomes({...data, activation_allowed: true})).toBe(false)
  191 |   expect(() => researchOutcomeCsv(data, 'invented', 'comparison')).toThrow()
  192 |   expect(validResearchOutcomes({...data, methods: data.methods.map((m, i) => i ? m : {...m, views: [{...m.views[0], observed: []}]})})).toBe(false)
  193 | })
  194 | 
```