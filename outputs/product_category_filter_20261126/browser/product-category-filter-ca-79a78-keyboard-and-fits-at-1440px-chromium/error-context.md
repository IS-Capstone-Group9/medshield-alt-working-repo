# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: product-category-filter.spec.ts >> category dropdown works by keyboard and fits at 1440px
- Location: e2e\product-category-filter.spec.ts:78:44

# Error details

```
Error: expect(locator).toBeFocused() failed

Locator:  getByRole('combobox', { name: 'Product category', exact: true })
Expected: focused
Received: inactive
Timeout:  5000ms

Call log:
  - Expect "toBeFocused" with timeout 5000ms
  - waiting for getByRole('combobox', { name: 'Product category', exact: true })
    14 × locator resolved to <select class="topbar-select" id="productTableCategorySelect" aria-describedby="productTableCategoryHelp">…</select>
       - unexpected value "inactive"

```

```yaml
- combobox "Product category":
  - option "All categories"
  - option "Medical" [selected]
  - option "Non-Medical"
  - option "Unclassified"
```

# Test source

```ts
  1  | import {test, expect, type Page} from '@playwright/test'
  2  | import {readFile} from 'node:fs/promises'
  3  | import {mountDashboardHarness} from './helpers/dashboard-harness'
  4  | import {parseCsvRecords} from '../lib/utils/csv-parser'
  5  | 
  6  | // Invented category labels check selection behavior, not warehouse classification.
  7  | const rows = [
  8  |   ...Array.from({length: 7}, (_, i) => ({product: `MEDICINE ${i + 1}`, category: 'Medical'})),
  9  |   ...Array.from({length: 3}, (_, i) => ({product: `OFFICE ${i + 1}`, category: 'Non-Medical'})),
  10 |   {product: 'UNREVIEWED ITEM'},
  11 | ].map((row, i) => ({...row, period: '2026-02', revenue: 1100 - i * 50, positive_sales: 1100 - i * 50, returns_value: 0, row_count: 1, evidence: 'actual'}))
  12 | 
  13 | async function setup(page: Page, width = 1440) {
  14 |   await page.setViewportSize({width, height: 950})
  15 |   await mountDashboardHarness(page)
  16 |   if (width <= 1024) await page.getByRole('button', {name: 'Open navigation', exact: true}).click()
  17 |   await page.locator('[data-dashboard-page="products"]').click()
  18 |   await expect(page.locator('.pp-kpi dd').first()).toContainText('₱')
  19 |   await page.evaluate(data => (window as any).setSalesSectorsData({rows: data, source: {file: 'Synthetic category fixture', excluded: {}}}), rows)
  20 |   await page.getByRole('tab', {name: 'Find a product', exact: true}).click()
  21 |   await expect(page.locator('#productTableStatus')).toContainText('of 11 selected names')
  22 | }
  23 | 
  24 | test('visible category filter narrows records, resets paging and synchronizes with Filters', async ({page}) => {
  25 |   await setup(page)
  26 |   const category = page.getByRole('combobox', {name: 'Product category', exact: true})
  27 |   await expect(page.locator('#filterBar')).toBeHidden()
  28 |   await expect(category).toBeVisible()
  29 |   await expect(category.locator('option')).toHaveText(['All categories', 'Medical', 'Non-Medical', 'Unclassified'])
  30 |   await category.selectOption('Medical')
  31 |   await expect(page.locator('#productTableStatus')).toContainText('Showing 1–5 of 7 selected names')
  32 |   await expect(page.locator('#productTable tbody')).not.toContainText('OFFICE')
  33 |   await page.getByRole('button', {name: 'Next product page'}).click()
  34 |   await expect(page.locator('#productTableStatus')).toContainText('Showing 6–7 of 7')
  35 |   await category.selectOption('Non-Medical')
  36 |   await expect(page.locator('#productTableStatus')).toContainText('Showing 1–3 of 3 selected names')
  37 |   await expect(page.locator('#productTable tbody tr')).toHaveCount(3)
  38 |   await expect(page.locator('#productTable tbody')).not.toContainText('MEDICINE')
  39 |   await expect(page.locator('#productScopeText')).toContainText('Non-Medical')
  40 |   await page.locator('#productFiltersButton').click()
  41 |   const global = page.locator('#productFilterGroup #productCategorySelect')
  42 |   await expect(global).toHaveValue('Non-Medical')
  43 |   await global.selectOption('All')
  44 |   await expect(category).toHaveValue('All')
  45 |   await expect(page.locator('#productTableStatus')).toContainText('Showing 1–5 of 11')
  46 | })
  47 | 
  48 | test('category combines with search and exports its complete cohort; missing source clears results', async ({page}) => {
  49 |   await setup(page)
  50 |   const category = page.locator('#productTableCategorySelect')
  51 |   const search = page.getByRole('searchbox', {name: 'Search product names'})
  52 |   await category.selectOption('Medical')
  53 |   await search.fill('MEDICINE 7')
  54 |   await expect(page.locator('#productTableStatus')).toContainText('Showing 1–1 of 1 matching names')
  55 |   await expect(page.locator('#productTable tbody')).toContainText('MEDICINE 7')
  56 |   await category.selectOption('Non-Medical')
  57 |   await expect(page.locator('#productTableStatus')).toContainText('No product names match')
  58 |   await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  59 |   const download = page.waitForEvent('download')
  60 |   await page.locator('#productPageHeader [data-analytics-native-output="#productPriorityExport"]').click()
  61 |   const csv = parseCsvRecords(await readFile((await (await download).path())!, 'utf8'))
  62 |   const categoryColumn = csv[0].indexOf('Category'), nameColumn = csv[0].indexOf('Source product label')
  63 |   expect(categoryColumn).toBeGreaterThanOrEqual(0)
  64 |   expect(csv.slice(1).map(row => row[categoryColumn])).toEqual(['Non-Medical', 'Non-Medical', 'Non-Medical'])
  65 |   expect(csv.slice(1).map(row => row[nameColumn])).toEqual(['OFFICE 1', 'OFFICE 2', 'OFFICE 3'])
  66 |   await search.fill('')
  67 |   await category.selectOption('Unclassified')
  68 |   await expect(page.locator('#productTableStatus')).toContainText('Showing 1–1 of 1 selected names')
  69 |   await expect(page.locator('#productTable tbody')).toContainText('UNREVIEWED ITEM')
  70 |   await category.selectOption('Medical')
  71 |   await page.evaluate(() => (window as any).setSalesSectorsData(null, 'Synthetic category source unavailable'))
  72 |   await expect(page.locator('#productTableStatus')).toContainText('loading or unavailable')
  73 |   await expect(page.locator('#productTable tbody')).not.toContainText('MEDICINE')
  74 |   await expect(page.locator('#productPriorityExport')).toBeDisabled()
  75 |   await expect(category).toHaveValue('Medical')
  76 | })
  77 | 
  78 | for (const width of [320, 390, 824, 1440]) test(`category dropdown works by keyboard and fits at ${width}px`, async ({page}, info) => {
  79 |   await setup(page, width)
  80 |   const category = page.getByRole('combobox', {name: 'Product category', exact: true})
  81 |   await category.focus()
  82 |   await category.press('Home')
  83 |   await category.press('ArrowDown')
  84 |   await expect(category).toHaveValue('Medical')
  85 |   await expect(page.locator('#productTableStatus')).toContainText('of 7 selected names')
> 86 |   await expect(category).toBeFocused()
     |                          ^ Error: expect(locator).toBeFocused() failed
  87 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  88 |   const box = await category.boundingBox()
  89 |   expect(box!.x).toBeGreaterThanOrEqual(0)
  90 |   expect(box!.x + box!.width).toBeLessThanOrEqual(width)
  91 |   await page.screenshot({path: info.outputPath(`product-category-${width}.png`), fullPage: true})
  92 | })
  93 | 
```