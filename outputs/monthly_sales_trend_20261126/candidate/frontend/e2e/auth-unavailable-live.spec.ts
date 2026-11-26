import { test, expect } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { signInToReadyDashboard, waitForReadyDashboard } from './helpers/dashboard'

test.use({ trace: 'off', video: 'off', screenshot: 'off' })

for (const fault of [
  {name:'authentication', code:'AUTHENTICATION_UNAVAILABLE', error:'Authentication service is unavailable',
    heading:'Authentication service is unavailable', copy:'Your session could not be verified'},
  {name:'analytical source', code:'MONTHLY_UNAVAILABLE', error:'Warehouse unavailable for this browser check',
    heading:'Databricks data is unavailable', copy:'Source data could not be loaded'},
]) test(`${fault.name} outage hides analytics, identifies the dependency and retries to live data`, async ({ page }, testInfo) => {
  test.setTimeout(180000)
  const errors: string[] = [], warnings: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'warning' && message.text().startsWith('Dashboard request unavailable:')) warnings.push(message.text())
  })
  await signInToReadyDashboard(page)
  let intercepted = 0
  const coreSource = (url: URL) => url.pathname === '/api/financial/dashboard'
  await page.route(coreSource, route => {
    intercepted++
    return route.fulfill({ status: 503, json: {error:fault.error,code:fault.code} })
  })
  await page.reload()
  await expect(page.locator('.medshield-root')).toHaveAttribute('data-source-state', 'unavailable', { timeout: 90000 })
  const alert = page.locator('.medshield-root > main[role="alert"]')
  await expect(alert).toContainText(fault.heading)
  await expect(alert).toContainText(fault.copy)
  await expect(alert).toContainText('Charts and values are unavailable')
  await expect(page.locator('canvas, #researchExport, #areaRankingExport, #planExport')).toHaveCount(0)
  expect(intercepted).toBeGreaterThan(0)
  await expect.poll(() => warnings.length).toBeGreaterThan(0)
  expect(warnings).toContainEqual(expect.stringContaining(`503 ${fault.code}; /api/financial/dashboard`))
  await alert.screenshot({ path: testInfo.outputPath('authentication-unavailable.png') })
  await page.unroute(coreSource)
  await alert.getByRole('button', { name: 'Retry loading dashboard' }).click()
  await waitForReadyDashboard(page)
  await expect(page.locator('canvas').first()).toBeAttached()
  await expect(alert).toHaveCount(0)
  await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  expect(errors).toEqual([])
  await writeFile(testInfo.outputPath('outage-recovery.json'), JSON.stringify({ live_login_and_core_data:true,
    outage:'Browser-only 503 simulation; provider was not interrupted', code:fault.code, intercepted,
    analytics_hidden:true, retry_returned_to_live_data:true, uncaught_errors:errors,
    safe_gateway_warning:warnings.find(warning=>warning.includes(fault.code)) },null,2))
})
