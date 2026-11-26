import {test, expect, type Page} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {mountDashboardHarness} from './helpers/dashboard-harness'
import type {SarimaComparison} from '../services/api/sarima-comparison-panel'
import {sarimaCsvRecords, validSarimaComparison} from '../services/api/sarima-comparison-panel'

function fixture(gap = false): SarimaComparison {
  const points = Array.from({length: 8}, (_, i) => {
    const assessment = i >= 4, offset = i % 4
    return {period: `${assessment ? '2024' : '2023'}-0${offset + 2}`, origin_period: `${assessment ? '2024' : '2023'}-0${offset + 1}`,
      stage: assessment ? 'retrospective' as const : 'development' as const, lead_months: 1, actual: 100 + offset * 20,
      mean_6: 90 + offset * 20, sarima: gap && i === 5 ? null : 80 + offset * 20,
      missing_reason: gap && i === 5 ? 'Optimizer did not converge' : null, safe_fit: {converged: !(gap && i === 5), warnings: []}}
  })
  const score = (rows: typeof points, key: 'sarima' | 'mean_6') => {
    const values = rows.filter(p => p[key] !== null), errors = values.map(p => p[key]! - p.actual), n = values.length
    const total = values.reduce((s, p) => s + Math.abs(p.actual), 0), ae = errors.reduce((s, e) => s + Math.abs(e), 0), se = errors.reduce((s, e) => s + e, 0)
    return {n, expected: rows.length, wape_pct: ae / total * 100, mae_php: ae / n, rmse_php: Math.sqrt(errors.reduce((s, e) => s + e * e, 0) / n), mean_error_php: se / n, bias_pct: se / total * 100}
  }
  const summary = (stage: 'development' | 'retrospective') => {
    const rows = points.filter(p => p.stage === stage), common = rows.filter(p => p.sarima !== null)
    return {sarima: score(common, 'sarima'), mean_6_common: score(common, 'mean_6'), mean_6_all: score(rows, 'mean_6'),
      passed: false, checks: {complete_coverage: common.length === rows.length}, months_sarima_better: 0,
      unavailable_months: rows.filter(p => p.sarima === null).map(p => p.period), bootstrap_90pct_mean_abs_diff_php: [5, 20]}
  }
  return {schema_version: 'sarima_comparison_v1', status: 'exploratory_evaluated_unpublished', forecast_approved: false, procurement_approved: false, activation_allowed: false,
    scope: 'company_routine_itemized_net_sales_php_lead1_fixed_all_buyers', points, limitations: ['Synthetic browser fixture, not project sales.'],
    identity: {protocol_sha256: 'c'.repeat(64), script_sha256: 'd'.repeat(64), input_manifest: {cells_sha256: 'e'.repeat(64)}},
    source: {dataset_id: 'a'.repeat(64), fact_version: 0, payload_sha256: 'b'.repeat(64), table: 'synthetic.sarima', table_version: 0, current_gold_reconciled: true},
    summaries: {development: summary('development'), retrospective: summary('retrospective')}}
}
async function open(page: Page) {
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await page.locator('#sarimaComparison').locator('..').locator('> summary').click()
}

test('comparison is in Research, changes windows, exports the same rows and fits mobile', async ({page}, info) => {
  await mountDashboardHarness(page, {'/api/sales/sarima-comparison': fixture()})
  await open(page)
  await expect(page.locator('#sarimaFinding')).toContainText('higher overall error')
  await expect(page.locator('#sarimaCards')).toContainText('15.4%')
  await expect(page.locator('#sarimaDetails')).not.toHaveAttribute('open', '')
  await expect(page.locator('#sarimaRows')).toBeHidden()
  const pending = page.waitForEvent('download'); await page.locator('#sarimaExport').click()
  const csv = await readFile((await (await pending).path())!, 'utf8')
  expect(csv.trim().split(/\r?\n/)).toHaveLength(5)
  expect(csv).toContain('"2024-02","2024-01","retrospective"')
  expect(csv).toContain('"false","false","false"')
  await page.locator('#sarimaStage').selectOption('development')
  await expect(page.locator('#sarimaStatus')).toContainText('Feb 2023–May 2023')
  await page.locator('#sarimaDetails > summary').press('Enter')
  await expect(page.locator('#sarimaRows tr')).toHaveCount(4)
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 900})
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    await page.locator('#sarimaComparison').screenshot({path: info.outputPath(`sarima-${width}.png`)})
  }
})

test('failed reload removes old predictions and disables export, then recovers', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/sarima-comparison': fixture()})
  await open(page)
  await expect(page.locator('#sarimaExport')).toBeEnabled()
  await page.route('http://fixture.gateway/api/sales/sarima-comparison', route => route.fulfill({status: 503, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: '{"error":"Synthetic warehouse failure"}'}))
  await page.locator('#sarimaReload').click()
  await expect(page.locator('#sarimaStatus')).toContainText('No substitute predictions')
  await expect(page.locator('#sarimaExport')).toBeDisabled()
  await expect(page.locator('#sarimaBody')).toBeHidden()
  await expect(page.locator('#sarimaRows')).toBeEmpty()
  await page.route('http://fixture.gateway/api/sales/sarima-comparison', route => route.fulfill({status: 200, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: JSON.stringify(fixture(true))}))
  await page.locator('#sarimaReload').click()
  await expect(page.locator('#sarimaCards')).toContainText('3 / 4')
  await page.locator('#sarimaDetails > summary').click()
  await expect(page.locator('#sarimaRows')).toContainText('Unavailable')
  await expect(page.locator('#sarimaRows')).toContainText('Optimizer did not converge')
  await expect(page.locator('#sarimaExport')).toBeEnabled()
})

test('browser contract blocks approval flags and CSV preserves missing predictions', () => {
  const value = fixture(true)
  expect(validSarimaComparison(value)).toBe(true)
  const records = sarimaCsvRecords(value, 'retrospective')
  expect(records[2][5]).toBeNull()
  expect(records[2][9]).toBe(false)
  expect(validSarimaComparison({...value, activation_allowed: true} as never)).toBe(false)
  expect(() => sarimaCsvRecords({...value, forecast_approved: true} as never, 'retrospective')).toThrow()
})

test('SARIMA row opens its research comparison with keyboard focus', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/sarima-comparison': fixture(), '/api/models/register': {
    version: 'synthetic', total: 1, counts: {kept: 0, failed: 0, waiting: 0, benchmark: 1}, note: 'Synthetic model list.',
    models: [{name: 'SARIMA', layer: 'Predictive', status: 'benchmark', result: 'Synthetic historical result', use: 'Comparison only', evidence: 'fixture'}],
  }})
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await page.locator('[data-open-sarima]').press('Enter')
  await expect(page.getByRole('tab', {name: 'Research', exact: true})).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#sarimaComparison h2')).toBeFocused()
  await expect(page.locator('#sarimaFinding')).toBeVisible()
})
