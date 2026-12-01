import { expect, test, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

async function requireAuthenticator(page: Page, pathname: string) {
  await page.route(url => url.hostname === 'fixture.gateway' && url.pathname === pathname, route => {
    const headers = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'}
    if (route.request().method() === 'OPTIONS') return route.fulfill({status: 204, headers})
    return route.fulfill({status: 403, headers, json: {code: 'MFA_REQUIRED', error: 'Authenticator verification required.'}})
  })
}

test('financial CSV prompts for an authenticator when the gateway requires MFA', async ({ page }) => {
  await mountDashboardHarness(page)
  await requireAuthenticator(page, '/api/sales/financial-export')
  await page.locator('[data-dashboard-page="sales-data"]').click()
  await page.getByRole('button', {name: 'Export filtered financial ledger'}).click()
  await expect(page.locator('#salesDataStatus').getByRole('link', {name: 'Verify your authenticator'})).toHaveAttribute('href', '/security/mfa')
})

test('audit records stay hidden while the gateway requires MFA', async ({ page }) => {
  await mountDashboardHarness(page)
  await requireAuthenticator(page, '/api/audit')
  await page.locator('[data-dashboard-page="audit-logs"]').click()
  await expect(page.locator('#auditLogsStateBox').getByRole('link', {name: 'Verify your authenticator'})).toHaveAttribute('href', '/security/mfa')
  await expect(page.locator('#auditLogsTable')).toBeHidden()
  await expect(page.locator('#auditLogsExportBtn')).toBeDisabled()
})
