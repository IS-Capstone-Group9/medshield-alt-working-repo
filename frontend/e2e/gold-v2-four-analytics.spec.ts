import { test, expect } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const SAMPLE_TAXONOMY = {
  status: 'business_category_analytics_v2',
  decisions: ['064', '065'],
  source: {
    dataset_id: 'fd95b9e3abab028c8e41',
    fact_version: 0,
    mart_table: 'workspace.medshield_warehouse.mart_business_category_monthly_v1',
    total_php: 638_015_351.53,
    latest_month: '2026-09',
    years_covered: '2017–2026',
  },
  scope_summary: [
    { analysis_scope: 'medical', net_sales_php: 603_455_719.33, share_pct: 94.58, gross_margin_pct: 59.1, routine_net_php: 350_000_000, large_order_net_php: 253_455_719.33, large_order_share_pct: 42.0, lines: 36000 },
    { analysis_scope: 'non_medical', net_sales_php: 31_932_342.36, share_pct: 5.01, gross_margin_pct: null, routine_net_php: 21_000_000, large_order_net_php: 10_932_342.36, large_order_share_pct: 34.2, lines: 3800 },
    { analysis_scope: 'unclassified', net_sales_php: 2_627_289.84, share_pct: 0.41, gross_margin_pct: 48.2, routine_net_php: 2_000_000, large_order_net_php: 627_289.84, large_order_share_pct: 23.9, lines: 371 },
  ],
  all_years: [
    { category: 'Medicines (Rx & OTC)', analysis_scope: 'medical', net_sales_php: 340_000_000, share_pct: 53.29, gross_margin_php: 180_000_000, margin_eligible_net_php: 320_000_000, gross_margin_pct: 56.3, routine_net_php: 220_000_000, large_order_net_php: 120_000_000, large_order_share_pct: 35.3, lines: 22000, subcategories: [] },
    { category: 'Vaccines & biologics', analysis_scope: 'medical', net_sales_php: 140_000_000, share_pct: 21.94, gross_margin_php: 70_000_000, margin_eligible_net_php: 130_000_000, gross_margin_pct: 53.8, routine_net_php: 50_000_000, large_order_net_php: 90_000_000, large_order_share_pct: 64.3, lines: 4500, subcategories: [] },
    { category: 'Office & print', analysis_scope: 'non_medical', net_sales_php: 12_000_000, share_pct: 1.88, gross_margin_php: 0, margin_eligible_net_php: 0, gross_margin_pct: null, routine_net_php: 8_000_000, large_order_net_php: 4_000_000, large_order_share_pct: 33.3, lines: 1200, subcategories: [] },
  ],
  years: [
    {
      year: 2026,
      total_php: 128_000_000,
      scope_summary: [
        { analysis_scope: 'medical', net_sales_php: 120_000_000, share_pct: 93.75, gross_margin_pct: 50.1, routine_net_php: 60_000_000, large_order_net_php: 60_000_000, large_order_share_pct: 50.0, lines: 4100 },
      ],
      categories: [
        { category: 'Medicines (Rx & OTC)', analysis_scope: 'medical', net_sales_php: 75_000_000, share_pct: 58.59, gross_margin_php: 37_500_000, margin_eligible_net_php: 75_000_000, gross_margin_pct: 50.0, routine_net_php: 40_000_000, large_order_net_php: 35_000_000, large_order_share_pct: 46.7, lines: 2800, subcategories: [] },
      ],
    },
  ],
  diagnostic_yoy: {
    current_year: 2026,
    prior_year: 2025,
    matched_months: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    period_label: 'Jan–Sep 2026 vs Jan–Sep 2025',
    current_total_php: 128_000_000,
    prior_total_php: 70_000_000,
    total_delta_php: 58_000_000,
    total_delta_pct: 82.9,
    reconciliation_diff_php: 0,
    by_category: [
      { category: 'Medicines (Rx & OTC)', analysis_scope: 'medical', current_php: 75_000_000, prior_php: 42_000_000, delta_php: 33_000_000, contribution_pct: 56.9, routine_delta_php: 15_000_000, large_order_delta_php: 18_000_000, current_margin_pct: 50.0, prior_margin_pct: 49.2, margin_delta_pts: 0.8 },
      { category: 'Vaccines & biologics', analysis_scope: 'medical', current_php: 45_000_000, prior_php: 20_000_000, delta_php: 25_000_000, contribution_pct: 43.1, routine_delta_php: 5_000_000, large_order_delta_php: 20_000_000, current_margin_pct: 48.0, prior_margin_pct: 47.0, margin_delta_pts: 1.0 },
    ],
  },
  prescriptive_posture: {
    window_months: ['2025-10', '2026-09'],
    total_last_12m_php: 164_000_000,
    categories: [
      { category: 'Medicines (Rx & OTC)', analysis_scope: 'medical', net_last_12m_php: 73_573_903.31, routine_last_12m_php: 34_693_526.15, large_order_last_12m_php: 38_880_377.16, large_order_share_pct: 47.1, gross_margin_pct: 50.2, posture_code: 'routine_range', posture_label: 'Routine core — plan by range', planning_guidance: 'Sustained routine volume; plan with range-based replenishment and A-class stock policy.' },
      { category: 'Vaccines & biologics', analysis_scope: 'medical', net_last_12m_php: 42_494_161.9, routine_last_12m_php: 14_964_827.8, large_order_last_12m_php: 27_529_334.1, large_order_share_pct: 64.8, gross_margin_pct: 48.5, posture_code: 'tender_reserve', posture_label: 'Tender / large-order reserve', planning_guidance: 'Half or more of recent value arrived in ≥₱500k receipts; size a separate reserve rather than inflating routine stock.' },
      { category: 'Office & print', analysis_scope: 'non_medical', net_last_12m_php: 4_200_000, routine_last_12m_php: 3_000_000, large_order_last_12m_php: 1_200_000, large_order_share_pct: 28.6, gross_margin_pct: null, posture_code: 'separate_non_medical', posture_label: 'Keep separate (non-medical)', planning_guidance: 'Real revenue, but keep outside pharmaceutical safety-stock and clinical buffers.' },
    ],
    guardrail: 'Category planning posture is descriptive guidance from observed routine vs ≥₱500k order mix. It does not authorize stock targets or purchases.',
  },
  forecast_approved: false,
  procurement_approved: false,
}

const SAMPLE_CATEGORY_FORECASTS = {
  status: 'category_forecasts_candidate',
  decision: '066',
  method: 'mean_6_routine_under_500k',
  source: {
    table: 'workspace.medshield_warehouse.forecast_business_category_v1',
    latest_month: '2026-09',
    next_month: '2026-10',
    rules_sha256: '597aee74f938e99f367710e86ddb4ca47dca9174133b756f851842651194fa96',
  },
  counts: { total_series: 5, with_peso_forecast: 4, too_irregular: 1 },
  with_peso_forecast: [
    { series: 'Company total', routine_last_12m_php: 69_821_972.16, large_orders_last_12m_php: 94_447_955.62, test_wape_pct: 32.7, test_bias_pct: -20.0, test_months: 33, range_inside_pct: 87.9, status: 'peso forecast', forecast_next_month_php: 7_448_854.92, range_low_php: 3_652_238.47, range_high_php: 14_216_850.83, forecast_quarter_php: 22_346_564.76 },
    { series: 'All medical', routine_last_12m_php: 62_347_949.24, large_orders_last_12m_php: 82_494_737.02, test_wape_pct: 31.1, test_bias_pct: -17.1, test_months: 33, range_inside_pct: 87.9, status: 'peso forecast', forecast_next_month_php: 6_304_459.89, range_low_php: 2_824_451.94, range_high_php: 12_148_660.25, forecast_quarter_php: 18_913_379.67 },
    { series: 'Medicines (Rx & OTC)', routine_last_12m_php: 34_693_526.15, large_orders_last_12m_php: 38_880_377.16, test_wape_pct: 34.3, test_bias_pct: -13.1, test_months: 33, range_inside_pct: 75.8, status: 'peso forecast', forecast_next_month_php: 3_336_203.03, range_low_php: 1_535_970.73, range_high_php: 5_528_295.26, forecast_quarter_php: 10_008_609.08 },
    { series: 'Supplements & nutrition', routine_last_12m_php: 159_555.0, large_orders_last_12m_php: 0.0, test_wape_pct: 43.7, test_bias_pct: -11.1, test_months: 33, range_inside_pct: 84.8, status: 'peso forecast', forecast_next_month_php: 15_060.83, range_low_php: 0.0, range_high_php: 23_719.43, forecast_quarter_php: 45_182.5 },
  ],
  irregular_series: [
    { series: 'Vaccines & biologics', routine_last_12m_php: 14_964_827.8, large_orders_last_12m_php: 27_529_334.1, test_wape_pct: 63.7, test_bias_pct: -45.2, test_months: 33, range_inside_pct: 87.9, status: 'too irregular for a peso forecast', forecast_next_month_php: null, range_low_php: null, range_high_php: null, forecast_quarter_php: null },
  ],
  bias_note: 'mean_6 under-forecasts by 11–20% during growth; read the point estimate as a conservative floor and use the 80% range for planning.',
  guardrail: 'Candidate planning figures on Gold v2 routine sales (<₱500k receipts). Not an approved forecast or purchase quantity.',
  forecast_approved: false,
  procurement_approved: false,
}

test('all 4 Gold v2 analytics panels render reconciled data and fit 390px mobile cleanly', async ({ page }) => {
  await mountDashboardHarness(page, {
    '/api/sales/business-category-analytics': SAMPLE_TAXONOMY,
    '/api/sales/category-forecasts': SAMPLE_CATEGORY_FORECASTS,
  })

  // 1. Descriptive — Product Sales → Sales summary
  await page.locator('[data-dashboard-page="products"]').click()
  const taxPanel = page.locator('#bizTaxonomyPanel')
  await expect(taxPanel).toBeVisible()
  await expect(taxPanel.locator('#gv2TaxContent')).toBeVisible()
  await expect(taxPanel).toContainText('₱603.46M')
  await expect(taxPanel).toContainText('Medicines (Rx & OTC)')
  await expect(taxPanel).toContainText('Office & print')
  await taxPanel.locator('#gv2TaxScope').selectOption('non_medical')
  await expect(taxPanel.locator('#gv2TaxBody')).toContainText('Office & print')
  await expect(taxPanel.locator('#gv2TaxBody')).not.toContainText('Medicines (Rx & OTC)')

  // 2. Diagnostic — Sales Analysis → Investigate changes
  await page.locator('[data-dashboard-page="revenue"]').click()
  await page.locator('[data-sales-output-tab="diagnostics"]').click()
  const drvPanel = page.locator('#bizCategoryDriversPanel')
  await expect(drvPanel).toBeVisible()
  await expect(drvPanel).toContainText('Jan–Sep 2026 vs Jan–Sep 2025')
  await expect(drvPanel).toContainText('₱0.00 diff')
  await expect(drvPanel).toContainText('+₱33.00M')

  // 3. Predictive — Sales Forecasts → Quarterly outlook
  await page.locator('[data-dashboard-page="forecast"]').click()
  const cfPanel = page.locator('#catForecastPanel')
  await expect(cfPanel).toBeVisible()
  await expect(cfPanel).toContainText('Company total')
  await expect(cfPanel).toContainText('₱7.45M')
  await expect(cfPanel).toContainText('₱22.35M')
  await expect(cfPanel).toContainText('All medical')
  await cfPanel.locator('#cfIrregSummary').click()
  await expect(cfPanel.locator('#cfIrregBody')).toContainText('Vaccines & biologics')
  await expect(cfPanel.locator('#cfIrregBody')).toContainText('63.7%')

  // 4. Prescriptive — Inventory Planning → Stock review
  await page.locator('[data-dashboard-page="inventory"]').click()
  const posPanel = page.locator('#bizCategoryPosturePanel')
  await expect(posPanel).toBeVisible()
  await expect(posPanel).toContainText('Routine core — plan by range')
  await expect(posPanel).toContainText('Tender / large-order reserve')
  await expect(posPanel).toContainText('Keep separate (non-medical)')

  // Mobile 390px zero horizontal overflow check
  await page.setViewportSize({ width: 390, height: 844 })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(2)
})

test('all 4 Gold v2 analytics panels fail closed on 503 with no substitute values', async ({ page }) => {
  // Omitting routes in mountDashboardHarness causes the fixture gateway to return HTTP 503.
  await mountDashboardHarness(page, {})

  await page.locator('[data-dashboard-page="products"]').click()
  await expect(page.locator('#gv2TaxStatus')).toContainText('unavailable')
  await expect(page.locator('#gv2TaxContent')).toBeHidden()

  await page.locator('[data-dashboard-page="revenue"]').click()
  await page.locator('[data-sales-output-tab="diagnostics"]').click()
  await expect(page.locator('#gv2DrvStatus')).toContainText('unavailable')
  await expect(page.locator('#gv2DrvContent')).toBeHidden()

  await page.locator('[data-dashboard-page="forecast"]').click()
  await expect(page.locator('#cfStatus')).toContainText('unavailable')
  await expect(page.locator('#cfContent')).toBeHidden()

  await page.locator('[data-dashboard-page="inventory"]').click()
  await expect(page.locator('#gv2PosStatus')).toContainText('unavailable')
  await expect(page.locator('#gv2PosContent')).toBeHidden()
})
