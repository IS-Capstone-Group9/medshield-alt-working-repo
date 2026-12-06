import {test, expect} from '@playwright/test'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import path from 'node:path'
import {mountDashboardHarness} from './helpers/dashboard-harness'

const REPO_ROOT = path.resolve('..')
const sha256 = (s: string) => createHash('sha256').update(s, 'utf8').digest('hex')

function loadProphetFixture() {
  const raw = readFileSync(path.join(REPO_ROOT, 'outputs/prophet_test_20261118/results.json'), 'utf8')
  const d = JSON.parse(raw)
  return {
    schema_version: 'prophet_comparison_v1',
    status: 'retrospective_preregistered_comparison',
    study_date: '2026-11-18',
    prophet_version: '1.5.0',
    forecast_approved: false,
    activation_allowed: false,
    procurement_approved: false,
    source_identity: {
      dataset_id: 'e'.repeat(64),
      fact_version: 0,
      rules_sha256: d.rules_sha256,
      results_sha256: sha256(raw),
      evidence_folder: 'outputs/prophet_test_20261118',
    },
    scope: {
      recorded_months: d.recorded_months,
      history_start: '2017-01',
      history_end: '2026-09',
      development_start: '2022-01',
      development_end: '2023-12',
      test_start: '2024-01',
      test_end: '2026-09',
      test_months: d.T_total.test_months,
      lead_months: 1,
      regressors: ['Quezon rainfall (mm, lag 1)', 'Dengue DII (lag 1)', 'Leptospirosis DII (lag 1)', 'ENSO ONI (lag 1)'],
    },
    targets: {
      total: {label: 'Company total net sales', scope_note: 'All recorded itemized net sales', reference: d.T_total.REF, prophet: d.T_total.PRO, prophet_external: d.T_total.PRX, cases: d.T_total.cases},
      routine: {label: 'Company routine net sales', scope_note: 'Routine sales excluding ≥ ₱500k orders', reference: d.R_routine.REF, prophet: d.R_routine.PRO, prophet_external: d.R_routine.PRX, cases: d.R_routine.cases},
    },
    decision_017: 'Disease and weather signals inform seasonal preparedness; 6-month mean stays reference.',
    limitations: ['Retrospective fixture check; no forecast or procurement approval.'],
    source: {dataset_id: 'e'.repeat(64), fact_version: 0, payload_sha256: 'a'.repeat(64), table: 'fixture.prophet', table_version: 0, current_gold_reconciled: true},
  }
}

function loadSo4PolicyFixture() {
  const so4Raw = readFileSync(path.join(REPO_ROOT, 'outputs/so4_client_inputs_20261202/results.json'), 'utf8')
  const svRaw = readFileSync(path.join(REPO_ROOT, 'outputs/service_value_20261203/results.json'), 'utf8')
  const so4 = JSON.parse(so4Raw)
  const sv = JSON.parse(svRaw)
  return {
    schema_version: 'so4_policy_replay_v1',
    status: 'simulated_policy_comparison_candidate',
    study_dates: {client_inputs_replay: so4.client_inputs_date, service_value_study: '2026-12-03'},
    simulated_only: true,
    procurement_approved: false,
    expiry_target_pct: 5,
    source_identity: {
      dataset_id: 'e'.repeat(64),
      fact_version: 0,
      so4_results_sha256: sha256(so4Raw),
      service_value_results_sha256: sha256(svRaw),
      service_value_rules_sha256: sv.rules_sha256,
      evidence_folders: ['outputs/so4_client_inputs_20261202', 'outputs/service_value_20261203'],
    },
    population: {
      ingredients: so4.ingredients,
      replay_origins: '2022-07..2026-09',
      review_cadence: 'Monthly review, FEFO, lost sales',
      routine_demand_yr_php: sv.B3_net_value[0].policies.SINGLE.routine_demand_yr,
      gross_margin_pct: 59.03,
      capital_cost_base_pct: 10,
      leads_days: so4.leads_days,
      shelf_life_months: so4.shelf_life_months,
    },
    client_inputs: {
      decision: 'Decision 068',
      supplier_lead_time: '7–30 days',
      shelf_life_on_receipt: '24–36 months',
      storage_cost: '₱50,000/month',
      reported_expired_stock: '₱0.5M–₱1.0M/yr',
      buying_mode: 'Routine non-contract only',
    },
    cells: so4.cells,
    b3_net_value: sv.B3_net_value,
    b1_service_targets: sv.B1_service_targets,
    robustness_summary: {single_wins: 53, total_cases: 54, note: 'SINGLE wins 53/54 cases.'},
    limitations: ['Simulated replay only; authorizes no purchase.'],
    source: {dataset_id: 'e'.repeat(64), fact_version: 0, payload_sha256: 'b'.repeat(64), table: 'fixture.so4_policy', table_version: 0, current_gold_reconciled: true},
  }
}

test('SO3 Prophet panel renders on Forecast Research, switches targets, exports CSV, and passes WCAG/mobile checks', async ({page}) => {
  const prophet = loadProphetFixture()
  const register = {
    version: '2026-12-06',
    note: 'Fixture register.',
    models: [
      {name: 'Prophet (univariate)', layer: 'Predictive', status: 'benchmark', result: 'Total 65.6% WAPE', use: 'Lost to mean_6', evidence: 'outputs/prophet_test_20261118'},
      {name: 'Prophet + external regressors (Quezon rainfall, dengue, leptospirosis, ONI)', layer: 'Predictive', status: 'benchmark', result: 'Total 63.6% WAPE', use: 'Decision 017', evidence: 'outputs/prophet_test_20261118'},
    ],
  }
  await mountDashboardHarness(page, {
    '/api/sales/prophet-comparison': prophet,
    '/api/models/register': register,
  })
  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()

  const panel = page.locator('#prophetComparison')
  await expect(panel).toBeVisible()
  await expect(panel.locator('#prophetKpis')).toContainText('41.8%')
  await expect(panel.locator('#prophetKpis')).toContainText('65.6%')
  await expect(panel.locator('#prophetKpis')).toContainText('63.6%')
  await expect(panel.locator('#prophetSummaryRows tr')).toHaveCount(6)
  await expect(panel.locator('.chart-business-answer')).toHaveCount(0)

  await panel.getByRole('button', {name: 'Routine sales', exact: true}).click()
  await expect(panel.locator('#prophetKpis')).toContainText('32.7%')
  await expect(panel.locator('#prophetKpis')).toContainText('52.6%')
  await expect(panel.locator('#prophetKpis')).toContainText('53.7%')

  const dl = page.waitForEvent('download')
  await panel.locator('#prophetExport').click()
  const csv = await readFile((await (await dl).path())!, 'utf8')
  expect(csv).toContain('"routine","2024-01","test"')
  expect(csv).toContain(',"false","false","false"')

  // Verify Model Register -> View comparison link focuses Prophet panel heading
  await page.locator('#modelRegisterFilter [data-filter="benchmark"]').click()
  await page.locator('#modelRegisterRows [data-open-prophet]').first().click()
  await expect(panel.locator('#prophetCompTitle')).toBeFocused()

  await panel.locator('#prophetDetails > summary').click()
  await expect(panel.locator('#prophetMonthlyRows tr')).toHaveCount(57)
  await panel.locator('#prophetDetails > summary').click()
  await panel.screenshot({path: test.info().outputPath('so3-prophet-desktop.png'), animations: 'disabled'})

  await page.addScriptTag({path: path.resolve('node_modules/axe-core/axe.min.js')})
  for (const width of [1440, 824, 390]) {
    await page.setViewportSize({width, height: 900})
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    const violations = await panel.evaluate(async el => {
      const r = await (window as any).axe.run(el, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa']}})
      return r.violations.map((v: any) => v.id)
    })
    expect(violations, `Prophet axe at ${width}px`).toEqual([])
  }
})

test('SO4 Policy comparison & expiry (<= 5%) renders, switches lead/shelf settings, exports CSV, and passes WCAG/mobile checks', async ({page}) => {
  const replay = loadSo4PolicyFixture()
  await mountDashboardHarness(page, {'/api/sales/so4-policy-comparison': replay})
  await page.locator('[data-dashboard-page="inventory"]').click()
  await page.getByRole('tab', {name: 'Policy comparison', exact: true}).click()

  const panel = page.locator('#so4PolicyComparison')
  await expect(panel).toBeVisible()
  await expect(panel.locator('#so4Kpis')).toContainText('SINGLE')
  await expect(panel.locator('#so4Kpis')).toContainText('87.1%')
  await expect(panel.locator('#so4Kpis')).toContainText('3.0%')
  await expect(panel.locator('#so4Kpis')).toContainText('Meets ≤ 5%')
  await expect(panel.locator('#so4MatrixRows tr')).toHaveCount(6)
  await expect(panel.locator('.chart-business-answer')).toHaveCount(0)

  await panel.locator('#so4LeadSelect').selectOption('7')
  await panel.locator('#so4ShelfSelect').selectOption('36')
  await expect(panel.locator('#so4Kpis')).toContainText('85.3%')
  await expect(panel.locator('#so4Kpis')).toContainText('1.5%')

  // Click matrix row to select 30 d / 24 mo
  await panel.locator('[data-so4-cell="30:24"]').click()
  await expect(panel.locator('#so4Kpis')).toContainText('90.3%')
  await expect(panel.locator('#so4Kpis')).toContainText('3.6%')
  await panel.locator('#so4Details > summary').click()
  await expect(panel.locator('#so4B1Rows tr')).toHaveCount(5)
  await panel.locator('#so4Details > summary').click()
  await panel.locator('[data-so4-cell="14:24"]').click()
  await panel.screenshot({path: test.info().outputPath('so4-policy-desktop.png'), animations: 'disabled'})

  const dl = page.waitForEvent('download')
  await panel.locator('#so4Export').click()
  const csv = await readFile((await (await dl).path())!, 'utf8')
  expect(csv).toContain('simulated_expiry_share_pct')
  expect(csv).toContain(',"true","false"')

  await page.addScriptTag({path: path.resolve('node_modules/axe-core/axe.min.js')})
  for (const width of [1440, 824, 390]) {
    await page.setViewportSize({width, height: 900})
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    const violations = await panel.evaluate(async el => {
      const r = await (window as any).axe.run(el, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa']}})
      return r.violations.map((v: any) => v.id)
    })
    expect(violations, `SO4 Policy axe at ${width}px`).toEqual([])
  }
})

test('SO3 Prophet and SO4 Policy Comparison fail closed explicitly on 503 outage, and EOQ/ROP tab is removed', async ({page}) => {
  await mountDashboardHarness(page, {})
  await page.route('**/api/sales/prophet-comparison', r => r.fulfill({status: 503, contentType: 'application/json', body: JSON.stringify({code: 'PROPHET_COMPARISON_UNAVAILABLE'})}))
  await page.route('**/api/sales/so4-policy-comparison', r => r.fulfill({status: 503, contentType: 'application/json', body: JSON.stringify({code: 'SO4_POLICY_COMPARISON_UNAVAILABLE'})}))

  await page.locator('[data-dashboard-page="forecast"]').click()
  await page.getByRole('tab', {name: 'Research', exact: true}).click()
  await expect(page.locator('#prophetStatus')).toContainText('unavailable')
  await expect(page.locator('#prophetContent')).toBeHidden()

  await page.locator('[data-dashboard-page="inventory"]').click()
  await expect(page.getByRole('tab', {name: 'EOQ sensitivity', exact: true})).toHaveCount(0)
  await expect(page.locator('#so4EoqSensitivity')).toHaveCount(0)
  await page.getByRole('tab', {name: 'Policy comparison', exact: true}).click()
  await expect(page.locator('#so4PolicyStatus')).toContainText('unavailable')
  await expect(page.locator('#so4PolicyContent')).toBeHidden()
})
