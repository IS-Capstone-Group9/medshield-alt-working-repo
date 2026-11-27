# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: seasonality-simple.spec.ts >> the displayed parts reconstruct a hand-worked recorded sale; seasonal plot selection only changes the example
- Location: e2e\seasonality-simple.spec.ts:126:1

# Error details

```
Error: expect(locator).toHaveValue(expected) failed

Locator:  locator('#stlExampleMonth')
Expected: "2025-02"
Received: "2025-01"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" with timeout 5000ms
  - waiting for locator('#stlExampleMonth')
    14 × locator resolved to <select id="stlExampleMonth">…</select>
       - unexpected value "2025-01"

```

```yaml
- combobox "Explain a month":
  - option "January 2025" [selected]
  - option "February 2025"
```

# Test source

```ts
  42  |     await expect(page.locator('#stlUnusualCard')).toContainText('does not prove a cause or an error')
  43  |     for (const id of ['#stlResidualDetail', '#stlComponentDetails', '#salesSeasonalityNotes']) await expect(page.locator(id)).not.toHaveAttribute('open')
  44  |     await expect(page.locator('#salesBreakdownDetails')).toBeHidden()
  45  |     await expect(page.locator('#salesSupportingEvidence')).toBeHidden()
  46  |     await expect(page.locator('#salesGrowthFilters')).toBeHidden()
  47  |     const rects = await page.evaluate(() => ['#descriptiveStlPanel', '#stlMonthExample', '#stlTrendCard', '#stlPatternCard', '#stlUnusualCard'].map(selector => {
  48  |       const r = document.querySelector(selector)!.getBoundingClientRect(); return { width: r.width, y: r.y, height: r.height }
  49  |     }))
  50  |     rects.slice(1).forEach((rect, index) => {
  51  |       expect(rect.width).toBe(rects[0].width)
  52  |       if (index) expect(rect.y).toBeGreaterThanOrEqual(rects[index].y + rects[index].height)
  53  |     })
  54  |     const plot = await page.locator('#stlSeasonalChart').evaluate(canvas => {
  55  |       const chart = (window as any).Chart.getChart(canvas)
  56  |       return { labels: chart.data.labels, data: chart.data.datasets[0].data }
  57  |     })
  58  |     expect(plot.labels).toHaveLength(81); expect(plot.labels[0]).toBe('2020-01'); expect(plot.labels.at(-1)).toBe('2026-09')
  59  |     expect(plot.data[plot.labels.indexOf('2023-02')]).toBeNull()
  60  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  61  |     await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  62  |     await page.screenshot({ path: info.outputPath(`seasonality-${width}.png`), fullPage: true })
  63  |     const month = page.locator('#stlExampleMonth')
  64  |     await month.focus(); await month.press('Home')
  65  |     await expect(month).toHaveValue('2020-01'); await expect(month).toBeFocused()
  66  |     await expect(page.locator('[data-stl-part="trend"]')).toHaveAttribute('title', '₱1,000,000.00')
  67  |     expect(await page.locator('#stlSeasonalChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(plot.data)
  68  |     await page.locator('#salesSeasonalityNotes > summary').press('Enter')
  69  |     await expect(page.locator('#salesSupportingEvidence')).toBeVisible()
  70  |     await page.locator('[data-sales-output-tab="growth"]').click()
  71  |     await expect(page.locator('#growthEvidenceMore #salesSupportingEvidence')).toHaveCount(1)
  72  |     await page.locator('[data-sales-output-tab="trend"]').click()
  73  |     await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  74  |   })
  75  | }
  76  | 
  77  | test('a source-month example preserves every supplied component and all-history charts/CSV stay independent of date filters', async ({ page }) => {
  78  |   await open(page)
  79  |   const before = await page.locator('#stlTrendCard canvas').evaluate(canvas => {
  80  |     const chart = (window as any).Chart.getChart(canvas)
  81  |     return { labels: chart.data.labels, data: chart.data.datasets.map((d: any) => d.data), gaps: chart.data.datasets.map((d: any) => d.spanGaps) }
  82  |   })
  83  |   const gap = before.labels.indexOf('2023-02')
  84  |   expect(before.data.map((d: Array<number | null>) => d[gap])).toEqual([null, null]); expect(before.gaps).toEqual([false, false])
  85  |   // Independently look up the supplied row at every plotted date; no averaging, new fit or truncation.
  86  |   const expected = (key: 'observed' | 'trend' | 'seasonal' | 'residual') => before.labels.map((period: string) => fixture.rows.find(row => row.period === period)?.[key] ?? null)
  87  |   expect(before.data).toEqual([expected('observed'), expected('trend')])
  88  |   for (const key of ['seasonal', 'residual'] as const) expect(await page.locator(key === 'seasonal' ? '#stlSeasonalChart' : '#stlResidualChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(expected(key))
  89  |   await expect(page.locator('#stlExampleMonth option[value="2023-02"]')).toHaveCount(0)
  90  |   for (const row of fixture.rows.filter(row => row.period.startsWith('2026'))) {
  91  |     await page.locator('#stlExampleMonth').selectOption(row.period)
  92  |     for (const key of ['trend', 'seasonal', 'residual', 'observed'] as const) await expect(page.locator(`[data-stl-part="${key}"]`)).toHaveAttribute('title', row[key].toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 }))
  93  |   }
  94  |   await page.evaluate(async () => { const app = window as any; app.setCustomDateRange('2025-01-01', '2025-03-31'); app.setDescriptivePeriod('custom', false); app.setDescriptiveGranularity('monthly'); await new Promise(requestAnimationFrame) })
  95  |   await expect(page.locator('#stlExampleMonth')).toHaveValue('2026-09')
  96  |   expect(await page.locator('#stlTrendCard canvas').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(before.data[0])
  97  |   await page.locator('#stlComponentDetails > summary').focus()
  98  |   await expect(page.locator('#stlComponentDetails > summary')).toBeFocused()
  99  |   await page.locator('#stlComponentDetails > summary').press('Enter')
  100 |   await expect(page.locator('#stlComponentDetails')).toHaveJSProperty('open', true)
  101 |   await page.locator('#stlResidualDetail > summary').press('Enter')
  102 |   await expect(page.locator('#stlResidualDetail canvas')).toBeVisible()
  103 |   const download = page.waitForEvent('download')
  104 |   await page.getByRole('button', { name: 'Export STL components', exact: true }).click()
  105 |   const csv = await readFile((await (await download).path())!, 'utf8')
  106 |   expect(csv.trim().split('\r\n')).toHaveLength(fixture.rows.length + 1)
  107 |   expect(csv).toContain('fixture-stl'); expect(csv).toContain('candidate_not_approved')
  108 |   // CSV retains exact provider components, not the compact display amounts or the selected pattern year.
  109 |   const may = fixture.rows.find(row => row.period === '2026-05')!
  110 |   expect(csv).toContain(`"${may.period}","${may.observed}","${may.trend}","${may.seasonal}","${may.residual}"`)
  111 |   expect(csv).not.toContain('"2023-02"')
  112 | })
  113 | 
  114 | for (const mode of ['unavailable', 'empty', 'invalid']) test(`Seasonality ${mode} shows no substitute pattern or values`, async ({ page }) => {
  115 |   await open(page, 390, mode === 'empty' ? { ...fixture, rows: [] } : { ...fixture, rows: [{ ...fixture.rows[0], seasonal: null }] }, mode === 'unavailable')
  116 |   await expect(page.locator('#descriptiveStlPanel [role="status"]')).toContainText('Seasonal analysis is unavailable')
  117 |   await expect(page.locator('#descriptiveStlPanel canvas')).toHaveCount(0)
  118 |   await expect(page.locator('#stlMonthExample')).toHaveCount(0)
  119 | })
  120 | 
  121 | for (const values of [[0, 0], [10, 20], [-5, -10]]) test(`source-month explanation preserves the sign and zero in ${values.join(', ')}`, async ({ page }) => {
  122 |   const rows = values.map((seasonal, index) => ({ period: `2025-0${index + 1}`, observed: 100 + seasonal, trend: 100, seasonal, residual: 0, segment_start: '2025-01', segment_end: '2025-02' }))
  123 |   await open(page, 390, { ...fixture, rows })
  124 |   await expect(page.locator('[data-stl-part="seasonal"]')).toHaveText(values[1] === 0 ? '₱0' : values[1] < 0 ? '₱10' : '₱20')
  125 |   await expect(page.locator('[data-stl-operator="seasonal"]')).toHaveText(values[1] < 0 ? '−' : '+')
  126 |   expect(await page.locator('#stlSeasonalChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(values)
  127 |   await expect(page.locator('#stlExampleMonth option')).toHaveCount(2)
  128 | })
  129 | 
  130 | test('the displayed parts reconstruct a hand-worked recorded sale; seasonal plot selection only changes the example', async ({ page }) => {
  131 |   // 100 + 20 - 5 = 115, and 80 - 10 + 0 = 70. Components are not averaged or re-estimated.
  132 |   const rows = [
  133 |     { period: '2025-01', observed: 115, trend: 100, seasonal: 20, residual: -5, segment_start: '2025-01', segment_end: '2025-02' },
  134 |     { period: '2025-02', observed: 70, trend: 80, seasonal: -10, residual: 0, segment_start: '2025-01', segment_end: '2025-02' },
  135 |   ]
  136 |   await open(page, 1440, { ...fixture, rows })
  137 |   await page.locator('#stlExampleMonth').selectOption('2025-01')
  138 |   await expect(page.locator('.stl-equation strong')).toHaveText(['₱100', '₱20', '₱5', '₱115'])
  139 |   await expect(page.locator('.stl-equation > span')).toHaveText(['+', '−', '='])
  140 |   await page.locator('#stlSeasonalChart').scrollIntoViewIfNeeded()
  141 |   const point = await page.locator('#stlSeasonalChart').evaluate(canvas => {
> 142 |     const chart = (window as any).Chart.getChart(canvas), point = chart.getDatasetMeta(0).data[1], bounds = canvas.getBoundingClientRect()
      |                                                  ^ Error: expect(locator).toHaveValue(expected) failed
  143 |     return { x: bounds.left + point.x - 1, y: bounds.top + point.y - 1 }
  144 |   })
  145 |   await page.mouse.click(point.x, point.y)
  146 |   await expect(page.locator('#stlExampleMonth')).toHaveValue('2025-02')
  147 |   await expect(page.locator('.stl-equation strong')).toHaveText(['₱80', '₱10', '₱0', '₱70'])
  148 |   await expect(page.locator('.stl-equation > span')).toHaveText(['−', '+', '='])
  149 |   expect(await page.locator('#stlSeasonalChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual([20, -10])
  150 | })
  151 | 
  152 | test('independently fitted adjacent segments keep a break in every component', async ({ page }) => {
  153 |   const rows = [
  154 |     { period: '2025-01', observed: 115, trend: 100, seasonal: 20, residual: -5, segment_start: '2025-01', segment_end: '2025-01' },
  155 |     { period: '2025-02', observed: 70, trend: 80, seasonal: -10, residual: 0, segment_start: '2025-02', segment_end: '2025-02' },
  156 |   ]
  157 |   await open(page, 390, { ...fixture, rows })
  158 |   const data = await page.locator('#descriptiveStlPanel canvas').evaluateAll(nodes => nodes.map(canvas => {
  159 |     const chart = (window as any).Chart.getChart(canvas)
  160 |     return { labels: chart.data.labels, values: chart.data.datasets[0].data, span: chart.data.datasets[0].spanGaps }
  161 |   }))
  162 |   expect(data.map(chart => chart.labels)).toEqual(Array(3).fill(['2025-01', 'Segment boundary', '2025-02']))
  163 |   expect(data.map(chart => chart.values)).toEqual([[115, null, 70], [20, null, -10], [-5, null, 0]])
  164 |   expect(data.map(chart => chart.span)).toEqual([false, false, false])
  165 |   await expect(page.locator('#stlExampleMonth option')).toHaveCount(2)
  166 | })
  167 | 
```