import {test, expect} from '@playwright/test'
import path from 'node:path'
import {signInToReadyDashboard} from './helpers/dashboard'

test('signed-in quarterly range card shows the gateway values, reproduces the registered test and fits both widths', async ({page}) => {
  test.setTimeout(300000)
  const shots = path.resolve('../outputs/quarterly_range_20261120')
  await page.setViewportSize({width: 1440, height: 1000})
  await signInToReadyDashboard(page)
  const response = page.waitForResponse(r => r.url().endsWith('/api/sales/quarterly-range') && r.request().method() === 'GET', {timeout: 180000})
  await page.locator('[data-dashboard-page="forecast"]').click()
  const api = await (await response).json()
  expect(api.reproduces_registered).toBe(true)
  expect(api.forecast_approved).toBe(false)
  const status = page.locator('#qrStatus')
  await expect(status).toContainText('matches the registered test', {timeout: 60000})
  const m = (v: number) => '₱' + (v / 1e6).toFixed(1) + 'M'
  await expect(page.locator('#qrTotal')).toContainText(`${m(api.total.next.low_php)}–${m(api.total.next.high_php)}`)
  await expect(page.locator('#qrRoutine')).toContainText(`${m(api.routine.next.low_php)}–${m(api.routine.next.high_php)}`)
  await expect(page.locator('#qrCoverage')).toContainText(`${api.total.covered} of ${api.total.test_quarters.length}`)
  await expect(page.locator('#qrFinding')).toContainText(m(api.total.next.point_php))
  await expect(page.locator('#qrTable tbody tr')).toHaveCount(api.total.test_quarters.length + 1)
  const card = page.locator('#qrRange')
  await card.scrollIntoViewIfNeeded()
  await card.screenshot({path: path.join(shots, 'quarterly-range-1440.png')})
  await page.setViewportSize({width: 390, height: 900})
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
  await card.scrollIntoViewIfNeeded()
  await card.screenshot({path: path.join(shots, 'quarterly-range-390.png')})
})
