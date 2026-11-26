# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: product-page-layout.spec.ts >> Product Sales matches Overview typography and spacing at 1440px
- Location: e2e\product-page-layout.spec.ts:116:3

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Object {
    "family": "Inter, system-ui, sans-serif",
-   "line": "33.264px",
+   "line": "36.288px",
    "padding": "24px",
    "size": "30.24px",
  }
```

# Page snapshot

```yaml
- generic [ref=e3]:
  - complementary [ref=e4]:
    - generic [ref=e6]:
      - img "MedShield logo" [ref=e8]
      - generic [ref=e9]:
        - generic [ref=e10]: MedShield
        - generic [ref=e11]: Pharma Corp.
    - navigation "Main navigation" [ref=e12]:
      - group "Overview" [ref=e13]:
        - button "Overview" [ref=e14] [cursor=pointer]
      - group "Sales" [ref=e21]:
        - button "Sales Analysis" [ref=e23] [cursor=pointer]
        - button "Product Sales" [ref=e28] [cursor=pointer]
        - button "Sales by Area" [ref=e33] [cursor=pointer]
      - group "Planning" [ref=e38]:
        - button "Sales Forecasts" [ref=e40] [cursor=pointer]
        - button "Inventory Planning" [ref=e45] [cursor=pointer]
      - group "Data & checks" [ref=e51]:
        - button "Data Sources" [ref=e53] [cursor=pointer]
        - button "Sales Records" [ref=e59] [cursor=pointer]
        - link "Itemized Sales Preview" [ref=e64] [cursor=pointer]:
          - /url: /itemized-preview
        - button "Weather Data Checks" [ref=e69] [cursor=pointer]
    - generic [ref=e73]:
      - group "Signed-in MedShield account" [ref=e75]:
        - generic [ref=e76]: MS
        - generic [ref=e77]:
          - generic [ref=e78]: Workspace access
          - generic [ref=e79]: Fixture
          - generic [ref=e80]: fixture@example.test
      - generic [ref=e83]:
        - button "Open help" [ref=e84] [cursor=pointer]:
          - generic [ref=e88]: Help
        - button "Sign out" [ref=e89] [cursor=pointer]
  - main [ref=e94]:
    - generic [ref=e96]:
      - button "Collapse navigation" [expanded] [ref=e97] [cursor=pointer]
      - generic [ref=e99]:
        - heading "Product Prioritization" [active] [level=1] [ref=e100]
        - generic [ref=e101]: Descriptive product sales · Databricks candidate data
    - generic [ref=e102]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e103]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e104]:
        - generic "Source details" [ref=e105]
    - generic [ref=e106]:
      - generic [ref=e107]:
        - generic [ref=e108]:
          - heading "Product Prioritization" [level=1] [ref=e109]
          - paragraph [ref=e110]:
            - generic [ref=e111]: 1 Jan 2017 – 30 Sep 2026 · 2026 data through Sep 2026 · All categories · All labels
            - generic [ref=e112]: Candidate data · Approval pending
        - generic [ref=e113]:
          - region [ref=e114]:
            - generic [ref=e115]:
              - generic [ref=e116]:
                - paragraph [ref=e117]: Product sales
                - heading "Which products bring in the most sales?" [level=2] [ref=e118]
              - group [ref=e120]:
                - generic "Exports" [ref=e121] [cursor=pointer]
          - button "Filters" [ref=e122] [cursor=pointer]
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
      - generic [ref=e126]:
        - region "Product ranking and ABC concentration" [ref=e127]:
          - generic [ref=e128]:
            - generic [ref=e129]:
              - generic [ref=e130]:
                - generic [ref=e131]: Top products by sales
                - generic [ref=e132]: Top 6 selected names · Positive sales and adjustments in pesos
              - generic [ref=e133]: Candidate
            - generic [ref=e134]:
              - paragraph [ref=e135]: "All Time · 2017–2026 YTD · Yearly · All · Recorded net sales: ₱47,040,000 across 32 names."
              - paragraph [ref=e136]: FIXTURE PRODUCT 1 leads with ₱2,400,000 in sales before adjustments.
              - button "Export selected rows" [ref=e137] [cursor=pointer]
            - 'img "Top 6 product names: positive amounts and negative adjustments. Exact values follow the chart." [ref=e139]'
            - group [ref=e140]:
              - generic "Exact amounts and negative adjustments" [ref=e141] [cursor=pointer]
          - region [ref=e142]:
            - heading "How sales are spread" [level=3] [ref=e143]
            - paragraph [ref=e144]: All Time · 2017–2026 YTD · Yearly · All categories · Candidate ABC
            - status [ref=e145]: Positive sales before adjustments · All matching products
            - generic [ref=e146]:
              - generic [ref=e147]:
                - img "Share of positive sales by ABC group" [ref=e148]
                - generic:
                  - strong: ₱47M
                  - generic: Positive sales
              - list [ref=e149]:
                - listitem [ref=e150]:
                  - generic [ref=e152]: A · Largest contributors
                  - strong [ref=e153]: 80.4%
                - listitem [ref=e154]:
                  - generic [ref=e156]: B · Next contributors
                  - strong [ref=e157]: 15.8%
                - listitem [ref=e158]:
                  - generic [ref=e160]: C · Remaining contributors
                  - strong [ref=e161]: 3.8%
            - group [ref=e162]:
              - generic "Exact shares and method" [ref=e163] [cursor=pointer]
        - group [ref=e164]:
          - generic "Search products and exact sales" [ref=e165] [cursor=pointer]
        - group [ref=e166]:
          - generic "Sales concentration details" [ref=e167] [cursor=pointer]
        - group [ref=e168]:
          - generic [ref=e169]:
            - heading "Products by area" [level=2] [ref=e170]
            - status [ref=e171]: Products by area unavailable. Close and reopen this section to retry.
            - paragraph
            - button "View products by area" [ref=e172] [cursor=pointer]
        - group [ref=e173]:
          - generic [ref=e174]:
            - heading "Product catalog" [level=2] [ref=e175]
            - status [ref=e176]: Catalog review unavailable. Close and reopen this section to retry.
            - generic [ref=e177]:
              - generic [ref=e178]:
                - term [ref=e179]: Product names
                - definition [ref=e180]: –
              - generic [ref=e181]:
                - term [ref=e182]: New in 2026
                - definition [ref=e183]: –
              - generic [ref=e184]:
                - term [ref=e185]: Not sold since 2024
                - definition [ref=e186]: –
              - generic [ref=e187]:
                - term [ref=e188]: Grouped
                - definition [ref=e189]: –
            - button "Download full list (CSV)" [disabled] [ref=e191]
            - group [ref=e192]:
              - generic "Browse catalog" [ref=e193] [cursor=pointer]
        - group [ref=e194]:
          - generic [ref=e195]:
            - heading "Sales by active ingredient" [level=2] [ref=e196]
            - status [ref=e197]: Ingredient sales unavailable. Reopen this section to retry.
            - paragraph
            - button "View ingredient sales" [ref=e198] [cursor=pointer]
        - group [ref=e199]:
          - generic "ABC research & methods Candidate research" [ref=e200] [cursor=pointer]
        - heading "Sales overview" [level=2] [ref=e202]
        - heading "Sales review" [level=2] [ref=e204]
        - heading "Sales breakdowns" [level=2] [ref=e206]
        - heading "Planning evidence" [level=2] [ref=e208]
        - generic "Sales figures" [ref=e209]:
          - generic [ref=e210]:
            - term [ref=e211]: Net sales
            - definition [ref=e212]: ₱47,040,000
          - generic [ref=e213]:
            - term [ref=e214]: Gross margin
            - definition [ref=e215]: Unavailable
            - generic [ref=e216]: Sales with recorded costs
          - generic [ref=e217]:
            - term [ref=e218]: Margin record coverage
            - definition [ref=e219]: Unavailable
            - generic [ref=e220]: Share of net sales with cost records
        - region [ref=e221]:
          - heading "Products to review" [level=3] [ref=e222]
          - list "Products to review" [ref=e223]:
            - listitem [ref=e224]:
              - strong [ref=e225]: FIXTURE PRODUCT 1
              - generic [ref=e226]: Confirm the cost and margin evidence
            - listitem [ref=e227]:
              - strong [ref=e228]: FIXTURE PRODUCT 2
              - generic [ref=e229]: Confirm the cost and margin evidence
            - listitem [ref=e230]:
              - strong [ref=e231]: FIXTURE PRODUCT 3
              - generic [ref=e232]: Confirm the cost and margin evidence
          - button "View sales evidence" [ref=e233] [cursor=pointer]
        - region [ref=e234]:
          - heading "Study results" [level=3] [ref=e235]
          - list [ref=e236]:
            - listitem [ref=e237]:
              - generic [ref=e238]: Ingredient planning
              - strong [ref=e239]: Unavailable
              - generic [ref=e240]: Not loaded yet
            - listitem [ref=e241]:
              - generic [ref=e242]: Product families
              - strong [ref=e243]: Unavailable
              - generic [ref=e244]: Family classes unavailable (the reviewed family mapping or Gold sales could not be verified). No substitute classes were used.
              - generic [ref=e245]: Candidate mapping
            - listitem [ref=e246]:
              - generic [ref=e247]: New-product retention
              - strong [ref=e248]: Unavailable
              - generic [ref=e249]: Breakdowns unavailable. Reload the page to retry; no substitute values were used.
            - listitem [ref=e250]:
              - generic [ref=e251]: Product-group sales
              - strong [ref=e252]: Unavailable
              - generic [ref=e253]: Demand profile unavailable. Reload the page to retry; no substitute values were used.
          - button "View planning studies" [ref=e254] [cursor=pointer]
```

# Test source

```ts
  32  |   await page.keyboard.press('Escape')
  33  |   await expect(page.locator('#filterBar')).toBeHidden()
  34  |   await expect(filters).toBeFocused()
  35  | })
  36  | 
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
> 132 |     expect(actual).toEqual(overview)
      |                    ^ Error: expect(received).toEqual(expected) // deep equality
  133 |     const p = page.locator('#page-products')
  134 |     await expect(p.locator('.pp-kpi dt').first()).toHaveCSS('font-size', '13px')
  135 |     for (const heading of [p.locator('.pp-section h2').first(), p.locator('.chart-title').first(), p.locator('#ppReviewTitle')]) {
  136 |       await expect(heading).toHaveCSS('font-size', '17px')
  137 |       await expect(heading).toHaveCSS('font-family', overview.family)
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
  153 |     await page.locator('#productPageHeader').scrollIntoViewIfNeeded()
  154 |     await page.screenshot({ path: info.outputPath(`product-sales-${width}.png`), fullPage: true })
  155 |   })
  156 | }
  157 | 
```