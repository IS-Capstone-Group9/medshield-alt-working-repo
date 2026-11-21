# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tournament-opening.spec.ts >> company research opens on development and keeps each window/export aligned at 1440px
- Location: e2e\tournament-opening.spec.ts:46:3

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator:  locator('[data-tournament-stage]')
Expected: "development"
Received: "inspected_extension"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" with timeout 5000ms
  - waiting for locator('[data-tournament-stage]')
    14 × locator resolved to <select data-tournament-stage="">…</select>
       - unexpected value "inspected_extension"

```

```yaml
- combobox "Research window":
  - 'option "Development origins: Dec 2022–Jun 2024"'
  - 'option "Retrospective audit origins: Dec 2024–Jun 2025"'
  - 'option "Inspected extension origins: Dec 2025–Mar 2026" [selected]'
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import fs from 'node:fs'
  3   | import path from 'node:path'
  4   | import ts from 'typescript'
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
> 49  |     await expect(page.locator('[data-tournament-stage]')).toHaveValue('development')
      |                                                           ^ Error: expect(locator).toHaveValue(expected) failed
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
  103 |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true)
  104 |     await page.locator('[data-tournament]').screenshot({ path: info.outputPath(`tournament-${width}.png`), animations: 'disabled' })
  105 |     fs.writeFileSync(info.outputPath('window-parity.json'), JSON.stringify({ evidence: 'captured-response replay', width, observations, selection_changed: false, live_source_read: false }, null, 2))
  106 |   })
  107 | }
  108 | 
  109 | test('reload, source failure and source replacement clear evidence and return to the development view', async ({ page }) => {
  110 |   const source = await setup(page)
  111 |   await page.selectOption('[data-tournament-stage]', 'inspected_extension')
  112 |   source.failSource(true)
  113 |   await page.locator('[data-tournament-reload]').click()
  114 |   await expect(page.locator('[data-tournament-status]')).toContainText('unavailable')
  115 |   await expect(page.locator('[data-tournament-export]')).toBeDisabled()
  116 |   await expect(page.locator('[data-tournament-points] tbody tr')).toHaveCount(0)
  117 |   await expect(page.locator('[data-tournament-understandingbox]')).toBeHidden()
  118 |   source.failSource(false)
  119 |   await page.locator('[data-tournament-reload]').click()
  120 |   await expect(page.locator('[data-tournament-stage]')).toHaveValue('development')
  121 |   await expect(page.locator('[data-tournament-status]')).toContainText('19/19')
  122 |   await page.evaluate(() => document.querySelector('main')!.dispatchEvent(new Event('medshield:source-reloaded')))
  123 |   await expect(page.locator('[data-tournament-export]')).toBeDisabled()
  124 |   await expect(page.locator('[data-tournament-points] tbody tr')).toHaveCount(0)
  125 |   await page.locator('[data-tournament-reload]').click()
  126 |   await expect(page.locator('[data-tournament-stage]')).toHaveValue('development')
  127 | })
  128 | 
```