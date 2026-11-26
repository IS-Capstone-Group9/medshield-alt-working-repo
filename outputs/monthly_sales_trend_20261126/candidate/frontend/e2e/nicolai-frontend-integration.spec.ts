import {test, expect} from '@playwright/test'
import {mountDashboardHarness} from './helpers/dashboard-harness'

// Synthetic transport only: verifies integration without supplying fallback production data.
test('Product keeps our three tabs and plain labels while omitting an empty adjustment series', async ({page}) => {
  await mountDashboardHarness(page)
  await page.locator('[data-dashboard-page="products"]').click()
  const products = page.locator('#page-products')
  await expect(products.getByRole('tab')).toHaveText(['Sales summary', 'Find a product', 'Planning studies'])
  const datasets = () => page.evaluate(() => {
    const chart = (window as typeof window & {Chart: typeof import('chart.js').Chart}).Chart.getChart('productBarChart')
    return chart?.data.datasets.map(dataset => ({label: dataset.label, data: dataset.data}))
  })
  await expect.poll(async () => (await datasets())?.length).toBe(1)
  expect((await datasets())![0].label).toBe('Sales before adjustments (₱)')
  await expect(products.locator('#productSalesGroupKey .product-share-meta').first()).toContainText('₱')
  await expect(products.locator('#productSalesGroupKey .product-share-meta').first()).toContainText('of names')
  await page.evaluate(() => {
    const dashboard = window as unknown as {setSalesSectorsData(value: unknown): void}
    dashboard.setSalesSectorsData({rows: [
      {product: 'SYNTHETIC A', revenue: 90, positive_sales: 100, returns_value: -10},
      {product: 'SYNTHETIC B', revenue: 80, positive_sales: 80, returns_value: 0},
    ].map(row => ({...row, period: '2026-02', quantity: null, sector: 'Private', territory: 'Quezon', channel: 'Retail Pharmacy', row_count: 1, evidence: 'actual'})), source: {file: 'Synthetic integration fixture', excluded: {}}})
  })
  await expect.poll(async () => (await datasets())?.length).toBe(2)
  expect(await datasets()).toEqual([
    {label: 'Sales before adjustments (₱)', data: [100, 80]},
    {label: 'Adjustments (₱)', data: [-10, 0]},
  ])
  await expect(products.locator('#productBarChart')).toHaveAttribute('aria-label', /and adjustments/)
})
