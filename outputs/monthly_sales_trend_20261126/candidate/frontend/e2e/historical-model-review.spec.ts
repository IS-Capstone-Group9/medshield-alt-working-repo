import {test, expect} from '@playwright/test'
import {readFileSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {mountDashboardHarness} from './helpers/dashboard-harness'
import {historicalReviewCsv, validHistoricalReview, type HistoricalReview} from '../services/api/historical-model-panel'
import {parseCsvRecords} from '../lib/utils/csv-parser'

const retained = JSON.parse(readFileSync(path.resolve('../outputs/historical_model_closeout_20261119_7a5ab6d6/payload.json'), 'utf8'))
const data: HistoricalReview = {...retained, binding: {table: 'fixture.historical_review', version: 0, payload_sha256: 'f'.repeat(64), current_gold_reconciled: true}}
async function open(page: Parameters<typeof mountDashboardHarness>[0]) {
  await mountDashboardHarness(page, {'/api/sales/historical-model-review': data})
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await page.locator('#historicalModelReview').locator('..').locator('> summary').click()
  await expect(page.locator('#hmFinding')).toContainText('31.79% WAPE')
}
test('historical review compares all methods, preserves selection, and exports exact source-bound rows', async ({page}) => {
  test.setTimeout(120000)
  await open(page)
  await expect(page.locator('#hmDetails')).not.toHaveAttribute('open', '')
  await page.locator('#historicalModelReview').screenshot({path: '../outputs/historical_model_closeout_20261119_7a5ab6d6/review-desktop.png'})
  await page.locator('#hmDetails > summary').click()
  await expect(page.locator('#hmModels tbody tr')).toHaveCount(9)
  await expect(page.locator('#hmSettings tbody tr')).toHaveCount(10)
  await expect(page.locator('#hmMisses tbody tr')).toHaveCount(5)
  await expect(page.locator('#hmSelection')).toContainText('Recent-weighted mean was the overall development choice')
  await expect(page.locator('#hmGuard')).toContainText('checks fail')
  for (const method of data.methods) {
    await page.locator('#hmMethod').selectOption(method.id)
    await expect(page.locator('#hmMonthly tbody tr')).toHaveCount(33)
    const pending = page.waitForEvent('download'); await page.locator('[data-hm-export="monthly"]').click()
    const csv = parseCsvRecords(await readFile((await (await pending).path())!, 'utf8'))
    expect(csv).toEqual(historicalReviewCsv(data, 'monthly', method.id).map(r => r.map(String)))
  }
  for (const kind of ['models', 'misses', 'contributions', 'settings'] as const) {
    const pending = page.waitForEvent('download'); await page.locator(`[data-hm-export="${kind}"]`).click()
    const csv = parseCsvRecords(await readFile((await (await pending).path())!, 'utf8'))
    expect(csv).toEqual(historicalReviewCsv(data, kind).map(r => r.map(String)))
  }
  for (const miss of data.diagnosis.misses) {
    await page.locator('#hmMonth').selectOption(miss.period)
    for (const dimension of ['buyer', 'product']) {
      await page.locator('#hmDimension').selectOption(dimension)
      const rows = dimension === 'buyer' ? miss.buyer_contributions : miss.product_contributions
      await expect(page.locator('#hmContributions tbody tr')).toHaveCount(rows.length)
      await expect(page.locator('#hmContributions tbody tr').first()).toContainText(rows[0].label)
    }
  }
  await page.setViewportSize({width: 390, height: 1000})
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.locator('#hmDetails > summary').click()
  await page.locator('#historicalModelReview').screenshot({path: '../outputs/historical_model_closeout_20261119_7a5ab6d6/review-mobile.png'})
})
test('historical review clears failed loads, disables exports through hidden body and recovers', async ({page}) => {
  await open(page)
  await page.route('http://fixture.gateway/api/sales/historical-model-review', route => route.fulfill({status: 503, headers: {'Access-Control-Allow-Origin': '*'}, contentType: 'application/json', body: '{}'}))
  await page.locator('#hmReload').click()
  await expect(page.locator('#hmStatus')).toContainText('No substitute results')
  await expect(page.locator('#hmBody')).toBeHidden()
  await expect(page.locator('#hmModels')).toBeEmpty()
  await page.unroute('http://fixture.gateway/api/sales/historical-model-review')
  await page.locator('#hmReload').click()
  await expect(page.locator('#hmFinding')).toContainText('31.79% WAPE')
})
test('malformed, partial or activated historical payload cannot render or export', () => {
  expect(validHistoricalReview(data)).toBe(true)
  for (const value of [{...data, activation_allowed: true}, {...data, overall_development_choice: 'local_ridge_100'},
    {...data, availability: {...data.availability, new_accepted_months: 1}}, {...data, methods: data.methods.slice(1)}]) {
    expect(validHistoricalReview(value)).toBe(false)
    expect(() => historicalReviewCsv(value, 'models')).toThrow()
  }
})
