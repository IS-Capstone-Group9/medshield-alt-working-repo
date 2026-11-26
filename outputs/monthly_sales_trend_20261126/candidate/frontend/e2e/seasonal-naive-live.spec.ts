import {test, expect} from '@playwright/test'
import {readFile, writeFile} from 'node:fs/promises'
import path from 'node:path'
import {signInToReadyDashboard} from './helpers/dashboard'
import {parseCsvRecords} from '../lib/utils/csv-parser'

test('signed-in seasonal comparison matches Gold, table, window and all CSV rows', async ({page}, info) => {
  test.setTimeout(240000)
  await page.setViewportSize({width: 1440, height: 1000})
  await signInToReadyDashboard(page)
  const pending = page.waitForResponse(r => r.url().endsWith('/api/sales/seasonal-naive-comparison'), {timeout: 150000})
  await page.locator('[data-dashboard-page="forecast"]').click()
  const response = await pending; expect(response.status()).toBe(200)
  const value = await response.json()
  expect(value.source.current_gold_validated).toBe(true)
  expect(value.activation_allowed).toBe(false)
  await page.getByRole('tab', {name: 'Past accuracy', exact: true}).click()
  await page.locator('#modelRegisterFilter [data-filter="benchmark"]').click()
  await page.locator('[data-open-seasonal]').click()
  await expect(page.locator('#seasonalCards')).toContainText('57.4%')
  await expect(page.locator('#seasonalCards')).toContainText('32.7%')
  await expect(page.locator('#seasonalCards')).toContainText('33 / 33')
  await expect(page.locator('#seasonalFinding')).toContainText('7 of 33')
  await expect(page.locator('#seasonalDetails')).not.toHaveAttribute('open', '')
  const checked = []
  for (const stage of ['retrospective', 'development']) {
    await page.locator('#seasonalStage').selectOption(stage)
    const downloading = page.waitForEvent('download'); await page.locator('#seasonalExport').click()
    const csvText = await readFile((await (await downloading).path())!, 'utf8')
    const csv = parseCsvRecords(csvText)
    await writeFile(path.resolve(`../outputs/seasonal_naive_comparison_20261118/${stage}-predictions.csv`), csvText)
    const points = value.points.filter((p: {stage: string}) => p.stage === stage)
    expect(csv.length).toBe(points.length + 1)
    await page.locator('#seasonalDetails').evaluate((el: HTMLDetailsElement) => {el.open = true})
    await expect(page.locator('#seasonalRows tr')).toHaveCount(points.length)
    for (let i = 0; i < points.length; i++) {
      const p = points[i]
      expect(csv[i + 1][0]).toBe(p.period); expect(csv[i + 1][2]).toBe(p.lag_period)
      expect(Number(csv[i + 1][5])).toBe(p.actual)
      expect(Number(csv[i + 1][6])).toBe(p.seasonal_naive)
      expect(Number(csv[i + 1][7])).toBe(p.mean_6)
      expect(csv[i + 1][14]).toBe(value.source.history_sha256)
      const table = page.locator('#seasonalRows tr').nth(i)
      for (const amount of [p.actual, p.seasonal_naive, p.mean_6]) {
        await expect(table).toContainText('₱' + Number(amount).toLocaleString('en-PH', {minimumFractionDigits: 2, maximumFractionDigits: 2}))
      }
    }
    checked.push({stage, rows: points.length})
  }
  await page.locator('#seasonalStage').selectOption('retrospective')
  await page.locator('#seasonalDetails').evaluate((el: HTMLDetailsElement) => {el.open = false})
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 1000})
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    const screenshot = path.resolve(`../outputs/seasonal_naive_comparison_20261118/seasonal-live-${width}.png`)
    await page.locator('#seasonalComparison').screenshot({path: screenshot, style: '.topbar,nextjs-portal{visibility:hidden}'})
    await info.attach(`seasonal-live-${width}`, {path: screenshot, contentType: 'image/png'})
  }
  const receipt = {status: 'PASS', source: value.source, summary: value.summaries.retrospective, checked, viewport_widths: [1440, 390]}
  await writeFile(path.resolve('../outputs/seasonal_naive_comparison_20261118/browser-live-verification.json'), JSON.stringify(receipt, null, 2) + '\n')
  await info.attach('seasonal-live-evidence', {body: JSON.stringify(receipt), contentType: 'application/json'})
})
