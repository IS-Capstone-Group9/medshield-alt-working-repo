# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: product-page-layout.spec.ts >> Product Sales matches Overview typography and spacing at 1440px
- Location: e2e\product-page-layout.spec.ts:116:3

# Error details

```
Error: expect(locator).toHaveCSS(expected) failed

Locator:  locator('#page-products').locator('.chart-title').first()
Expected: "Inter, system-ui, sans-serif"
Received: "Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
Timeout:  5000ms

Call log:
  - Expect "toHaveCSS" with timeout 5000ms
  - waiting for locator('#page-products').locator('.chart-title').first()
    14 × locator resolved to <div class="chart-title">Top products by sales</div>
       - unexpected value "Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif"

```

```yaml
- text: Top products by sales
```

# Test source

```ts
  37  | test('four sections, six-bar ranking and colour-coded donut from live values', async ({ page }, info) => {
  38  |   await openProducts(page, 1440)
  39  |   const p = page.locator('#page-products')
  40  |   await expect(p.locator('.pp-section h2')).toHaveText(['Sales overview', 'Sales review', 'Sales breakdowns', 'Planning evidence'])
  41  |   await expect(p.locator('.pp-tag:text-is("Blue")')).toHaveCount(0)
  42  |   await expect(p.locator('.pp-kpi dt')).toHaveText(['Net sales', 'Gross margin', 'Margin record coverage'])
  43  |   await expect(p.locator('.pp-kpi').nth(1)).toContainText('Sales with recorded costs')
  44  |   await expect(p.locator('.pp-kpi dd').nth(1)).toHaveText('Unavailable')
  45  |   await expect.poll(async () => (await chartData(page, 'productBarChart'))?.labels.length).toBe(6)
  46  |   const bars = await chartData(page, 'productBarChart')
  47  |   expect(bars!.colors[0]).toBe('#0F2A44')
  48  |   expect(new Set(bars!.colors.slice(1))).toEqual(new Set(['#5B7FA6']))
  49  |   const donut = await chartData(page, 'productAbcDonutChart')
  50  |   expect(donut!.colors).toEqual(['#0F2A44', '#0F8A84', '#7A8794'])
  51  |   await expect(p.locator('#productSalesGroupKey li')).toHaveCount(3)
  52  |   const [rank, spread] = [await p.locator('#productAnalyticalLayout > .chart-card').first().boundingBox(), await p.locator('#productAbcShareCard').boundingBox()]
  53  |   expect(rank!.width / (rank!.width + spread!.width)).toBeGreaterThan(0.55)
  54  |   await expect(p.locator('#ppReviewList li')).toHaveCount(3)
  55  |   await expect(p.locator('#caCatalogStatus')).not.toContainText('reopen')
  56  |   await expect(p.locator('#ppPlanningList li')).toHaveCount(4)
  57  |   await expect(p.locator('#ppPlanningList')).toContainText('Candidate mapping')
  58  |   await page.locator('#page-products').screenshot({ path: info.outputPath('products-1440.png') })
  59  | })
  60  | 
  61  | test('category filter updates results; export keeps the full selected cohort', async ({ page }) => {
  62  |   await openProducts(page, 1440)
  63  |   await page.locator('#productFiltersButton').click()
  64  |   const category = page.locator('#productFilterGroup #productCategorySelect')
  65  |   await category.selectOption('Medical')
  66  |   await expect(page.locator('#productAbcShareScope')).toContainText('Medical')
  67  |   await expect(page.locator('#productScopeText')).toContainText('Medical')
  68  |   await category.selectOption('All')
  69  |   await page.locator('#productFilterGroup #productCohortSelect').selectOption('all')
  70  |   await page.keyboard.press('Escape')
  71  |   await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  72  |   const download = page.waitForEvent('download')
  73  |   await page.locator('#productPageHeader [data-analytics-native-output="#productPriorityExport"]').click()
  74  |   const rows = readFileSync(await (await download).path(), 'utf8').trim().split(/\r?\n/)
  75  |   // The chart previews six names; the export carries every selected name.
  76  |   expect(rows.length - 1).toBeGreaterThan(6)
  77  | })
  78  | 
  79  | test('every detail view opens by keyboard with one named action', async ({ page }) => {
  80  |   await openProducts(page, 1440)
  81  |   const p = page.locator('#page-products')
  82  |   for (const [id, label] of [['#productLookupDetails', 'Search products and exact sales'], ['#productConcentrationDetails', 'Sales concentration details'], ['#productResearchDetails', 'ABC research & methods']]) {
  83  |     const summary = p.locator(`${id} > summary`)
  84  |     await expect(summary).toContainText(label)
  85  |     await summary.focus(); await page.keyboard.press('Enter')
  86  |     await expect(p.locator(id)).toHaveAttribute('open', '')
  87  |     await page.keyboard.press('Enter')
  88  |     await expect(p.locator(id)).not.toHaveAttribute('open', '')
  89  |   }
  90  |   await expect(p.locator('#paretoCurveChart')).toBeAttached()
  91  |   for (const name of ['View sales evidence', 'View products by area', 'View ingredient sales', 'View planning studies']) {
  92  |     await p.getByRole('button', { name }).focus(); await page.keyboard.press('Enter')
  93  |     // The label switches to "Hide …" and focus stays on the same button.
  94  |     const opened = p.getByRole('button', { name: name.replace(/^View/, 'Hide') })
  95  |     await expect(opened).toHaveAttribute('aria-expanded', 'true')
  96  |     await expect(opened).toBeFocused()
  97  |   }
  98  |   await expect(p.locator('#productCommercialReviewTable')).toBeVisible()
  99  |   await expect(p.locator('#familyAbc')).toBeVisible()
  100 |   await expect(p.locator('#caCatalogDetails > summary')).toHaveText('Browse catalog')
  101 | })
  102 | 
  103 | test('phone width stacks cards in reading order without sideways scroll', async ({ page }, info) => {
  104 |   await openProducts(page, 390)
  105 |   const p = page.locator('#page-products')
  106 |   const [rank, spread] = [await p.locator('#productAnalyticalLayout > .chart-card').first().boundingBox(), await p.locator('#productAbcShareCard').boundingBox()]
  107 |   expect(spread!.y).toBeGreaterThan(rank!.y + rank!.height - 1)
  108 |   const [review, catalog] = [await p.locator('#ppReview').boundingBox(), await p.locator('#caCatalogContext').boundingBox()]
  109 |   expect(catalog!.y).toBeGreaterThan(review!.y + review!.height - 1)
  110 |   await expect(p.locator('#productSalesGroupKey')).toBeVisible()
  111 |   await fits(page)
  112 |   await page.locator('#page-products').screenshot({ path: info.outputPath('products-390.png') })
  113 | })
  114 | 
  115 | for (const width of [320, 390, 580, 1024, 1440]) {
  116 |   test(`Product Sales matches Overview typography and spacing at ${width}px`, async ({ page }, info) => {
  117 |     await page.setViewportSize({ width, height: 900 })
  118 |     await mountDashboardHarness(page)
  119 |     const overview = await page.locator('#overviewPageHeader h1').evaluate(title => {
  120 |       const heading = getComputedStyle(title)
  121 |       const content = getComputedStyle(title.closest('.content')!)
  122 |       return { family: heading.fontFamily, size: heading.fontSize, line: heading.lineHeight, padding: content.paddingLeft }
  123 |     })
  124 |     if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  125 |     await page.locator('[data-dashboard-page="products"]').click()
  126 |     await expect(page.locator('#page-products .pp-kpi dd').first()).toHaveText(/^₱[\d,]+/)
  127 |     const actual = await page.locator('#productPageHeader h1').evaluate(title => {
  128 |       const heading = getComputedStyle(title)
  129 |       const content = getComputedStyle(title.closest('.content')!)
  130 |       return { family: heading.fontFamily, size: heading.fontSize, line: heading.lineHeight, padding: content.paddingLeft }
  131 |     })
  132 |     expect(actual).toEqual(overview)
  133 |     const p = page.locator('#page-products')
  134 |     await expect(p.locator('.pp-kpi dt').first()).toHaveCSS('font-size', '13px')
  135 |     for (const heading of [p.locator('.pp-section h2').first(), p.locator('.chart-title').first(), p.locator('#ppReviewTitle')]) {
  136 |       await expect(heading).toHaveCSS('font-size', '17px')
> 137 |       await expect(heading).toHaveCSS('font-family', overview.family)
      |                             ^ Error: expect(locator).toHaveCSS(expected) failed
  138 |     }
  139 |     const inset = width <= 600 ? '16px' : '20px'
  140 |     for (const card of [p.locator('.pp-kpi').first(), p.locator('#productAnalyticalLayout > .chart-card').first(), p.locator('#ppReview')]) {
  141 |       await expect(card).toHaveCSS('padding-left', inset)
  142 |       await expect(card).toHaveCSS('padding-right', inset)
  143 |     }
  144 |     await expect(p).toHaveCSS('gap', inset)
  145 |     await page.locator('#productFiltersButton').click()
  146 |     await expect(page.locator('#productFilterGroup select').first()).toBeVisible()
  147 |     await fits(page)
  148 |     await page.keyboard.press('Escape')
  149 |     await p.getByRole('button', { name: 'View planning studies', exact: true }).press('Enter')
  150 |     await expect(p.locator('#familyAbc')).toBeVisible()
  151 |     await fits(page)
  152 |     await p.getByRole('button', { name: 'Hide planning studies', exact: true }).press('Enter')
  153 |     await page.evaluate(() => { window.scrollTo(0, 0); document.querySelector('.content')?.scrollTo(0, 0) })
  154 |     await page.screenshot({ path: info.outputPath(`product-sales-${width}.png`) })
  155 |   })
  156 | }
  157 | 
```