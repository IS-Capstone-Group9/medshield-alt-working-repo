# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tournament-opening.spec.ts >> company research opens on development and keeps each window/export aligned at 390px
- Location: e2e\tournament-opening.spec.ts:46:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: true
Received: false

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate
```

# Page snapshot

```yaml
- main [ref=e2]:
  - region "Lead 1, 3 and 6 PHP tournament research" [ref=e4]:
    - heading "Lead 1, 3 and 6 · PHP forecast research" [level=2] [ref=e5]
    - paragraph [ref=e6]: Recorded itemized net sales · All buyers · Contracts excluded · PHP. Independent of Analysis filters. Model execution used retained history; current Gold is checked before display. This is retrospective research, with no operational activation.
    - generic [ref=e7]:
      - generic [ref=e8]:
        - text: Research window
        - combobox "Research window" [active] [ref=e9]:
          - 'option "Development origins: Dec 2022–Jun 2024"'
          - 'option "Retrospective audit origins: Dec 2024–Jun 2025" [selected]'
          - 'option "Inspected extension origins: Dec 2025–Mar 2026"'
      - generic [ref=e10]:
        - text: Months ahead
        - combobox "Months ahead" [ref=e11]:
          - option "1" [selected]
          - option "3"
          - option "6"
      - generic [ref=e12]:
        - text: Model
        - combobox "Model" [ref=e13]:
          - option "last_value"
          - option "seasonal_naive"
          - option "mean_3"
          - option "mean_6" [selected]
          - option "ets_none"
          - option "ets_damped"
          - option "prophet_cp0.01_sp0.1"
          - option "prophet_cp0.01_sp1.0"
          - option "prophet_cp0.01_sp10.0"
          - option "prophet_cp0.05_sp0.1"
          - option "prophet_cp0.05_sp1.0"
          - option "prophet_cp0.05_sp10.0"
          - option "prophet_cp0.1_sp0.1"
          - option "prophet_cp0.1_sp1.0"
          - option "prophet_cp0.1_sp10.0"
          - option "sarima_ar_seasonal"
          - option "sarima_airline"
          - option "ridge_direct_a1"
          - option "ridge_direct_a10"
          - option "ridge_recursive_a1"
          - option "ridge_recursive_a10"
          - option "hist_gbdt_direct"
      - button "Reload tournament research" [ref=e14] [cursor=pointer]
      - button "Export tournament review" [ref=e15] [cursor=pointer]
    - status [ref=e16]: "7/7 predictions available · 1 month(s) ahead · Retrospective audit origins: Dec 2024–Jun 2025. Publication and operational approval are pending."
    - note "How to use the sales forecast evidence" [ref=e17]:
      - paragraph [ref=e18]: "Predicts monthly recorded itemized sales in pesos, not medicine units. mean 6 at 1 month(s) ahead: average absolute miss ₱3,490,281.39 across 7/7 historical predictions. Research only; future reliability is not established."
      - group [ref=e19]:
        - generic "What does this result mean for planning?" [ref=e20]
    - paragraph [ref=e21]: "Development-only reference for lead 1: mean_6 · RESEARCH_RULE_CHALLENGER_SELECTED. Frozen rule: MASE < 1, MAE below last-value and seasonal-naive baselines, absolute normalized bias ≤ 5%. Audit/extension results do not select a winner. Existing model selections remain unchanged."
    - paragraph [ref=e22]: MAE PHP 3,490,281.39 · WAPE 58.23% · Signed bias PHP -2,257,391.52 · MASE 0.93. Positive bias means overprediction. Origin-local seasonal-naive training scale; MASE < 1 alone does not establish holdout superiority.
    - generic "Recorded PHP sales and retrospective predictions; exact values in table" [ref=e24]
    - paragraph [ref=e25]: Scroll tables sideways on narrow screens to read every column. Keyboard users can focus a table region and use the arrow keys.
    - region "Tournament prediction table" [ref=e26]:
      - table [ref=e27]:
        - rowgroup [ref=e28]:
          - row [ref=e29]:
            - columnheader "Origin" [ref=e30]
            - columnheader "Target" [ref=e31]
            - columnheader "Lead" [ref=e32]
            - columnheader "Recorded PHP" [ref=e33]
            - columnheader "Predicted PHP" [ref=e34]
            - columnheader "Prediction − actual PHP" [ref=e35]
            - columnheader "Availability" [ref=e36]
        - rowgroup [ref=e37]:
          - row [ref=e38]:
            - cell "2024-12" [ref=e39]
            - cell "2025-01" [ref=e40]
            - cell "1" [ref=e41]
            - cell "2,737,512.18" [ref=e42]
            - cell "2,209,131.36" [ref=e43]
            - cell "-528,380.82" [ref=e44]
            - cell "Retrospective prediction" [ref=e45]
          - row [ref=e46]:
            - cell "2025-01" [ref=e47]
            - cell "2025-02" [ref=e48]
            - cell "1" [ref=e49]
            - cell "8,895,702.32" [ref=e50]
            - cell "2,245,465.2" [ref=e51]
            - cell "-6,650,237.12" [ref=e52]
            - cell "Retrospective prediction" [ref=e53]
          - row [ref=e54]:
            - cell "2025-02" [ref=e55]
            - cell "2025-03" [ref=e56]
            - cell "1" [ref=e57]
            - cell "1,982,968.5" [ref=e58]
            - cell "3,272,145.91" [ref=e59]
            - cell "1,289,177.41" [ref=e60]
            - cell "Retrospective prediction" [ref=e61]
          - row [ref=e62]:
            - cell "2025-03" [ref=e63]
            - cell "2025-04" [ref=e64]
            - cell "1" [ref=e65]
            - cell "4,439,483.87" [ref=e66]
            - cell "3,280,088.73" [ref=e67]
            - cell "-1,159,395.14" [ref=e68]
            - cell "Retrospective prediction" [ref=e69]
          - row [ref=e70]:
            - cell "2025-04" [ref=e71]
            - cell "2025-05" [ref=e72]
            - cell "1" [ref=e73]
            - cell "7,999,318.65" [ref=e74]
            - cell "3,785,814.17" [ref=e75]
            - cell "-4,213,504.48" [ref=e76]
            - cell "Retrospective prediction" [ref=e77]
          - row [ref=e78]:
            - cell "2025-05" [ref=e79]
            - cell "2025-06" [ref=e80]
            - cell "1" [ref=e81]
            - cell "12,502,958.23" [ref=e82]
            - cell "4,937,620.61" [ref=e83]
            - cell "-7,565,337.62" [ref=e84]
            - cell "Retrospective prediction" [ref=e85]
          - row [ref=e86]:
            - cell "2025-06" [ref=e87]
            - cell "2025-07" [ref=e88]
            - cell "1" [ref=e89]
            - cell "3,400,386.81" [ref=e90]
            - cell "6,426,323.96" [ref=e91]
            - cell "3,025,937.15" [ref=e92]
            - cell "Retrospective prediction" [ref=e93]
    - group [ref=e94]:
      - generic "All models at this window and lead" [ref=e95]
    - paragraph [ref=e96]: Gold tournament_6f48c17c1e581864a42b5e34acc0747eff008fc7e8b87155e8bab0562d92055d · Dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10 · Fact Delta 0 · Artifact SHA-256 6f48c17c1e581864a42b5e34acc0747eff008fc7e8b87155e8bab0562d92055d · Registration SHA-256 de9493b198e85768cbdbd42ea05ebb52618c51fd93cae020cc086d2eecc03c65 · Execution 2026-10-30T19:52:07.191736+08:00
    - paragraph [ref=e97]: New registration is not an untouched future holdout. Revised retained source has no verified historical availability vintages. No operational publication or clinical/unit/geographic approval. Retrospective target sets differ by lead; compare models within the same stage and lead. Missing Prophet dependencies remain unavailable; incomplete models cannot enter selection. Prediction minus actual is the error sign; positive bias means overprediction. PHP sales forecasts do not establish unit demand, regional coverage, procurement quantities or TP consequences. Existing operational and frozen model selections are unchanged. No future forecast or calibrated interval is supplied.
```

# Test source

```ts
  5   | import { MEDSHIELD_STYLE } from '../lib/medshieldReference'
  6   | import type { TournamentResearch } from '../services/api/tournament-research'
  7   | 
  8   | // Saved gateway capture replay. These tests do not establish a new live Gold read.
  9   | const captured = JSON.parse(fs.readFileSync(path.resolve('../outputs/current_integration_20261105/final/source-tournament.json'), 'utf8')) as TournamentResearch
  10  | const compiled = ts.transpileModule(fs.readFileSync(path.resolve('services/api/tournament-research.ts'), 'utf8'), {
  11  |   compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  12  | }).outputText
  13  | 
  14  | async function setup(page: Page) {
  15  |   let unavailable = false
  16  |   await page.route('http://medshield.test/**', route => route.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }))
  17  |   await page.route('http://medshield.test/api/sales/tournament-research', route => route.fulfill({
  18  |     status: unavailable ? 503 : 200, contentType: 'application/json', body: JSON.stringify(unavailable ? { error: 'SOURCE_UNAVAILABLE' } : captured),
  19  |   }))
  20  |   await page.goto('http://medshield.test/')
  21  |   const globalStyles = fs.readFileSync(path.resolve('app/globals.css'), 'utf8')
  22  |   await page.setContent(`<style>${globalStyles}\n${MEDSHIELD_STYLE}</style><style>body{margin:0}main{max-width:1120px;margin:auto;padding:16px;box-sizing:border-box}</style><main class="medshield-root"><section class="page active"><div data-forecast-validation></div></section></main>`)
  23  |   await page.addScriptTag({ path: path.resolve('node_modules/chart.js/dist/chart.umd.js') })
  24  |   await page.addScriptTag({ content: `(function(){const exports={};const require=(name)=>{
  25  |     if(name==='chart.js/auto')return {default:window.Chart};
  26  |     if(name==='./api-client')return {getJson:async(url,options)=>{
  27  |       const response=await fetch('http://medshield.test'+url,options);
  28  |       if(!response.ok)throw Error('Source unavailable');return response.json();}};
  29  |     throw Error('Unexpected dependency '+name);
  30  |   };${compiled};window.disposeTournament=exports.installTournamentResearch(document.querySelector('main'));})()` })
  31  |   await expect(page.locator('[data-tournament-export]')).toBeEnabled()
  32  |   return { failSource: (value: boolean) => { unavailable = value } }
  33  | }
  34  | 
  35  | async function csv(page: Page) {
  36  |   const waiting = page.waitForEvent('download')
  37  |   await page.locator('[data-tournament-export]').click()
  38  |   const download = await waiting
  39  |   const content = fs.readFileSync((await download.path())!, 'utf8').replace(/^\uFEFF/, '').trim()
  40  |   const records = content.split(/\r?\n/).map(line => Array.from(line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g), match => match[1].replace(/""/g, '"')))
  41  |   const header = records.shift()!
  42  |   return { filename: download.suggestedFilename(), rows: records.map(row => Object.fromEntries(header.map((key, index) => [key, row[index]]))) }
  43  | }
  44  | 
  45  | for (const width of [1440, 390]) {
  46  |   test(`company research opens on development and keeps each window/export aligned at ${width}px`, async ({ page }, info) => {
  47  |     await page.setViewportSize({ width, height: 1000 })
  48  |     await setup(page)
  49  |     await expect(page.locator('[data-tournament-stage]')).toHaveValue('development')
  50  |     await expect(page.locator('[data-tournament-lead]')).toHaveValue('1')
  51  |     await expect(page.locator('[data-tournament-model]')).toHaveValue(captured.selections.find(s => s.lead_months === 1)!.model_id)
  52  |     await expect(page.locator('[data-tournament-status]')).toContainText('19/19')
  53  |     await expect(page.locator('[data-tournament-metrics]')).toContainText('71.66%')
  54  |     const observations = []
  55  |     for (const stage of ['development', 'retrospective_audit', 'inspected_extension'] as const) {
  56  |       await page.selectOption('[data-tournament-stage]', stage)
  57  |       const model = await page.locator('[data-tournament-model]').inputValue()
  58  |       const group = captured.groups.find(g => g.stage === stage && g.model_id === model && g.lead_months === 1)!
  59  |       const points = captured.points.filter(p => p.stage === stage && p.model_id === model && p.lead_months === 1).sort((a, b) => a.target_period.localeCompare(b.target_period))
  60  |       await expect(page.locator('[data-tournament-points] tbody tr')).toHaveCount(group.expected_cases)
  61  |       await expect(page.locator('[data-tournament-status]')).toContainText(`${group.n}/${group.expected_cases}`)
  62  |       await expect(page.locator('[data-tournament-metrics]')).toContainText(`${group.wape!.toLocaleString('en-PH', { maximumFractionDigits: 2 })}%`)
  63  |       const chart = await page.locator('[data-tournament-chart]').evaluate(canvas => {
  64  |         const c = (window as any).Chart.getChart(canvas)
  65  |         return c.data.datasets.map((d: { data: number[] }) => d.data)
  66  |       })
  67  |       expect(chart).toEqual([points.map(p => p.actual), points.map(p => p.prediction)])
  68  |       const output = await csv(page)
  69  |       expect(output.filename).toContain(stage)
  70  |       expect(output.rows).toHaveLength(points.length)
  71  |       for (let index = 0; index < points.length; index++) {
  72  |         const row = output.rows[index]
  73  |         expect(row.stage).toBe(stage)
  74  |         expect(row.origin_month).toBe(points[index].origin_period)
  75  |         expect(Number(row.actual_php)).toBe(points[index].actual)
  76  |         expect(Number(row.prediction_php)).toBe(points[index].prediction)
  77  |         expect(row.dataset_id).toBe(captured.source.dataset_id)
  78  |         for (const key of ['publication_approved', 'activation_allowed', 'operational_approval', 'financial_release_approved']) expect(row[key]).toBe('false')
  79  |       }
  80  |       observations.push({ stage, cases: points.length, wape: group.wape, csv: output.filename })
  81  |     }
  82  |     await page.selectOption('[data-tournament-stage]', 'development')
  83  |     for (const lead of [3, 6]) {
  84  |       await page.selectOption('[data-tournament-lead]', String(lead))
  85  |       await expect(page.locator('[data-tournament-model]')).toHaveValue(captured.selections.find(s => s.lead_months === lead)!.model_id)
  86  |       await expect(page.locator('[data-tournament-points] tbody tr')).toHaveCount(19)
  87  |     }
  88  |     await page.selectOption('[data-tournament-lead]', '1')
  89  |     const unavailable = captured.groups.find(g => g.stage === 'development' && g.lead_months === 1 && g.n === 0)!
  90  |     await page.selectOption('[data-tournament-model]', unavailable.model_id)
  91  |     await expect(page.locator('[data-tournament-status]')).toContainText('0/19')
  92  |     await expect(page.locator('[data-tournament-metrics]')).toContainText('WAPE Unavailable')
  93  |     const absent = await csv(page)
  94  |     expect(absent.rows).toHaveLength(19)
  95  |     expect(absent.rows.every(row => row.prediction_php === '' && row.group_wape_pct === '')).toBe(true)
  96  |     await page.selectOption('[data-tournament-model]', captured.selections[0].model_id)
  97  |     const stageSelect = page.locator('[data-tournament-stage]')
  98  |     await stageSelect.focus()
  99  |     await expect(stageSelect).toBeFocused()
  100 |     await stageSelect.press('ArrowDown')
  101 |     await stageSelect.press('Enter')
  102 |     await expect(stageSelect).toHaveValue('retrospective_audit')
  103 |     if (width === 390) {
  104 |       const tableRegion = page.getByRole('region', { name: 'Tournament prediction table', exact: true })
> 105 |       await expect.poll(() => tableRegion.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true)
      |                                                                                                           ^ Error: expect(received).toBe(expected) // Object.is equality
  106 |       await tableRegion.focus()
  107 |       await tableRegion.press('ArrowRight')
  108 |       await expect.poll(() => tableRegion.evaluate(element => element.scrollLeft)).toBeGreaterThan(0)
  109 |       await tableRegion.evaluate(element => { element.scrollLeft = 0 })
  110 |     }
  111 |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  112 |     await page.locator('.tournament-research').screenshot({ path: info.outputPath(`tournament-${width}.png`), animations: 'disabled' })
  113 |     fs.writeFileSync(info.outputPath('window-parity.json'), JSON.stringify({ evidence: 'captured-response replay', width, observations, selection_changed: false, live_source_read: false }, null, 2))
  114 |   })
  115 | }
  116 | 
  117 | test('reload, source failure and source replacement clear evidence and return to the development view', async ({ page }) => {
  118 |   const source = await setup(page)
  119 |   await page.selectOption('[data-tournament-stage]', 'inspected_extension')
  120 |   source.failSource(true)
  121 |   await page.locator('[data-tournament-reload]').click()
  122 |   await expect(page.locator('[data-tournament-status]')).toContainText('unavailable')
  123 |   await expect(page.locator('[data-tournament-export]')).toBeDisabled()
  124 |   await expect(page.locator('[data-tournament-points] tbody tr')).toHaveCount(0)
  125 |   await expect(page.locator('[data-tournament-understandingbox]')).toBeHidden()
  126 |   source.failSource(false)
  127 |   await page.locator('[data-tournament-reload]').click()
  128 |   await expect(page.locator('[data-tournament-stage]')).toHaveValue('development')
  129 |   await expect(page.locator('[data-tournament-status]')).toContainText('19/19')
  130 |   await page.evaluate(() => document.querySelector('main')!.dispatchEvent(new Event('medshield:source-reloaded')))
  131 |   await expect(page.locator('[data-tournament-export]')).toBeDisabled()
  132 |   await expect(page.locator('[data-tournament-points] tbody tr')).toHaveCount(0)
  133 |   await page.locator('[data-tournament-reload]').click()
  134 |   await expect(page.locator('[data-tournament-stage]')).toHaveValue('development')
  135 | })
  136 | 
```