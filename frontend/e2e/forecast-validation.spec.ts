import { test, expect } from '@playwright/test'
import path from 'node:path'
import { readFile } from 'node:fs/promises'
import { MEDSHIELD_MARKUP, MEDSHIELD_STYLE } from '../lib/medshieldReference'
import { getExecutableDashboardScript } from '../services/api/dashboard-engine'
import { execFileSync } from 'node:child_process'
import { publishedForecastEvidence } from '../services/api/published-forecast-adapter'

// Actual gateway evaluator; this is contract evidence, not a deployed model receipt.
function evidence(originPeriod = '2025-12', displayPeriod = '2026-09', includeEstimates = false) {
  const code = `const { benchmarkView, benchmarkNames, monthIndex, monthLabel } = require('./src/forecastEvidence.ts');
  const originPeriod = '${originPeriod}', displayPeriod = '${displayPeriod}';
  const origin = monthIndex(originPeriod)
  const series = new Map(Array.from({length:72}, (_, i) => [origin - 71 + i, 1000 + i * 10]))
  const payload = {
    status: 'retrospective_benchmark_evidence', publication_status: 'unpublished', reporting_coverage_status: 'unverified',
    scope: {sector:'All', product:'', metric:'revenue', unit:'PHP'}, products: [], models:benchmarkNames,
    origin:originPeriod,last_actual_period:originPeriod,observed_months:72,months_since_origin:monthIndex(displayPeriod)-origin-1,
    actuals:[...series].map(([period,actual]) => ({period:monthLabel(period),actual})),
    source:{file:'isolated TypeScript fixture',checksum:'fixture-checksum',as_of:displayPeriod+'-27'},
    limitations:['Reporting completeness and model publication are unverified.'],
    views:Object.fromEntries([3,6,12].map(h => [String(h),benchmarkView(series,origin,h,'company','net_sales',monthIndex(displayPeriod),${includeEstimates})]))
  }
  console.log(JSON.stringify(payload));`
  return JSON.parse(execFileSync('node', ['--import', 'tsx', '-e', code], {cwd:path.resolve('../backend'),encoding:'utf8'}))
}

test.beforeEach(async ({ page }) => {
  await page.route('http://medshield.test/**', route => route.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }))
  await page.goto('http://medshield.test/')
  await page.setContent(`<style>${MEDSHIELD_STYLE}</style>${MEDSHIELD_MARKUP}`)
  await page.evaluate(() => { window.fetch = async () => new Response('{}', { status: 503 }) })
  await page.addScriptTag({ path: path.resolve('node_modules/chart.js/dist/chart.umd.js') })
  await page.evaluate(script => new Function(script)(), getExecutableDashboardScript())
  await page.evaluate(() => (window as any).showPage('forecast'))
  // Legacy cases explicitly exercise the twelve-month display; the user default is now three.
  await page.selectOption('#forecastHorizon', '12')
})

test('Q4 baseline estimates use latest actuals with chart, table and CSV parity', async ({ page }, testInfo) => {
  expect(await page.locator('#forecastHorizon option[value="3"]').evaluate((option: HTMLOptionElement) => option.defaultSelected)).toBe(true)
  await page.selectOption('#forecastHorizon', '3')
  await page.evaluate(data => (window as any).setForecastValidationData(data), evidence('2026-09', '2026-10', true))
  await expect(page.locator('#forecastMonthlyMethod')).toHaveText('Uses the average of the latest six calendar months.')
  await expect(page.locator('#forecastEstimateSummary')).toContainText('2026-10 – 2026-12')
  await expect(page.locator('#forecastEstimateSummary')).toContainText('recorded sales through 2026-09')
  await expect(page.locator('#forecastEstimateTable tbody tr')).toHaveCount(3)
  await expect(page.locator('#forecastEstimateTable tbody th')).toHaveText(['2026-10', '2026-11', '2026-12'])
  await expect(page.locator('#forecastEstimateTable tbody td:nth-child(2)')).toHaveText(['1,685', '1,685', '1,685'])
  const chart = await page.evaluate(() => {
    const data = (window as any).Chart.getChart(document.getElementById('forecastChart')).data
    return {labels:data.labels.slice(-3), predictions:data.datasets.find((d: {label:string;data:number[]}) => d.label.includes('estimate (unpublished)')).data.slice(-3)}
  })
  expect(chart).toEqual({labels:['2026-10', '2026-11', '2026-12'], predictions:[1685, 1685, 1685]})
  const download = page.waitForEvent('download')
  await page.locator('#forecastExport').click()
  const csv = await readFile((await (await download).path())!, 'utf8')
  const estimates = csv.split('\r\n').filter(line => line.includes('Unpublished baseline estimate'))
  expect(estimates).toHaveLength(3)
  expect(estimates[0]).toContain('"2026-10","Unpublished baseline estimate","","1685","","","2026-09","1"')
  expect(estimates.every(row => row.includes('"unpublished"') && row.includes('future_prediction_not_scored'))).toBe(true)
  await page.locator('#forecastMonthlyDetails > summary').click()
  await expect(page.locator('#forecastEstimateTable')).toBeVisible()
  await page.setViewportSize({width:390, height:844})
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await expect.poll(() => page.locator('#forecastEstimateTable').evaluate(table => table.scrollWidth <= table.clientWidth + 1)).toBe(true)
  await page.locator('#forecastChart').scrollIntoViewIfNeeded()
  await page.screenshot({path:testInfo.outputPath('q4-estimates-mobile.png')})
  await page.evaluate(() => (window as any).setForecastValidationData(null, 'Source unavailable'))
  await expect(page.locator('#forecastEstimatePanel')).toBeHidden()
  await expect(page.locator('#forecastEstimateTable')).toBeEmpty()
  await expect(page.locator('#forecastExport')).toBeDisabled()
})

test('monthly estimates keep the selected historical error, example and missing month visible by default', async ({ page }) => {
  await page.selectOption('#forecastHorizon', '3')
  const payload = evidence('2026-09', '2026-11', true)
  await page.evaluate(data => (window as any).setForecastValidationData(data), payload)
  await expect(page.locator('#forecastMonthlyMetrics dt')).toHaveText(['RecordedSep 2026', 'CandidateNov 2026', 'CandidateDec 2026', 'CandidateJan 2027'])
  await expect(page.locator('#forecastMonthlyMetrics dd')).toHaveText(['₱1.71K', '₱1.69K', '₱1.69K', '₱1.69K'])
  await expect(page.locator('#forecastMonthlyError')).toBeVisible()
  await expect(page.locator('#forecastMonthlyError')).toHaveText('2.6%')
  await expect(page.locator('#forecastMonthlyErrorScope')).toContainText('3 months tested')
  await expect(page.locator('#forecastMonthlyExampleTitle')).toHaveText('September 2026 example')
  await expect(page.locator('#forecastMonthlyExampleMiss')).toHaveText('₱55 low')
  await expect(page.locator('#forecastGapNote')).toHaveCount(0)
  await expect(page.locator('#forecastMonthlyDetails')).not.toHaveAttribute('open')
  const plot = await page.locator('#forecastChart').evaluate(canvas => {
    const chart = (window as any).Chart.getChart(canvas)
    const october = chart.data.labels.indexOf('2026-10')
    const pointAt = (series: number, period: string) => {
      const index = chart.data.labels.indexOf(period)
      const point = chart.getDatasetMeta(series).data[index]
      return [point.x - chart.scales.x.getPixelForValue(index), point.y - chart.scales.y.getPixelForValue(chart.data.datasets[series].data[index])]
    }
    return { datasetVisibility: chart.data.datasets.map((_d: unknown, i: number) => chart.isDatasetVisible(i)),
      octoberActual: chart.data.datasets[0].data[october], octoberEstimate: chart.data.datasets[2].data[october],
      firstVisible: chart.scales.x.min, labels: chart.data.labels, spanGaps: chart.options.spanGaps,
      beforeVisible: chart.data.datasets[0].data[chart.scales.x.min - 1],
      coordinates: [...pointAt(0, '2026-09'), ...pointAt(2, '2026-11')] }
  })
  expect(plot.datasetVisibility).toEqual([true, false, true])
  expect(plot.octoberActual).toBeNull()
  expect(plot.octoberEstimate).toBeNull()
  expect(plot.labels[plot.firstVisible]).toBe('2026-04')
  expect(plot.beforeVisible).toBeNull()
  expect(plot.spanGaps).toBe(false)
  plot.coordinates.forEach(value => expect(value).toBeCloseTo(0))
  await page.selectOption('#forecastHorizon', '6')
  await expect(page.locator('#forecastMonthlyErrorScope')).toContainText('6 months tested')
  await expect(page.locator('#forecastMonthlyPreviewScope')).toHaveText('First 3 of 6 requested months')
  await page.evaluate(() => (window as any).setForecastValidationData(null, 'Source unavailable'))
  await expect(page.locator('#forecastMonthlyError')).toHaveText('Unavailable')
  await expect(page.locator('#forecastMonthlyErrorExample')).toBeHidden()
  await expect(page.locator('#forecastMonthlyExampleMiss')).toBeEmpty()
  await expect(page.locator('#forecastMonthlyMetrics')).toBeHidden()
  await expect(page.locator('#forecastMonthlyChartCard')).toBeHidden()
})

test('baseline estimates cannot overwrite recorded months or gain approval', async ({page}) => {
  for (const change of [{period:'2026-09'}, {publication_approved:true}, {actual:123}, {origin:'2025-12'}]) {
    const payload = evidence('2026-09', '2026-10', true)
    Object.assign(payload.views['3'].models.recent_mean_6.candidate_estimates[0], change)
    await page.evaluate(data => (window as any).setForecastValidationData(data), payload)
    await expect(page.locator('#forecastStatus')).toContainText('Revenue estimates rejected')
    await expect(page.locator('#forecastEstimatePanel')).toBeHidden()
    await expect(page.locator('#forecastExport')).toBeDisabled()
  }
})

test('TypeScript evidence renders real comparisons, fixed origins, unavailable future leads and matching CSV', async ({ page }) => {
  const payload = evidence()
  await page.evaluate(data => (window as any).setForecastValidationData(data), payload)
  await expect(page.locator('#forecastWindow')).toContainText('2026-09 to 2027-08')
  await expect(page.locator('#forecastWindow')).toContainText('12 displayed months · true forecast leads 9–20')
  await expect(page.locator('#forecastWindow')).toContainText('8 closed months behind')
  await expect(page.locator('#forecastBenchmarkTable')).not.toContainText('Prophet')
  await expect(page.locator('#forecastBenchmarkTable tbody tr')).toHaveCount(4)
  await expect(page.locator('#forecastEvaluationScope')).toContainText('fixed_origin_multi_step')
  await expect(page.locator('#forecastCoverage')).toContainText('coverage: Unavailable')
  await expect(page.locator('#forecastStatus')).toContainText('unpublished')
  await expect(page.locator('#forecastUseSummary')).toContainText('Exploratory revenue estimates')
  await expect(page.locator('#forecastUseSummary')).toContainText('Revenue planning only')
  await expect(page.locator('#forecastErrorContext')).toContainText('2025-01 to 2025-12')
  await expect(page.locator('#forecastErrorContext')).toContainText('backtest origins: 2024-12')
  await expect(page.locator('#forecastErrorContext')).toContainText('actual leads: 1–12')
  await expect(page.locator('#toggleDohOverlay')).toHaveCount(0)
  await expect(page.locator('#decompBaseTrend')).toHaveCount(0)
  const chart = () => page.evaluate(() => {
    const data = (window as any).Chart.getChart(document.getElementById('forecastChart')).data
    return {labels:data.labels,actuals:data.datasets[0].data,backtest:data.datasets[1].data,names:data.datasets.map((d:any)=>d.label)}
  })
  let displayed = await chart()
  expect(displayed.labels).toHaveLength(24)
  expect(displayed.labels.at(-1)).toBe('2025-12')
  expect(displayed.actuals.filter((v:any)=>v!==null)).toHaveLength(24)
  expect(displayed.names).toHaveLength(2)
  expect(displayed.names.some((name: string) => name.includes('future prediction'))).toBe(false)
  await expect(page.locator('#forecastPlotScope')).toContainText('Historical chart only')
  await expect(page.locator('#forecastEvidenceTable tbody tr')).toHaveCount(44)
  await page.selectOption('#forecastHorizon','3')
  await expect(page.locator('#forecastWindow')).toContainText('true forecast leads 9–11')
  displayed = await chart()
  expect(displayed.backtest.filter((v:any)=>v!==null)).toEqual(Array(3).fill(1655))
  await expect(page.locator('#kpiForecastMae')).toHaveText('₱45.00')
  const downloadPromise = page.waitForEvent('download')
  await page.locator('#forecastExport').click()
  const csv = await readFile((await (await downloadPromise).path())!,'utf8')
  expect(csv).toContain('"2026-11","Future prediction","","","","","2025-12","11"')
  expect(csv).toContain('"unpublished_forecast"')
  expect(csv).toContain('"recent_mean_6","fixed_origin_multi_step"')
  expect(csv).not.toContain('Prophet')
  expect(csv).not.toContain('2026-12')
  await page.setViewportSize({width:390,height:844})
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true)
})

test('scope changes and failures clear old model metrics and charts', async ({ page }) => {
  await page.evaluate(data => {
    const app = window as any
    app.setForecastValidationData(data)
    app.forecastChanges=[]
    window.addEventListener('medshield:forecast-change',()=>app.forecastChanges.push((document.getElementById('forecastSector') as HTMLSelectElement).value))
  },evidence())
  await page.getByRole('group', {name:'Buyer scope'}).getByRole('checkbox', {name:'Unknown', exact:true}).check()
  expect(await page.evaluate(()=>(window as any).forecastChanges.at(-1))).toBe('Unknown')
  const blocked={...evidence(),status:'blocked',scope:{sector:'Unknown',product:'',metric:'revenue',unit:'PHP'},views:{},models:{}}
  await page.evaluate(data=>(window as any).setForecastValidationData(data),blocked)
  await expect(page.locator('#forecastWindow')).toContainText('No eligible model evidence')
  await expect(page.locator('#kpiForecastMae')).toHaveText('Unavailable')
  await expect(page.locator('#forecastExport')).toBeDisabled()
  expect(await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('forecastChart'))===undefined)).toBe(true)
  await page.evaluate(()=>(window as any).setForecastValidationData(null,'Source unavailable'))
  await expect(page.locator('#forecastStatus')).toContainText('Source unavailable:')
  await expect(page.locator('#forecastUseSummary')).toHaveText('Forecast use unavailable.')
  await expect(page.locator('#forecastErrorContext')).toBeEmpty()
})

test('pending evidence stays loading, disables exports and then exposes a real failure', async ({page}) => {
  await page.evaluate(() => (window as any).setForecastValidationData(null, 'Loading source-backed forecast evidence…'))
  await expect(page.locator('#forecastStatus')).toHaveText('Loading (can take up to a minute)')
  await expect(page.locator('#forecastTakeaway')).not.toContainText('unavailable')
  await expect(page.locator('[data-forecast-validation]')).toHaveAttribute('aria-busy', 'true')
  await expect(page.locator('#forecastLoadingProgress')).toBeVisible()
  await expect(page.locator('#forecastExport')).toBeDisabled()
  await expect(page.locator('#forecastExportReason')).toHaveText('Export disabled while source evidence loads.')
  // Changing display controls must not turn a pending request into an error.
  await page.evaluate(() => (window as any).renderForecastValidation())
  await expect(page.locator('#forecastStatus')).toHaveText('Loading (can take up to a minute)')
  await page.evaluate(() => (window as any).setForecastValidationData(null, 'Warehouse returned 503'))
  await expect(page.locator('#forecastStatus')).toHaveText('Source unavailable: Warehouse returned 503')
  await expect(page.locator('#forecastLoadingProgress')).toBeHidden()
  await expect(page.locator('[data-forecast-validation]')).toHaveAttribute('aria-busy', 'false')
  await expect(page.locator('#kpiForecastWape')).toHaveText('Unavailable')
  await expect(page.locator('#forecastExport')).toBeDisabled()
})

test('future years are supported and open-month actuals are rejected', async ({page}) => {
  const data=evidence('2027-12','2028-01')
  await page.evaluate(data=>(window as any).setForecastValidationData(data),data)
  await expect(page.locator('#forecastWindow')).toContainText('2028-01 to 2028-12')
  await expect(page.locator('#forecastWindow')).toContainText('last actual 2027-12')
  data.actuals.push({period:'2028-01',actual:4})
  await page.evaluate(data=>(window as any).setForecastValidationData(data),data)
  await expect(page.locator('#forecastStatus')).toContainText('actuals must be valid closed calendar months')
  await expect(page.locator('#forecastExport')).toBeDisabled()
})

test('published adapter preserves run, true lead, interval and export evidence', async ({ page }) => {
  const release = { schema_version: '2', status: 'published', publication_status: 'approved', model_id: 'seasonal_naive', run_id: 'fixture-run', release_id: 'fixture-release', training_cutoff: '2025-12', last_actual_period: '2025-12', unit: 'PHP', source_checksum: 'fixture-hash', freshness_gap_months: 9, evaluation_protocol: 'fixed_origin_multi_step', limitations: ['Isolated contract fixture, not cloud accuracy'],
    actuals: [{ target_period: '2025-12', actual: 100 }],
    backtests: [{ origin_period: '2024-12', target_period: '2025-12', lead_months: 12, prediction: 90, actual: 100 }],
    evaluations: [{ model_id: 'seasonal_naive', metrics: { n: 1, mae: 10, rmse: 10, wape: 10, bias: -10 } }],
    points: Array.from({ length: 12 }, (_, i) => ({ target_period: new Date(Date.UTC(2026, 8 + i, 1)).toISOString().slice(0, 7), origin_period: '2025-12', lead_months: 9 + i, prediction: i < 4 ? 100 : null, missing_reason: i < 4 ? null : 'unsupported_lead', intervals: i < 4 ? [{ level: .8, lower: 80, upper: 120, support: 20 }] : [] })) }
  await page.evaluate(data => (window as any).setForecastValidationData(data), publishedForecastEvidence(release))
  await expect(page.locator('#forecastStatus')).toContainText('published')
  await expect(page.locator('#forecastBandNote')).toContainText('4/12')
  await expect(page.locator('#kpiForecastMae')).toHaveText('₱10.00')
  await expect(page.locator('#forecastUseSummary')).toContainText('Published forecast')
  await expect(page.locator('#forecastUseSummary')).not.toContainText('Exploratory')
  const downloadPromise = page.waitForEvent('download')
  await page.locator('#forecastExport').click()
  const csv = await readFile((await (await downloadPromise).path())!, 'utf8')
  expect(csv).toContain('fixture-run')
  expect(csv).toContain('fixture-release')
  expect(csv).toContain('unsupported_lead')
})

function errorOutputEvidence(unit = 'PHP') {
  const data = evidence()
  data.scope = {sector:'All', product:'', metric:unit === 'PHP' ? 'revenue' : 'quantity', unit}
  data.run_id = 'fixture-run'
  data.release_id = 'fixture-release'
  data.source.checksum = '+fixture-checksum'
  data.actuals = [
    {period:'2024-12',actual:20}, {period:'2025-01',actual:0},
    {period:'2025-02',actual:0}, {period:'2025-03',actual:-5},
    {period:'2025-04',actual:7}, {period:'2025-05',actual:null},
    {period:'2025-06',actual:100}, {period:'2025-07',actual:9},
    {period:'2025-08',actual:5}, {period:'2025-12',actual:20},
  ]
  const backtest = [
    {period:'2025-01',actual:0,prediction:0},
    {period:'2025-02',actual:0,prediction:10},
    {period:'2025-03',actual:-5,prediction:-8},
    {period:'2025-04',actual:7,prediction:null},
    {period:'2025-05',actual:null,prediction:3},
    {period:'2025-06',actual:99,prediction:110},
    {period:'2025-07',actual:null,prediction:10},
  ].map((p,i) => ({...p,origin:'2024-12',lead:i+1}))
  // Three matched finite pairs: errors 0, +10 and −3; hand-calculated metrics.
  data.views['12'] = {evaluation_protocol:'fixed_origin_multi_step',training_end:'2024-12',evaluation_start:'2025-01',evaluation_end:'2025-07',common_scored_months:3,
    models:{recent_mean_6:{backtest,forecast:[{period:'2026-09',origin:'2025-12',lead:9,actual:999,prediction:100}],metrics:{n:3,mae:13/3,rmse:Math.sqrt(109/3),wape:260,bias:7/3},comparison_metrics:{n:3,mae:13/3,wape:260,bias:7/3}}}}
  return data
}

test('buyer evidence explains matching historical errors and clears an empty scope', async ({page}) => {
  const data = errorOutputEvidence()
  data.scope.sector = 'Government'
  await page.evaluate(value => (window as any).setForecastValidationData(value), data)
  await expect(page.locator('#forecastSector')).toHaveValue('Government')
  await expect(page.locator('#forecastExport')).toBeEnabled()
  await expect(page.locator('#forecastAssumptions')).toContainText('proposed reporting mappings')
  await expect(page.locator('#forecastErrorExplanation')).toContainText('₱-5.00 recorded versus ₱2.00 predicted over 3 matching months')
  await expect(page.locator('#forecastErrorExplanation')).toContainText('1 below actual; 1 above actual')
  const empty = {...data, status:'empty', scope:{...data.scope,sector:'Unknown'}, actuals:[], origin:null, last_actual_period:null, models:{}, views:{}}
  await page.evaluate(value => (window as any).setForecastValidationData(value), empty)
  await expect(page.locator('#forecastTakeaway')).toContainText('No recorded net-sales observations for Unknown')
  await expect(page.locator('#forecastExport')).toBeDisabled()
  await expect(page.locator('#forecastErrorExplanation')).toBeEmpty()
  await expect(page.locator('#forecastUseSummary')).toHaveText('Forecast use unavailable.')
  await expect(page.locator('#forecastErrorContext')).toBeEmpty()
  expect(await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('forecastChart')))).toBeUndefined()
  data.scope.sector = 'Private'
  await page.evaluate(value => (window as any).setForecastValidationData(value), data)
  await expect(page.locator('#forecastSector')).toHaveValue('Private')
  await expect(page.locator('#forecastExport')).toBeEnabled()
  await expect(page.locator('#kpiForecastMae')).toHaveText('₱4.33')
})

test('available zero and negative future predictions retain interior gaps and trailing evidence rows', async ({page}) => {
  const data = errorOutputEvidence()
  data.views['12'].models.recent_mean_6.forecast = Array.from({length:12},(_,index) => ({
    period:new Date(Date.UTC(2026,8+index,1)).toISOString().slice(0,7),origin:'2025-12',lead:index+9,
    prediction:index === 0 ? 0 : index === 2 ? -5 : null,
  }))
  await page.evaluate(value => (window as any).setForecastValidationData(value),data)
  const graph = await page.evaluate(() => {
    const chart = (window as any).Chart.getChart(document.getElementById('forecastChart'))
    const predictions = chart.data.datasets.find((dataset: any) => dataset.label.includes('future prediction')).data
    return {labels:chart.data.labels,predictions,spanGaps:chart.options.spanGaps}
  })
  expect(graph.labels.at(-1)).toBe('2026-11')
  expect(graph.predictions.slice(-3)).toEqual([0,null,-5])
  expect(graph.spanGaps).toBe(false)
  await expect(page.locator('#forecastPlotScope')).not.toContainText('Missing months stay blank')
  await expect(page.locator('#forecastEvidenceTable tbody tr').last()).toContainText('2027-08')
})

async function exportedRows(page: import('@playwright/test').Page) {
  const download = page.waitForEvent('download')
  await page.locator('#forecastExport').click()
  const csv = await readFile((await (await download).path())!, 'utf8')
  const lines = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/)
  const cells = lines.map(line => Array.from(line.matchAll(/"((?:""|[^"])*)"(?:,|$)/g), match => match[1].replace(/""/g, '"')))
  return cells.slice(1).map(values => Object.fromEntries(cells[0].map((header,i) => [header,values[i]])))
}

test('monthly evidence and CSV expose only matched historical errors and the historical summary', async ({ page }, testInfo) => {
  await page.evaluate(data => (window as any).setForecastValidationData(data), errorOutputEvidence())
  await expect(page.locator('#forecastMetrics')).toContainText('Average miss')
  await expect(page.locator('#kpiForecastMae')).toHaveText('₱4.33')
  await expect(page.locator('#kpiForecastRmse')).toHaveText('₱6.03')
  await expect(page.locator('#kpiForecastBias')).toHaveText('₱2.33')
  await expect(page.locator('#kpiForecastWape')).toHaveText('260%')
  await expect(page.locator('#forecastReview')).toContainText('positive signed error means overforecast and negative means underforecast')
  await expect(page.locator('#forecastReview')).toContainText('Future errors are unavailable')
  await expect(page.locator('#forecastBenchmarkTable thead')).toContainText('MAE (₱)')
  await expect(page.locator('#forecastEvidenceTable thead')).toContainText('Signed error (₱)')
  await expect(page.locator('#forecastEvidenceTable')).not.toBeVisible()
  await page.getByText('Monthly actuals, predictions and historical errors', { exact: true }).click()
  await expect(page.locator('#forecastEvidenceTable')).toBeVisible()
  const monthly = (period: string) => page.locator('#forecastEvidenceTable tbody tr').filter({hasText:period})
  await expect(monthly('2025-02').locator('td').nth(4)).toHaveText('10')
  await expect(monthly('2025-03').locator('td').nth(5)).toHaveText('-3')
  await expect(monthly('2025-01').locator('td').nth(4)).toHaveText('0')
  await expect(monthly('2025-06').locator('td').nth(4)).toHaveText('Unavailable')
  await expect(monthly('2025-06').locator('td').last()).toHaveText('historical actual mismatch')
  const rows = await exportedRows(page)
  const row = (period: string) => rows.find(r => r.period === period)!
  expect(row('2025-01').absolute_error_target_units).toBe('0')
  expect(row('2025-01').signed_error_target_units).toBe('0')
  expect(row('2025-02').absolute_error_target_units).toBe('10')
  expect(row('2025-02').signed_error_target_units).toBe('10')
  expect(row('2025-03').absolute_error_target_units).toBe('3')
  expect(row('2025-03').signed_error_target_units).toBe('-3')
  for (const [period,reason] of [['2025-04','missing_backtest_prediction'],['2025-05','missing_displayed_actual'],['2025-06','historical_actual_mismatch'],['2025-07','missing_backtest_actual'],['2025-08','no_historical_backtest_prediction'],['2026-09','future_prediction_not_scored']]) {
    expect(row(period).absolute_error_target_units).toBe('')
    expect(row(period).signed_error_target_units).toBe('')
    expect(row(period).error_unavailable_reason).toBe(reason)
  }
  expect(row('2026-09').historical_evaluation_start).toBe('2025-01')
  expect(row('2026-09').historical_evaluation_end).toBe('2025-07')
  expect(row('2026-09').historical_scored_count).toBe('3')
  expect(Number(row('2026-09').historical_mae_target_units)).toBeCloseTo(13/3,12)
  expect(Number(row('2026-09').historical_rmse_target_units)).toBeCloseTo(Math.sqrt(109/3),12)
  expect(row('2026-09').historical_wape_percent).toBe('260')
  expect(Number(row('2026-09').historical_mean_signed_error_target_units)).toBeCloseTo(7/3,12)
  expect(row('2025-03').source_checksum).toBe("'+fixture-checksum")
  expect(row('2025-03').run_id).toBe('fixture-run')
  expect(row('2025-03').release_id).toBe('fixture-release')
  expect(row('2025-03').publication_status).toBe('unpublished')
  expect(row('2025-03').unit).toBe('PHP')
  expect(row('2025-03').forecast_use).toContain('Exploratory revenue estimates')
  expect(row('2026-09').error_context).toContain('Displayed future months have no measured error')
  await page.locator('#forecastEvidenceTable').scrollIntoViewIfNeeded()
  await page.screenshot({path:testInfo.outputPath('forecast-evidence-desktop.png')})
  await page.setViewportSize({width:390,height:844})
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({path:testInfo.outputPath('forecast-evidence-mobile.png')})
})

test('non-PHP targets retain unit labels and unavailable versus zero historical summaries', async ({ page }) => {
  const data = errorOutputEvidence('boxes')
  await page.evaluate(value => (window as any).setForecastValidationData(value), data)
  await expect(page.locator('#kpiForecastMae')).toHaveText('4.33 boxes')
  await expect(page.locator('#kpiForecastBias')).toHaveText('2.33 boxes')
  await expect(page.locator('#forecastUseSummary')).toContainText('Exploratory source-unit estimates')
  await expect(page.locator('#forecastUseSummary')).not.toContainText('revenue-budget')
  await expect(page.locator('#forecastEvidenceTable thead')).toContainText('Signed error (boxes)')
  await expect(page.locator('#forecastBenchmarkTable thead')).toContainText('MAE (boxes)')
  expect((await exportedRows(page)).find(r => r.period === '2025-03')!.unit).toBe('boxes')
  data.views['12'].models.recent_mean_6.metrics = {n:0,mae:null,rmse:null,wape:null,bias:null}
  await page.evaluate(value => (window as any).setForecastValidationData(value), data)
  await expect(page.locator('#kpiForecastMae')).toHaveText('Unavailable')
  const unavailable = (await exportedRows(page))[0]
  expect(unavailable.historical_mae_target_units).toBe('')
  expect(unavailable.historical_wape_percent).toBe('')
  expect(unavailable.historical_scored_count).toBe('0')
  data.views['12'].models.recent_mean_6.metrics = {n:1,mae:0,rmse:0,wape:null,bias:0}
  await page.evaluate(value => (window as any).setForecastValidationData(value), data)
  await expect(page.locator('#kpiForecastMae')).toHaveText('0 boxes')
  await expect(page.locator('#kpiForecastBias')).toHaveText('0 boxes')
  await expect(page.locator('#kpiForecastWape')).toHaveText('Unavailable')
  const zero = (await exportedRows(page))[0]
  expect(zero.historical_mae_target_units).toBe('0')
  expect(zero.historical_rmse_target_units).toBe('0')
  expect(zero.historical_mean_signed_error_target_units).toBe('0')
  expect(zero.historical_scored_count).toBe('1')
})


test('buyer checkboxes combine Private and Internal, clear stale evidence, and keep CSV scope', async ({page}, testInfo) => {
  const group = page.getByRole('group', {name:'Buyer scope'});
  const all = group.getByRole('checkbox', {name:'All', exact:true});
  const privateBuyer = group.getByRole('checkbox', {name:'Private', exact:true});
  const internalBuyer = group.getByRole('checkbox', {name:'Internal', exact:true});
  await expect(all).toBeChecked();
  await page.evaluate(data => (window as any).setForecastValidationData(data), evidence('2026-09','2026-10',true));
  await privateBuyer.check();
  await expect(all).not.toBeChecked();
  await internalBuyer.check();
  await expect(privateBuyer).toBeChecked();
  await expect(internalBuyer).toBeChecked();
  await expect(page.locator('#forecastSector')).toHaveValue('Private,Internal');
  await expect(page.locator('#forecastExport')).toBeDisabled();
  await expect(page.locator('#kpiForecastMae')).toHaveText('Unavailable');
  const payload = evidence('2026-09','2026-10',true);
  payload.scope.sector = 'Private,Internal';
  await page.evaluate(data => (window as any).setForecastValidationData(data),payload);
  await expect(page.locator('#forecastStatus')).toContainText('Private + Internal');
  await expect(privateBuyer).toBeChecked();
  await expect(internalBuyer).toBeChecked();
  const download = page.waitForEvent('download');
  await page.locator('#forecastExport').click();
  const csv = await readFile((await (await download).path())!, 'utf8');
  expect(csv).toContain('"Private,Internal"');
  await all.check();
  await expect(privateBuyer).not.toBeChecked();
  await expect(internalBuyer).not.toBeChecked();
  await expect(page.locator('#forecastSector')).toHaveValue('All');
  await privateBuyer.check();
  await privateBuyer.uncheck();
  await expect(all).toBeChecked();
  await page.setViewportSize({width:390,height:844});
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await group.screenshot({path:testInfo.outputPath('buyer-checkboxes-mobile.png')});
})


test('forecast joins the adjacent last actual without inventing evidence or bridging missing months', async ({page}, testInfo) => {
  await page.selectOption('#forecastHorizon','3');
  const payload = evidence('2026-09','2026-10',true);
  await page.evaluate(data => (window as any).setForecastValidationData(data),payload);
  const chart = await page.evaluate(() => {
    const chart = (window as any).Chart.getChart(document.getElementById('forecastChart'));
    const future = chart.data.datasets.find((d:any) => d.label.includes('estimate (unpublished)'));
    return {labels:chart.data.labels.slice(-4),values:future.data.slice(-4)};
  });
  expect(chart).toEqual({labels:['2026-09','2026-10','2026-11','2026-12'],values:[1710,1685,1685,1685]});
  await expect(page.locator('#forecastChartBusinessAnswer')).toHaveCount(0);
  await expect(page.locator('#forecastPlotScope')).toContainText('starts at the last adjacent observed actual');
  const rows = await exportedRows(page);
  expect(rows.filter(row => row.period === '2026-09').every(row => row.evidence_type !== 'Unpublished baseline estimate')).toBe(true);
  expect(rows.filter(row => row.evidence_type === 'Unpublished baseline estimate')).toHaveLength(3);
  await page.locator('[data-forecast-validation]').screenshot({path:testInfo.outputPath('connected-forecast.png')});
})

test('Why the forecast missed card sits directly below Predicted vs. actual, renders stacked + conclusion pie charts, handles hash anchor and unavailable state', async ({page}, testInfo) => {
  await page.selectOption('#forecastHorizon', '3')
  await page.evaluate(data => (window as any).setForecastValidationData(data), evidence('2026-09', '2026-10', true))

  const gapFixture = {
    available: true,
    scope: { sector: 'All', product: '', metric: 'revenue', window: 3 },
    origin: '2026-09',
    training_end: '2026-06',
    evaluation_start: '2026-07',
    evaluation_end: '2026-09',
    threshold_php: 500000,
    months: [
      { month: '2026-07', actual_total: 24686328.78, forecast_total: 12175661.36, gap_total: 12510667.42, panel_miss: -12510667.42, receipts: 114, receipts_fc: 92.5, routine_net: 9515099.62, routine_net_fc: 4389055.05, value_per_receipt: 83465.79, value_per_receipt_fc: 47449.24, large_actual: 15171229.16, large_fc: 7786606.31, COUNT: 1020158.74, VALUE: 4105885.83, LARGE: 7384622.85, jensen_correction: 0 },
      { month: '2026-08', actual_total: 16404726.91, forecast_total: 12175661.36, gap_total: 4229065.55, panel_miss: -4229065.55, receipts: 122, receipts_fc: 92.5, routine_net: 8632743.34, routine_net_fc: 4389055.05, value_per_receipt: 70760.19, value_per_receipt_fc: 47449.24, large_actual: 7771983.57, large_fc: 7786606.31, COUNT: 1399752.69, VALUE: 2843935.60, LARGE: -14622.74, jensen_correction: 0 },
      { month: '2026-09', actual_total: 26054378.81, forecast_total: 12175661.36, gap_total: 13878717.45, panel_miss: -13878717.45, receipts: 156, receipts_fc: 92.5, routine_net: 11347453.12, routine_net_fc: 4389055.05, value_per_receipt: 72740.08, value_per_receipt_fc: 47449.24, large_actual: 14706925.69, large_fc: 7786606.31, COUNT: 3013026.98, VALUE: 3945371.09, LARGE: 6920319.38, jensen_correction: 0 },
    ],
    summary: {
      months_count: 3, start_period: '2026-07', end_period: '2026-09',
      COUNT: 5432938.42, VALUE: 10895192.51, LARGE: 14290319.49, gap_total: 30618450.42,
      actual_sum: 67145434.50, wape_pct: 45.6,
      share_of_absolute_movement_pct: { COUNT: 17.73, VALUE: 35.55, LARGE: 46.72 },
      largest_driver_months: { COUNT: 0, VALUE: 1, LARGE: 2 },
    },
    rolling_summary: {
      months_count: 33, start_period: '2024-01', end_period: '2026-09',
      COUNT: 6204205.03, VALUE: 18359472.42, LARGE: 37681370.54, gap_total: 62245047.99,
      actual_sum: 257238502.64, wape_pct: 41.8,
      share_of_absolute_movement_pct: { COUNT: 11.89, VALUE: 26.21, LARGE: 61.89 },
      largest_driver_months: { COUNT: 1, VALUE: 7, LARGE: 25 },
    },
    routine_pvm: {
      baseline_start: '2026-01', baseline_end: '2026-06', eval_start: '2026-07', eval_end: '2026-09',
      routine_monthly_A: 4389055.05, routine_monthly_B: 9831765.36, change: 5442710.31,
      PRICE: -1093566.14, VOLUME_same_products: 4364551.99, NEW_products: 4532151.62, LOST_products: -2360427.17, RESID: 0,
      upward_shares_pct: { NEW_products: 50.94, VOLUME_same_products: 49.06, PRICE: 0 },
      prices_rose: false,
    },
    evidence_path: 'outputs/gap_drivers_20261203/README.md',
    explanation_only: true,
    source_table: 'workspace.medshield_warehouse.release_test_fact_sales_line',
  }

  // Test hash anchor scroll + heading focus
  await page.evaluate(() => { window.location.hash = 'forecastGapDriversCard' })
  await page.evaluate(data => (window as any).setForecastGapDriversData(data), gapFixture)

  // 1. Directly below #forecastAccuracyChartCard and before .forecast-details-group
  const domOrder = await page.evaluate(() => {
    const acc = document.getElementById('forecastAccuracyChartCard')
    const gap = document.getElementById('forecastGapDriversCard')
    const details = document.querySelector('#forecastAccuracy > .forecast-details-group')
    return {
      isNextSibling: acc?.nextElementSibling === gap,
      beforeDetails: Boolean(gap && details && (gap.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING)),
      focusedHeading: document.activeElement?.id === 'forecastGapDriversHeading',
    }
  })
  expect(domOrder).toEqual({ isNextSibling: true, beforeDetails: true, focusedHeading: true })

  // 2. Stacked chart, conclusion pie chart, summary, and 33-month footnote render cleanly
  await expect(page.locator('#forecastGapDriversCard')).toBeVisible()
  await expect(page.locator('#forecastAccuracyChartBusinessAnswer')).toHaveCount(0)
  await expect(page.locator('#forecastGapDriversChartBusinessAnswer')).toHaveCount(0)
  await expect(page.locator('#forecastGapDriversHeadline')).toHaveText('Buyers ordered more, and of different products, not at higher prices.')
  await expect(page.locator('#forecastGapDriversSummary')).toContainText('large orders explain 47% of the miss, bigger orders 36%, more orders 18%')
  await expect(page.locator('#forecastGapDriversFootnote')).toContainText('Over all 33 tested months (2024-01 to 2026-09), large orders caused about 62% of the peso miss and order count about 12%')
  await expect(page.locator('#forecastGapDriversKeyline')).toContainText('outputs/gap_drivers_20261203/README.md')

  const chartsRendered = await page.evaluate(() => {
    const barChart = (window as any).Chart.getChart(document.getElementById('forecastGapDriversChart'))
    return {
      stackedDatasets: barChart?.data?.datasets?.length ?? 0,
      yMin: barChart?.options?.scales?.y?.min ?? null,
      hasPieCanvas: Boolean(document.getElementById('forecastGapDriversPie')),
      driverCardCount: document.querySelectorAll('#forecastGapDriversPvmCards .forecast-gap-driver-card').length,
    }
  })
  expect(chartsRendered).toEqual({ stackedDatasets: 3, yMin: 0, hasPieCanvas: false, driverCardCount: 3 })

  await page.locator('#forecastAccuracy').screenshot({ path: testInfo.outputPath('gap-drivers-panel.png') })

  // 3. Unsupported scope hides card with one-line note
  await page.evaluate(() => (window as any).setForecastGapDriversData({ available: false, reason: 'Not available for a single product.' }))
  await expect(page.locator('#forecastGapDriversCard')).toBeHidden()
  await expect(page.locator('#forecastGapDriversScopeNote')).toBeVisible()
  await expect(page.locator('#forecastGapDriversScopeNote')).toContainText('Not available for a single product.')

  // 4. API failure shows explicit unavailable state with no chart
  await page.evaluate(() => (window as any).setForecastGapDriversData(null, 'Databricks Gold source is unavailable.'))
  await expect(page.locator('#forecastGapDriversCard')).toBeVisible()
  await expect(page.locator('#forecastAccuracyChartBusinessAnswer')).toHaveCount(0)
  await expect(page.locator('#forecastGapDriversChartBusinessAnswer')).toHaveCount(0)
  await expect(page.locator('#forecastGapDriversUnavailable')).toBeVisible()
  await expect(page.locator('#forecastGapDriversUnavailable')).toContainText('Databricks Gold source is unavailable.')
  await expect(page.locator('#forecastGapDriversPlotWrap')).toBeHidden()
})
