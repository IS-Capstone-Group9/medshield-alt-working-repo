import {test, expect, type Page} from '@playwright/test'
import {execFileSync} from 'node:child_process'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {mountDashboardHarness} from './helpers/dashboard-harness'
import {parseCsvRecords} from '../lib/utils/csv-parser'

// Invented transport inputs; calculation uses the actual TypeScript gateway solver.
const shortlist = {source: {checksum: 'guidance-fixture', file: 'Synthetic planning fixture', excluded: {}}, scope: {sector: 'All', territory: 'all'},
  products: [{product: 'SYNTHETIC ITEM', revenue: 1000, quantity: 100, observed_months: 12, revenue_share_pct: 100}],
  territories: ['Quezon'], period_start: '2025-01', period_end: '2025-12', months_stale: 0, eligible_products: 1, excluded_nonpositive_products: 0, shortlist_share_pct: 100}
async function setup(page: Page, width = 1440) {
  await page.setViewportSize({width, height: 900})
  await mountDashboardHarness(page, {'/api/sales/planning-shortlist': shortlist})
  if (width <= 1024) await page.getByRole('button', {name: 'Open navigation', exact: true}).click()
  await page.locator('[data-dashboard-page="inventory"]').click()
  await expect(page.locator('#planInputs tbody tr')).toHaveCount(1)
}
async function openScenario(page: Page) {
  await page.getByRole('tab', {name: 'Scenario planner', exact: true}).click()
  const builder = page.locator('#planningScenarioBuilder')
  if (await builder.getAttribute('open') === null) await builder.locator(':scope > summary').click()
}
async function fillRequired(page: Page, overrides: Record<string, string> = {}) {
  for (const [field, value] of Object.entries({demand: '4', stock: '0', reserve: '0', pack: '2', pack_cost: '1', max_packs: '2', ...overrides})) {
    await page.locator(`[data-plan-field="${field}"]`).fill(value)
  }
  await page.locator('#planBudget').fill('100')
}
async function solverRoute(page: Page, calls: unknown[]) {
  const headers = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS'}
  await page.route('http://fixture.gateway/api/sales/planning-solve', async route => {
    if (route.request().method() === 'OPTIONS') return route.fulfill({status: 204, headers})
    const body = route.request().postDataJSON(); calls.push(body)
    const result = JSON.parse(execFileSync(process.execPath, ['--import', pathToFileURL(path.resolve('../backend/node_modules/tsx/dist/loader.mjs')).href, path.resolve('e2e/support/solve-planning.cjs')],
      {input: JSON.stringify({body, shortlist}), encoding: 'utf8', cwd: path.resolve('..')}))
    return route.fulfill({headers, json: result})
  })
}
for (const width of [320, 390, 1440]) test(`Planning starts with a clear task and keeps scenarios focused at ${width}px`, async ({page}, info) => {
  await setup(page, width)
  const tabs = page.locator('.planning-task-tabs')
  await expect(tabs).toBeVisible()
  const positions = await page.evaluate(() => ({tabs: document.querySelector('.planning-task-tabs')!.getBoundingClientRect().top, summary: document.querySelector('#planningSummary')!.getBoundingClientRect().top}))
  expect(positions.tabs).toBeLessThan(positions.summary)
  await openScenario(page)
  await expect(page.locator('#planningSummary')).toBeHidden()
  await expect(page.locator('#planningSteps li')).toHaveCount(3)
  await expect(page.locator('#planningInputHelp')).toContainText('a blank is unknown')
  await expect(page.locator('#planningInputHelp')).toContainText('editable example')
  await expect(page.locator('#planningNextStep')).toContainText('Export becomes available after a valid result')
  await expect(page.locator('#planSolve')).toBeEnabled()
  await expect(page.locator('#planExport')).toBeDisabled()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.screenshot({path: info.outputPath(`planning-scenario-${width}.png`), fullPage: true, animations: 'disabled'})
  await page.getByRole('tab', {name: 'Stock review', exact: true}).click()
  await expect(page.locator('#planningSummary')).toBeVisible()
  await expect(page.locator('#planningStockPurpose')).toContainText('Amount')
})
for (const width of [390, 1440]) test(`missing inputs link to fields and explicit zeros reach the gateway at ${width}px`, async ({page}) => {
  await setup(page, width)
  const calls: unknown[] = []; await solverRoute(page, calls)
  await openScenario(page)
  await page.locator('#planSolve').press('Enter')
  await expect(page.locator('#planningInputErrors')).toBeVisible()
  await expect(page.locator('[data-plan-field="demand"]')).toBeFocused()
  await expect(page.locator('[data-plan-field="demand"]')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('#planAcknowledged')).toHaveAttribute('aria-invalid', 'true')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  expect(calls).toHaveLength(0)
  await page.locator('#planningInputErrors button').last().click()
  await expect(page.locator('#planAcknowledged')).toBeFocused()
  await fillRequired(page, {max_packs: '0'})
  await expect(page.locator('#planningInputErrors')).toBeHidden()
  await expect(page.locator('[data-plan-field="demand"]')).not.toHaveAttribute('aria-invalid', 'true')
  await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  await expect(page.locator('#planExport')).toBeEnabled()
  expect(calls).toHaveLength(1)
  expect(calls[0]).toMatchObject({budget: '100', acknowledged: true, items: [{stock: '0', reserve: '0', max_packs: '0'}]})
  await expect(page.locator('#kpiPlanSolvedSpend')).toContainText('₱0')
})
test('real scenario comparison, CSV, edits, infeasibility and source recovery form one usable flow', async ({page}, info) => {
  await setup(page, 390)
  const calls: unknown[] = []; await solverRoute(page, calls)
  await openScenario(page)
  await fillRequired(page); await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  await expect(page.locator('#planExport')).toBeEnabled()
  await expect(page.locator('#planBaselineSummary')).toContainText('from 0% to 100% (+100 percentage points)')
  const download = page.waitForEvent('download'); await page.locator('#planExport').click()
  const csvPath = info.outputPath('synthetic-planning-scenario.csv')
  await (await download).saveAs(csvPath)
  const rows = parseCsvRecords(await readFile(csvPath, 'utf8'))
  const exported = Object.fromEntries(rows[0].map((name, index) => [name, rows[1][index]]))
  expect(exported.buy_packs).toBe('2'); expect(exported.fulfilled).toBe('4'); expect(exported.spend_pesos).toBe('2')
  await page.locator('[data-plan-field="demand"]').fill('6')
  await expect(page.locator('#planExport')).toBeDisabled(); await expect(page.locator('#planBaselineSummary')).toBeEmpty()
  await expect(page.locator('#planAcknowledged')).not.toBeChecked()
  await page.locator('#planMinimum').fill('100'); await page.locator('[data-plan-field="max_packs"]').fill('0')
  await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  await expect(page.locator('#planResultStatus')).toContainText('supplier limit cannot meet minimum fulfillment')
  await expect(page.locator('#planExport')).toBeDisabled()
  const sourceUrl = 'http://fixture.gateway/api/sales/planning-shortlist**'
  await page.route(sourceUrl, route => route.fulfill({status: 503, headers: {'Access-Control-Allow-Origin': '*'}, json: {error: 'Synthetic source failure'}}))
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('medshield:planning-change')))
  await expect(page.locator('#planningReloadSource')).toBeVisible()
  await expect(page.locator('#planInputs')).toBeEmpty(); await expect(page.locator('#planSolve')).toBeDisabled()
  await page.route(sourceUrl, route => route.fulfill({headers: {'Access-Control-Allow-Origin': '*'}, json: shortlist}))
  await page.locator('#planningReloadSource').click()
  await expect(page.locator('#planInputs tbody tr')).toHaveCount(1)
  await expect(page.locator('#planningReloadSource')).toBeHidden()
  await expect(page.locator('[data-plan-field="demand"]')).toHaveValue('')
  await expect(page.locator('#planExport')).toBeDisabled()
})
test('weighted and shared-cap mistakes open the affected field without replacing assumptions', async ({page}) => {
  await setup(page)
  await openScenario(page)
  await fillRequired(page, {stock: '2', reserve: '3'})
  await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  await expect(page.locator('[data-plan-field="reserve"]')).toBeFocused()
  await expect(page.locator('#planningInputErrors')).toContainText('Reserve cannot be more than usable stock')
  await page.locator('[data-plan-field="reserve"]').fill('0')
  await page.locator('#planAllocationMethod').selectOption('weighted')
  await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  await expect(page.locator('#planRevenueWeight')).toBeFocused()
  await expect(page.locator('#planWeights')).toHaveAttribute('open', '')
  for (const [id, value] of [['planRevenueWeight', '90'], ['planGrowthWeight', '0'], ['planOutbreakWeight', '0']]) await page.locator('#' + id).fill(value)
  await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  await expect(page.locator('#planningInputErrors')).toContainText('add to 100%')
  await expect(page.locator('[data-plan-field="demand"]')).toHaveValue('4')
  await page.locator('#planAllocationMethod').selectOption('balanced')
  await page.getByText('Optional shared purchase capacity', {exact: true}).click()
  await page.locator('#planPurchaseCapacity').fill('-1')
  await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  await expect(page.locator('#planPurchaseCapacity')).toBeFocused()
  await page.locator('#planPurchaseCapacity').fill('0')
  await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  await expect(page.locator('#planCapacityUnit')).toBeFocused()
  await page.locator('#planCapacityUnit').fill('ampoules')
  await page.locator('[data-plan-field="unit_label"]').fill('boxes')
  await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  await expect(page.locator('[data-plan-field="unit_label"]')).toBeFocused()
  await expect(page.locator('#planningInputErrors')).toContainText('same unit label')
  await expect(page.locator('#planPurchaseCapacity')).toHaveValue('0')
  await expect(page.locator('#planExport')).toBeDisabled()
})

test('source refresh clears field errors tied to the previous product list', async ({page}) => {
  await setup(page)
  await openScenario(page)
  await page.locator('#planSolve').click()
  await expect(page.locator('#planningInputErrors')).toBeVisible()
  await page.route('http://fixture.gateway/api/sales/planning-shortlist**', route => route.fulfill({status: 503, headers: {'Access-Control-Allow-Origin': '*'}, json: {error: 'Synthetic outage'}}))
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('medshield:planning-change')))
  await expect(page.locator('#planningReloadSource')).toBeVisible()
  await expect(page.locator('#planningInputErrors')).toBeHidden()
  await expect(page.locator('#planAcknowledged')).not.toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('#planExport')).toBeDisabled()
})

test('moving to another module retains the selected Planning task and calculated scenario', async ({page}) => {
  await setup(page)
  const calls: unknown[] = []; await solverRoute(page, calls)
  await openScenario(page)
  await fillRequired(page); await page.locator('#planAcknowledged').check(); await page.locator('#planSolve').click()
  await expect(page.locator('#planExport')).toBeEnabled()
  await page.locator('[data-dashboard-page="products"]').click()
  await page.locator('[data-dashboard-page="inventory"]').click()
  await expect(page.getByRole('tab', {name: 'Scenario planner', exact: true})).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('[data-plan-field="demand"]')).toHaveValue('4')
  await expect(page.locator('#planExport')).toBeEnabled()
  expect(calls).toHaveLength(1)
})
