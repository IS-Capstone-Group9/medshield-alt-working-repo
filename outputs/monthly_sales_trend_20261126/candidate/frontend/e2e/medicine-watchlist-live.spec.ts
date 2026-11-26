import {expect, test} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {signInToReadyDashboard} from './helpers/dashboard'
import {mountDashboardHarness} from './helpers/dashboard-harness'

test('Signed-in Inventory Planning binds stock, medicine watchlist and seasonal evidence', async ({page}) => {
  test.setTimeout(240000)
  await page.setViewportSize({width: 1440, height: 900})
  await signInToReadyDashboard(page)
  const stockResponse = page.waitForResponse(r => new URL(r.url()).pathname === '/api/sales/prescriptive-policy' && r.request().method() === 'GET', {timeout: 110000})
  const seasonResponse = page.waitForResponse(r => r.url().endsWith('/api/sales/surge-preparedness') && r.request().method() === 'GET', {timeout: 110000})
  const [api, stock, season] = await Promise.all([
    page.waitForResponse(r => r.url().endsWith('/api/sales/medicine-watchlist') && r.request().method() === 'GET', {timeout: 110000}),
    stockResponse,
    seasonResponse,
    page.locator('[data-dashboard-page="inventory"]').first().click(),
  ])
  expect(api.status()).toBe(200)
  expect(await api.json()).toMatchObject({
    status: 'historical_watchlist_candidate', forecast_approved: false, procurement_approved: false,
    evaluation: {hits: 301, baseline_hits: 229, slots: 320, eligible_sellers: 1030, months: 32},
  })

  expect(stock.status()).toBe(200)
  const policy = await stock.json()
  await expect(page.locator('#stockPolicyStatus')).toHaveText(`As of ${policy.origin_period} · Sales value in pesos · ${policy.lead_days}-day lead time`)
  const stockDownload = page.waitForEvent('download')
  await page.locator('#stockPolicyExport').click()
  const stockCsv = await readFile((await (await stockDownload).path())!, 'utf8')
  expect(stockCsv.trim().split(/\r?\n/)).toHaveLength(policy.families.length + 1)

  await page.getByRole('tab', {name: 'Medicine watchlist', exact: true}).click()
  const panel = page.getByRole('tabpanel', {name: 'Medicine watchlist', exact: true})
  await expect(panel.getByRole('status')).toHaveText('Historical replay for September 2026 · Ranked using sales through August 2026')
  await expect(panel.locator('tbody tr')).toHaveCount(10)
  await expect(panel.locator('tbody th')).toHaveText([
    'SHARJVAX', 'BUPIRIGHT', 'FERGLOBIN', 'ENHAMOX', 'AMBIDOL', 'KZIDINE', 'PHYTOBAS', 'BENERVA PLUS', 'EPIX', 'EMZART',
  ])
  await expect(panel.locator('tbody tr').first()).toHaveText(/SHARJVAX\s*6\s*Yes/)
  await expect(panel.locator('[data-watchlist-hit]')).toHaveText('10 of 10')
  await expect(panel.locator('[data-watchlist-picks="0"]')).toHaveText('301 of 320')
  await panel.getByText('Pilot results and ranking method').click()
  await expect(panel.getByText(/301 of 320 selections sold/)).toBeVisible()
  await page.setViewportSize({width: 390, height: 900})
  const bounds = (await panel.boundingBox())!
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(391)
  await page.getByRole('tab', {name: 'Seasonal plan', exact: true}).click()
  await expect(panel).toBeHidden()
  expect(season.status()).toBe(200)
  const seasonal = await season.json()
  await expect(page.locator('#surgePrepSource')).toContainText(seasonal.source.payload_sha256.slice(0, 12))
  await expect(page.locator('#surgePrepExport')).toBeEnabled()
  await expect(page.locator('#surgePrepApplyScenario')).toBeEnabled()
})

test('Planning shows an unavailable watchlist when its source fails', async ({page}) => {
  await mountDashboardHarness(page)
  await page.locator('[data-dashboard-page="inventory"]').first().click()
  await page.getByRole('tab', {name: 'Medicine watchlist', exact: true}).click()
  const panel = page.getByRole('tabpanel', {name: 'Medicine watchlist', exact: true})
  await expect(panel.getByRole('status')).toContainText('Medicine watchlist unavailable')
  await expect(panel.getByRole('table')).toBeHidden()
})

test('Medicine watchlist search filters the rows and keeps the replay totals', async ({page}) => {
  await mountDashboardHarness(page, {'/api/sales/medicine-watchlist': {
    origin_month: '2026-08', target_month: '2026-09',
    families: [{family: 'Alpha medicine', months_with_sales: 6, recorded_sale: true}, {family: 'Beta medicine', months_with_sales: 5, recorded_sale: false}],
    evaluation: {first_target: '2026-08', last_target: '2026-09', hits: 3, baseline_hits: 2, slots: 4, eligible_sellers: 5},
  }})
  await page.locator('[data-dashboard-page="inventory"]').first().click()
  await page.getByRole('tab', {name: 'Medicine watchlist', exact: true}).click()
  const panel = page.getByRole('tabpanel', {name: 'Medicine watchlist', exact: true})
  const search = panel.getByRole('searchbox', {name: 'Find a medicine family'})
  await expect(panel.locator('[data-watchlist-hit]')).toHaveText('1 of 2')
  await search.fill(' BETA ')
  await expect(panel.locator('tbody tr:visible')).toHaveText(['Beta medicine5No'])
  await search.fill('no matching name')
  await expect(panel.getByText('No matching medicine families.')).toBeVisible()
  await search.fill('')
  await expect(panel.locator('tbody tr:visible')).toHaveCount(2)
  await expect(panel.locator('[data-watchlist-hit]')).toHaveText('1 of 2')
  await expect(panel.locator('[data-watchlist-picks="0"]')).toHaveText('3 of 4')
})
