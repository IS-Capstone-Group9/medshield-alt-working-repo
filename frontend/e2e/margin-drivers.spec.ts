import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixture: exercises wiring, wording and layout only, never warehouse acceptance.
const split = (mix: number, rate: number, segments: unknown[]) => ({ mix_pts: mix, rate_pts: rate, segments })
const drivers = {
  source: { dataset_id: 'synthetic-margin-fixture', fact_version: 0 }, latest_year: 2025, latest_year_months: 9,
  years: [
    { year: 2024, months: 12, net_php: 1_000_000, gross_margin_php: 600_000, margin_pct: 60, margin_coverage_pct: 95, change: null },
    { year: 2025, months: 9, net_php: 2_000_000, gross_margin_php: 900_000, margin_pct: 45, margin_coverage_pct: 90, change: { from_year: 2024, change_pts: -15,
      by_buyer: split(-3, -12, [{ segment: 'GOVERNMENT', share_before_pct: 50, share_after_pct: 60, margin_before_pct: 70, margin_after_pct: 50, mix_pts: 7, rate_pts: -12 },
        { segment: 'QUEZON', share_before_pct: 50, share_after_pct: 40, margin_before_pct: 50, margin_after_pct: 50, mix_pts: -10, rate_pts: 0 }]),
      by_category: split(-1, -14, [{ segment: 'medical_supply', share_before_pct: 20, share_after_pct: 20, margin_before_pct: 60, margin_after_pct: 30, mix_pts: -1, rate_pts: -14 }]) } },
  ],
  products: { year: 2025, compared_with: 2024, company_margin_pct: 45,
    top: [{ product: 'SYNTHETIC PRODUCT WITH A LONG SOURCE LABEL FOR RESPONSIVE REVIEW', net_php: 500_000, margin_pct: 20, prior_net_php: null, prior_margin_pct: null }],
    low_margin: [{ product: 'SYNTHETIC PRODUCT WITH A LONG SOURCE LABEL FOR RESPONSIVE REVIEW', net_php: 500_000, margin_pct: 20, prior_net_php: null, prior_margin_pct: null }] },
  regularity: { from: '2024-01', to: '2025-09', buyers: [{ buyer: 'GOVERNMENT', share_pct: 60, active_months: 21, months: 21, total_orders: 300, median_orders_per_active_month: 14, monthly_sales_cv: 0.8, pattern: 'Regular' }] },
  notes: { margin: 'Margin note.', split: 'Split note.', labels: 'Labels note.', regularity: 'Regularity note.' },
}

async function openRevenue(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="revenue"]').click()
}
async function openGrowth(page: Page) {
  await expect(page.locator('#mdMarginDrivers')).toBeHidden()
  await page.getByRole('tab', { name: 'Growth & margin', exact: true }).click()
  await expect(page.locator('#growthMarginMore')).not.toHaveAttribute('open')
  await page.locator('#growthMarginMore > summary').press('Enter')
  await expect(page.locator('#mdMarginDrivers')).toBeVisible()
}

test('Sales Diagnostics explains margin change by buyer and product type', async ({ page }) => {
  await mountDashboardHarness(page, { '/api/sales/margin-drivers': drivers })
  await openRevenue(page); await openGrowth(page)
  await expect(page.locator('#mdRange')).toHaveText('60% → 45%')
  await expect(page.locator('#mdDrop')).toHaveText('-15 pts (2025)')
  await expect(page.locator('#mdCause')).toHaveText('Government margins fell')
  await expect(page.locator('#mdFinding')).toHaveText('Margin fell from 60% to 45%. Biggest drops: 2025 (Government margins fell).')
  await expect(page.locator('#mdChart')).toBeVisible()
  const chart = await page.locator('#mdChart').evaluate(canvas => {
    const chart = (window as any).Chart.getChart(canvas)
    return {
      labels: chart.data.labels,
      series: chart.data.datasets.map((dataset: { label: string; backgroundColor: string }) => [dataset.label, dataset.backgroundColor]),
      axes: [chart.options.scales.x.title.text, chart.options.scales.y.title.text],
      partial: chart.config.plugins.some((plugin: { id: string }) => plugin.id === 'salesPartialYear'),
    }
  })
  expect(chart).toEqual({
    labels: ['2025 YTD'],
    series: [['Buyer mix', '#21827D'], ['Within-buyer margin', '#263F7C']],
    axes: ['Year', 'Margin change (pts)'],
    partial: true,
  })
  await expect(page.locator('#mdSegments')).toBeHidden()  // tables sit in the closed Details disclosure
  await page.locator('#mdMarginDriversDetails > summary').press('Enter')
  await expect(page.locator('#mdSegments tbody tr')).toHaveCount(3)
  await expect(page.locator('#mdSegments tbody tr').last()).toContainText('−15.0 pts')
  await page.locator('#mdDim').selectOption('by_category')
  await expect(page.locator('#mdSegments tbody tr').first()).toContainText('Medical supply')
  await expect(page.locator('#mdStatus')).toHaveText('Itemized sales with usable recorded costs · 2024–2025 (2025: 9 months)')
  await page.locator('#mdMarginDriversDetails > summary').press('Enter')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.locator('#mdChart').evaluate(canvas => {
    const chart = (window as any).Chart.getChart(canvas)
    const bounds = canvas.getBoundingClientRect()
    return bounds.right <= innerWidth && chart.chartArea.width > 100 && chart.chartArea.height > 100
      && chart.legend.legendHitBoxes.length === 2
      && chart.legend.legendHitBoxes.every((item: { left: number; width: number }) => item.left >= 0 && item.left + item.width <= chart.width)
  })).toBe(true)
})

test('margin drivers show an unavailable state with no values when the gateway fails, and fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, {})
  await openRevenue(page); await openGrowth(page)
  await expect(page.locator('#mdStatus')).toContainText('unavailable')
  await expect(page.locator('#mdRange')).toHaveText('–')
  await expect(page.locator('#mdChart')).toBeHidden()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
