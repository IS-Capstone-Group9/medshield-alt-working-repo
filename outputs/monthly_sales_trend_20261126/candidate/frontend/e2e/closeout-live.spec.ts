import { test, expect, type Page } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { signInToReadyDashboard } from './helpers/dashboard'

// E14 analytical closeout: read visible values on the signed-in dashboard and record them beside the gateway values.
const out = path.resolve(process.cwd(), '../outputs/analytical_closeout_20261123/dashboard-values.json')
const seen: Record<string, unknown> = {}

async function openPage(page: Page, id: string) {
  await page.locator(`[data-dashboard-page="${id}"]`).first().click()
  await page.waitForTimeout(4000)
}
const text = (page: Page) => page.locator('.medshield-root').innerText()

test.describe.configure({ mode: 'serial' })
test.setTimeout(420000)

test('closeout: Forecast ranges, cutoff, day-20 label, Planning assumptions and Outlook labels', async ({ page }) => {
  await signInToReadyDashboard(page)
  await openPage(page, 'forecast')
  await expect.poll(async () => /₱15\.\dM/.test(await text(page)), { timeout: 90000 }).toBe(true)
  await expect.poll(async () => /278/.test(await page.locator('#rfReceipts').textContent() ?? ''), { timeout: 60000 }).toBe(true)
  const t = [await text(page), await page.locator('#rfReceipts').textContent() ?? '',
    (await page.locator('.forecast-day-link').allTextContents()).join(' ')].join('\n')
  seen.forecast = {
    receipts_range_278_378: /278\s*[–-]\s*378/.test(t),
    routine_peso_range: t.match(/₱\s?15\.\d+M?\s*[–-]\s*₱?\s?3\d\.\d+M/)?.[0] ?? null,
    total_peso_range: t.match(/₱\s?3\d\.\d+M\s*[–-]\s*₱?\s?1\d\d\.\d+M/)?.[0] ?? null,
    september_cutoff: t.match(/[^.\n]{0,60}September 2026[^.\n]{0,40}/)?.[0] ?? null,
    day20_label: t.match(/[^.\n]{0,40}day-20[^.\n]{0,60}/i)?.[0] ?? null,
  }
  const save = () => writeFileSync(out, JSON.stringify({ captured_at: new Date().toISOString(), base_url: test.info().project.use.baseURL, ...seen }, null, 2) + '\n')
  save()
  expect(seen.forecast).toMatchObject({ receipts_range_278_378: true })

  // Planning page in the same signed-in session. textContent includes collapsed sections; no innerText layout wait.
  await openPage(page, 'inventory')
  const root = page.locator('.medshield-root')
  const p = await root.textContent({ timeout: 30000 }) ?? ''
  const limits = await page.locator('#medicineOutlookLimits').textContent({ timeout: 60000 }).catch(() => null)
  seen.planning = {
    lead_time_visible: /lead time/i.test(p), pack_visible: /pack/i.test(p), cost_visible: /cost/i.test(p),
    outlook_candidate: /candidate outlook/i.test(p),
    outlook_clinical_limit: limits === null ? null : /not clinically review/i.test(limits),
    outlook_no_purchase: /authorizes no purchase/i.test(p),
  }
  writeFileSync(out, JSON.stringify({ captured_at: new Date().toISOString(), base_url: test.info().project.use.baseURL, ...seen }, null, 2) + '\n')
  expect(seen.planning).toMatchObject({ lead_time_visible: true, pack_visible: true, cost_visible: true })
})
