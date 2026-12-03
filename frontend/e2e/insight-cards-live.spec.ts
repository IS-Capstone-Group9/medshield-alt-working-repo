import { expect, test } from '@playwright/test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { signInToReadyDashboard } from './helpers/dashboard'

// Live check of the Business Answer cards against the running gateway and Databricks Gold.
// Needs MEDSHIELD_E2E_USERNAME / MEDSHIELD_E2E_PASSWORD (a non-MFA analyst or viewer account) in the process environment.
// Writes the served cards to MEDSHIELD_E2E_OUTPUT_DIR (default outputs/insight_cards_live_<date>) for the evidence record.

const PAGES = ['overview', 'diagnostics', 'areas', 'products', 'forecast', 'seasonal', 'planning']

test('signed-in gateway serves all seven Business Answer cards from live Gold', async ({ page, request }) => {
  test.setTimeout(180000)
  const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  await signInToReadyDashboard(page)
  const live = await credentials
  const authorization = (await live.allHeaders()).authorization
  expect(authorization, 'dashboard must call the gateway with a session token').toBeTruthy()
  const gateway = new URL('/api', live.url()).href

  const response = await request.get(`${gateway}/insights?page=all`, { headers: { Authorization: authorization } })
  expect(response.status()).toBe(200)
  const body = await response.json()
  const cards: Array<{ page: string; status: string; unavailableReason?: string; decision?: unknown }> = body.cards

  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  const out = process.env.MEDSHIELD_E2E_OUTPUT_DIR ?? join(process.cwd(), '..', 'outputs', `insight_cards_live_${day}`)
  mkdirSync(out, { recursive: true })
  writeFileSync(join(out, 'insights.json'), JSON.stringify(body, null, 1))

  expect(body.forecast_approved).toBe(false)
  expect(body.procurement_approved).toBe(false)
  expect(cards.map(c => c.page).sort()).toEqual([...PAGES].sort())
  const down = cards.filter(c => c.status !== 'ok').map(c => `${c.page}: ${c.unavailableReason}`)
  expect(down, 'every card should be served from live Gold, not the unavailable state').toEqual([])

  // The rendered Business Answers tab must show the same seven cards.
  await page.locator('#page-overview .overview-task-tabs button[data-overview-tab-button="answers"]').click()
  await expect(page.locator('#overviewAnswersPanel [data-insight-card]')).toHaveCount(7, { timeout: 90000 })
  await expect(page.locator('#overviewAnswersPanel')).not.toContainText('Live data unavailable')
  await page.screenshot({ path: join(out, 'business-answers.png'), fullPage: true })
})
