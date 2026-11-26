import {test, expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {signInToReadyDashboard} from './helpers/dashboard'
import {parseCsvRecords} from '../lib/utils/csv-parser'

test('signed-in SARIMA comparison reconciles the Gold response, exact table and CSV', async ({page}, info) => {
  test.setTimeout(240000)
  await page.setViewportSize({width: 1440, height: 1000})
  await signInToReadyDashboard(page)
  const pending = page.waitForResponse(r => r.url().endsWith('/api/sales/sarima-comparison'), {timeout: 150000})
  await page.locator('[data-dashboard-page="forecast"]').click()
  const response = await pending
  expect(response.status()).toBe(200)
  const value = await response.json()
  expect(value.source.current_gold_reconciled).toBe(true)
  expect(value.activation_allowed).toBe(false)
  await page.getByRole('tab', {name: 'Past accuracy', exact: true}).click()
  await page.locator('#modelRegisterFilter [data-filter="benchmark"]').click()
  await page.locator('[data-open-sarima]').click()
  await expect(page.locator('#sarimaCards')).toContainText('38.3%')
  await expect(page.locator('#sarimaCards')).toContainText('32.7%')
  await expect(page.locator('#sarimaCards')).toContainText('33 / 33')
  await expect(page.locator('#sarimaFinding')).toContainText('11 of 33')
  await expect(page.locator('#sarimaDetails')).not.toHaveAttribute('open', '')
  const downloading = page.waitForEvent('download')
  await page.locator('#sarimaExport').click()
  const csv = parseCsvRecords(await readFile((await (await downloading).path())!, 'utf8'))
  const points = value.points.filter((p: {stage: string}) => p.stage === 'retrospective')
  expect(csv.length).toBe(points.length + 1)
  for (let i = 0; i < points.length; i++) {
    expect(csv[i + 1][0]).toBe(points[i].period)
    expect(Number(csv[i + 1][4])).toBe(points[i].actual)
    expect(Number(csv[i + 1][5])).toBe(points[i].sarima)
    expect(Number(csv[i + 1][6])).toBe(points[i].mean_6)
    expect(csv[i + 1][15]).toBe(value.source.payload_sha256)
  }
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 1000})
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
    await page.locator('#sarimaComparison').screenshot({path: info.outputPath(`sarima-live-${width}.png`), style: '.topbar{visibility:hidden}'} )
  }
  await page.locator('#sarimaDetails > summary').press('Enter')
  await expect(page.locator('#sarimaRows tr')).toHaveCount(33)
  await expect(page.locator('#sarimaRows tr').last()).toContainText('Sep 2026')
  await info.attach('sarima-live-source-and-scores', {body: JSON.stringify({source: value.source, summary: value.summaries.retrospective, csvRows: csv.length - 1}), contentType: 'application/json'})
})
