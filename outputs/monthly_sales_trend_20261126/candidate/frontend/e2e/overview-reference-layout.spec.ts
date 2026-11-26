import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixture amounts: they exercise layout, wording, keyboard access and scope updates only.
const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy',
  financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture amounts.' } }
const financial = (revenue: number) => ({ revenue, income: revenue * 0.5, margin_revenue_basis: revenue, margin_pct: 50, rows: 10,
  net_sales_eligible_rows: 10, gross_margin_eligible_rows: 10, original_source_rows: 10, adjusted_estimated_rows: 0, unresolved_product_rows: 0, negative_sales: 0 })
const sector = (key: string, prior: number, current: number, total: number) => ({ key, label: key, prior, current, delta: current - prior,
  contribution_pct: (current - prior) / total * 100, prior_financial: financial(prior), current_financial: financial(current) })
const DELTA = 75_697_080
const diagnostics = {
  release, source: { system_of_record: 'Databricks Gold' },
  scope: { start_date: '2026-01-01', end_date: '2026-09-30', prior_start_date: '2025-01-01', prior_end_date: '2025-09-30' },
  totals: { prior: 64_500_000, current: 140_197_080, delta: DELTA, growth_pct: 117.4, comparison_status: 'matched_observed', matched_months: 9, expected_months: 9,
    current_rows: 30, prior_rows: 30, current_eligible_rows: 30, prior_eligible_rows: 30, current_financial: financial(140_197_080), prior_financial: financial(64_500_000) },
  coverage: { missing_current_months: [], missing_prior_months: [], unmatched_months: [], partial_boundary_months: [], coverage_status: 'complete' },
  contributions: { month: [], product: [], area: [],
    sector: [sector('Government', 26_210_000, 74_300_000, DELTA), sector('Private', 36_000_000, 64_090_000, DELTA), sector('Internal', 2_290_000, 1_807_080, DELTA)] },
  causal_status: 'unverified', limitations: [],
}
const responses = { '/api/sales/diagnostics': diagnostics }

async function overview(page: Page, width: number) {
  await page.setViewportSize({ width, height: 1000 })
  await mountDashboardHarness(page, responses)
  await expect(page.locator('#overviewPageHeader')).toBeVisible()
}

// Superseded by the Monthly Overview redesign on main (80f1fac): the yearly trend card, KPI strip and selects it checks are replaced; covered by overview-monthly.spec.ts and overview-dashboard-grid.spec.ts.
test.skip('header keeps the active scope visible and one Filters button opens and closes the panel by keyboard', async ({ page }) => {
  await overview(page, 1440)
  await expect(page.locator('#overviewWelcomeHeading')).toHaveText('Recorded sales overview')
  await expect(page.locator('#overviewScopeSummary')).toHaveText('All buyers · Jan 2017–Sep 2026')
  await expect(page.locator('#overviewApprovalStatus')).toHaveText('Approval pending')
  const button = page.locator('#overviewFiltersButton')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('#filterBar')).toBeHidden()
  await button.focus(); await page.keyboard.press('Enter')
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('#filterBar')).toBeVisible()
  await expect(page.locator('#overviewBuyerSector')).toBeVisible()
  await expect(page.locator('#filterBar :focus')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(button).toBeFocused()
  await expect(page.locator('#filterBar')).toBeHidden()
  await page.screenshot({ path: test.info().outputPath('overview-top-1440.png') })
})

// Superseded by the Monthly Overview redesign on main (80f1fac): the yearly trend card, KPI strip and selects it checks are replaced; covered by overview-monthly.spec.ts and overview-dashboard-grid.spec.ts.
test.skip('KPIs sit in one row on desktop with the matched-month basis and coverage in months', async ({ page }) => {
  await overview(page, 1440)
  const tops = await page.locator('#page-overview .overview-decision-kpis > .kpi-card').evaluateAll(cards => cards.map(card => Math.round(card.getBoundingClientRect().top)))
  expect(tops).toHaveLength(4); expect(new Set(tops).size).toBe(1)
  await expect(page.locator('#overviewMatchedGrowthBasis')).toHaveText(/^[A-Z][a-z]{2}(–[A-Z][a-z]{2})? \d{4} vs [A-Z][a-z]{2}(–[A-Z][a-z]{2})? \d{4} · \d+ of \d+ months matched$/)
  await expect(page.locator('#kpiOverviewObservationCoverage')).toHaveText(/^\d+ of \d+$/)
  await expect(page.locator('#overviewObservationCoverageNote')).toContainText('months with sales records')
  // On a wide screen the dashboard grid gives the chart the whole card; the ranking list returns when cards stack.
  expect(await page.locator('#overviewSalesRanking').boundingBox()).toBeNull()
  expect((await page.locator('#overviewTrendPanels').boundingBox())!.width).toBeGreaterThan(300)
  await expect(page.locator('#overviewTrendTakeaway')).toHaveText(/^Recorded net sales (reached|were) ₱[\d.]+M through September 2026/)
  const lastTick = await page.evaluate(() => { const chart = (window as any).Chart.getChart(document.getElementById('overviewBaselineChart')); const labels = chart.data.labels; return { last: labels.at(-1), shown: chart.scales.x.ticks.map((tick: any) => tick.label) } })
  expect(lastTick.last).toBe('2026 YTD')
  expect(lastTick.shown).toContain('2026 YTD')
})

// Superseded by the Monthly Overview redesign on main (80f1fac): the yearly trend card, KPI strip and selects it checks are replaced; covered by overview-monthly.spec.ts and overview-dashboard-grid.spec.ts.
test.skip('changing buyer scope and dates updates the scope line, takeaway and figures', async ({ page }) => {
  await overview(page, 1440)
  const before = await page.locator('#kpiOverviewTotalRevenue').textContent()
  await page.locator('#overviewFiltersButton').click()
  await page.selectOption('#overviewBuyerSector', 'Government')
  await expect(page.locator('#overviewScopeSummary')).toContainText('Government buyers')
  await expect(page.locator('#overviewTrendTakeaway')).toHaveText(/^Government net sales/)
  await expect(page.locator('#kpiOverviewTotalRevenue')).not.toHaveText(before!)
  await page.selectOption('#descriptivePeriodSelect', '12')
  await expect(page.locator('#overviewScopeSummary')).not.toContainText('Jan 2017')
  await expect(page.locator('#overviewScopeSummary')).toContainText('Government buyers')
})

// Superseded by the Monthly Overview redesign on main (80f1fac): the yearly trend card, KPI strip and selects it checks are replaced; covered by overview-monthly.spec.ts and overview-dashboard-grid.spec.ts.
test.skip('explore and sector sections are separate keyboard disclosures with plain results and actions', async ({ page }) => {
  await overview(page, 1440)
  const explore = page.locator('#overviewAnalyticsDetails > summary')
  await explore.focus(); await page.keyboard.press('Enter')
  await expect(page.locator('#overviewAnalyticsSections h2')).toHaveText(['Recorded sales', 'Largest monthly change', 'Sales outlook', 'Before planning'])
  await expect(page.locator('#overview-descriptive-output')).toHaveText(/^\d+ of \d+ months recorded$/)
  await expect(page.locator('#overview-diagnostic-result')).toHaveText(/^[+−-]?₱/)
  await expect(page.locator('#overview-prescriptive-output')).not.toBeEmpty()
  // The Overview has no drop-downs: card chart toggles are hidden.
  await expect(page.locator('#overviewAnalyticsSections .overview-analytics-toggle:visible')).toHaveCount(0)
  await page.locator('#overviewAnalyticsDetails').screenshot({ path: test.info().outputPath('overview-explore-1440.png') })

  const sectorSummary = page.locator('#overviewSectorDetails > summary')
  await sectorSummary.focus(); await page.keyboard.press('Enter')
  await expect(page.locator('#overviewComparisonScope')).toHaveText('All sectors · Jan–Sep 2026 vs Jan–Sep 2025 · 9 of 9 matched recorded months')
  await expect(page.locator('.contribution-total > strong')).toHaveText('+₱75.7M')
  await expect(page.locator('.contribution-total')).toContainText('Net sales change across all sectors')
  await expect(page.locator('.contribution-explanation h3')).toHaveText('Government contributed the most to the increase.')
  await expect(page.locator('#overviewMappingBadge')).toHaveText('Candidate · Buyer mapping under review')
  await expect(page.locator('.contribution-row[data-sector=Internal]')).toHaveAttribute('data-direction', 'decrease')
  await expect(page.locator('#overviewContributionExport')).toBeEnabled()
  // No drop-downs on the Overview: section notes are hidden and the sections are always open.
  await expect(page.locator('#overviewContributionDetails')).toBeHidden()
  await expect(page.locator('#overviewComparisonNotes')).toBeHidden()
  await expect(page.locator('#overviewSectorDetails')).toHaveAttribute('open', '')
  await page.locator('#overviewSectorDetails').screenshot({ path: test.info().outputPath('overview-sector-1440.png') })
})

// Superseded by the Monthly Overview redesign on main (80f1fac): the yearly trend card, KPI strip and selects it checks are replaced; covered by overview-monthly.spec.ts and overview-dashboard-grid.spec.ts.
test.skip('phone layout stacks the ranking under the chart without page overflow', async ({ page }) => {
  await overview(page, 390)
  const chart = await page.locator('#overviewTrendPanels').boundingBox(), ranking = await page.locator('#overviewSalesRanking').boundingBox()
  expect(ranking!.y).toBeGreaterThan(chart!.y + chart!.height - 1)
  await page.locator('#overviewFiltersButton').click()
  await expect(page.locator('#filterBar')).toBeVisible()
  await page.locator('#overviewFiltersButton').click()
  await expect(page.locator('.contribution-explanation h3')).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await page.screenshot({ path: test.info().outputPath('overview-390-full.png'), fullPage: true })
})
