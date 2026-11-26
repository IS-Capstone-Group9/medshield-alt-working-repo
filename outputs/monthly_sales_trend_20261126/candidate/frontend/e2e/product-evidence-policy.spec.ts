import {test, expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {mountDashboardHarness} from './helpers/dashboard-harness'

const policy = {
  origin_period: '2026-09', class_year: 2025, lead_days: 14,
  families: [{family: 'EXAMPLE FAMILY', xyz_class: 'X', service_target: .95, monthly_demand_php: 1000,
    safety_stock_php: 200, order_up_to_php: 1200, months_of_cover: 1.2,
    cost_share: null, cost_basis: 'unavailable', safety_stock_cost_php: null, order_up_to_cost_php: null,
    unit_reference: {tier: 'catalog_multi_container', badge: '2026 Price List', presentation: 'Box of 10',
      reference_price_php: 100, units_per_pack: 10, implied_order_up_to_units: null, reference_only: true,
      limitation: 'Exact billed unit unverified'}}],
  totals: {families: 1, monthly_demand_php: 1000, safety_stock_php: 200, order_up_to_php: 1200,
    safety_stock_cost_php: null, order_up_to_cost_php: null},
  mapping: {sha256: 'a'.repeat(64)},
  mapping_coverage: {status: 'partial_unmapped_products', unmapped_net_php: 150,
    unmapped_products: [{product: 'SALES ONLY PRODUCT', net_php: 150, observed_months: 2}],
    limited_history_families: [{family: 'RECENT PRODUCT'}]},
  backtest: {first_origin: '2024-01', last_origin: '2025-12', family_months: 24, cycle_service: .95,
    fill_rate: .98, pooled_target: .95, by_class: {}, uniform_rule: null},
}

for (const width of [390, 1440]) test(`product references preserve coverage gaps, unavailable costs and CSV evidence at ${width}px`, async ({page}) => {
  await page.setViewportSize({width, height: 900})
  await mountDashboardHarness(page, {'/api/sales/prescriptive-policy': policy})
  if (width < 768) await page.getByRole('button', {name: 'Open navigation', exact: true}).click()
  await page.locator('[data-dashboard-page="inventory"]').click()
  await expect(page.locator('#stockPolicyHero')).toContainText('Estimated acquisition cost unavailable')
  await expect(page.locator('#stockPolicyHero')).toContainText('1 sales product names (₱150 across the history)')
  await expect(page.locator('#stockPolicyHero')).toContainText('1 mapped families need more history')
  await page.locator('#stockPolicyFamilyDetails > summary').click()
  await expect(page.locator('#stockPolicyTable tbody')).toContainText('Reference only; billed unit unverified')
  await expect(page.locator('#stockPolicyTable tbody')).not.toContainText('~12')
  const downloaded = page.waitForEvent('download')
  await page.locator('#stockPolicyExport').click()
  const csv = await readFile((await (await downloaded).path())!, 'utf8')
  expect(csv).toContain('reference_only,unit_reference_limitation,mapping_status,unmapped_net_php')
  expect(csv).toContain('true,Exact billed unit unverified,partial_unmapped_products')
  expect(csv).toContain('SALES ONLY PRODUCT')
  expect(csv).toContain('unmapped_review_required,150')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
