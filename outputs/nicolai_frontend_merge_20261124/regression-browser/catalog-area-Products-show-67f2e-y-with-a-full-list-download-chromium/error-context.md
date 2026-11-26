# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: catalog-area.spec.ts >> Products shows top products by area and catalog activity with a full-list download
- Location: e2e\catalog-area.spec.ts:36:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 1

  Array [
-   "/api/sales/area-products",
    "/api/sales/catalog-review",
+   "/api/sales/area-products",
  ]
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
        - heading "Product Sales" [level=1] [ref=e100]
        - generic [ref=e101]: Descriptive product sales · Databricks candidate data
    - generic [ref=e102]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e103]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e104]:
        - generic "Source details" [ref=e105]
    - generic [ref=e106]:
      - generic [ref=e107]:
        - generic [ref=e108]:
          - heading "Product Sales" [level=1] [ref=e109]
          - paragraph [ref=e110]: See which products bring in sales, check their records, and review planning studies.
          - paragraph [ref=e111]: 1 Jan 2017 – 30 Sep 2026 · 2026 data through Sep 2026 · All categories · All product names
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
        - tablist "Product views" [ref=e127]:
          - tab "Sales summary" [ref=e128] [cursor=pointer]
          - tab "Find a product" [selected] [ref=e129] [cursor=pointer]
          - tab "Planning studies" [ref=e130] [cursor=pointer]
        - tabpanel "Find a product" [ref=e131]:
          - generic [ref=e132]:
            - heading "Find a product’s sales" [level=2] [ref=e133]
            - paragraph [ref=e134]: Search the names in your sales records. Open View evidence to check a product’s figures.
          - group [ref=e135]:
            - generic [ref=e136]:
              - generic [ref=e138]:
                - generic [ref=e139]: Product sales records
                - generic [ref=e140]: Search by product name. Sales share and groups use sales before adjustments. Downloads include all selected products.
              - generic [ref=e141]:
                - generic [ref=e142]: Search product names
                - searchbox "Search product names" [ref=e143]
                - button "Previous product page" [disabled] [ref=e144]: Previous
                - button "Next product page" [ref=e145] [cursor=pointer]: Next
              - status [ref=e146]: Showing 1–5 of 32 selected names. Export includes all 32 selected names.
              - region "Scrollable product sales table" [ref=e147]:
                - table [ref=e148]:
                  - caption [ref=e149]: Selected product names ranked by positive sales. Search and paging affect only this table.
                  - rowgroup [ref=e150]:
                    - row [ref=e151]:
                      - columnheader "Rank" [ref=e152]
                      - columnheader "Product name" [ref=e153]
                      - columnheader "Net sales (₱)" [ref=e154]
                      - columnheader "Sales share (%)" [ref=e155]
                      - columnheader "Sales group" [ref=e156]
                      - columnheader "Details" [ref=e157]
                  - rowgroup [ref=e158]:
                    - row [ref=e159]:
                      - cell "1" [ref=e160]
                      - cell "FIXTURE PRODUCT 1" [ref=e161]
                      - cell "2,400,000.00" [ref=e162]
                      - cell "5.10" [ref=e163]
                      - cell "A · Largest contributors" [ref=e164]
                      - cell [ref=e165]:
                        - group [ref=e166]:
                          - generic "View evidence for FIXTURE PRODUCT 1" [ref=e167] [cursor=pointer]: View evidence
                    - row [ref=e168]:
                      - cell "2" [ref=e169]
                      - cell "FIXTURE PRODUCT 2" [ref=e170]
                      - cell "2,340,000.00" [ref=e171]
                      - cell "4.97" [ref=e172]
                      - cell "A · Largest contributors" [ref=e173]
                      - cell [ref=e174]:
                        - group [ref=e175]:
                          - generic "View evidence for FIXTURE PRODUCT 2" [ref=e176] [cursor=pointer]: View evidence
                    - row [ref=e177]:
                      - cell "3" [ref=e178]
                      - cell "FIXTURE PRODUCT 3" [ref=e179]
                      - cell "2,280,000.00" [ref=e180]
                      - cell "4.85" [ref=e181]
                      - cell "A · Largest contributors" [ref=e182]
                      - cell [ref=e183]:
                        - group [ref=e184]:
                          - generic "View evidence for FIXTURE PRODUCT 3" [ref=e185] [cursor=pointer]: View evidence
                    - row [ref=e186]:
                      - cell "4" [ref=e187]
                      - cell "FIXTURE PRODUCT 4" [ref=e188]
                      - cell "2,220,000.00" [ref=e189]
                      - cell "4.72" [ref=e190]
                      - cell "A · Largest contributors" [ref=e191]
                      - cell [ref=e192]:
                        - group [ref=e193]:
                          - generic "View evidence for FIXTURE PRODUCT 4" [ref=e194] [cursor=pointer]: View evidence
                    - row [ref=e195]:
                      - cell "5" [ref=e196]
                      - cell "FIXTURE PRODUCT 5" [ref=e197]
                      - cell "2,160,000.00" [ref=e198]
                      - cell "4.59" [ref=e199]
                      - cell "A · Largest contributors" [ref=e200]
                      - cell [ref=e201]:
                        - group [ref=e202]:
                          - generic "View evidence for FIXTURE PRODUCT 5" [ref=e203] [cursor=pointer]: View evidence
          - group [ref=e204]:
            - generic [ref=e205]:
              - heading "Net sales by active ingredient" [level=2] [ref=e206]
              - status [ref=e207]: Ingredient sales unavailable. Reload the page to retry.
              - paragraph
              - group [ref=e208]:
                - generic "Details · 1 table" [ref=e209] [cursor=pointer]
          - group [ref=e210]:
            - generic [ref=e211]:
              - heading "Product catalog" [level=2] [ref=e212]
              - status [ref=e213]: "Live data · 2017–2026 · Latest recorded sale: Mar 2026"
              - generic [ref=e214]:
                - generic [ref=e215]:
                  - term [ref=e216]: Product names
                  - definition [ref=e217]: "60"
                - generic [ref=e218]:
                  - term [ref=e219]: Grouped product names
                  - definition [ref=e220]: 5 (25% of sales)
              - figure "When were product names recorded?" [ref=e221]:
                - generic [ref=e224]:
                  - generic [ref=e225]: "0"
                  - generic [ref=e226]: "50"
                - list "Product names by recorded sales activity" [ref=e227]:
                  - listitem [ref=e228]:
                    - generic [ref=e229]: Sold before and during 2026
                    - strong [ref=e231]: "0"
                  - listitem [ref=e232]:
                    - generic [ref=e233]: First recorded in 2026
                    - strong [ref=e236]: "10"
                  - listitem [ref=e237]:
                    - generic [ref=e238]: Last recorded in 2025
                    - strong [ref=e240]: "0"
                  - listitem [ref=e241]:
                    - generic [ref=e242]: Last recorded in 2024 or earlier
                    - strong [ref=e245]: "50"
                - paragraph [ref=e246]: Counts show recorded names, not current stock. First recorded does not mean a product launch.
              - button "Download full list (CSV)" [ref=e248] [cursor=pointer]
              - group [ref=e249]:
                - generic "Details · 1 table" [ref=e250] [cursor=pointer]
          - group [ref=e251]:
            - generic [ref=e252]:
              - heading "Products by recorded group" [level=2] [ref=e253]
              - status [ref=e254]: Live data · top 10 products per area
              - paragraph [ref=e255]: "Quezon: ₱100 in 2026 (10% of sales). Top product: SYNTHETIC Q (10%)."
              - generic [ref=e256]:
                - generic [ref=e257]: Year
                - combobox "Year" [ref=e258] [cursor=pointer]:
                  - option "2026" [selected]
                  - option "2025"
                - generic [ref=e259]: Area
                - combobox "Area" [ref=e260] [cursor=pointer]:
                  - option "Government (buyer group) (90%)"
                  - option "Quezon (10%)" [selected]
              - img "Top products in the selected area by sales" [ref=e262]
              - group [ref=e263]:
                - generic "Details · 1 table" [active] [ref=e264] [cursor=pointer]
                - region "Top products in the selected area and year" [ref=e265]:
                  - table [ref=e266]:
                    - rowgroup [ref=e267]:
                      - row [ref=e268]:
                        - columnheader "Product (source label)" [ref=e269]
                        - columnheader "Rank" [ref=e270]
                        - columnheader "Sales" [ref=e271]
                        - columnheader "Share of area" [ref=e272]
                        - columnheader "Margin" [ref=e273]
                        - columnheader "Product group" [ref=e274]
                    - rowgroup [ref=e275]:
                      - row [ref=e276]:
                        - cell "SYNTHETIC Q" [ref=e277]
                        - cell "1" [ref=e278]
                        - cell "₱100" [ref=e279]
                        - cell "10.0%" [ref=e280]
                        - cell "50%" [ref=e281]
                        - cell "Vaccine immune serum" [ref=e282]
                - heading "About this data" [level=3] [ref=e283]
                - paragraph [ref=e284]: Area note.
          - group [ref=e285]:
            - generic "More about sales groups" [ref=e286] [cursor=pointer]
        - button "Export selected rows" [ref=e288] [cursor=pointer]
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { mountDashboardHarness } from './helpers/dashboard-harness'
  3   | 
  4   | // Invented fixtures: exercise wiring, wording and layout only, never warehouse acceptance.
  5   | const product = (rank: number, name: string, net: number) => ({ rank, product: name, therapeutic_category: rank === 1 ? 'VACCINE_IMMUNE_SERUM' : 'NOT_CLASSIFIED', net_php: net, share_pct: 10, margin_pct: 50 })
  6   | const areaProducts = {
  7   |   source: { dataset_id: 'synthetic-area-fixture', fact_version: 0 }, notes: { areas: 'Area note.' },
  8   |   years: [
  9   |     { year: 2025, areas: [{ area: 'HOSPITAL', net_php: 500, share_pct: 100, products: [product(1, 'SYNTHETIC H', 500)] }] },
  10  |     { year: 2026, areas: [{ area: 'GOVERNMENT', net_php: 900, share_pct: 90, products: [product(1, 'SYNTHETIC G1', 600), product(2, 'SYNTHETIC G2', 300)] },
  11  |       { area: 'QUEZON', net_php: 100, share_pct: 10, products: [product(1, 'SYNTHETIC Q', 100)] }] },
  12  |   ],
  13  | }
  14  | const years = [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
  15  | const columns = ['product', 'family', 'category', 'therapeutic_category', 'first_sold', 'last_sold', 'years_active', 'lines', 'areas', 'main_area', 'net_php', 'margin_pct', 'by_year', 'activity', 'mapping']
  16  | const row = (i: number, activity: string) => [`SYNTHETIC LABEL ${String(i).padStart(3, '0')} WITH A LONG NAME FOR RESPONSIVE REVIEW`, 'F', 'medicine', 'NOT_CLASSIFIED', '2019-01-02', '2026-03-01', 2, 3, 1, 'GOVERNMENT',
  17  |   1000 - i, 40, years.map(y => y === 2026 ? 1000 - i : null), activity, 'FAMILY_ONLY']
  18  | const catalog = {
  19  |   source: { dataset_id: 'synthetic-catalog-fixture', fact_version: 0, total_php: 100_000 }, years,
  20  |   summary: { labels: 60, by_activity: { NEW_IN_2026: { labels: 10, net_php: 1 }, NOT_SOLD_SINCE_2024_OR_EARLIER: { labels: 50, net_php: 1 } }, by_mapping: { FAMILY_AND_CATEGORY: { labels: 5, net_php: 25_000 } } },
  21  |   columns, rows: Array.from({ length: 60 }, (_, i) => row(i, i < 10 ? 'NEW_IN_2026' : 'NOT_SOLD_SINCE_2019')),
  22  |   notes: { labels: 'Labels note.', category: 'Category note.' },
  23  | }
  24  | 
  25  | async function openProducts(page: Page) {
  26  |   if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  27  |   await page.locator('[data-dashboard-page="products"]').click()
  28  |   await page.getByRole('tab', { name: 'Find a product', exact: true }).click()
  29  | }
  30  | async function reveal(page: Page, id: string) {
  31  |   const context = page.locator(`#${id}Context`)
  32  |   if (await context.count() && await context.getAttribute('open') === null) await context.locator('> summary').press('Enter')
  33  |   await expect(page.locator('#' + id)).toBeVisible()
  34  | }
  35  | 
  36  | test('Products shows top products by area and catalog activity with a full-list download', async ({ page }) => {
  37  |   const optionalReads: string[] = []
  38  |   page.on('request', request => {
  39  |     const pathname = new URL(request.url()).pathname
  40  |     if (request.method() === 'GET' && ['/api/sales/area-products', '/api/sales/catalog-review'].includes(pathname)) optionalReads.push(pathname)
  41  |   })
  42  |   await mountDashboardHarness(page, { '/api/sales/area-products': areaProducts, '/api/sales/catalog-review': catalog })
  43  |   await openProducts(page)
  44  |   await expect(page.locator('#productTable tbody tr')).toHaveCount(5)
  45  |   // Existing cards preload with Products; Find a product makes the catalog and area review visible.
  46  |   await expect(page.locator('#caAreaProducts')).toBeVisible()
  47  |   await expect(page.locator('#caCatalog')).toBeVisible()
  48  |   for (const id of ['caAreaProducts', 'caCatalog']) await reveal(page, id)
  49  |   await expect(page.locator('#caYear')).toHaveValue('2026')
  50  |   // Government is labelled as a buyer group; the chart is visible and its table starts closed.
  51  |   await expect(page.locator('#caAreaSummary')).toHaveText('Government (buyer group): ₱900 in 2026 (90% of sales). Top product: SYNTHETIC G1 (10%).')
  52  |   await expect(page.locator('#caAreaChart')).toBeVisible()
  53  |   await expect(page.locator('#caAreaTable')).toBeHidden()
  54  |   await page.locator('#caAreaProductsDetails > summary').click()
  55  |   await expect(page.locator('#caAreaTable tbody tr')).toHaveCount(2)
  56  |   await expect(page.locator('#caAreaTable tbody tr').first()).toContainText('Vaccine immune serum')
  57  |   await page.locator('#caArea').selectOption('QUEZON')
  58  |   await expect(page.locator('#caAreaTable tbody tr')).toHaveCount(1)
  59  |   await expect(page.locator('#caLabels')).toHaveText('60')
> 60  |   expect(optionalReads).toEqual(['/api/sales/area-products', '/api/sales/catalog-review'])
      |                         ^ Error: expect(received).toEqual(expected) // deep equality
  61  |   await expect(page.locator('#caMapped')).toHaveText('5 (25% of sales)')
  62  |   await expect(page.locator('#caCatalogActivity')).toBeVisible()
  63  |   await expect(page.locator('#caCatalogActivityBars > li')).toHaveCount(4)
  64  |   await expect(page.locator('#caCatalogActivityBars .ca-activity-count')).toHaveText(['0', '10', '0', '50'])
  65  |   await expect(page.locator('#caCatalogActivityBars .ca-activity-label')).toHaveText(['Sold before and during 2026', 'First recorded in 2026', 'Last recorded in 2025', 'Last recorded in 2024 or earlier'])
  66  |   await expect(page.locator('#caCatalogDetails')).not.toHaveAttribute('open', '')
  67  |   await expect(page.locator('#caCatalogActivityTable')).toBeHidden()
  68  |   await page.locator('#caCatalogDetails > summary').press('Enter')
  69  |   await expect(page.locator('#caCatalogActivityTable tbody tr')).toHaveCount(4)
  70  |   await expect(page.locator('#caCatalogActivityTable')).toBeVisible()
  71  |   // The full list stays a download; the small Details table contains only the four activity groups.
  72  |   await expect(page.locator('#caCatalogTable')).toHaveCount(0)
  73  |   const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#caDownload').click()])
  74  |   expect(download.suggestedFilename()).toBe('medshield_product_catalog_2017_2026.csv')
  75  |   const csv = (await (await import('node:fs/promises')).readFile(await download.path())).toString('utf8')
  76  |   const lines = csv.replace(/^\ufeff/, '').trim().split('\r\n')
  77  |   expect(lines).toHaveLength(61)
  78  |   expect(lines[0]).toContain('product,first_sold,last_sold')
  79  |   expect(lines[1]).toContain('SYNTHETIC LABEL 000')
  80  |   expect(lines[1]).toContain('First recorded in 2026')
  81  | })
  82  | 
  83  | for (const width of [320, 580, 1024, 1440]) {
  84  |   test(`catalog activity labels, common scale and exact counts fit at ${width}px`, async ({ page }, info) => {
  85  |     await page.setViewportSize({ width, height: 900 })
  86  |     await mountDashboardHarness(page, { '/api/sales/catalog-review': catalog })
  87  |     await openProducts(page)
  88  |     await expect(page.locator('#caCatalogActivity')).toBeVisible()
  89  |     await expect(page.locator('#caCatalogActivityBars .ca-activity-count')).toHaveText(['0', '10', '0', '50'])
  90  |     const tracks = page.locator('#caCatalogActivityBars .ca-activity-track')
  91  |     const first = (await tracks.first().boundingBox())!
  92  |     for (let i = 1; i < 4; i++) {
  93  |       const track = (await tracks.nth(i).boundingBox())!
  94  |       expect(Math.abs(first.x - track.x)).toBeLessThanOrEqual(1)
  95  |       expect(Math.abs(first.width - track.width)).toBeLessThanOrEqual(1)
  96  |     }
  97  |     const widths = await tracks.locator('i').evaluateAll(bars => bars.map(bar => Number.parseFloat((bar as HTMLElement).style.width)))
  98  |     expect(widths).toEqual([0, 20, 0, 100])
  99  |     await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  100 |     await page.locator('#caCatalog').screenshot({ path: info.outputPath(`catalog-${width}.png`) })
  101 |   })
  102 | }
  103 | 
  104 | test('an unreconciled catalog summary shows unavailable without a chart or download', async ({ page }) => {
  105 |   await mountDashboardHarness(page, { '/api/sales/catalog-review': { ...catalog, summary: { ...catalog.summary, labels: 61 } } })
  106 |   await openProducts(page)
  107 |   await expect(page.locator('#caCatalogStatus')).toContainText('unavailable')
  108 |   await expect(page.locator('#caLabels')).toHaveText('–')
  109 |   await expect(page.locator('#caCatalogActivity')).toBeHidden()
  110 |   await expect(page.locator('#caCatalogActivityBars > li')).toHaveCount(0)
  111 |   await expect(page.locator('#caDownload')).toBeDisabled()
  112 | })
  113 | 
  114 | test('an empty catalog reports zero names and a clear empty state', async ({ page }) => {
  115 |   const empty = { ...catalog, source: { ...catalog.source, total_php: 0 }, rows: [], summary: { labels: 0, by_activity: {}, by_mapping: {} } }
  116 |   await mountDashboardHarness(page, { '/api/sales/catalog-review': empty })
  117 |   await openProducts(page)
  118 |   await expect(page.locator('#caLabels')).toHaveText('0')
  119 |   await expect(page.locator('#caCatalogActivity')).toBeHidden()
  120 |   await expect(page.locator('#caCatalogActivityEmpty')).toBeVisible()
  121 |   await expect(page.locator('#caDownload')).toBeEnabled()
  122 | })
  123 | 
  124 | test('catalog and area panels show an unavailable state with no values and fit a phone', async ({ page }) => {
  125 |   await page.setViewportSize({ width: 390, height: 844 })
  126 |   await mountDashboardHarness(page, {})
  127 |   await openProducts(page)
  128 |   for (const id of ['caAreaProducts', 'caCatalog']) await reveal(page, id)
  129 |   await expect(page.locator('#caAreaStatus')).toContainText('unavailable')
  130 |   await expect(page.locator('#caAreaChart')).toBeHidden()
  131 |   await expect(page.locator('#caAreaControls')).toBeHidden()
  132 |   await expect(page.locator('#caCatalogStatus')).toContainText('unavailable')
  133 |   await expect(page.locator('#caLabels')).toHaveText('–')
  134 |   await expect(page.locator('#caCatalogActivity')).toBeHidden()
  135 |   await expect(page.locator('#caCatalogActivityBars > li')).toHaveCount(0)
  136 |   await expect(page.locator('#caDownload')).toBeDisabled()
  137 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  138 | })
  139 | 
```