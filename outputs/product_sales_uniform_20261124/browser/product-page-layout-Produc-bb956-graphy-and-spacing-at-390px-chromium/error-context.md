# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: product-page-layout.spec.ts >> Product Sales matches Overview typography and spacing at 390px
- Location: e2e\product-page-layout.spec.ts:116:3

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Object {
    "family": "Inter, system-ui, sans-serif",
-   "line": "26.4px",
+   "line": "28.8px",
    "padding": "16px",
    "size": "24px",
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
      - button "Close navigation" [ref=e12]
    - navigation "Main navigation" [ref=e15]:
      - group "Overview" [ref=e16]:
        - button "Overview" [ref=e17] [cursor=pointer]
      - group "Sales" [ref=e24]:
        - button "Sales Analysis" [ref=e26] [cursor=pointer]
        - button "Product Sales" [ref=e31] [cursor=pointer]
        - button "Sales by Area" [ref=e36] [cursor=pointer]
      - group "Planning" [ref=e41]:
        - button "Sales Forecasts" [ref=e43] [cursor=pointer]
        - button "Inventory Planning" [ref=e48] [cursor=pointer]
      - group "Data & checks" [ref=e54]:
        - button "Data Sources" [ref=e56] [cursor=pointer]
        - button "Sales Records" [ref=e62] [cursor=pointer]
        - link "Itemized Sales Preview" [ref=e67] [cursor=pointer]:
          - /url: /itemized-preview
        - button "Weather Data Checks" [ref=e72] [cursor=pointer]
    - generic [ref=e76]:
      - group "Signed-in MedShield account" [ref=e78]:
        - generic [ref=e79]: MS
        - generic [ref=e80]:
          - generic [ref=e81]: Workspace access
          - generic [ref=e82]: Fixture
          - generic [ref=e83]: fixture@example.test
      - generic [ref=e86]:
        - button "Open help" [ref=e87] [cursor=pointer]:
          - generic [ref=e91]: Help
        - button "Sign out" [ref=e92] [cursor=pointer]
  - main [ref=e97]:
    - generic [ref=e99]:
      - button "Open navigation" [ref=e100] [cursor=pointer]
      - generic [ref=e102]:
        - heading "Product Prioritization" [active] [level=1] [ref=e103]
        - generic [ref=e104]: Descriptive product sales · Databricks candidate data
    - generic [ref=e105]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e106]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e107]:
        - generic "Source details" [ref=e108]
    - generic [ref=e109]:
      - generic [ref=e110]:
        - generic [ref=e111]:
          - heading "Product Prioritization" [level=1] [ref=e112]
          - paragraph [ref=e113]:
            - generic [ref=e114]: 1 Jan 2017 – 30 Sep 2026 · 2026 data through Sep 2026 · All categories · All labels
            - generic [ref=e115]: Candidate data · Approval pending
        - generic [ref=e116]:
          - region [ref=e117]:
            - generic [ref=e118]:
              - generic [ref=e119]:
                - paragraph [ref=e120]: Product sales
                - heading "Which products bring in the most sales?" [level=2] [ref=e121]
              - group [ref=e123]:
                - generic "Exports" [ref=e124] [cursor=pointer]
          - button "Filters" [ref=e125] [cursor=pointer]
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
      - generic [ref=e129]:
        - region "Product ranking and ABC concentration" [ref=e130]:
          - generic [ref=e131]:
            - generic [ref=e132]:
              - generic [ref=e133]:
                - generic [ref=e134]: Top products by sales
                - generic [ref=e135]: Top 6 selected names · Positive sales and adjustments in pesos
              - generic [ref=e136]: Candidate
            - generic [ref=e137]:
              - paragraph [ref=e138]: "All Time · 2017–2026 YTD · Yearly · All · Recorded net sales: ₱47,040,000 across 32 names."
              - paragraph [ref=e139]: FIXTURE PRODUCT 1 leads with ₱2,400,000 in sales before adjustments.
              - button "Export selected rows" [ref=e140] [cursor=pointer]
            - list "Top products ranked by positive sales" [ref=e141]:
              - listitem [ref=e142]:
                - strong [ref=e143]: FIXTURE PRODUCT 1
                - generic [ref=e144]: Net sales ₱2.4M
              - listitem [ref=e145]:
                - strong [ref=e146]: FIXTURE PRODUCT 2
                - generic [ref=e147]: Net sales ₱2.3M
              - listitem [ref=e148]:
                - strong [ref=e149]: FIXTURE PRODUCT 3
                - generic [ref=e150]: Net sales ₱2.3M
              - listitem [ref=e151]:
                - strong [ref=e152]: FIXTURE PRODUCT 4
                - generic [ref=e153]: Net sales ₱2.2M
              - listitem [ref=e154]:
                - strong [ref=e155]: FIXTURE PRODUCT 5
                - generic [ref=e156]: Net sales ₱2.2M
              - listitem [ref=e157]:
                - strong [ref=e158]: FIXTURE PRODUCT 6
                - generic [ref=e159]: Net sales ₱2.1M
            - group [ref=e160]:
              - generic "Exact amounts and negative adjustments" [ref=e161] [cursor=pointer]
          - region [ref=e162]:
            - heading "How sales are spread" [level=3] [ref=e163]
            - paragraph [ref=e164]: All Time · 2017–2026 YTD · Yearly · All categories · Candidate ABC
            - status [ref=e165]: Positive sales before adjustments · All matching products
            - generic [ref=e166]:
              - generic [ref=e167]:
                - img "Share of positive sales by ABC group" [ref=e168]
                - generic:
                  - strong: ₱47M
                  - generic: Positive sales
              - list [ref=e169]:
                - listitem [ref=e170]:
                  - generic [ref=e172]: A · Largest contributors
                  - strong [ref=e173]: 80.4%
                - listitem [ref=e174]:
                  - generic [ref=e176]: B · Next contributors
                  - strong [ref=e177]: 15.8%
                - listitem [ref=e178]:
                  - generic [ref=e180]: C · Remaining contributors
                  - strong [ref=e181]: 3.8%
            - group [ref=e182]:
              - generic "Exact shares and method" [ref=e183] [cursor=pointer]
        - group [ref=e184]:
          - generic "Search products and exact sales" [ref=e185] [cursor=pointer]
          - text: Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details
        - group [ref=e186]:
          - generic "Sales concentration details" [ref=e187] [cursor=pointer]
        - group [ref=e188]:
          - generic [ref=e189]:
            - heading "Products by area" [level=2] [ref=e190]
            - status [ref=e191]: Products by area unavailable. Close and reopen this section to retry.
            - paragraph
            - button "View products by area" [ref=e192] [cursor=pointer]
        - group [ref=e193]:
          - generic [ref=e194]:
            - heading "Product catalog" [level=2] [ref=e195]
            - status [ref=e196]: Catalog review unavailable. Close and reopen this section to retry.
            - generic [ref=e197]:
              - generic [ref=e198]:
                - term [ref=e199]: Product names
                - definition [ref=e200]: –
              - generic [ref=e201]:
                - term [ref=e202]: New in 2026
                - definition [ref=e203]: –
              - generic [ref=e204]:
                - term [ref=e205]: Not sold since 2024
                - definition [ref=e206]: –
              - generic [ref=e207]:
                - term [ref=e208]: Grouped
                - definition [ref=e209]: –
            - button "Download full list (CSV)" [disabled] [ref=e211]
            - group [ref=e212]:
              - generic "Browse catalog" [ref=e213] [cursor=pointer]
        - group [ref=e214]:
          - generic [ref=e215]:
            - heading "Sales by active ingredient" [level=2] [ref=e216]
            - status [ref=e217]: Ingredient sales unavailable. Reopen this section to retry.
            - paragraph
            - button "View ingredient sales" [ref=e218] [cursor=pointer]
        - group [ref=e219]:
          - generic "ABC research & methods Candidate research" [ref=e220] [cursor=pointer]
        - heading "Sales overview" [level=2] [ref=e222]
        - heading "Sales review" [level=2] [ref=e224]
        - heading "Sales breakdowns" [level=2] [ref=e226]
        - heading "Planning evidence" [level=2] [ref=e228]
        - generic "Sales figures" [ref=e229]:
          - generic [ref=e230]:
            - term [ref=e231]: Net sales
            - definition [ref=e232]: ₱47,040,000
          - generic [ref=e233]:
            - term [ref=e234]: Gross margin
            - definition [ref=e235]: Unavailable
            - generic [ref=e236]: Sales with recorded costs
          - generic [ref=e237]:
            - term [ref=e238]: Margin record coverage
            - definition [ref=e239]: Unavailable
            - generic [ref=e240]: Share of net sales with cost records
        - region [ref=e241]:
          - heading "Products to review" [level=3] [ref=e242]
          - list "Products to review" [ref=e243]:
            - listitem [ref=e244]:
              - strong [ref=e245]: FIXTURE PRODUCT 1
              - generic [ref=e246]: Confirm the cost and margin evidence
            - listitem [ref=e247]:
              - strong [ref=e248]: FIXTURE PRODUCT 2
              - generic [ref=e249]: Confirm the cost and margin evidence
            - listitem [ref=e250]:
              - strong [ref=e251]: FIXTURE PRODUCT 3
              - generic [ref=e252]: Confirm the cost and margin evidence
          - button "View sales evidence" [ref=e253] [cursor=pointer]
        - region [ref=e254]:
          - heading "Study results" [level=3] [ref=e255]
          - list [ref=e256]:
            - listitem [ref=e257]:
              - generic [ref=e258]: Ingredient planning
              - strong [ref=e259]: Unavailable
              - generic [ref=e260]: Not loaded yet
            - listitem [ref=e261]:
              - generic [ref=e262]: Product families
              - strong [ref=e263]: Unavailable
              - generic [ref=e264]: Family classes unavailable (the reviewed family mapping or Gold sales could not be verified). No substitute classes were used.
              - generic [ref=e265]: Candidate mapping
            - listitem [ref=e266]:
              - generic [ref=e267]: New-product retention
              - strong [ref=e268]: Unavailable
              - generic [ref=e269]: Breakdowns unavailable. Reload the page to retry; no substitute values were used.
            - listitem [ref=e270]:
              - generic [ref=e271]: Product-group sales
              - strong [ref=e272]: Unavailable
              - generic [ref=e273]: Demand profile unavailable. Reload the page to retry; no substitute values were used.
          - button "View planning studies" [ref=e274] [cursor=pointer]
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