import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const SAMPLE_STREAMS = {
  threshold_php: 500000,
  source: { dataset_id: 'e87cae21986db32bcade298d', fact_version: 0 },
  totals: {
    base_php: 284500000,
    large_php: 229120000,
    total_php: 513620000,
    large_documents: 231,
  },
  months: [
    { period: '2024-06', base_php: 4200000, large_php: 0, large_documents: 0, total_php: 4200000 },
    { period: '2024-07', base_php: 4500000, large_php: 3100000, large_documents: 2, total_php: 7600000 },
    { period: '2025-02', base_php: 5100000, large_php: 0, large_documents: 0, total_php: 5100000 },
    { period: '2025-09', base_php: 5800000, large_php: 9400000, large_documents: 5, total_php: 15200000 },
    { period: '2026-03', base_php: 6100000, large_php: 4800000, large_documents: 3, total_php: 10900000 },
    { period: '2026-09', base_php: 6400000, large_php: 2900000, large_documents: 2, total_php: 9300000 },
  ],
}

const SAMPLE_LARGE_PRODUCTS = {
  window: { from: '2020-01', to: '2026-09' },
  totals: {
    large_orders: 231,
    large_order_php: 229120000,
    months_with_large_order: 54,
    months: 81,
    top_products_share_pct: 33.2,
  },
  products: [
    { product: 'SPEEDA', large_order_php: 18400000, large_orders: 14 },
    { product: 'SEROALBUMIN', large_order_php: 14200000, large_orders: 11 },
    { product: 'MONOWEL 1G IV', large_order_php: 11800000, large_orders: 9 },
  ],
  notes: { use: 'Review for pre-positioning.', limits: 'Descriptive history only.' },
}

const SAMPLE_MARGIN_DRIVERS = {
  years: [
    { year: 2019, margin_coverage_pct: 71.2, coverage: { cohort_shift_flag: true } },
    { year: 2024, margin_coverage_pct: 98.9, coverage: { cohort_shift_flag: false } },
    { year: 2025, margin_coverage_pct: 90.3, coverage: { cohort_shift_flag: true } },
  ],
}

async function openInvestigateChanges(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') {
    await page.locator('.nav-toggle').click()
  }
  await page.locator('[data-dashboard-page="revenue"]').click()
  await page.locator('#salesOutputTab-diagnostics').click()
  await expect(page.locator('#exploratoryAnomalyPanel')).toBeVisible()
}

test('exploratory anomaly inspector renders clickable spikes, explains items/actions, and fits 390px', async ({ page }, info) => {
  await mountDashboardHarness(page, {
    '/api/sales/sales-streams': SAMPLE_STREAMS,
    '/api/sales/large-order-products': SAMPLE_LARGE_PRODUCTS,
    '/api/sales/margin-drivers': SAMPLE_MARGIN_DRIVERS,
  })
  await openInvestigateChanges(page)

  const panel = page.locator('#exploratoryAnomalyPanel')
  await expect(panel.locator('#eapBody')).toBeVisible()
  await expect(panel.locator('#eapSvg circle[data-period]')).toHaveCount(6)
  await expect(panel.locator('#eapSvg [data-axis-line="x"]')).toHaveCount(1)
  await expect(panel.locator('#eapSvg [data-axis-line="y"]')).toHaveCount(1)
  await expect(panel.locator('#eapSvg [data-axis-title="x"]')).toHaveText('Recorded month')
  await expect(panel.locator('#eapSvg [data-axis-title="y"]')).toHaveText('Monthly sales (₱)')
  await expect(panel.locator('#eapSvg [data-axis-tick="x"]')).toHaveText(['2024', '2025', '2026'])
  await expect(panel.locator('#eapSvg [data-axis-tick="y"]').first()).toContainText('₱')
  await expect(panel.locator('#eapSvg [data-axis-tick="y"]').last()).toHaveText('₱0')
  await panel.screenshot({ path: info.outputPath('anomaly-panel-1440.png'), animations: 'disabled' })
  // Defaults to largest big-bid month (Sep 2025)
  await expect(panel.locator('#eapInspect')).toContainText('Sep 2025')
  await expect(panel.locator('#eapInspect')).toContainText('SPEEDA, SEROALBUMIN, MONOWEL 1G IV')
  await expect(panel.locator('#eapInspect')).toContainText('What to do:')
  await expect(panel.locator('#eapFindings')).toContainText('2019, 2025')

  // Clicking a routine month switches the inspector cleanly
  await panel.locator('#eapSvg circle[data-period="2025-02"]').click()
  await expect(panel.locator('#eapInspect')).toContainText('Routine Month')
  await expect(panel.locator('#eapInspect')).toContainText('Feb 2025')

  await page.setViewportSize({ width: 390, height: 844 })
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('selected anomaly shows guidance only; no scenario builder link (decision 069)', async ({ page }) => {
  await mountDashboardHarness(page, {
    '/api/sales/sales-streams': SAMPLE_STREAMS,
    '/api/sales/large-order-products': SAMPLE_LARGE_PRODUCTS,
    '/api/sales/margin-drivers': SAMPLE_MARGIN_DRIVERS,
  })
  await openInvestigateChanges(page)
  const panel = page.locator('#exploratoryAnomalyPanel')
  await expect(panel.locator('.ms-eap-action')).toContainText('What to do:')
  await expect(panel.locator('#eapBuildScenario')).toHaveCount(0)
  await expect(panel.getByRole('button', { name: /Build this Scenario/ })).toHaveCount(0)
})

test('exploratory anomaly inspector fails closed with no substitute values when sales-streams is unavailable', async ({ page }) => {
  await mountDashboardHarness(page, {})
  await openInvestigateChanges(page)

  const panel = page.locator('#exploratoryAnomalyPanel')
  await expect(panel.locator('#eapStatus')).toContainText('unavailable')
  await expect(panel.locator('#eapStatus')).toContainText('No substitute values')
  await expect(panel.locator('#eapBody')).toBeHidden()
  await expect(panel.locator('#eapSvg circle')).toHaveCount(0)
})
