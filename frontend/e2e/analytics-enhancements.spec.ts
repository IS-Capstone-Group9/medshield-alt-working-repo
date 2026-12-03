import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const SAMPLE_CPI = {
  status: 'external_public_proxy',
  approval_status: 'candidate_planning_context',
  filters: { region: 'ALL', medical_scope: 'strict' },
  source: {
    scorecard_sha256: 'e4701dbb0427bca9'.repeat(4),
    calendar_sha256: 'c45cf6ce873e4a7e'.repeat(4),
    cpi_sha256: '090da70a095ac09c'.repeat(4),
    psa_cpi_period: '2021-01 to 2026-10',
  },
  medicines_cpi_summary: [
    { region: 'Region IV-A (CALABARZON)', region_code: 'IV-A', latest_month: '2026-10', medicines_cum_change_vs_2021_01_pct: 23.62 },
    { region: 'Region IV-B (MIMAROPA)', region_code: 'IV-B', latest_month: '2026-10', medicines_cum_change_vs_2021_01_pct: 20.5 },
    { region: 'Region V (Bicol)', region_code: 'V', latest_month: '2026-10', medicines_cum_change_vs_2021_01_pct: 19.9 },
  ],
  medicines_cpi_annual: [
    { region: 'Region IV-A (CALABARZON)', region_code: 'IV-A', year: 2021, months_covered: 12, avg_medicines_cpi: 112.1, avg_all_items_cpi: 111.0, yoy_medicines_pct: null, deflator_vs_2021: 1.0 },
    { region: 'Region IV-A (CALABARZON)', region_code: 'IV-A', year: 2024, months_covered: 12, avg_medicines_cpi: 130.0, avg_all_items_cpi: 132.0, yoy_medicines_pct: 3.0, deflator_vs_2021: 1.16 },
    { region: 'Region IV-A (CALABARZON)', region_code: 'IV-A', year: 2025, months_covered: 12, avg_medicines_cpi: 133.4, avg_all_items_cpi: 135.5, yoy_medicines_pct: 2.6, deflator_vs_2021: 1.19 },
    { region: 'Region IV-A (CALABARZON)', region_code: 'IV-A', year: 2026, months_covered: 10, avg_medicines_cpi: 136.4, avg_all_items_cpi: 138.8, yoy_medicines_pct: 2.3, deflator_vs_2021: 1.217 },
  ],
}

const SAMPLE_MARGIN_DRIVERS = {
  years: [
    { year: 2021, months: 12, net_php: 50_000_000 },
    { year: 2024, months: 12, net_php: 28_500_000 },
    { year: 2025, months: 12, net_php: 88_600_000 },
    { year: 2026, months: 9, net_php: 74_000_000 },
  ],
}

const SAMPLE_QUARTERLY_RANGE = {
  latest_period: '2026-09',
  routine: {
    next: { quarter: '2026Q4', point_php: 22_350_000, low_php: 15_610_000, high_php: 36_830_000 },
    covered: 8,
    test_quarters: Array(11).fill({}),
    wape_pct: 32.0,
  },
}

const SAMPLE_RECEIPT_FORECAST = {
  latest_period: '2026-09',
  quarter: {
    next: { period: '2026Q4', forecast: 328.5, low: 278, high: 378 },
    backtest: { wape_pct: 9.99, covered: 9, scored: 11 },
    reliability: { windows: [{ window: '2026', bias_pct: -10.3, scored: 3 }] },
  },
}

const SAMPLE_POLICY = {
  policy_version: 'sales_led_family_policy_v2',
  origin_period: '2026-09',
  class_year: 2025,
  lead_days: 14,
  families: [],
  totals: {
    families: 45,
    monthly_demand_php: 5_200_000,
    safety_stock_php: 3_400_000,
    order_up_to_php: 11_000_000,
    cost_covered_families: 45,
    safety_stock_cost_php: 1_500_000,
    order_up_to_cost_php: 4_800_000,
  },
  backtest: {
    first_origin: '2021-12',
    last_origin: '2026-07',
    family_months: 4250,
    cycle_service: 0.939,
    pooled_target: 0.916,
    fill_rate: 0.75,
    by_class: {},
    uniform_rule: { months_of_cover: 5.68, stock_saving: 0.3283 },
  },
  validation_crosswalk: {
    studies: [],
    transferable_claims: ['93.9% cycle service vs 91.6% target (14d); 32.8% less stock than uniform rule'],
    note: 'Matched v2 cohort replay.',
  },
  mapping: { sha256: '8b96ff67b91346885ab569cbfde78ce02ef66e9c8beb1753dbdf3b2944b9edcf' },
}

const SAMPLE_READINESS = {
  government_range: {
    for_period: '2026-10',
    p10_php: 0,
    p90_php: 6_600_000,
    months_with_large_order: 17,
    window_months: 24,
  },
}

test('Growth & Margin CPI card renders standalone without dropdown, computes real 2021 pesos, and labels YTD separately', async ({ page }) => {
  await mountDashboardHarness(page, {
    '/api/external/regional-market-context': SAMPLE_CPI,
    '/api/sales/margin-drivers': SAMPLE_MARGIN_DRIVERS,
  })
  await page.locator('[data-dashboard-page="revenue"]').click()
  await page.locator('[data-sales-output-tab="growth"]').click()

  const card = page.locator('#growthInflationContext')
  await expect(card).toBeVisible()
  await expect(card.locator('summary')).toHaveCount(0)
  await expect(card.locator('#gicBody')).toBeVisible()
  await expect(card.locator('#gicKpis')).toContainText('+23.6%')
  await expect(card.locator('#gicKpis')).toContainText('In 2021 pesos')
  await expect(card.locator('#gicChartWrap svg rect')).not.toHaveCount(0)
  await expect(card.locator('#gicTable')).toContainText('Recorded')
  await expect(card.locator('#gicTable')).toContainText('Real (2021 ₱)')
  await expect(card.locator('#gicTable')).toContainText('₱88.6M')
  await expect(card.locator('#gicTable')).toContainText('₱74.5M')
  await expect(card.locator('#gicTable')).toContainText('YTD 9m')
  await expect(card.locator('#gicTable')).toContainText('Partial year')

  await card.locator('#gicTechToggle').click()
  await expect(card.locator('#gicTechPanel')).toBeVisible()
  await expect(card.locator('#gicTechTable')).toContainText('Deflator vs 2021')

  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('Automatic Baseline Plan synthesizes forecast, v2 policy, and readiness with zero overflow at 390px', async ({ page }) => {
  await mountDashboardHarness(page, {
    '/api/sales/quarterly-range': SAMPLE_QUARTERLY_RANGE,
    '/api/sales/receipt-forecast': SAMPLE_RECEIPT_FORECAST,
    '/api/sales/prescriptive-policy': SAMPLE_POLICY,
    '/api/sales/readiness': SAMPLE_READINESS,
  })
  await page.locator('[data-dashboard-page="inventory"]').click()

  const plan = page.locator('#automaticBaselinePlan')
  await expect(plan).toBeVisible()
  await expect(plan.locator('#abpTitle')).toContainText('Oct – Dec 2026')
  await expect(plan.locator('#abpCols')).toBeVisible()
  await expect(plan.locator('#abpDemand')).toContainText('₱22.4M')
  await expect(plan.locator('#abpDemand')).toContainText('329 orders')
  await expect(plan.locator('#abpDemand')).toContainText('−10.3% bias'.replace('−', '-'))
  await expect(plan.locator('#abpStock')).toContainText('₱11.0M')
  await expect(plan.locator('#abpStock')).toContainText('Estimated acquisition cost ₱4.8M')
  await expect(plan.locator('#abpStock')).toContainText('Matched v2 replay: 93.9% service')
  await expect(plan.locator('#abpReserve')).toContainText('Historical monthly Government large-order net sales')
  await expect(plan.locator('#abpReserve')).toContainText('₱0.0M – ₱6.6M')
  await expect(plan).not.toContainText('₱11.4M')
  await expect(plan.locator('#abpExport')).toBeEnabled()
  const download = page.waitForEvent('download')
  await plan.locator('#abpExport').click()
  const csv = await readFile((await (await download).path())!, 'utf8')
  expect(csv).toContain('stock_policy_so4,order_up_to_tp_cost_php,"₱4,800,000.00"')
  expect(csv).toContain('large_order_sales_exposure,monthly_reference_period,2026-10')
  expect(csv).toContain('large_order_sales_exposure,government_monthly_net_sales_p90_php,"₱6,600,000.00"')
  expect(csv).not.toContain('11,400,000')

  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('Automatic Baseline Plan fails closed with no substitute values when a required source returns 503', async ({ page }) => {
  await mountDashboardHarness(page, {
    '/api/sales/quarterly-range': { status: 503, body: { error: 'Databricks unavailable' } },
    '/api/sales/receipt-forecast': SAMPLE_RECEIPT_FORECAST,
    '/api/sales/prescriptive-policy': SAMPLE_POLICY,
    '/api/sales/readiness': SAMPLE_READINESS,
  })
  await page.locator('[data-dashboard-page="inventory"]').click()

  const plan = page.locator('#automaticBaselinePlan')
  await expect(plan.locator('#abpCols')).toBeHidden()
  await expect(plan.locator('#abpExport')).toBeDisabled()
  await expect(plan.locator('#abpStatus')).toContainText('unavailable')
  await expect(plan.locator('#abpStatus')).toContainText('No substitute values')
})
