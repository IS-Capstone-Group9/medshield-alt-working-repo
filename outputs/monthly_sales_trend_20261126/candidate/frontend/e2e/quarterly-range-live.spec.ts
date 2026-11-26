import {test, expect} from '@playwright/test'
import path from 'node:path'
import {writeFile} from 'node:fs/promises'
import {openDashboardPage,signInToReadyDashboard} from './helpers/dashboard'

test.use({trace:'off',video:'off',screenshot:'off'})

test('signed-in Sales Forecasts binds gateway evidence across the redesigned views', async ({page}) => {
  test.setTimeout(300000)
  const shots = test.info().outputPath()
  await page.setViewportSize({width: 1440, height: 1000})
  await signInToReadyDashboard(page)
  const response = page.waitForResponse(r => r.url().endsWith('/api/sales/quarterly-range') && r.request().method() === 'GET', {timeout: 180000})
  const receiptResponse = page.waitForResponse(r => r.url().endsWith('/api/sales/receipt-forecast') && r.request().method() === 'GET', {timeout: 180000})
  await openDashboardPage(page,'forecast')
  const api = await (await response).json()
  const receipts = await (await receiptResponse).json()
  expect(receipts).toMatchObject({reproduces_registered: true, forecast_approved: false, latest_period: api.latest_period})
  const receiptCard = page.locator('#forecastQuarterlyView #rfReceipts')
  await expect(receiptCard).toBeVisible()
  await expect(receiptCard.locator('#rfQuarter')).toContainText(`${Math.round(receipts.quarter.next.low)}–${Math.round(receipts.quarter.next.high)} receipts`)
  await expect(receiptCard.locator('#rfError')).toContainText(`${receipts.month.backtest.wape_pct.toFixed(1)}% · ${receipts.quarter.backtest.wape_pct.toFixed(1)}%`)
  expect(api.reproduces_registered).toBe(true)
  expect(api.forecast_approved).toBe(false)
  const status = page.locator('#qrStatus')
  await expect(status).toContainText('Recorded sales through', {timeout: 60000})
  await expect(page.locator('#qrCandidate')).toHaveText('Unpublished candidate')
  const m = (v: number) => '₱' + (v / 1e6).toFixed(1) + 'M'
  await expect(page.locator('#qrTotal')).toContainText(`${m(api.total.next.low_php)}–${m(api.total.next.high_php)}`)
  await expect(page.locator('#qrRoutine')).toContainText(`${m(api.routine.next.low_php)}–${m(api.routine.next.high_php)}`)
  await expect(page.locator('#qrCoverage')).toContainText(`${api.total.covered} of ${api.total.test_quarters.length}`)
  await expect(page.locator('#qrTotal')).toContainText(m(api.total.next.point_php))
  await expect(page.locator('#qrTable tbody tr')).toHaveCount(api.total.test_quarters.length + 1)
  const card = page.locator('#qrRange')
  await card.scrollIntoViewIfNeeded()
  await card.screenshot({path: path.join(shots, 'quarterly-range-1440.png')})
  await page.setViewportSize({width: 390, height: 900})
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
  await card.scrollIntoViewIfNeeded()
  await card.screenshot({path: path.join(shots, 'quarterly-range-390.png')})

  await page.getByRole('button', {name: 'Monthly estimates', exact: true}).click()
  await expect(receiptCard).toBeHidden()
  await expect(page.locator('#forecastCalendar')).toHaveAttribute('data-last-actual', api.latest_period, {timeout: 60000})
  await expect(page.locator('#forecastChart')).toBeVisible()
  await expect(page.locator('#forecastMonthlyMethod')).toHaveText('Uses the average of the latest six calendar months.')
  const historicalPercent = Number((await page.locator('#forecastMonthlyError').textContent())?.replace(/[% ,]/g, ''))
  expect(historicalPercent).toBeGreaterThan(0)
  await expect(page.locator('#forecastMonthlyError')).toBeVisible()
  await expect(page.locator('#forecastMonthlyErrorExample')).toBeVisible()
  await expect(page.locator('#forecastMonthlyMetrics dd')).toHaveCount(3)
  await expect(page.locator('#forecastMonthlyDetails')).not.toHaveAttribute('open')
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 980})
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
    await page.locator('#forecastOutlook').screenshot({path: path.join(shots, `monthly-${width}.png`), animations: 'disabled'})
  }
  await page.getByRole('button', {name: 'Routine & large orders', exact: true}).click()
  await expect(page.locator('#fgPlot')).toBeVisible({timeout: 60000})
  await expect(page.locator('#fgRangeScope')).not.toBeEmpty({timeout: 60000})
  await page.getByRole('tab', {name: 'Past accuracy', exact: true}).click()
  await expect(page.locator('#forecastMetrics')).toBeVisible()
  await expect(page.locator('#meComparison')).toBeVisible({timeout: 60000})
  await page.getByRole('button', {name: 'View monthly replay'}).click()
  await expect(page.locator('#meChart')).toBeVisible()
  await expect(page.getByRole('button', {name: 'Export replay CSV'})).toBeEnabled()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await expect(receiptCard).toBeHidden()
  await expect(page.locator('#modelRegisterRows tr')).toHaveCount(3, {timeout: 60000})
  await expect(page.locator('#modelRegisterDetail')).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
})

test('decision 035 segment receipt outlook agrees with the signed-in gateway', async ({page}, info) => {
  test.setTimeout(240000)
  await page.setViewportSize({width:1440,height:1000})
  await signInToReadyDashboard(page)
  const pending = page.waitForResponse(response =>
    new URL(response.url()).pathname === '/api/sales/segment-receipt-forecast' &&
    response.request().method() === 'GET', {timeout: 120000})
  await openDashboardPage(page,'forecast')
  const response = await pending
  expect(response.status()).toBe(200)
  const api = await response.json()
  expect(api).toMatchObject({latest_period:'2026-09',forecast_approved:false,planning_use_approved:true})
  await page.getByRole('button',{name:'Quarterly outlook',exact:true}).click()
  await page.locator('#rfReceipts .summary-layout-details > summary').click()
  const heading = page.locator('#forecastQuarterlyView #rfSegHeading')
  await expect(heading).toBeVisible({timeout:60000})
  await expect(heading).toHaveText('Next quarter by segment')
  await expect(page.locator('#rfSegStatus')).toHaveText('Routine receipts, recorded sales through Sep 2026')
  const expected = [
    {id:'private_accounts',label:'Private accounts',passed:true,forecast:135.5,low:109,high:158,wape:'9.7'},
    {id:'quezon',label:'Quezon',passed:false,forecast:95.5,low:81,high:125,wape:'15.6'},
    {id:'batangas',label:'Batangas',passed:false,forecast:40,low:28,high:60,wape:'18.8'},
  ]
  expect(api.segments).toHaveLength(expected.length)
  const list = page.locator('#rfSegments')
  await expect(list.locator('[data-segment]')).toHaveCount(expected.length)
  for (const segment of expected) {
    const record = api.segments.find((row: {id:string}) => row.id === segment.id)
    expect(record).toMatchObject({label:segment.label,study_rule_passed:segment.passed,
      next:{period:'2026Q4',forecast:segment.forecast},backtest:{covered:9,scored:11}})
    expect(record.backtest.wape_pct.toFixed(1)).toBe(segment.wape)
    expect(record.backtest.wape_pct).toBeLessThan(20)
    expect([Math.round(record.next.low),Math.round(record.next.high)]).toEqual([segment.low,segment.high])
    const row = list.locator(`[data-segment="${segment.id}"]`)
    await expect(row.locator('dt')).toHaveText(`${record.label} · Oct–Dec 2026`)
    await expect(row.locator('dd')).toContainText(`${segment.low}–${segment.high} receipts`)
    await expect(row.locator('dd')).toContainText(`Estimate ${record.next.forecast.toFixed(1)} · past error ${segment.wape}% · range held 9 of 11 quarters`)
  }
  await expect(page.locator('#rfSegNote')).toHaveText(`${api.notes.method} ${api.notes.approval} ${api.notes.limits}`)
  await expect(page.locator('#rfSegNote')).toContainText('under 20% (decision 035)')
  await expect(page.locator('#rfSegNote')).toContainText(/not a procurement quantity/i)
  await writeFile(info.outputPath('segment-parity.json'),JSON.stringify({status:response.status(),
    latest_period:api.latest_period,segments:api.segments,forecast_approved:false,planning_use_approved:true},null,2))
})
