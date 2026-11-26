import {test, expect, type Page} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {mountDashboardHarness} from './helpers/dashboard-harness'
import {openDashboardPage} from './helpers/dashboard'

const endpoint = '/api/planning/growth-scenario'
const cashInput = {growth_pct: 50, segments: ['government', 'hospital'], prepare: 'cash_first', acknowledged: true}
const cash = {
  status: 'growth_scenario', input: cashInput, quarter: '2026Q4', multiplier: 1.25, share: .5,
  baseline: {receipts: {point: 400, low: 320, high: 480},
    routine_php: {point: 1_000_000, low: 800_000, high: 1_200_000}, readiness_reserve_php: 250_000},
  scenario: {receipts: {point: 500, low: 400, high: 600},
    routine_php: {point: 1_250_000, low: 1_000_000, high: 1_500_000}, readiness_reserve_php: 312_500},
  costs: {prepared_no_growth: {extra_stock_php: 0, carrying_php: 0, expiry_php: 0, total_stock_cost_php: 0, reserve_held_php: 62_500},
    not_prepared_growth: {shortfall_php: 250_000, shortfall_receipts: 100, reserve_gap_php: 62_500}, staged: null},
  context: {government_hospital_change_pct: 50, recent_start: '2026-07', recent_end: '2026-09',
    comparison_start: '2025-07', comparison_end: '2025-09',
    last_quarter_receipts: {period: '2026Q3', actual: 410, forecast: 350, low: 280, high: 420, covered: true}},
  assumptions: {cost_share: .4097, cost_share_basis: 'Recorded company-average acquisition-cost share',
    holding_rate: .25, months_held: 3, shelf_life_months: 12, expiry_rate: .078, expiry_basis: 'Simulated SINGLE stock policy replay',
    assumption_reference: 'decision 019', reserve_basis: 'Next-month Government large-order P90 at sales value',
    reserve_period: '2026-10', share_start: '2025-10', share_end: '2026-09', coverage_pct: 80},
  source_release: {dataset_id: 'growth-fixture-release', fact_version: 0, segment_view: 'synthetic'},
  scenario_only: true, procurement_execution_approved: false,
}
const staged = {...cash, input: {...cashInput, prepare: 'staged', stage_pct: 20}, costs: {...cash.costs,
  prepared_no_growth: {extra_stock_php: 102_425, carrying_php: 6_401.5625, expiry_php: 7_989.15, total_stock_cost_php: 14_390.7125, reserve_held_php: 0},
  staged: {stage_pct: 20, multiplier: 1.1,
    scenario: {receipts: {point: 440, low: 352, high: 528},
      routine_php: {point: 1_100_000, low: 880_000, high: 1_320_000}, readiness_reserve_php: 275_000},
    prepared_no_growth: {extra_stock_php: 40_970, carrying_php: 2_560.625, expiry_php: 3_195.66, total_stock_cost_php: 5_756.285, reserve_held_php: 0},
    not_prepared_growth: {shortfall_php: 100_000, shortfall_receipts: 40, reserve_gap_php: 25_000},
    remainder: {shortfall_php: 150_000, shortfall_receipts: 60, reserve_gap_php: 37_500},
  },
}}

async function openPlanning(page: Page, result: unknown = cash) {
  await mountDashboardHarness(page, result ? {[endpoint]: result} : {})
  await openDashboardPage(page, 'inventory')
  return page.getByRole('tab', {name: 'Growth scenario'})
}

async function enterInputs(page: Page, stage = false) {
  const panel = page.locator('#growthScenario')
  await panel.getByRole('radio', {name: '+50%', exact: true}).check()
  await panel.getByRole('checkbox', {name: 'Government', exact: true}).check()
  await panel.getByRole('checkbox', {name: 'Hospital', exact: true}).check()
  await panel.getByRole('radio', {name: stage ? 'Staged stock' : 'Cash or credit first', exact: true}).check()
  if (stage) await panel.getByRole('spinbutton', {name: 'Stage growth (%)'}).fill('20')
  await panel.getByRole('checkbox', {name: /I acknowledge/}).check()
  return panel
}

test('cash-first shows the selected quarter, values, reserve, context and costs', async ({page}) => {
  await (await openPlanning(page)).click()
  const panel = await enterInputs(page)
  const sent = page.waitForRequest(request => request.url().endsWith(endpoint) && request.method() === 'POST')
  await panel.getByRole('button', {name: 'Calculate'}).click()
  expect((await sent).postDataJSON()).toEqual(cashInput)
  await expect(panel.getByRole('heading', {name: 'What it would take'})).toBeVisible()
  await expect(panel.getByText('Planning quarter · 2026Q4')).toBeVisible()
  await expect(panel.getByText('500 (400–600)')).toBeVisible()
  await expect(panel.getByText(/Baseline 400/)).toBeVisible()
  await expect(panel.getByText(/₱1,250,000.00 \(₱1,000,000.00–₱1,500,000.00\)/)).toBeVisible()
  await expect(panel.getByText('₱312,500.00', {exact: true})).toBeVisible()
  await expect(panel.getByText(/extends above the normal high/)).toBeVisible()
  await expect(panel.getByText(/changed \+50%.*410 receipts fell inside/s)).toBeVisible()
  const matrix = panel.getByRole('table', {name: 'Cost of being wrong'})
  await expect(matrix.getByText(/₱62,500.00 in additional reserve held/)).toBeVisible()
  await expect(matrix.getByText(/100 receipts and ₱250,000.00/)).toBeVisible()
  await expect(panel.getByText(/40\.97%.*25%.*7\.8% simulated expiry/s)).toBeVisible()
  await expect(panel.getByText(/Authorizes no purchase/)).toBeVisible()
})

test('staged calculation and CSV agree with the visible full and staged values', async ({page}) => {
  await (await openPlanning(page, staged)).click()
  const panel = await enterInputs(page, true)
  const sent = page.waitForRequest(request => request.url().endsWith(endpoint) && request.method() === 'POST')
  await panel.getByRole('button', {name: 'Calculate'}).click()
  expect((await sent).postDataJSON()).toEqual(staged.input)
  await expect(panel.getByText(/Stage at \+20%.*₱5,756\.29.*60 receipts and ₱150,000\.00/s)).toBeVisible()
  const download = page.waitForEvent('download')
  await panel.getByRole('button', {name: 'Export CSV'}).click()
  const csv = await readFile((await (await download).path())!, 'utf8')
  for (const [field, value] of Object.entries({
    'input.growth_pct': 50, 'input.prepare': 'staged', 'input.stage_pct': 20, 'input.segments': 'government; hospital',
    'baseline.receipts.point': 400, 'scenario.receipts.point': 500, 'scenario.routine_php.point': 1_250_000,
    'scenario.readiness_reserve_php': 312_500, 'costs.staged.prepared_no_growth.total_stock_cost_php': 5_756.285,
    'costs.staged.remainder.shortfall_php': 150_000, 'assumptions.expiry_rate': 0.078,
    'source_release.dataset_id': 'growth-fixture-release', scenario_only: true, procurement_execution_approved: false,
  })) expect(csv).toContain(`"${field}","${value}"`)
  expect(csv).toMatch(/"calculated_at","\d{4}-\d{2}-\d{2}T[^"]+Z"/)
})

test('unavailable retry clears a previously calculated result and export', async ({page}) => {
  await (await openPlanning(page)).click()
  const panel = await enterInputs(page)
  await panel.getByRole('button', {name: 'Calculate'}).click()
  await expect(panel.getByRole('heading', {name: 'What it would take'})).toBeVisible()
  await page.route(`**${endpoint}`, route => route.fulfill({status: 503, json: {code: 'GROWTH_SCENARIO_UNAVAILABLE'},
    headers: {'Access-Control-Allow-Origin': '*'}}))
  await panel.getByRole('button', {name: 'Calculate'}).click()
  await expect(panel.getByRole('status')).toHaveText('Growth scenario unavailable. Retry.')
  await expect(panel.getByRole('button', {name: 'Retry'})).toBeEnabled()
  await expect(panel.getByRole('button', {name: 'Export CSV'})).toBeDisabled()
  await expect(panel.locator('[data-result]')).toBeEmpty()
  await expect(panel.getByText(/2026Q4/)).toHaveCount(0)
})

test('input edits clear values and export and cancel an in-flight result', async ({page}) => {
  await (await openPlanning(page)).click()
  const panel = await enterInputs(page)
  const calculate = panel.getByRole('button', {name: 'Calculate'})
  await calculate.click()
  await expect(panel.getByRole('button', {name: 'Export CSV'})).toBeEnabled()
  await panel.getByRole('checkbox', {name: 'Private accounts'}).check()
  await expect(panel.locator('[data-result]')).toBeEmpty()
  await expect(panel.getByRole('button', {name: 'Export CSV'})).toBeDisabled()

  let release!: () => void
  const pending = new Promise<void>(resolve => {release = resolve})
  await page.route(`**${endpoint}`, async route => {
    if (route.request().method() !== 'POST') return route.fallback()
    await pending
    await route.fulfill({json: cash, headers: {'Access-Control-Allow-Origin': '*'}}).catch(() => {})
  })
  await calculate.click()
  await expect(panel.getByRole('status')).toHaveText('Calculating growth scenario…')
  await panel.getByRole('radio', {name: '+100%', exact: true}).check()
  release()
  await expect(calculate).toBeEnabled()
  await expect(panel.locator('[data-result]')).toBeEmpty()
  await expect(panel.getByRole('button', {name: 'Export CSV'})).toBeDisabled()
})

test('390px fits the page and uses two readable cost cards', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844})
  await (await openPlanning(page, staged)).click()
  const panel = await enterInputs(page, true)
  await panel.getByRole('button', {name: 'Calculate'}).click()
  await expect(panel.getByRole('heading', {name: 'Cost of being wrong'})).toBeVisible()
  await expect(panel.locator('.growth-mobile article')).toHaveCount(2)
  await expect(panel.locator('.growth-mobile article').first()).toBeVisible()
  await expect(panel.locator('.growth-matrix')).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  expect(await panel.evaluate(node => node.scrollWidth)).toBe(await panel.evaluate(node => node.clientWidth))
  expect(await panel.evaluate(node => getComputedStyle(node).paddingInlineStart)).toBe('16px')
})

test('a keyboard user can enter and submit a custom scenario through named controls', async ({page}) => {
  const tab = await openPlanning(page)
  const stock = page.getByRole('tab', {name: 'Stock review'})
  await stock.focus()
  await stock.press('End')
  await expect(tab).toBeFocused()
  await expect(tab).toHaveAttribute('aria-selected', 'true')
  const panel = page.locator('#growthScenario')
  await expect(panel.getByRole('group', {name: 'Growth assumption'})).toBeVisible()
  await expect(panel.getByRole('radio', {checked: true, name: /%|Custom/})).toHaveCount(0)
  const custom = panel.getByRole('radio', {name: 'Custom', exact: true})
  await custom.press('Space')
  const input = panel.getByRole('spinbutton', {name: 'Custom growth (%)'})
  await expect(input).toBeVisible()
  await input.pressSequentially('50')
  for (const control of [
    panel.getByRole('checkbox', {name: 'Government', exact: true}),
    panel.getByRole('checkbox', {name: 'Hospital', exact: true}),
    panel.getByRole('radio', {name: 'Cash or credit first', exact: true}),
    panel.getByRole('checkbox', {name: /I acknowledge/}),
  ]) await control.press('Space')
  await panel.getByRole('button', {name: 'Calculate'}).press('Enter')
  await expect(panel.getByRole('status')).toHaveText('Growth scenario calculated.')
})
