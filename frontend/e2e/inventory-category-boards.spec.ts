import { test, expect } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

const CATEGORY_PAYLOAD = {
  source: { dataset_id: 'fixture', fact_delta_version: 1, policy_version: 'v2' },
  prescriptive_posture: {
    guardrail: 'Non-binding planning guidance only.',
    categories: [
      { analysis_scope: 'Medical', category: 'Medicines (Rx & OTC)', net_last_12m_php: 73070000, routine_last_12m_php: 35200000, large_order_last_12m_php: 37870000, large_order_share_pct: 51.8, gross_margin_pct: 54.1, posture_code: 'tender_reserve', posture_label: 'Tender / large-order reserve', planning_guidance: 'Size a separate reserve rather than inflating routine buffers.' },
      { analysis_scope: 'Medical', category: 'Medical & surgical supplies', net_last_12m_php: 9170000, routine_last_12m_php: 6990000, large_order_last_12m_php: 2180000, large_order_share_pct: 23.8, gross_margin_pct: 52.5, posture_code: 'routine_range', posture_label: 'Routine core — plan by range', planning_guidance: 'Plan with range-based replenishment and A-class stock policy.' },
      { analysis_scope: 'Non-medical', category: 'Food & beverages', net_last_12m_php: 5280000, routine_last_12m_php: 2490000, large_order_last_12m_php: 2790000, large_order_share_pct: 52.8, gross_margin_pct: 26.0, posture_code: 'separate_non_medical', posture_label: 'Keep separate (non-medical)', planning_guidance: 'Keep outside pharmaceutical safety-stock and clinical buffers.' },
    ],
  },
  descriptive: { scopes: [], categories: [], years: [] },
  diagnostic: { latest_period: '2026-09', prior_period: '2025-09', total_delta_php: 0, categories: [] },
}

const LARGE_ORDER_PAYLOAD = {
  window: { from: '2020-01', to: '2026-09' },
  totals: { large_orders: 231, large_order_php: 229120000, months_with_large_order: 54, months: 81, top_products_share_pct: 33 },
  products: [
    { product: 'SPEEDA', category: 'medicine', large_order_php: 10880000, share_of_product_sales_pct: 55, share_of_all_large_order_value_pct: 4.7, large_orders: 15, months_with_large_order: 5, main_buyer_label: 'GOVERNMENT', main_buyer_share_pct: 93, last_large_order_month: '2026-07', reading: 'mostly_large_orders' },
    { product: 'SEROALBUMIN', category: 'medical_supply', large_order_php: 8630000, share_of_product_sales_pct: 100, share_of_all_large_order_value_pct: 3.8, large_orders: 5, months_with_large_order: 4, main_buyer_label: 'HOSPITAL', main_buyer_share_pct: 100, last_large_order_month: '2026-07', reading: 'mostly_large_orders' },
  ],
  notes: { use: 'Review readiness.', limits: 'Recorded sales history only.' },
}

test('Inventory Planning share bars filter, update answers, inspect, and fit 390px', async ({ page }) => {
  await mountDashboardHarness(page, {
    '/api/sales/business-category-analytics': CATEGORY_PAYLOAD,
    '/api/sales/large-order-products': LARGE_ORDER_PAYLOAD,
  })
  await page.locator('[data-dashboard-page="inventory"]').click()

  // 1. Category Stock Posture Style B board
  const posPanel = page.locator('#bizCategoryPosturePanel')
  await expect(posPanel).toBeVisible()
  await expect(posPanel.locator('.gv2-mix-seg')).toHaveCount(3)
  await expect(posPanel.locator('.gv2-b-card')).toHaveCount(3)
  await expect(posPanel.locator('.gv2-b-ring [role="meter"]')).toHaveCount(3)
  await expect(posPanel.locator('.gv2-b-ring [role="meter"]').first()).toHaveAttribute('aria-valuenow','51.8')
  await expect(posPanel.locator('#gv2PosAnswer')).toContainText('Food & beverages has the highest large-order share')
  await expect(posPanel.locator('#gv2PosInspector')).toContainText('Medicines (Rx & OTC)')

  // Verify real layout spacing (no global button height overflow) and distinct MedShield inspector surface
  const posMetrics = await page.evaluate(() => {
    const seg = document.querySelector('#bizCategoryPosturePanel .gv2-mix-seg')!.getBoundingClientRect()
    const bar = document.querySelector('#bizCategoryPosturePanel .gv2-mix-bar')!.getBoundingClientRect()
    const toolbar = document.querySelector('#bizCategoryPosturePanel .gv2-pos-toolbar')!.getBoundingClientRect()
    const grid = document.querySelector('#bizCategoryPosturePanel .gv2-pos-grid')!.getBoundingClientRect()
    const inspBg = getComputedStyle(document.querySelector('#gv2PosInspector')!).backgroundColor
    return {
      segHeight: Math.round(seg.height),
      barHeight: Math.round(bar.height),
      barToToolbarGap: Math.round(toolbar.top - seg.bottom),
      toolbarToGridGap: Math.round(grid.top - toolbar.bottom),
      inspBg,
    }
  })
  expect(posMetrics.segHeight).toBeLessThanOrEqual(posMetrics.barHeight + 1)
  expect(posMetrics.barToToolbarGap).toBeGreaterThanOrEqual(14)
  expect(posMetrics.toolbarToGridGap).toBeGreaterThanOrEqual(16)
  expect(posMetrics.inspBg).toBe('rgb(228, 238, 247)')

  // Click Routine core pill -> filters to 1 card & updates inspector
  await posPanel.locator('#gv2PosSummary [data-pos-filter="routine_range"]').click()
  await expect(posPanel.locator('.gv2-b-card')).toHaveCount(1)
  await expect(posPanel.locator('#gv2PosInspector')).toContainText('Medical & surgical supplies')
  await expect(posPanel.locator('#gv2PosAnswer')).toContainText('23.8%')
  await expect(posPanel.locator('#gv2PosAnswer')).not.toContainText('Food & beverages')

  // 2. Large-Order Products Style B board
  const loPanel = page.locator('#largeOrderProducts')
  await expect(loPanel).toBeVisible()
  await expect(loPanel.locator('.lo-mix-seg')).toHaveCount(2)
  await expect(loPanel.locator('.lo-b-card')).toHaveCount(2)
  await expect(loPanel.locator('.lo-b-ring [role="meter"]')).toHaveCount(2)
  await expect(loPanel).toContainText('Medical Supply')
  await expect(loPanel.locator('#loInspector')).toContainText('SPEEDA')

  const loMetrics = await page.evaluate(() => {
    const seg = document.querySelector('#largeOrderProducts .lo-mix-seg')!.getBoundingClientRect()
    const bar = document.querySelector('#largeOrderProducts .lo-mix-bar')!.getBoundingClientRect()
    const toolbar = document.querySelector('#largeOrderProducts .lo-toolbar')!.getBoundingClientRect()
    const grid = document.querySelector('#largeOrderProducts .lo-grid')!.getBoundingClientRect()
    const inspBg = getComputedStyle(document.querySelector('#loInspector')!).backgroundColor
    return {
      segHeight: Math.round(seg.height),
      barHeight: Math.round(bar.height),
      barToToolbarGap: Math.round(toolbar.top - seg.bottom),
      toolbarToGridGap: Math.round(grid.top - toolbar.bottom),
      inspBg,
    }
  })
  expect(loMetrics.segHeight).toBeLessThanOrEqual(loMetrics.barHeight + 1)
  expect(loMetrics.barToToolbarGap).toBeGreaterThanOrEqual(14)
  expect(loMetrics.toolbarToGridGap).toBeGreaterThanOrEqual(16)
  expect(loMetrics.inspBg).toBe('rgb(228, 238, 247)')

  // Click Hospital buyer pill -> filters to SEROALBUMIN & updates inspector
  await loPanel.locator('#loFilters [data-lo-buyer="hosp"]').click()
  await expect(loPanel.locator('.lo-b-card')).toHaveCount(1)
  await expect(loPanel.locator('#loInspector')).toContainText('SEROALBUMIN')
  await expect(loPanel.locator('#loAnswer')).toContainText('SEROALBUMIN leads this buyer filter')
  await expect(loPanel.locator('#loAnswer')).not.toContainText('SPEEDA')

  // Mobile 390px zero horizontal overflow
  await page.setViewportSize({ width: 390, height: 844 })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(2)
})
