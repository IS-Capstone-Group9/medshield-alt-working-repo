import test from 'node:test'
import assert from 'node:assert/strict'
import {buildLargeOrderProducts} from '../src/largeOrderProducts'

const rel = {dataset_id: 'd', fact_delta_version: 0}
const row = (period: string, dr: string, product: string, net: number, buyer = 'GOVERNMENT') => ({period, dr_number: dr, product, category: 'medicine', buyer, net_php: String(net)})

test('large orders are whole receipts of at least ₱500,000; products reconcile and need two large orders', () => {
  const rows = [
    row('2024-01', 'A', 'CEF', 400_000), row('2024-01', 'A', 'PCM', 150_000),        // receipt A = 550k: large
    row('2024-03', 'B', 'CEF', 600_000, 'HOSPITAL'),                                  // B = 600k: large
    row('2024-02', 'C', 'CEF', 100_000), row('2024-02', 'C', 'PCM', 50_000),          // C = 150k: routine
    row('2024-04', 'D', 'PCM', 499_999.99),                                           // just under: routine
  ]
  const out = buildLargeOrderProducts(rel, rows)
  assert.equal(out.totals.large_orders, 2); assert.equal(out.totals.large_order_php, 1_150_000)
  assert.deepEqual(out.products.map(p => p.product), ['CEF'])        // PCM appears in only one large order
  const cef = out.products[0]
  assert.equal(cef.large_order_php, 1_000_000); assert.equal(cef.large_orders, 2)
  assert.ok(Math.abs(cef.share_of_product_sales_pct! - 100 * 1_000_000 / 1_100_000) < 1e-9)
  assert.equal(cef.reading, 'mostly_large_orders'); assert.equal(cef.last_large_order_month, '2024-03')
  assert.equal(out.forecast_approved, false); assert.equal(out.procurement_approved, false)
  assert.throws(() => buildLargeOrderProducts(rel, []), /No eligible receipts/)
})
