import {test, expect, type Page} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {mountDashboardHarness} from './helpers/dashboard-harness'
import {parseCsvRecords} from '../lib/utils/csv-parser'

// Invented category labels check selection behavior, not warehouse classification.
const rows = [
  ...Array.from({length: 7}, (_, i) => ({product: `MEDICINE ${i + 1}`, category: 'Medical'})),
  ...Array.from({length: 3}, (_, i) => ({product: `OFFICE ${i + 1}`, category: 'Non-Medical'})),
  {product: 'UNREVIEWED ITEM'},
].map((row, i) => ({...row, period: '2026-02', revenue: 1100 - i * 50, positive_sales: 1100 - i * 50, returns_value: 0, row_count: 1, evidence: 'actual'}))

async function setup(page: Page, width = 1440) {
  await page.setViewportSize({width, height: 950})
  await mountDashboardHarness(page)
  if (width <= 1024) await page.getByRole('button', {name: 'Open navigation', exact: true}).click()
  await page.locator('[data-dashboard-page="products"]').click()
  await expect(page.locator('.pp-kpi dd').first()).toContainText('₱')
  await page.evaluate(data => (window as any).setSalesSectorsData({rows: data, source: {file: 'Synthetic category fixture', excluded: {}}}), rows)
  await page.getByRole('tab', {name: 'Find a product', exact: true}).click()
  await expect(page.locator('#productTableStatus')).toContainText('of 11 selected names')
}

test('visible category filter narrows records, resets paging and synchronizes with Filters', async ({page}) => {
  await setup(page)
  const category = page.getByRole('combobox', {name: 'Product category', exact: true})
  await expect(page.locator('#filterBar')).toBeHidden()
  await expect(category).toBeVisible()
  await expect(category.locator('option')).toHaveText(['All categories', 'Medical', 'Non-Medical', 'Unclassified'])
  await category.selectOption('Medical')
  await expect(page.locator('#productTableStatus')).toContainText('Showing 1–5 of 7 selected names')
  await expect(page.locator('#productTable tbody')).not.toContainText('OFFICE')
  await page.getByRole('button', {name: 'Next product page'}).click()
  await expect(page.locator('#productTableStatus')).toContainText('Showing 6–7 of 7')
  await category.selectOption('Non-Medical')
  await expect(page.locator('#productTableStatus')).toContainText('Showing 1–3 of 3 selected names')
  await expect(page.locator('#productTable tbody tr')).toHaveCount(3)
  await expect(page.locator('#productTable tbody')).not.toContainText('MEDICINE')
  await expect(page.locator('#productScopeText')).toContainText('Non-Medical')
  await page.locator('#productFiltersButton').click()
  const global = page.locator('#productFilterGroup #productCategorySelect')
  await expect(global).toHaveValue('Non-Medical')
  await global.selectOption('All')
  await expect(category).toHaveValue('All')
  await expect(page.locator('#productTableStatus')).toContainText('Showing 1–5 of 11')
})

test('category combines with search and exports its complete cohort; missing source clears results', async ({page}) => {
  await setup(page)
  const category = page.locator('#productTableCategorySelect')
  const search = page.getByRole('searchbox', {name: 'Search product names'})
  await category.selectOption('Medical')
  await search.fill('MEDICINE 7')
  await expect(page.locator('#productTableStatus')).toContainText('Showing 1–1 of 1 matching names')
  await expect(page.locator('#productTable tbody')).toContainText('MEDICINE 7')
  await category.selectOption('Non-Medical')
  await expect(page.locator('#productTableStatus')).toContainText('No product names match')
  await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  const download = page.waitForEvent('download')
  await page.locator('#productPageHeader [data-analytics-native-output="#productPriorityExport"]').click()
  const csv = parseCsvRecords(await readFile((await (await download).path())!, 'utf8'))
  const categoryColumn = csv[0].indexOf('Category'), nameColumn = csv[0].indexOf('Source product label')
  expect(categoryColumn).toBeGreaterThanOrEqual(0)
  expect(csv.slice(1).map(row => row[categoryColumn])).toEqual(['Non-Medical', 'Non-Medical', 'Non-Medical'])
  expect(csv.slice(1).map(row => row[nameColumn])).toEqual(['OFFICE 1', 'OFFICE 2', 'OFFICE 3'])
  await search.fill('')
  await category.selectOption('Unclassified')
  await expect(page.locator('#productTableStatus')).toContainText('Showing 1–1 of 1 selected names')
  await expect(page.locator('#productTable tbody')).toContainText('UNREVIEWED ITEM')
  await category.selectOption('Medical')
  await page.evaluate(() => (window as any).setSalesSectorsData(null, 'Synthetic category source unavailable'))
  await expect(page.locator('#productTableStatus')).toContainText('loading or unavailable')
  await expect(page.locator('#productTable tbody')).not.toContainText('MEDICINE')
  await expect(page.locator('#productPriorityExport')).toBeDisabled()
  await expect(category).toHaveValue('Medical')
})

for (const width of [320, 390, 824, 1440]) test(`category dropdown works by keyboard and fits at ${width}px`, async ({page}, info) => {
  await setup(page, width)
  const category = page.getByRole('combobox', {name: 'Product category', exact: true})
  await category.focus()
  await category.press('Home')
  await category.press('ArrowDown')
  await expect(category).toHaveValue('Medical')
  await expect(page.locator('#productTableStatus')).toContainText('of 7 selected names')
  await expect(category).toBeFocused()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  const box = await category.boundingBox()
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(width)
  await page.screenshot({path: info.outputPath(`product-category-${width}.png`), fullPage: true})
})
