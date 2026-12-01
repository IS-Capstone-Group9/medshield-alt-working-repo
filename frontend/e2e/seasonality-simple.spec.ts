import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { mountDashboardHarness } from './helpers/dashboard-harness'
import type { StlResponse } from '../services/api/stl-panel'

// Invented reconciled components; no live warehouse values or acceptance implied.
const fixture: StlResponse = {
  release: { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy' },
  parameters: { period: 12, seasonal_window: 13, robust: true, missing_policy: 'no_fill' },
  candidate: { release_id: 'fixture-stl', table: 'fixture.gold.stl', delta_version: 0, package_sha256: 'fixture-package', records_sha256: 'fixture-rows', monthly_sha256: 'fixture-months' },
  rows: Array.from({ length: 81 }, (_, index) => {
    const year = 2020 + Math.floor(index / 12), month = index % 12 + 1
    const period = `${year}-${String(month).padStart(2, '0')}`
    const trend = 1_000_000 + index * 10_000
    const seasonal = year === 2026 ? [100000, 0, -50000, 250000, -200000, 300000, 150000, 10000, 500000][month - 1] : (month - 6) * 10000
    const residual = index % 10 === 0 ? 20000 : -1000
    return { period, observed: trend + seasonal + residual, trend, seasonal, residual,
      segment_start: period < '2023-02' ? '2020-01' : '2023-03', segment_end: period < '2023-02' ? '2023-01' : '2026-09' }
  }).filter(row => row.period !== '2023-02'),
}
async function open(page: Page, width = 1440, data: unknown = fixture, unavailable = false) {
  await page.setViewportSize({ width, height: 1050 })
  await page.clock.setFixedTime(new Date('2026-11-27T04:00:00Z'))
  await mountDashboardHarness(page, { '/api/seasonality/stl': unavailable ? undefined : data })
  await page.evaluate(() => (window as any).showPage('revenue'))
  await page.locator('[data-sales-output-tab="seasonality"]').click()
}

for (const width of [1440, 824, 390, 320]) {
  test(`Seasonality is concise, full-width and readable at ${width}px`, async ({ page }, info) => {
    await open(page, width)
    await expect(page.locator('#stlStatus')).toContainText('80 months analyzed · Jan 2020–Sep 2026')
    await expect(page.locator('#descriptiveStlPanel .stl-evidence')).toHaveText('Historical estimate · Under review · Not a forecast')
    await expect(page.locator('#stlReadingGuide')).toContainText('Together, they add back to recorded sales')
    await expect(page.locator('#stlMonthExample [data-stl-part="trend"]')).toHaveText('₱1.8M')
    await expect(page.locator('#stlMonthExample [data-stl-part="observed"]')).toHaveAttribute('title', '₱2,320,000.00')
    await expect(page.locator('#stlPatternYear')).toHaveCount(0)
    await expect(page.locator('#stlMonthlyPattern')).toHaveCount(0)
    await expect(page.locator('#stlTrendChart')).toBeVisible()
    await expect(page.locator('#stlSeasonalChart')).toBeVisible()
    await expect(page.locator('#stlPatternCard')).toContainText('not monthly sales totals or changes from last year')
    await expect(page.locator('#stlUnusualCard')).toContainText('does not prove a cause or an error')
    for (const id of ['#stlComponentDetails', '#salesSeasonalityNotes']) await expect(page.locator(id)).not.toHaveAttribute('open')
    await expect(page.locator('#stlResidualDetail')).toHaveCount(0)
    await expect(page.locator('#stlResidualChart')).toBeVisible()
    await expect(page.locator('#salesBreakdownDetails')).toBeHidden()
    await expect(page.locator('#salesSupportingEvidence')).toBeHidden()
    await expect(page.locator('#salesGrowthFilters')).toBeHidden()
    const rects = await page.evaluate(() => ['#descriptiveStlPanel', '#stlMonthExample', '#stlTrendCard', '#stlPatternCard', '#stlUnusualCard'].map(selector => {
      const r = document.querySelector(selector)!.getBoundingClientRect(); return { width: r.width, y: r.y, height: r.height }
    }))
    rects.slice(1).forEach((rect, index) => {
      expect(rect.width).toBe(rects[0].width)
      if (index) expect(rect.y).toBeGreaterThanOrEqual(rects[index].y + rects[index].height)
    })
    const plot = await page.locator('#stlSeasonalChart').evaluate(canvas => {
      const chart = (window as any).Chart.getChart(canvas)
      return { labels: chart.data.labels, data: chart.data.datasets[0].data }
    })
    expect(plot.labels).toHaveLength(81); expect(plot.labels[0]).toBe('2020-01'); expect(plot.labels.at(-1)).toBe('2026-09')
    expect(plot.data[plot.labels.indexOf('2023-02')]).toBeNull()
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await page.screenshot({ path: info.outputPath(`seasonality-${width}.png`), fullPage: true })
    const month = page.locator('#stlExampleMonth')
    await month.focus(); await month.press('Home')
    await expect(month).toHaveValue('2020-01'); await expect(month).toBeFocused()
    await expect(page.locator('[data-stl-part="trend"]')).toHaveAttribute('title', '₱1,000,000.00')
    expect(await page.locator('#stlSeasonalChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(plot.data)
    await page.locator('#salesSeasonalityNotes > summary').press('Enter')
    await expect(page.locator('#salesSupportingEvidence')).toBeVisible()
    await page.locator('[data-sales-output-tab="growth"]').click()
    await expect(page.locator('#growthEvidenceMore #salesSupportingEvidence')).toHaveCount(1)
    await page.locator('[data-sales-output-tab="trend"]').click()
    await expect(page.locator('#salesTrendEvidence #salesSupportingEvidence')).toHaveCount(1)
  })
}

for (const width of [1440, 320]) test(`STL investigation chooses any fitted month and defaults to the latest at ${width}px`, async ({ page }, info) => {
  const data = { ...fixture, rows: fixture.rows.map(row => row.period === '2021-10' ? { ...row, residual: 12_000_000, observed: row.trend + row.seasonal + 12_000_000 } : row) }
  await open(page, width, data)
  await page.evaluate(() => {
    (window as any).__stlInvestigations = []
    window.addEventListener('medshield:diagnostic-open', event => (window as any).__stlInvestigations.push((event as CustomEvent).detail))
  })
  const select = page.getByRole('combobox', { name: 'Month to investigate', exact: true })
  await expect(select).toHaveValue('2026-09')
  await expect(page.locator('#stlUnusualCard > .analytical-finding')).toContainText('October 2021')
  await expect(page.getByRole('button', { name: 'Investigate 2026-09', exact: true })).toBeVisible()
  for (const missing of ['2023-02', '2026-10', '2026-11']) await expect(select.locator(`option[value="${missing}"]`)).toHaveCount(0)
  await select.focus(); await select.press('Home')
  await expect(select).toHaveValue('2020-01')
  await expect(page.locator('#stlExampleMonth')).toHaveValue('2020-01')
  await page.locator('#stlExampleMonth').selectOption('2026-08')
  await expect(select).toHaveValue('2026-08')
  for (const [period, end] of [['2026-09', '30'], ['2021-10', '31'], ['2024-02', '29']]) {
    await select.selectOption(period)
    await expect(page.locator('#stlExampleMonth')).toHaveValue(period)
    await page.getByRole('button', { name: 'Investigate ' + period, exact: true }).click()
    expect(await page.evaluate(() => (window as any).__stlInvestigations.at(-1))).toEqual({
      start_date: period + '-01', end_date: period + '-' + end, label: 'STL residual period ' + period, expected_release: data.release,
    })
    await page.locator('[data-sales-output-tab="seasonality"]').click()
  }
  await expect(page.locator('#stlUnusualCard > .analytical-finding')).toContainText('October 2021')
  await expect(page.locator('#stlResidualChart')).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.locator('#stlUnusualCard').screenshot({ path: info.outputPath(`investigation-${width}.png`) })
})

for (const width of [1440, 320]) test(`selected July 2023 stays highlighted across STL charts at ${width}px`, async ({ page }, info) => {
  await open(page, width)
  const before = await page.locator('#descriptiveStlPanel canvas').evaluateAll(nodes => nodes.map(canvas => (window as any).Chart.getChart(canvas).data.datasets.map((dataset: any) => dataset.data)))
  await page.locator('#stlInvestigationMonth').selectOption('2023-07')
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
  for (const id of ['stlTrendChart', 'stlSeasonalChart', 'stlResidualChart']) {
    const canvas = page.locator('#' + id)
    await expect(canvas).toHaveAttribute('data-selected-month', '2023-07')
    await expect(canvas).toHaveAttribute('aria-label', /Selected month: July 2023/)
    const rendered = await canvas.evaluate(node => {
      const chart = (window as any).Chart.getChart(node)
      const index = chart.data.labels.indexOf('2023-07')
      const x = chart.scales.x.getPixelForValue(index)
      const ratio = chart.currentDevicePixelRatio
      const pixel = [...chart.ctx.getImageData(Math.round((x + 2) * ratio), Math.round((chart.chartArea.top + 35) * ratio), 1, 1).data]
      return { points: chart.getDatasetMeta(0).data.flatMap((point: any, i: number) => point.options.radius === 5 ? [chart.data.labels[i]] : []), pixel }
    })
    expect(rendered.points).toEqual(['2023-07'])
    expect(rendered.pixel[0]).toBeGreaterThan(rendered.pixel[1])
    expect(rendered.pixel[1]).toBeGreaterThan(rendered.pixel[2])
    expect(rendered.pixel[3]).toBeGreaterThan(0)
  }
  expect(await page.locator('#descriptiveStlPanel canvas').evaluateAll(nodes => nodes.map(canvas => (window as any).Chart.getChart(canvas).data.datasets.map((dataset: any) => dataset.data)))).toEqual(before)
  await page.locator('#stlUnusualCard').screenshot({ path: info.outputPath(`july-2023-${width}.png`) })
  await page.locator('#stlExampleMonth').selectOption('2024-02')
  for (const id of ['stlTrendChart', 'stlSeasonalChart', 'stlResidualChart']) {
    await expect(page.locator('#' + id)).toHaveAttribute('data-selected-month', '2024-02')
    expect(await page.locator('#' + id).evaluate(node => {
      const chart = (window as any).Chart.getChart(node)
      return chart.getDatasetMeta(0).data.flatMap((point: any, i: number) => point.options.radius === 5 ? [chart.data.labels[i]] : [])
    })).toEqual(['2024-02'])
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('a source-month example preserves every supplied component and all-history charts/CSV stay independent of date filters', async ({ page }) => {
  await open(page)
  const before = await page.locator('#stlTrendCard canvas').evaluate(canvas => {
    const chart = (window as any).Chart.getChart(canvas)
    return { labels: chart.data.labels, data: chart.data.datasets.map((d: any) => d.data), gaps: chart.data.datasets.map((d: any) => d.spanGaps) }
  })
  const gap = before.labels.indexOf('2023-02')
  expect(before.data.map((d: Array<number | null>) => d[gap])).toEqual([null, null]); expect(before.gaps).toEqual([false, false])
  // Independently look up the supplied row at every plotted date; no averaging, new fit or truncation.
  const expected = (key: 'observed' | 'trend' | 'seasonal' | 'residual') => before.labels.map((period: string) => fixture.rows.find(row => row.period === period)?.[key] ?? null)
  expect(before.data).toEqual([expected('observed'), expected('trend')])
  for (const key of ['seasonal', 'residual'] as const) expect(await page.locator(key === 'seasonal' ? '#stlSeasonalChart' : '#stlResidualChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(expected(key))
  await expect(page.locator('#stlExampleMonth option[value="2023-02"]')).toHaveCount(0)
  for (const row of fixture.rows.filter(row => row.period.startsWith('2026'))) {
    await page.locator('#stlExampleMonth').selectOption(row.period)
    for (const key of ['trend', 'seasonal', 'residual', 'observed'] as const) await expect(page.locator(`[data-stl-part="${key}"]`)).toHaveAttribute('title', row[key].toLocaleString('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 }))
  }
  await page.evaluate(async () => { const app = window as any; app.setCustomDateRange('2025-01-01', '2025-03-31'); app.setDescriptivePeriod('custom', false); app.setDescriptiveGranularity('monthly'); await new Promise(requestAnimationFrame) })
  await expect(page.locator('#stlExampleMonth')).toHaveValue('2026-09')
  expect(await page.locator('#stlTrendCard canvas').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(before.data[0])
  await page.locator('#stlComponentDetails > summary').focus()
  await expect(page.locator('#stlComponentDetails > summary')).toBeFocused()
  await page.locator('#stlComponentDetails > summary').press('Enter')
  await expect(page.locator('#stlComponentDetails')).toHaveJSProperty('open', true)
  await expect(page.locator('#stlResidualChart')).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export STL components', exact: true }).click()
  const csv = await readFile((await (await download).path())!, 'utf8')
  expect(csv.trim().split('\r\n')).toHaveLength(fixture.rows.length + 1)
  expect(csv).toContain('fixture-stl'); expect(csv).toContain('candidate_not_approved')
  // CSV retains exact provider components, not the compact display amounts or the selected pattern year.
  const may = fixture.rows.find(row => row.period === '2026-05')!
  expect(csv).toContain(`"${may.period}","${may.observed}","${may.trend}","${may.seasonal}","${may.residual}"`)
  expect(csv).not.toContain('"2023-02"')
})

for (const mode of ['unavailable', 'empty', 'invalid']) test(`Seasonality ${mode} shows no substitute pattern or values`, async ({ page }) => {
  await open(page, 390, mode === 'empty' ? { ...fixture, rows: [] } : { ...fixture, rows: [{ ...fixture.rows[0], seasonal: null }] }, mode === 'unavailable')
  await expect(page.locator('#descriptiveStlPanel [role="status"]')).toContainText('Seasonal analysis is unavailable')
  await expect(page.locator('#descriptiveStlPanel canvas')).toHaveCount(0)
  await expect(page.locator('#stlMonthExample')).toHaveCount(0)
})

for (const values of [[0, 0], [10, 20], [-5, -10]]) test(`source-month explanation preserves the sign and zero in ${values.join(', ')}`, async ({ page }) => {
  const rows = values.map((seasonal, index) => ({ period: `2025-0${index + 1}`, observed: 100 + seasonal, trend: 100, seasonal, residual: 0, segment_start: '2025-01', segment_end: '2025-02' }))
  await open(page, 390, { ...fixture, rows })
  await expect(page.locator('[data-stl-part="seasonal"]')).toHaveText(values[1] === 0 ? '₱0' : values[1] < 0 ? '₱10' : '₱20')
  await expect(page.locator('[data-stl-operator="seasonal"]')).toHaveText(values[1] < 0 ? '−' : '+')
  expect(await page.locator('#stlSeasonalChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual(values)
  await expect(page.locator('#stlExampleMonth option')).toHaveCount(2)
})

test('the displayed parts reconstruct a hand-worked recorded sale; seasonal plot selection only changes the example', async ({ page }) => {
  // 100 + 20 - 5 = 115, and 80 - 10 + 0 = 70. Components are not averaged or re-estimated.
  const rows = [
    { period: '2025-01', observed: 115, trend: 100, seasonal: 20, residual: -5, segment_start: '2025-01', segment_end: '2025-03' },
    { period: '2025-02', observed: 70, trend: 80, seasonal: -10, residual: 0, segment_start: '2025-01', segment_end: '2025-03' },
    { period: '2025-03', observed: 127, trend: 120, seasonal: 5, residual: 2, segment_start: '2025-01', segment_end: '2025-03' },
  ]
  await open(page, 1440, { ...fixture, rows })
  await page.locator('#stlExampleMonth').selectOption('2025-01')
  await expect(page.locator('.stl-equation strong')).toHaveText(['₱100', '₱20', '₱5', '₱115'])
  await expect(page.locator('.stl-equation > span')).toHaveText(['+', '−', '='])
  const seasonalCanvas = page.locator('#stlSeasonalChart')
  await seasonalCanvas.evaluate(async canvas => {
    await document.fonts.ready
    canvas.scrollIntoView({ behavior: 'instant', block: 'center' })
  })
  // The chart initializes while its workspace is hidden and resizes on the next frame.
  const plottedMonth = () => seasonalCanvas.evaluate(canvas => {
    const chart = (window as any).Chart.getChart(canvas)
    const bounds = canvas.getBoundingClientRect()
    if (!chart?.chartArea?.width || Math.abs(chart.width - bounds.width) > 1) return null
    return {
      x: bounds.left + chart.scales.x.getPixelForValue(1),
      y: bounds.top + (chart.chartArea.top + chart.chartArea.bottom) / 2,
    }
  })
  await expect.poll(async () => {
    const point = await plottedMonth()
    if (!point) return null
    return page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, point)
  }).toBe('stlSeasonalChart')
  const point = (await plottedMonth())!
  await page.mouse.click(point.x, point.y)
  await expect(page.locator('#stlExampleMonth')).toHaveValue('2025-02')
  await expect(page.locator('#stlInvestigationMonth')).toHaveValue('2025-02')
  await expect(page.locator('#stlSeasonalChart')).toHaveAttribute('data-selected-month', '2025-02')
  await expect(page.getByRole('button', { name: 'Investigate 2025-02', exact: true })).toBeVisible()
  await expect(page.locator('.stl-equation strong')).toHaveText(['₱80', '₱10', '₱0', '₱70'])
  await expect(page.locator('.stl-equation > span')).toHaveText(['−', '+', '='])
  expect(await page.locator('#stlSeasonalChart').evaluate(canvas => (window as any).Chart.getChart(canvas).data.datasets[0].data)).toEqual([20, -10, 5])
})

test('independently fitted adjacent segments keep a break in every component', async ({ page }) => {
  const rows = [
    { period: '2025-01', observed: 115, trend: 100, seasonal: 20, residual: -5, segment_start: '2025-01', segment_end: '2025-01' },
    { period: '2025-02', observed: 70, trend: 80, seasonal: -10, residual: 0, segment_start: '2025-02', segment_end: '2025-02' },
  ]
  await open(page, 390, { ...fixture, rows })
  const data = await page.locator('#descriptiveStlPanel canvas').evaluateAll(nodes => nodes.map(canvas => {
    const chart = (window as any).Chart.getChart(canvas)
    return { labels: chart.data.labels, values: chart.data.datasets[0].data, span: chart.data.datasets[0].spanGaps }
  }))
  expect(data.map(chart => chart.labels)).toEqual(Array(3).fill(['2025-01', 'Segment boundary', '2025-02']))
  expect(data.map(chart => chart.values)).toEqual([[115, null, 70], [20, null, -10], [-5, null, 0]])
  expect(data.map(chart => chart.span)).toEqual([false, false, false])
  await expect(page.locator('#stlExampleMonth option')).toHaveCount(2)
})
