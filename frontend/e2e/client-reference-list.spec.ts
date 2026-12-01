import { test, expect } from '@playwright/test'
import { getExecutableDashboardScript } from '../services/api/dashboard-engine'
import { mountDashboardHarness } from './helpers/dashboard-harness'

test('Sales by Area initializes without bundled client reference data or download controls', async ({ page }) => {
  expect(getExecutableDashboardScript()).not.toMatch(/MAPPED_CLIENT_CATALOG|\bCLI-\d{4}\b/)
  await mountDashboardHarness(page)
  await page.locator('[data-dashboard-page="territory"]').click()
  await expect(page.locator('#topbar-title')).toHaveText('Sales by Area')
  await expect(page.locator('#areaMappingDetails')).toContainText('Delivery areas use the reviewed warehouse mapping.')
  await expect(page.locator('#clientReferenceSection')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Download mapped client reference directory as CSV' })).toHaveCount(0)
})
