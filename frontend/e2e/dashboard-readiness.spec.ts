import { test, expect } from '@playwright/test'
import { waitForReadyDashboard } from './helpers/dashboard'
import { mountDashboardHarness } from './helpers/dashboard-harness'

test('readiness waits for core data even when the topbar is already present', async ({ page }) => {
  await page.setContent('<div class="medshield-root" data-source-state="loading"><h1 id="topbar-title">Executive Overview</h1></div>')
  const waiting = waitForReadyDashboard(page)
  await page.locator('.medshield-root').evaluate(root => { (root as HTMLElement).dataset.sourceState = 'ready' })
  await waiting
})

test('unavailable core data fails readiness with source diagnostics', async ({ page }) => {
  await page.setContent('<div class="medshield-root" data-source-state="unavailable"><main role="alert">Databricks data is unavailable</main></div>')
  await expect(waitForReadyDashboard(page)).rejects.toThrow(/Source state: unavailable.*Databricks data is unavailable/)
})

test('Overview requests secondary evidence once after the core data is ready', async ({ page }) => {
  const secondary = ['/api/sales/margin-drivers', '/api/sales/large-order-products', '/api/sales/diagnostics']
  const started: Array<{ path: string; state: string | null }> = []
  await page.exposeFunction('recordSecondaryRequest', (path: string, state: string | null) => {
    started.push({ path, state })
  })
  await page.addInitScript(paths => {
    const fetcher = window.fetch
    const record = (window as unknown as { recordSecondaryRequest: (path: string, state: string | null) => Promise<void> }).recordSecondaryRequest
    window.fetch = (input, init) => {
      const path = new URL(input instanceof Request ? input.url : input, window.location.href).pathname
      if (paths.includes(path)) {
        void record(path, document.querySelector('.medshield-root')?.getAttribute('data-source-state') ?? null)
      }
      return fetcher(input, init)
    }
  }, secondary)

  await mountDashboardHarness(page)
  await expect(page.locator('#msOverview [role="status"]')).toContainText('Summary unavailable')
  await expect(page.locator('#overviewContributionRetry')).not.toHaveAttribute('hidden')
  expect(started.sort((a, b) => a.path.localeCompare(b.path))).toEqual(
    secondary.sort().map(path => ({ path, state: 'ready' })),
  )
})
