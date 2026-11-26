# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: so1-panel.spec.ts >> source failure and invalid scope remove stale plots/table/export; recovery and disposal work
- Location: e2e\so1-panel.spec.ts:86:1

# Error details

```
Error: ENOENT: no such file or directory, open 'D:\Medshield_Main\outputs\so1_dashboard_20261025\test-views.json'
```

# Page snapshot

```yaml
- main [ref=e2]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test'
  2   | import { readFile } from 'node:fs/promises'
  3   | import path from 'node:path'
  4   | import ts from 'typescript'
  5   | import { MEDSHIELD_STYLE } from '../lib/medshieldReference'
  6   | import { DESCRIPTIVE_CHART_STYLE } from '../services/api/descriptive-chart-style'
  7   | 
  8   | test.beforeEach(async ({ page }) => {
  9   |   await page.route('http://so1.test/**', route => route.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }))
  10  |   await page.goto('http://so1.test/')
  11  |   const css = await readFile(path.resolve('app/overrides.css'), 'utf8')
  12  |   // Production mounts page content in a width-constrained main region. The bare
  13  |   // test body is flex; model that region instead of giving it min-content width.
  14  |   await page.setContent('<style>' + MEDSHIELD_STYLE + css + DESCRIPTIVE_CHART_STYLE + '</style><main style="width:100%;min-width:0"><div class="medshield-root"><div id="page-revenue"></div></div></main>')
  15  |   await page.addScriptTag({ path: path.resolve('node_modules/chart.js/dist/chart.umd.js') })
> 16  |   const views = JSON.parse(await readFile(path.resolve('../outputs/so1_dashboard_20261025/test-views.json'), 'utf8'))
      |                            ^ Error: ENOENT: no such file or directory, open 'D:\Medshield_Main\outputs\so1_dashboard_20261025\test-views.json'
  17  |   const scripts = Object.fromEntries(await Promise.all(['so1-panel', 'sales-output-sections'].map(async name => [name,
  18  |     ts.transpileModule(await readFile(path.resolve('services/api/' + name + '.ts'), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText])))
  19  |   await page.evaluate(({ scripts, views }) => {
  20  |     const app = window as any; app.__so1Failure = false; app.__so1WrongScope = false; app.__so1Views = views
  21  |     const modules: Record<string, any> = { 'chart.js/auto': { default: app.Chart }, './api-client': { getJson: async (request: string) => {
  22  |       if (app.__so1Failure) throw Error('source unavailable')
  23  |       const url = new URL(request, location.origin), area = url.searchParams.get('area'), year = url.searchParams.get('year')
  24  |       const data = app.__so1Views[area + '|' + year]
  25  |       if (!data) throw Error('fixture scope unavailable')
  26  |       return app.__so1WrongScope ? { ...data, scope: { ...data.scope, area: 'WRONG' } } : data
  27  |     } } }
  28  |     const load = (name: string) => { if (modules[name]) return modules[name]; const module = { exports: {} as any }; new Function('require', 'module', 'exports', scripts[name])(load, module, module.exports); return module.exports }
  29  |     const root = document.querySelector<HTMLElement>('.medshield-root')!
  30  |     load('sales-output-sections').installSalesOutputSections(root)
  31  |     app.__disposeSo1 = load('so1-panel').installSo1Panel(root)
  32  |   }, { scripts, views })
  33  |   await page.getByRole('tab', { name: 'Territory baseline', exact: true }).click()
  34  |   await expect(page.locator('#so1Status')).toContainText('Validated Databricks diagnostics loaded')
  35  | })
  36  | 
  37  | for (const width of [1440, 390]) test(`territory/year controls, primary chart, uncertainty and exact CSV at ${width}px`, async ({ page }, info) => {
  38  |   await page.setViewportSize({ width, height: 1000 })
  39  |   await page.selectOption('#so1Area', 'QUEZON'); await page.selectOption('#so1Year', '2026')
  40  |   await expect(page.locator('#so1MonthlyTable tbody tr')).toHaveCount(9)
  41  |   await expect(page.locator('#so1Scope')).toContainText('2026-01–2026-09')
  42  |   await expect(page.locator('#so1Scope')).toContainText('independent of the topbar')
  43  |   await expect(page.locator('#so1YoyTable')).toContainText('01, 02, 03, 04, 05, 06, 07, 08, 09')
  44  |   await expect(page.locator('#so1Context')).toContainText('down (peak 10)')
  45  |   await expect(page.locator('#so1Context')).toContainText('up (peak 6)')
  46  |   await expect(page.locator('#so1DailyStatus')).toContainText('does not refit')
  47  |   const chart = await page.evaluate(() => { const c = (window as any).Chart.getChart(document.getElementById('so1MonthlyChart')); return { labels: c.data.labels, values: c.data.datasets[0].data, spanGaps: c.data.datasets[0].spanGaps } })
  48  |   expect(chart.labels).toEqual(Array.from({ length: 9 }, (_, i) => '2026-' + String(i + 1).padStart(2, '0')))
  49  |   expect(chart.spanGaps).toBe(false)
  50  |   const fixture = await page.evaluate(() => (window as any).__so1Views['QUEZON|2026'])
  51  |   expect(chart.values).toEqual(fixture.months.map((r: any) => r.revenue))
  52  |   const download = page.waitForEvent('download'); await page.getByRole('button', { name: 'Export monthly baseline' }).click()
  53  |   const csv = await readFile((await (await download).path())!, 'utf8')
  54  |   const rows = csv.trim().replace(/^\uFEFF/, '').split('\r\n').map(line => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(m => m[1].replace(/""/g, '"')))
  55  |   expect(rows).toHaveLength(10)
  56  |   for (let i = 0; i < 9; i++) { expect(rows[i + 1][0]).toBe(chart.labels[i]); expect(Number(rows[i + 1][1])).toBe(chart.values[i]) }
  57  |   expect(rows[1][rows[0].indexOf('diagnostic_sha256')]).toBe(fixture.checksum)
  58  |   await expect(page.locator('#so1MonthlyChart')).toBeVisible()
  59  |   await expect(page.locator('#so1MonthlyTable')).toBeHidden()
  60  |   await page.locator('#so1SupportingDetails > summary').click()
  61  |   const dailyDownload = page.waitForEvent('download'); await page.getByRole('button', { name: 'Export daily comparison values' }).click()
  62  |   const dailyCsv = await readFile((await (await dailyDownload).path())!, 'utf8')
  63  |   expect(dailyCsv).toContain('conditional_diagnostic_not_verified_actual_sales')
  64  |   expect(dailyCsv).toContain('assumed_zero_dates_in_month')
  65  |   expect(dailyCsv).toContain('daily_stress_aggregated')
  66  |   const overflow = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth,
  67  |     elements: Array.from(document.querySelectorAll('*')).filter(el => el.getBoundingClientRect().right > innerWidth + 1)
  68  |       .slice(0, 12).map(el => ({ tag: el.tagName, id: el.id, class: el.className, width: el.getBoundingClientRect().width })) }))
  69  |   if (overflow.scroll > overflow.width + 1) console.log(JSON.stringify(overflow))
  70  |   expect(overflow.scroll <= overflow.width + 1).toBe(true)
  71  |   await page.locator('#so1Panel').screenshot({ path: info.outputPath('so1-' + width + '.png') })
  72  | })
  73  | 
  74  | test('whole missing months stay null and no-history territory has no replacement daily fit', async ({ page }) => {
  75  |   const first = await page.evaluate(() => { const c = (window as any).Chart.getChart(document.getElementById('so1MonthlyChart')); return { labels: c.data.labels, values: c.data.datasets[0].data } })
  76  |   expect(first.values[first.labels.indexOf('2017-05')]).toBeNull()
  77  |   await page.selectOption('#so1Area', 'ALBAY')
  78  |   await expect(page.locator('#so1DailyStatus')).toContainText('No daily fit has enough')
  79  |   await expect(page.locator('#so1Segment')).toBeDisabled()
  80  |   expect(await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('so1DailyChart')))).toBeUndefined()
  81  |   await expect(page.locator('#so1Mapping')).toContainText('Proposed mapping; not approved')
  82  |   const trend = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('so1MonthlyChart')).data.datasets[1].data)
  83  |   expect(trend.every((v: unknown) => v === null)).toBe(true)
  84  | })
  85  | 
  86  | test('source failure and invalid scope remove stale plots/table/export; recovery and disposal work', async ({ page }) => {
  87  |   await page.evaluate(() => { (window as any).__so1Failure = true })
  88  |   await page.getByRole('button', { name: 'Reload source', exact: true }).click()
  89  |   await expect(page.locator('#so1Status')).toContainText('unavailable from Databricks')
  90  |   await expect(page.locator('#so1MonthlyTable tbody tr')).toHaveCount(0)
  91  |   await expect(page.locator('#so1Export')).toBeDisabled()
  92  |   expect(await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('so1MonthlyChart')))).toBeUndefined()
  93  |   await page.evaluate(() => { (window as any).__so1Failure = false; (window as any).__so1WrongScope = true })
  94  |   await page.getByRole('button', { name: 'Reload source', exact: true }).click()
  95  |   await expect(page.locator('#so1Status')).toContainText('unavailable from Databricks')
  96  |   await page.evaluate(() => { (window as any).__so1WrongScope = false })
  97  |   await page.getByRole('button', { name: 'Reload source', exact: true }).click()
  98  |   await expect(page.locator('#so1Status')).toContainText('Validated Databricks')
  99  |   await page.evaluate(() => (window as any).__disposeSo1())
  100 |   await expect(page.locator('#so1Panel')).toHaveCount(0)
  101 | })
  102 | 
  103 | test('keyboard activation and navigation retain independent filters', async ({ page }) => {
  104 |   await page.selectOption('#so1Area', 'QUEZON'); await page.selectOption('#so1Year', '2025')
  105 |   await page.getByRole('tab', { name: 'Change investigation', exact: true }).click()
  106 |   await page.getByRole('tab', { name: 'Change investigation', exact: true }).press('ArrowRight')
  107 |   await expect(page.getByRole('tab', { name: 'Territory baseline', exact: true })).toHaveAttribute('aria-selected', 'true')
  108 |   await expect(page.locator('#so1Area')).toHaveValue('QUEZON')
  109 |   await expect(page.locator('#so1Year')).toHaveValue('2025')
  110 | })
  111 | 
```