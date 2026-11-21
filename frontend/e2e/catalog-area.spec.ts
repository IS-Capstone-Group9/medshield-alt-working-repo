import { test, expect, type Page } from '@playwright/test'
import { mountDashboardHarness } from './helpers/dashboard-harness'

// Invented fixtures: exercise wiring, wording and layout only, never warehouse acceptance.
const product = (rank: number, name: string, net: number) => ({ rank, product: name, therapeutic_category: rank === 1 ? 'VACCINE_IMMUNE_SERUM' : 'NOT_CLASSIFIED', net_php: net, share_pct: 10, margin_pct: 50 })
const areaProducts = {
  source: { dataset_id: 'synthetic-area-fixture', fact_version: 0 }, notes: { areas: 'Area note.' },
  years: [
    { year: 2025, areas: [{ area: 'HOSPITAL', net_php: 500, share_pct: 100, products: [product(1, 'SYNTHETIC H', 500)] }] },
    { year: 2026, areas: [{ area: 'GOVERNMENT', net_php: 900, share_pct: 90, products: [product(1, 'SYNTHETIC G1', 600), product(2, 'SYNTHETIC G2', 300)] },
      { area: 'QUEZON', net_php: 100, share_pct: 10, products: [product(1, 'SYNTHETIC Q', 100)] }] },
  ],
}
const years = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
const columns = ['product', 'family', 'category', 'therapeutic_category', 'first_sold', 'last_sold', 'years_active', 'lines', 'areas', 'main_area', 'net_php', 'margin_pct', 'by_year', 'activity', 'mapping']
const row = (i: number, activity: string) => [`SYNTHETIC LABEL ${String(i).padStart(3, '0')} WITH A LONG NAME FOR RESPONSIVE REVIEW`, 'F', 'medicine', 'NOT_CLASSIFIED', '2019-01-02', '2026-03-01', 2, 3, 1, 'GOVERNMENT',
  1000 - i, 40, years.map(y => y === 2026 ? 1000 - i : null), activity, 'FAMILY_ONLY']
const catalog = {
  source: { dataset_id: 'synthetic-catalog-fixture', fact_version: 0, total_php: 100_000 }, years,
  summary: { labels: 60, by_activity: { NEW_IN_2026: { labels: 10, net_php: 1 }, NOT_SOLD_SINCE_2024_OR_EARLIER: { labels: 50, net_php: 1 } }, by_mapping: { FAMILY_AND_CATEGORY: { labels: 5, net_php: 25_000 } } },
  columns, rows: Array.from({ length: 60 }, (_, i) => row(i, i < 10 ? 'NEW_IN_2026' : 'NOT_SOLD_SINCE_2019')),
  notes: { labels: 'Labels note.', category: 'Category note.' },
}

async function openProducts(page: Page) {
  if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  await page.locator('[data-dashboard-page="products"]').click()
}
async function reveal(page: Page, id: string) {
  const context = page.locator(`#${id}Context`)
  if (await context.count() && await context.getAttribute('open') === null) await context.locator('> summary').press('Enter')
  await expect(page.locator('#' + id)).toBeVisible()
}

test('Products shows top products by area and a searchable catalog review', async ({ page }) => {
  const optionalReads: string[] = []
  page.on('request', request => {
    const pathname = new URL(request.url()).pathname
    if (request.method() === 'GET' && ['/api/sales/area-products', '/api/sales/catalog-review'].includes(pathname)) optionalReads.push(pathname)
  })
  await mountDashboardHarness(page, { '/api/sales/area-products': areaProducts, '/api/sales/catalog-review': catalog })
  await openProducts(page)
  await expect(page.locator('#productTable tbody tr')).toHaveCount(10)
  // The redesigned page shows these cards in its Sales Review and Breakdowns sections, so they load with the page.
  await expect(page.locator('#caAreaProducts')).toBeVisible()
  await expect(page.locator('#caCatalog')).toBeVisible()
  for (const id of ['caAreaProducts', 'caCatalog']) await reveal(page, id)
  await expect(page.locator('#caYear')).toHaveValue('2026')
  // Government is labelled as a buyer group; the compact card opens its chart from one action.
  await expect(page.locator('#caAreaSummary')).toHaveText('Government (buyer group): ₱900 in 2026 (90% of sales). Top product: SYNTHETIC G1 (10%).')
  await page.getByRole('button', { name: 'View products by area' }).click()
  await expect(page.locator('#caAreaChart')).toBeVisible()
  await expect(page.locator('#caAreaTable')).toBeHidden()
  await page.locator('#caAreaProductsDetails > summary').click()
  await expect(page.locator('#caAreaTable tbody tr')).toHaveCount(2)
  await expect(page.locator('#caAreaTable tbody tr').first()).toContainText('Vaccine immune serum')
  await page.locator('#caArea').selectOption('QUEZON')
  await expect(page.locator('#caAreaTable tbody tr')).toHaveCount(1)
  await expect(page.locator('#caLabels')).toHaveText('60')
  expect(optionalReads).toEqual(['/api/sales/area-products', '/api/sales/catalog-review'])
  await expect(page.locator('#caMapped')).toHaveText('5 (25% of sales)')
  // The catalog card shows numbers only; the full list is a download, not a second on-screen table.
  await expect(page.locator('#caCatalogTable')).toHaveCount(0)
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#caDownload').click()])
  expect(download.suggestedFilename()).toBe('medshield_product_catalog_2017_2026.csv')
  const csv = (await (await import('node:fs/promises')).readFile(await download.path())).toString('utf8')
  const lines = csv.replace(/^\ufeff/, '').trim().split('\r\n')
  expect(lines).toHaveLength(61)
  expect(lines[0]).toContain('product,first_sold,last_sold')
  expect(lines[1]).toContain('SYNTHETIC LABEL 000')
  expect(lines[1]).toContain('New in 2026')
})

test('catalog and area panels show an unavailable state with no values and fit a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await mountDashboardHarness(page, {})
  await openProducts(page)
  for (const id of ['caAreaProducts', 'caCatalog']) await reveal(page, id)
  await expect(page.locator('#caAreaStatus')).toContainText('unavailable')
  await expect(page.locator('#caAreaChart')).toBeHidden()
  await expect(page.locator('#caAreaControls')).toBeHidden()
  await expect(page.locator('#caCatalogStatus')).toContainText('unavailable')
  await expect(page.locator('#caLabels')).toHaveText('–')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
