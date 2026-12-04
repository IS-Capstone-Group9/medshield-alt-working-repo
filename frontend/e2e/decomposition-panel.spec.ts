import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'
import type { DiagnosticFinancial, SalesDiagnostics } from '../types/diagnostics.types'

// Synthetic component amounts. These check presentation and scope, not warehouse figures.
const decomposition = {
  margin: [{ pair: '2019->2025', margin_from_pct: 73, margin_to_pct: 49, mix_pts: -12, rate_pts: -12,
    top_negative_mix: [], top_negative_rate: [['vaccine | not stated | injection', -2.5]] }],
  price_volume: [
    { pair: '2024->2025', by_buyer_php_m: { hospital: { volume: 1 } }, total_change_php_m: 1 },
    { pair: '2025->2026', by_buyer_php_m: { government: { volume: 1.125, price: -2.5 }, private_accounts: { new: 0.3, unit_inconsistent: 0.01 }, house_accounts: { new: 0.01 } }, total_change_php_m: -1.055 },
  ],
  notes: { reading: 'Signed changes under study assumptions.', units: 'Pieces are estimated.', costs: 'Missing costs are imputed.' },
}

async function openStudy(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024) await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="revenue"]').click()
  await expect(page.locator('#dcWhyContext')).toBeHidden()
  await page.getByRole('tab', { name: 'Investigate changes', exact: true }).click()
  await expect(page.locator('#salesAdditionalStudies > summary')).toBeVisible()
  await page.locator('#salesAdditionalStudies > summary').press('Enter')
  await expect(page.locator('#dcWhyContext > summary')).toBeVisible()
  await expect(page.locator('#dcWhy')).toBeHidden()
  await page.locator('#dcWhyContext > summary').press('Enter')
}

test('fixed study shows the chosen period and its biggest buyer movements before the breakdown', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, { '/api/sales/decomposition': decomposition })
  await openStudy(page)
  await expect(page.locator('#dcStatus')).toHaveText('Fixed recorded-sales study · Jan–Sep 2025 → Jan–Sep 2026 · Estimated pieces')
  await expect(page.locator('#dcFinding')).toHaveText('Net sales fell by ₱1,055,000.00 in the study scope.')
  await expect(page.locator('#dcIncrease')).toHaveText('Private accounts · ₱310,000.00')
  await expect(page.locator('#dcDecrease')).toHaveText('Government (Quezon) · -₱1,375,000.00')
  await expect(page.locator('#dcMargin')).toBeHidden()
  await expect(page.locator('#dcTable')).toBeHidden()
  await page.locator('#dcWhyDetails > summary').click()
  await expect(page.locator('#dcMargin')).toHaveText('73.0% → 49.0%')
  await expect(page.locator('#dcDrags tbody tr')).toContainText('Vaccine injection')
  await expect(page.locator('#dcTable').getByRole('row', { name: /Office \/ house accounts/ })).toContainText('₱10,000.00')
  await expect(page.locator('#dcNote')).toContainText('positive net recorded sales by product, month and buyer')
  await expect(page.locator('#dcNote')).toContainText('Missing costs are imputed.')
  await page.locator('#dcPair').selectOption('2024->2025')
  await expect(page.locator('#dcStatus')).toContainText('2024 → 2025')
  await expect(page.locator('#dcFinding')).toHaveText('Net sales rose by ₱1,000,000.00 in the study scope.')
  await expect(page.locator('#dcIncrease')).toHaveText('Hospital (Quezon) · ₱1,000,000.00')
  await expect(page.locator('#dcDecrease')).toHaveText('None recorded')
  await expect(page.locator('#dcTable tbody tr')).toHaveCount(1)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('the fixed study offers an explicit unavailable state while native investigation stays in place', async ({ page }) => {
  await mountDashboardHarness(page)
  await openStudy(page)
  await expect(page.locator('#dcStatus')).toContainText('Breakdown unavailable')
  await expect(page.locator('#dcFinding')).toBeEmpty()
  await expect(page.locator('#dcIncrease')).toHaveText('–')
  await expect(page.locator('#salesDiagnosticInvestigation')).toBeVisible()
})

test('the redesign shows the dated sales totals and buyer changes before supporting details', async ({ page }, info) => {
  const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy' }
  const financial: DiagnosticFinancial = {
    revenue: null, income: null, margin_revenue_basis: null, margin_pct: null, negative_sales: null,
    rows: 0, net_sales_eligible_rows: 0, gross_margin_eligible_rows: 0, original_source_rows: 0,
    adjusted_estimated_rows: 0, unresolved_product_rows: 0,
  }
  const group = (label: string, prior: number, delta: number) => ({
    key: label, label, current: prior + delta, prior, delta, contribution_pct: delta / 24000,
    comparison_status: 'matched', current_financial: financial, prior_financial: financial,
  })
  const comparison: SalesDiagnostics = {
    release, source: { system_of_record: 'Databricks Gold', candidate_only: true },
    scope: { start_date: '2026-01-01', end_date: '2026-09-30', prior_start_date: '2025-01-01', prior_end_date: '2025-09-30' },
    totals: {
      current: 12400000, prior: 10000000, delta: 2400000, growth_pct: 24, comparison_status: 'matched',
      matched_months: 9, expected_months: 9, current_rows: 3, prior_rows: 3, current_eligible_rows: 3,
      prior_eligible_rows: 3, current_financial: financial, prior_financial: financial,
    },
    coverage: { missing_current_months: [], missing_prior_months: [], unmatched_months: [], partial_boundary_months: [], coverage_status: 'matched' },
    contributions: {
      sector: [group('Government', 5000000, 1800000), group('Private', 4500000, 900000), group('Internal', 500000, -300000)],
      month: [group('2026-01', 10000000, 2400000)],
      product: [group('Product A', 10000000, 2400000)],
      area: [group('Quezon', 10000000, 2400000)],
    },
    causal_status: 'unverified', limitations: [],
  }
  await page.setViewportSize({ width: 1440, height: 1000 })
  await mountDashboardHarness(page, { '/api/sales/diagnostics': comparison, '/api/sales/decomposition': decomposition })
  await page.locator('[data-dashboard-page="revenue"]').click()
  const request = page.waitForRequest(req => new URL(req.url()).pathname === '/api/sales/diagnostics')
  await page.getByRole('tab', { name: 'Investigate changes', exact: true }).click()
  const { searchParams } = new URL((await request).url())
  expect(searchParams.get('start_date')).toBe('2026-01-01')
  expect(searchParams.get('end_date')).toBe('2026-09-30')
  await expect(page.locator('#diagnosticFinding')).toHaveText('+₱2.40M')
  await expect(page.locator('.investigation-rate')).toHaveText('↗ +24.0%')
  await expect(page.locator('.investigation-match-pill')).toHaveText('9 of 9 months matched')
  await expect(page.locator('.investigation-candidate-pill')).toHaveText('Candidate analysis')
  await expect(page.locator('.investigation-total')).toHaveText(['₱12.4M', '₱10.0M'])
  await expect(page.locator('#diagnosticContributionTable tbody td.col-change')).toHaveText(['+₱1.80M', '+₱900K', '−₱300K'])
  await expect(page.locator('#diagnosticContributionTable tbody .investigation-share-pill')).toHaveText(['+75.0%', '+37.5%', '−12.5%'])
  await expect(page.locator('#salesGrowthHeader #diagnosticDates')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#salesGrowthScope')).toContainText('Comparing')
  await expect(page.locator('#diagnosticDetails')).toHaveJSProperty('open', false)
  const studies = page.locator('#salesOutputPanel-diagnostics > details')
  await expect(studies).toHaveCount(1)
  await expect(studies.locator(':scope > summary')).toContainText('Additional studies & breakdowns')
  await page.screenshot({ path: info.outputPath('investigate-changes-desktop.png'), fullPage: true })
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.screenshot({ path: info.outputPath('investigate-changes-mobile.png'), fullPage: true })

  const detailsSummary = page.locator('#diagnosticDetails > summary')
  await detailsSummary.scrollIntoViewIfNeeded()
  await detailsSummary.press('Enter')
  await expect(page.locator('#diagnosticDetails')).toHaveJSProperty('open', true)
  await expect(page.locator('#diagnosticNotes')).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.getByRole('tab', { name: 'Growth & margin', exact: true }).click()
  await expect(page.locator('#salesGrowthBreakdowns')).toBeVisible()
  await page.getByRole('tab', { name: 'Sales trend', exact: true }).click()
  await expect(page.locator('#diagnosticDates')).toBeHidden()
  await page.getByRole('tab', { name: 'Investigate changes', exact: true }).click()
  await expect(page.locator('#diagnosticFinding')).toBeVisible()
  await expect(studies).toHaveCount(1)
})
