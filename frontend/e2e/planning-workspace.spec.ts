import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const stock = {
  origin_period: '2026-09', class_year: 2025, lead_days: 14,
  families: [{ family: 'SYNTHETIC FAMILY', xyz_class: 'X', service_target: .95, monthly_demand_php: 1000, safety_stock_php: 200, order_up_to_php: 1200, months_of_cover: 1.2 }],
  totals: { families: 1, monthly_demand_php: 1000, safety_stock_php: 200, order_up_to_php: 1200 },
  backtest: { first_origin: '2024-01', last_origin: '2025-12', family_months: 24, cycle_service: .95, fill_rate: .98, pooled_target: .95,
    by_class: { X: { family_months: 24, cycle_service: .95, fill_rate: .98 }, Z: { family_months: 10, cycle_service: .45, fill_rate: null } }, uniform_rule: null },
  mapping: { sha256: 'a'.repeat(64) },
}
async function setup(page: Page, available = true) {
  await mountDashboardHarness(page, {
    ...available && { '/api/sales/prescriptive-policy': stock },
  })
  await page.locator('[data-dashboard-page="inventory"]').click()
  await expect(page.getByRole('tab', { name: 'Stock review', exact: true })).toHaveAttribute('aria-selected', 'true')
}

test('inventory outlook leads with source values and opens the relevant tasks', async ({ page }, info) => {
  await mountDashboardHarness(page, {
    '/api/sales/receipt-forecast': {
      quarter: { next: { period: '2026Q4', forecast: 329, low: 278, high: 378 } },
      month: { next: { period: '2026-10', forecast: 110, low: 83, high: 140 } },
    },
    '/api/sales/quarterly-range': { routine: { next: { quarter: '2026Q4', low_php: 15600000, high_php: 36800000 } } },
    '/api/sales/surge-preparedness': { preparedness_window_months: Array.from({ length: 11 }, (_, i) => i + 2) },
    '/api/sales/prescriptive-policy': stock,
    '/api/sales/medicine-watchlist': {
      origin_month: '2026-08', target_month: '2026-09',
      families: [{ family: 'SYNTHETIC WATCH FAMILY', months_with_sales: 5, recorded_sale: false }],
      evaluation: { first_target: '2026-09', last_target: '2026-09', hits: 0, baseline_hits: 0, slots: 1, eligible_sellers: 1 },
    },
    '/api/sales/diagnostic-breakdowns': { survival: { by_early_months: [
      { months: 1, families: 8, survival_y2_pct: 0 },
      { months: 4, families: 10, survival_y2_pct: 50 },
      { months: 5, families: 20, survival_y2_pct: 80 },
    ] } },
    '/api/sales/large-order-products': {
      window: { from: '2020-01', to: '2026-09' },
      totals: { large_orders: 3, large_order_php: 2500000, months_with_large_order: 2, months: 81, top_products_share_pct: 60 },
      products: [{ product: 'SYNTHETIC LARGE ORDER ITEM', large_order_php: 1500000, large_orders: 2, share_of_product_sales_pct: null,
        months_with_large_order: 2, main_buyer_label: 'Government', main_buyer_share_pct: 100, last_large_order_month: '2026-09' }],
      notes: { use: 'Fixture', limits: 'Fixture' },
    },
  })
  await page.route(url => url.pathname.endsWith('/prescriptive-policy') && url.searchParams.get('lead_days') === '30', route => route.fulfill({ status: 503 }))
  await page.locator('[data-dashboard-page="inventory"]').click()
  await page.setViewportSize({ width: 955, height: 830 })
  const outlook = page.locator('#planningSummary')
  await expect(outlook.getByRole('heading', { level: 2 })).toHaveText([
    'Next quarter at a glance', 'What to stock', 'Large-order history',
  ])
  const headers = outlook.locator('.ps-header')
  await expect(headers.nth(0)).toHaveCSS('background-color', 'rgb(15, 42, 68)')
  for (const index of [1, 2]) {
    await expect(headers.nth(index)).toHaveCSS('background-color', 'rgb(11, 34, 56)')
    await expect(headers.nth(index).getByRole('heading')).toHaveCSS('color', 'rgb(255, 255, 255)')
  }
  const checkHeadingAlignment = async () => {
    const positions = await outlook.locator('.ps-section').evaluateAll(sections => sections.map(section => ({
      heading: section.querySelector('h2')!.getBoundingClientRect().left,
      card: section.querySelector('.ps-card')!.getBoundingClientRect().left,
    })))
    expect(positions).toEqual(positions.map(() => ({ heading: positions[0].heading, card: positions[0].heading })))
  }
  await checkHeadingAlignment()
  await expect(outlook.locator('#psOrders .ps-value')).toHaveText('329 deliveries')
  await expect(outlook.locator('#psMoney .ps-value')).toHaveText('₱15.6M–₱36.8M')
  await expect(outlook.locator('#psWhen .ps-value')).toHaveText('February–December')
  await expect(outlook.getByText('Government-order scenario unavailable.')).toBeVisible()
  await expect(outlook.locator('#psStock .ps-value')).toHaveText('₱1,200')
  await expect(outlook.locator('#psStock')).toContainText('1 family · 14-day lead time')
  await expect(outlook.locator('#psWatchlist')).toContainText('September 2026 replay · Ranked through August 2026')
  await expect(outlook.locator('#psWatchlist')).toContainText('SYNTHETIC WATCH FAMILY')
  await expect(outlook.locator('#psWatchlist')).toContainText('5/6 prior months · No sale recorded')
  await expect(outlook.locator('#psNew')).toContainText('70.0% of 30 families')
  await expect(outlook.locator('#psNew')).toContainText('0.0% of 8 families')
  await expect(outlook.locator('#psLargeOrders')).toContainText('₱2.5M in recorded large orders')
  await expect(outlook.locator('#psLargeOrders')).toContainText('3 orders · January 2020–September 2026')
  await expect(outlook.locator('#psLargeOrders')).toContainText('SYNTHETIC LARGE ORDER ITEM')
  await page.screenshot({ path: info.outputPath('inventory-outlook-desktop.png'), animations: 'disabled' })
  await outlook.getByText('Monthly estimate and past error').click()
  await expect(outlook.getByText('October 2026: about 110 deliveries (83–140).')).toBeVisible()
  await outlook.getByRole('button', { name: 'Open medicine watchlist' }).click()
  await expect(page.getByRole('tab', { name: 'Medicine watchlist' })).toBeFocused()
  await expect(page.locator('#medicineWatchlist')).toBeVisible()
  await expect(outlook).toBeHidden()
  await page.getByRole('tab', { name: 'Stock review', exact: true }).click()
  await outlook.getByRole('button', { name: 'Open seasonal plan' }).click()
  await expect(page.locator('#page-seasonal-outlook')).toBeVisible()
  await expect(page.locator('#seasonalPanel-preparedness')).toBeVisible()
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') {
    await page.locator('.nav-toggle').click()
  }
  await page.locator('[data-dashboard-page="inventory"]').click()
  await page.getByRole('tab', { name: 'Stock review', exact: true }).click()
  await outlook.getByRole('button', { name: 'Review stock estimates' }).click()
  await expect(page.locator('#stockPolicy')).toBeVisible()
  await page.locator('#stockPolicyLead').selectOption('30')
  await expect(outlook.locator('#psStock')).toContainText('Data unavailable right now.')
  await expect(outlook.locator('#psStock .ps-value')).toHaveCount(0)
  await expect(outlook.locator('#psLargeOrders')).toContainText('₱2.5M')
  await page.locator('#stockPolicyLead').selectOption('14')
  await expect(outlook.locator('#psStock .ps-value')).toHaveText('₱1,200')
  await page.setViewportSize({ width: 390, height: 844 })
  await checkHeadingAlignment()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: info.outputPath('inventory-outlook-mobile.png'), animations: 'disabled', fullPage: true })
})

for (const width of [1440, 824, 390]) test(`Planning shows one task with visible limits and fits at ${width}px`, async ({ page }, info) => {
  await setup(page)
  await page.setViewportSize({ width, height: 900 })
  await expect(page.locator('#topbar-title')).toHaveText('Inventory Planning')
  const estimates = page.getByRole('tab', { name: 'Stock review', exact: true })
  await expect(page.locator('#page-inventory .planning-task-tabs [role="tab"]')).toHaveText(['Stock review', 'EOQ sensitivity', 'Medicine watchlist'])
  await expect(page.locator('#so4PolicyComparison')).toHaveCount(0)
  await expect(page.locator('#so4EoqSensitivity')).toBeHidden()
  await expect(estimates).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#stockPolicy')).toBeVisible()
  await expect(page.locator('[data-planning]')).toHaveCount(0)
  await expect(page.locator('#page-inventory > .analytics-output-hub dd')).toHaveCount(0)
  await expect(page.locator('#page-inventory .analytics-reading-guide__limit')).toBeVisible()
  await expect(page.locator('#page-inventory .analytics-reading-guide__limit')).toContainText('pesos, not packs')
  await expect(page.locator('#stockPolicyInsight')).toContainText('₱98 of every ₱100')
  await page.getByRole('button', { name: /Hard to predict.*Coverage unavailable/ }).click()
  await expect(page.locator('#stockPolicyInsight')).toContainText('coverage is unavailable')
  expect(await page.locator('.planning-task-tabs button, .policy-pattern').evaluateAll(buttons =>
    buttons.every(button => button.scrollHeight <= button.clientHeight + 1))).toBe(true)
  const tabMetrics = await page.locator('#page-inventory .planning-task-tabs').evaluate(tray => {
    const trayRect = tray.getBoundingClientRect()
    const tabs = Array.from(tray.querySelectorAll<HTMLElement>('[role="tab"]')).map(el => el.getBoundingClientRect())
    return {
      trayWidth: trayRect.width,
      widths: tabs.map(r => r.width),
      tops: tabs.map(r => r.top),
      totalWidth: tabs.reduce((sum, r) => sum + r.width, 0),
    }
  })
  expect(tabMetrics.widths).toHaveLength(3)
  expect(Math.max(...tabMetrics.tops) - Math.min(...tabMetrics.tops)).toBeLessThanOrEqual(1)
  expect(Math.abs(tabMetrics.widths[0] - tabMetrics.widths[1])).toBeLessThanOrEqual(2)
  expect(tabMetrics.totalWidth).toBeGreaterThan(tabMetrics.trayWidth * 0.9)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: info.outputPath(`stock-estimates-${width}.png`), fullPage: true, animations: 'disabled' })
  await estimates.focus()
  await estimates.press('ArrowRight')
  const eoq = page.getByRole('tab', { name: 'EOQ sensitivity', exact: true })
  await expect(eoq).toBeFocused()
  await expect(eoq).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#so4EoqSensitivity')).toBeVisible()
  await expect(page.locator('#stockPolicy')).toBeHidden()
  await eoq.press('ArrowRight')
  const watchlist = page.getByRole('tab', { name: 'Medicine watchlist', exact: true })
  await expect(watchlist).toBeFocused()
  await expect(watchlist).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#medicineWatchlist')).toBeVisible()
  await expect(page.locator('#stockPolicy')).toBeHidden()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
  await page.screenshot({ path: info.outputPath(`watchlist-${width}.png`), fullPage: true, animations: 'disabled' })
  await watchlist.press('ArrowRight')
  await expect(estimates).toBeFocused()
  await expect(estimates).toHaveAttribute('aria-selected', 'true')
  await estimates.press('End')
  await expect(watchlist).toBeFocused()
  await watchlist.press('Home')
  await expect(estimates).toBeFocused()
})

test('source failure stays explicit and page shortcuts open the right task', async ({ page }) => {
  await setup(page, false)
  await expect(page.locator('#stockPolicyStatus')).toContainText('unavailable')
  await expect(page.locator('#stockPolicyExport')).toBeDisabled()
  const menu = page.locator('#page-inventory .analytics-output-hub__menu')
  await menu.locator('> summary').click()
  await menu.getByRole('button', { name: 'Open medicine watchlist', exact: true }).click()
  await expect(page.getByRole('tab', { name: 'Medicine watchlist', exact: true })).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#medicineWatchlist')).toBeVisible()
  await menu.locator('> summary').click()
  await menu.getByRole('button', { name: 'Review stock estimates', exact: true }).click()
  await expect(page.getByRole('tab', { name: 'Stock review', exact: true })).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('#stockPolicyStatus')).toContainText('unavailable')
})

test('trade-price stock cost and tiered unit references export, with no seasonal-to-scenario link', async ({ page }) => {
  const enrichedStock = {
    ...stock,
    families: [{
      ...stock.families[0],
      cost_share: 0.3577, cost_basis: 'recorded_family_tp',
      safety_stock_cost_php: 71.54, order_up_to_cost_php: 429.24,
      unit_reference: {
        tier: 'confirmed_scope', badge: 'Confirmed scope (HOSPITAL)',
        presentation: '1 ampoule/box (confirmed HOSPITAL scope, ₱620 modal CP)',
        reference_price_php: 620, units_per_pack: 1, implied_order_up_to_units: 2,
      },
    }],
    totals: { ...stock.totals, safety_stock_cost_php: 71.54, order_up_to_cost_php: 429.24 },
    unit_cost_reference: {
      sha256: 'b'.repeat(64),
      product_references: {
        'SYNTHETIC ITEM': {
          monthly_recorded_qty: 20, observed_months_12m: 12, median_tp_php: 85.5, median_cp_php: 120,
          assumed_units_per_pack: 10, assumed_pack_cost_php: 855, assumed_unit_label: 'ampules',
          reference_basis: '2026 Price List (Box of 10s) + recorded TP',
        },
      },
    },
  }
  const surgeFixture = {
    preparedness_window_months: [6, 7, 8, 9, 10, 11], surge_index_rule: 1.2, readiness_actions: ['Confirm supplier stock and lead time.', 'Check expiry dates.', 'Plan for a large order.'], evidence_note: 'Sales do not rise in disease seasons.', coverage_note: '2024–2025 understated.',
    calendar: [{ disease: 'Leptospirosis', geography: 'Territory', seasonal_index: Array(12).fill(1.3), surge_months: [8, 9], total_cases_2021_2025: 6000, pandemic_flag: false }],
    weather: { cyclones_entering_par_by_month: Array(12).fill(2), cyclones_total: 24, rainfall_mm_mean_by_month: Array(12).fill(200), wet_months: [7, 8, 9], rainfall_stations: 'Tayabas' },
    alerts: [], alert_note: 'Retrospective note.',
    scenarios: [{ category: 'ANTIBACTERIAL', diseases: ['Leptospirosis'], surge_months: [8, 9], months_used: 10, mean_routine_php: 100000, other_months_used: 50, other_months_mean_routine_php: 100000, peak_vs_other_ratio: 1 }],
    source: { payload_sha256: 'c'.repeat(64), dataset_id: 'synthetic-dataset' },
  }
  await mountDashboardHarness(page, {
    '/api/sales/prescriptive-policy': enrichedStock,
    '/api/sales/surge-preparedness': surgeFixture,
  })
  await page.locator('[data-dashboard-page="inventory"]').click()

  await expect(page.locator('#stockPolicyHero .policy-cost-summary')).toContainText('₱429 at recorded trade price')
  await page.locator('#stockPolicyFamilyDetails > summary').click()
  await expect(page.locator('#stockPolicyTable thead')).toContainText('Est. stock cost (TP)')
  await expect(page.locator('#stockPolicyTable thead')).toContainText('Pack / unit reference')
  await expect(page.locator('#stockPolicyTable tbody')).toContainText('~2 · Confirmed scope (HOSPITAL)')

  const csvDownload = page.waitForEvent('download')
  await page.locator('#stockPolicyExport').click()
  const csvText = await readFile((await (await csvDownload).path())!, 'utf8')
  expect(csvText).toContain('order_up_to_cost_php')
  expect(csvText).toContain('429.24,71.54,0.3577,recorded_family_tp,confirmed_scope')

  await page.locator('[data-dashboard-page="seasonal-outlook"]').click()
  await expect(page.locator('#surgePrepActions li')).toHaveCount(3)
  await expect(page.locator('#surgePrepApplyScenario')).toHaveCount(0)
})
