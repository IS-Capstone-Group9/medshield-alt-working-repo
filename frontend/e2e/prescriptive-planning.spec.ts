import { test, expect } from '@playwright/test'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { MEDSHIELD_MARKUP, MEDSHIELD_STYLE } from '../lib/medshieldReference'
import { getExecutableDashboardScript } from '../services/api/dashboard-engine'

function fixture() {
  // Invented inputs, solved by the actual gateway implementation used by the dashboard.
  const shortlist = {source: {checksum: 'fixture', file: 'controlled fixture', excluded: {}}, scope: {sector: 'Unknown', territory: 'Quezon'},
    products: ['A', 'B'].map(product => ({product, revenue: 100, quantity: 100, observed_months: 12, revenue_share_pct: 40})),
    territories: ['Quezon'], period_start: '2025-01', period_end: '2025-12', months_stale: 8, eligible_products: 10, excluded_nonpositive_products: 0, shortlist_share_pct: 80}
  const body = {scope: shortlist.scope, checksum: 'fixture', acknowledged: true, horizon: 3, budget: 100, minimum_pct: 0,
    items: [{product: 'A', demand: 10, stock: 0, reserve: 0, pack: 3, pack_cost: 20, max_packs: 4}, {product: 'B', demand: 20, stock: 5, reserve: 2, pack: 5, pack_cost: 30, max_packs: 4}]}
  const result = JSON.parse(execFileSync(process.execPath, ['--import', pathToFileURL(path.resolve('../backend/node_modules/tsx/dist/loader.mjs')).href, path.resolve('e2e/support/solve-planning.cjs')],
    {input: JSON.stringify({body, shortlist}), cwd: path.resolve('..'), encoding: 'utf8'}))
  return {shortlist, body, result}
}

test('planning inputs, real solver allocation, chart and exported assumptions agree', async ({ page }, info) => {
  await page.route('http://medshield.test/**', r => r.fulfill({ contentType: 'text/html', body: '<html><body></body></html>' }))
  await page.goto('http://medshield.test/')
  await page.setContent(`<style>${MEDSHIELD_STYLE}</style>${MEDSHIELD_MARKUP}`)
  await page.evaluate(() => { window.fetch = async () => new Response('{}', { status: 503 }) })
  await page.addScriptTag({ path: path.resolve('node_modules/chart.js/dist/chart.umd.js') })
  await page.evaluate(script => new Function(script)(), getExecutableDashboardScript())
  const data = fixture()
  await page.evaluate(d => { const w = window as any; w.showPage('inventory'); w.setPlanningData(d.shortlist) }, data)
  await expect(page.locator('#planInputs tbody tr')).toHaveCount(2)

  // Verify scenario chip switching
  await page.locator('[data-plan-index="0"][data-plan-field="demand"]').fill('0')
  await page.locator('#chipScenarioSurge').click()
  await expect(page.locator('[data-plan-index="0"][data-plan-field="demand"]')).toHaveValue('0')
  await expect(page.locator('#kpiPlanServiceLevel')).toHaveText('Not solved')
  await page.locator('#chipScenarioNormal').click()
  await expect(page.locator('#kpiPlanServiceLevel')).toHaveText('Not solved')
  await expect(page.locator('#kpiPlanExpiryRate')).toHaveText('Unavailable')
  await expect(page.locator('#planCalculatedResults')).not.toBeVisible()

  for (let i = 0; i < 2; i++) for (const key of ['demand', 'stock', 'reserve', 'pack', 'pack_cost', 'max_packs'] as const) await page.locator(`[data-plan-index="${i}"][data-plan-field="${key}"]`).fill(String(data.body.items[i][key]))
  await page.locator('#planBudget').fill('100')
  await page.locator('#planAcknowledged').check()
  const request = await page.evaluate(() => (window as any).getPlanningRequest())
  expect(request.items[0].pack).toBe('3')
  expect(request.acknowledged).toBe(true)

  await page.evaluate(() => { (window as any).solveEvents = 0; window.addEventListener('medshield:planning-solve', () => { (window as any).solveEvents++ }) })
  await page.locator('#planSolve').click()
  expect(await page.evaluate(() => (window as any).solveEvents)).toBe(1)

  await page.evaluate(d => (window as any).setPlanningResult(d.result), data)
  await expect(page.locator('#planResultStatus')).toContainText('Scenario allocation calculated')
  await expect(page.locator('#planCalculatedResults')).toBeVisible()
  expect(await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('planFulfillmentChart')).data.datasets[0].data)).toEqual(data.result.rows.map((r: any) => r.fulfillment_pct))

  const download = page.waitForEvent('download')
  await page.locator('#planExport').click()
  const csv = await readFile((await (await download).path())!, 'utf8')
  expect(csv).toContain('Scenario allocation for review')
  expect(csv).toContain('"fixture"')
  expect(csv).toContain('units_per_pack')

  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: info.outputPath('section-7-planning.png'), fullPage: true })

  await page.locator('#planBudget').fill('50')
  await expect(page.locator('#planExport')).toBeDisabled()
  await expect(page.locator('#planResults')).toBeEmpty()
  await expect(page.locator('#planCalculatedResults')).not.toBeVisible()
  await expect(page.locator('#kpiPlanServiceLevel')).toHaveText('Not solved')
  expect(await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('planFulfillmentChart')) === undefined)).toBe(true)

  await page.evaluate(() => (window as any).setPlanningResult({ status: 'infeasible', conflicts: ['Budget cannot meet minimum'], rows: [] }))
  await expect(page.locator('#planResultStatus')).toContainText('No scenario allocation calculated')

  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: 'test-results/section-7-planning-mobile.png', fullPage: true })

  await page.evaluate(() => (window as any).setPlanningData(null, 'Service unavailable'))
  await expect(page.locator('#planInputs')).toBeEmpty()
  await expect(page.locator('#planSolve')).toBeDisabled()
})
