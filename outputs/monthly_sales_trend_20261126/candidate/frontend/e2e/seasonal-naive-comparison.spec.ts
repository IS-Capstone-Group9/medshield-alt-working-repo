import {test, expect, type Page} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {mountDashboardHarness} from './helpers/dashboard-harness'
import {seasonalCsvRecords, validSeasonalComparison, type SeasonalComparison, type SeasonalPoint} from '../services/api/seasonal-naive-panel'

function fixture(missing = false) {
  const label = (i: number) => `${2017 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`
  const history = Array.from({length: 117}, (_, i) => ({period: label(i), value: missing && label(i) === '2023-01' ? null : (i + 1) * 1000}))
  const points: SeasonalPoint[] = history.slice(60).map((h, i) => {
    const t = i + 60, earlier = history.slice(0, t).filter(h => h.value !== null).slice(-6), seasonal = history[t - 12].value
    const actual = h.value, mean = earlier.reduce((s, h) => s + h.value!, 0) / 6
    return {period: h.period, origin_period: label(t - 1), lag_period: label(t - 12), lead_months: 1,
      stage: h.period < '2024-01' ? 'development' : 'retrospective', actual, seasonal_naive: seasonal, mean_6: mean,
      common_case: actual !== null && seasonal !== null, missing_reason: actual === null ? 'Target not recorded' : seasonal === null ? 'Same calendar month last year not recorded' : null}
  })
  const summary = (stage: string) => {
    const rows = points.filter(p => p.stage === stage), common = rows.filter(p => p.common_case)
    const score = (selected: SeasonalPoint[], key: 'seasonal_naive' | 'mean_6') => {
      const errors = selected.map(p => p[key]! - p.actual!), n = selected.length, total = selected.reduce((s, p) => s + Math.abs(p.actual!), 0)
      return {n, expected: rows.length, wape: 100 * errors.reduce((s, e) => s + Math.abs(e), 0) / total,
        mae: errors.reduce((s, e) => s + Math.abs(e), 0) / n, rmse: Math.sqrt(errors.reduce((s, e) => s + e * e, 0) / n),
        bias: errors.reduce((s, e) => s + e, 0) / n, normalized_bias: 100 * errors.reduce((s, e) => s + e, 0) / total}
    }
    return {seasonal_naive: score(common, 'seasonal_naive'), mean_6_common: score(common, 'mean_6'), mean_6_all: score(rows.filter(p => p.actual !== null), 'mean_6'),
      common_cases: common.length, expected_cases: rows.length, months_seasonal_better: 0, missing_actual_cases: rows.filter(p => p.actual === null).length,
      missing_seasonal_cases: rows.filter(p => p.seasonal_naive === null).length, missing_reference_cases: 0}
  }
  return {schema_version: 'seasonal_naive_comparison_v1', status: 'retrospective_benchmark_comparison', forecast_approved: false, activation_allowed: false, procurement_approved: false,
    source: {dataset_id: 'a'.repeat(64), fact_version: 0, history_sha256: 'b'.repeat(64), policy_sha256: 'c'.repeat(64), current_gold_validated: true, calculation: 'gateway_from_gold'},
    points, summaries: {development: summary('development'), retrospective: summary('retrospective')}, limitations: ['Synthetic fixture, not project sales.']} satisfies SeasonalComparison
}
async function open(page: Page) {
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await page.locator('#seasonalComparison').locator('..').locator('> summary').click()
}
test('seasonal comparison switches windows, exports matching rows and fits desktop/mobile', async ({page}, info) => {
  await mountDashboardHarness(page, {'/api/sales/seasonal-naive-comparison': fixture()})
  await open(page)
  await expect(page.locator('#seasonalFinding')).toContainText('higher overall error')
  await expect(page.locator('#seasonalCards')).toContainText('33 / 33')
  await expect(page.locator('#seasonalDetails')).not.toHaveAttribute('open', '')
  await expect(page.locator('#seasonalRows')).toBeHidden()
  const pending = page.waitForEvent('download'); await page.locator('#seasonalExport').click()
  const text = await readFile((await (await pending).path())!, 'utf8')
  expect(text.trim().split(/\r?\n/)).toHaveLength(34)
  expect(text).toContain('"2024-01","2023-12","2023-01","retrospective","1","85000","73000","81500"')
  await page.locator('#seasonalStage').selectOption('development')
  await expect(page.locator('#seasonalStatus')).toContainText('Jan 2022–Dec 2023')
  await page.locator('#seasonalDetails > summary').press('Enter')
  await expect(page.locator('#seasonalRows tr')).toHaveCount(24)
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 900})
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    await page.locator('#seasonalComparison').screenshot({path: info.outputPath(`seasonal-${width}.png`), style: '.topbar{visibility:hidden}'})
  }
})
test('reload clears stale values on source failure and recovers with an unavailable seasonal lag', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/seasonal-naive-comparison': fixture()})
  await open(page); await expect(page.locator('#seasonalExport')).toBeEnabled()
  await page.route('http://fixture.gateway/api/sales/seasonal-naive-comparison', route => route.fulfill({status: 503, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: '{"error":"synthetic failure"}'}))
  await page.locator('#seasonalReload').click()
  await expect(page.locator('#seasonalStatus')).toContainText('No substitute predictions')
  await expect(page.locator('#seasonalBody')).toBeHidden(); await expect(page.locator('#seasonalRows')).toBeEmpty()
  await expect(page.locator('#seasonalExport')).toBeDisabled()
  await page.route('http://fixture.gateway/api/sales/seasonal-naive-comparison', route => route.fulfill({status: 200, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: JSON.stringify(fixture(true))}))
  await page.locator('#seasonalReload').click()
  await expect(page.locator('#seasonalCards')).toContainText('32 / 33')
  await page.locator('#seasonalDetails > summary').click()
  await expect(page.locator('#seasonalRows tr').first()).toContainText('Unavailable')
  await expect(page.locator('#seasonalRows tr').first()).toContainText('last year not recorded')
})
test('Seasonal naive model row opens its comparison with keyboard focus', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/seasonal-naive-comparison': fixture(), '/api/models/register': {
    version: 'synthetic', total: 1, counts: {kept: 0, failed: 0, waiting: 0, benchmark: 1}, note: 'Fixture.',
    models: [{name: 'Seasonal naive', layer: 'Predictive', status: 'benchmark', result: 'Synthetic score', use: 'Benchmark', evidence: 'fixture'}],
  }})
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await page.locator('[data-open-seasonal]').press('Enter')
  await expect(page.getByRole('tab', {name: 'Research', exact: true})).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#seasonalComparison h2')).toBeFocused()
  await expect(page.locator('#seasonalFinding')).toBeVisible()
})
test('contract blocks invalid leads/approval and CSV keeps missing predictions blank', () => {
  const value = fixture(true)
  expect(validSeasonalComparison(value)).toBe(true)
  expect(seasonalCsvRecords(value, 'retrospective')[1][6]).toBeNull()
  expect(validSeasonalComparison({...value, activation_allowed: true})).toBe(false)
  expect(validSeasonalComparison({...value, points: value.points.map((p, i) => i ? p : {...p, lag_period: p.origin_period})})).toBe(false)
  expect(() => seasonalCsvRecords({...value, forecast_approved: true}, 'retrospective')).toThrow()
})
