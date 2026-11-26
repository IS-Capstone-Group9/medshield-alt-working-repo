# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: product-card-guidance.spec.ts >> study cards explain their exact headline and open matching evidence at 390px
- Location: e2e\product-card-guidance.spec.ts:51:34

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator: locator('#ppPlanningList li').locator('.pp-value')
Timeout: 5000ms
- Expected  - 1
+ Received  + 1

  Array [
    "60%",
    "Suggested product groups",
-   "25%",
+   "25.0%",
    "45%",
  ]

Call log:
  - Expect "toHaveText" with timeout 5000ms
  - waiting for locator('#ppPlanningList li').locator('.pp-value')
    14 × locator resolved to 4 elements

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
        - heading "Product Sales" [level=1] [ref=e103]
        - generic [ref=e104]: Descriptive product sales · Databricks candidate data
    - generic [ref=e105]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e106]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e107]:
        - generic "Source details" [ref=e108]
    - generic [ref=e109]:
      - generic [ref=e110]:
        - generic [ref=e111]:
          - heading "Product Sales" [level=1] [ref=e112]
          - paragraph [ref=e113]: See which products bring in sales, check their records, and review planning studies.
          - paragraph [ref=e114]: 1 Jan 2017 – 30 Sep 2026 · 2026 data through Sep 2026 · All categories · All product names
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
        - tablist "Product views" [ref=e130]:
          - tab "Sales summary" [ref=e131] [cursor=pointer]
          - tab "Find a product" [ref=e132] [cursor=pointer]
          - tab "Planning studies" [active] [selected] [ref=e133] [cursor=pointer]
        - text: ₱ ₱ ₱ ₱ ₱
        - tabpanel "Planning studies" [ref=e134]:
          - generic [ref=e135]:
            - heading "What can help with planning?" [level=2] [ref=e136]
            - paragraph [ref=e137]: Review historical sales patterns. These studies do not approve stock purchases.
          - region [ref=e138]:
            - heading "Findings from past sales" [level=3] [ref=e139]
            - paragraph [ref=e140]: Studies may cover different dates. Open Study details and evidence for their full results and limits.
            - list [ref=e141]:
              - listitem [ref=e142]:
                - generic [ref=e143]: Do big orders dominate sales?
                - generic [ref=e144]: Share of medicine sales
                - strong [ref=e145]: 60%
                - generic [ref=e146]: Ingredients led by large orders can make monthly sales uneven. Review the full study before choosing a stock buffer.
                - 'button "Read this study: Do big orders dominate sales?" [ref=e147] [cursor=pointer]': Read this study
              - listitem [ref=e148]:
                - generic [ref=e149]: Which products belong together?
                - strong [ref=e150]: Suggested product groups
                - generic [ref=e151]: Uses proposed links between product names. Check the links before treating them as one product family.
                - generic [ref=e152]: Product links need review
                - 'button "Read this study: Which products belong together?" [ref=e153] [cursor=pointer]': Read this study
              - listitem [ref=e154]:
                - generic [ref=e155]: Do new groups keep selling?
                - generic [ref=e156]: Sold in year two
                - strong [ref=e157]: 25.0%
                - generic [ref=e158]: Share of newly recorded product families still selling in year two. First recorded does not mean a product launch.
                - 'button "Read this study: Do new groups keep selling?" [ref=e159] [cursor=pointer]': Read this study
              - listitem [ref=e160]:
                - generic [ref=e161]: How do product groups sell?
                - generic [ref=e162]: Sales from big-order groups
                - strong [ref=e163]: 45%
                - generic [ref=e164]: Describes groups whose sales were led by large orders. These past patterns are not reliable stock rules.
                - 'button "Read this study: How do product groups sell?" [ref=e165] [cursor=pointer]': Read this study
            - paragraph [ref=e166]: Before ordering, check current stock, supplier lead times and expiry dates.
          - group [ref=e167]:
            - generic "Study details and evidence" [ref=e168] [cursor=pointer]
            - option "AX (1)" [selected]
          - group [ref=e169]:
            - generic "How sales grouping was tested" [ref=e170] [cursor=pointer]
        - button "Export selected rows" [ref=e172] [cursor=pointer]
```

# Test source

```ts
  1  | import {test, expect, type Page} from '@playwright/test'
  2  | import {mountDashboardHarness} from './helpers/dashboard-harness'
  3  | 
  4  | // Invented studies: check the real renderers, denominators and links, not live acceptance.
  5  | const retention = {families: 100, year2_known: 100, survival_y2_pct: 25, survival_y3_pct: 10, value_retention_y2_pct: 20, one_month_pct: 40}
  6  | const check = {ingredient: 60, label: 40, rule: 'synthetic', outcome: 'fail'}
  7  | const responses = {
  8  |   '/api/sales/ingredient-segments': {
  9  |     source: {window_current: '2024-10..2026-09', window_classified: '2022-10..2024-09', rules_sha256: 'a'.repeat(64), catalog_version: 'Synthetic'},
  10 |     coverage: {ingredients: 2, share_of_current_sales_pct: 80}, checks: {A_class_stable: check, pattern_stable: check, error_order: check},
  11 |     readings: [{reading: 'readiness', label: 'Synthetic large-order study', ingredients: 2, value_share_pct: 60, past_forecast_error_pct: null, top_ingredients: []}],
  12 |     ingredients: [], notes: {basis: 'Synthetic basis', status: 'Candidate only', limits: 'No purchase approval'},
  13 |   },
  14 |   '/api/sales/family-abc-xyz': {year: 2026, families: [{family: 'SYNTHETIC FAMILY', abc_xyz: 'AX', net_php: 100, share_pct: 100, months_with_sales: 12, cv: 0.2, handling: 'Review only'}],
  15 |     grid: {AX: {families: 1, share_pct: 100}}, mapping: {sha256: 'a'.repeat(64), review_status: 'candidate'}},
  16 |   '/api/sales/diagnostic-breakdowns': {source: {dataset_id: 'synthetic-study', fact_version: 0, total_php: 1000}, survival: {
  17 |     all: retention, by_cohort: [{cohort: 2024, ...retention}], early_repeat_signal: {consistent: false, yes: retention, no: retention}, large_order_start: {yes: retention, no: retention},
  18 |   }},
  19 |   '/api/sales/demand-profile': {source: {dataset_id: 'synthetic-study', fact_version: 0, category_mapping_scope: 'Synthetic'},
  20 |     windows: {current: ['2024-10', '2026-09'], earlier: ['2022-10', '2024-09']}, profile: [], current_sales_by_class_pct: {LARGE_ORDER: 45, STEADY: 5},
  21 |     check: {categories: 10, forecast_order_holds: false, same_class: 4, stability_pct: 40, usable_planning_guide: false, by_earlier_class: {}}, registered: {seasonal_categories: '0 of 10', disease_links: '0 of 10'}},
  22 | }
  23 | async function open(page: Page, width: number, studies = false) {
  24 |   await page.setViewportSize({width, height: 950})
  25 |   await mountDashboardHarness(page, studies ? responses : {})
  26 |   if (width <= 1024) await page.getByRole('button', {name: 'Open navigation', exact: true}).click()
  27 |   await page.locator('[data-dashboard-page="products"]').click()
  28 |   await expect(page.locator('.pp-kpi dd').first()).toContainText('₱')
  29 | }
  30 | 
  31 | test('cost coverage describes record counts even when their sales amounts differ', async ({page}) => {
  32 |   await open(page, 1440)
  33 |   await page.evaluate(() => (window as any).setSalesSectorsData({source: {file: 'Synthetic count control', excluded: {}}, rows: [
  34 |     {product: 'SMALL SALE WITH COST', period: '2026-02', revenue: 100, positive_sales: 100, returns_value: 0, income: 20, margin_revenue_basis: 100, row_count: 1, evidence: 'actual'},
  35 |     {product: 'LARGE SALE WITHOUT COST', period: '2026-02', revenue: 900, positive_sales: 900, returns_value: 0, income: null, margin_revenue_basis: null, row_count: 1, evidence: 'actual'},
  36 |   ]}))
  37 |   // One of two records supports margin: 50%, although it accounts for only 10% of pesos.
  38 |   await expect(page.locator('.pp-kpi').nth(2).locator('dt')).toHaveText('Records with costs')
  39 |   await expect(page.locator('.pp-kpi dd').nth(2)).toHaveText('50.00%')
  40 |   await expect(page.locator('.pp-kpi dd').nth(1)).toHaveText('20.00%')
  41 |   const guide = page.locator('#productReadingGuide')
  42 |   await expect(guide).not.toHaveAttribute('open', '')
  43 |   expect(await guide.evaluate(el => Boolean(el.compareDocumentPosition(document.querySelector('#productAnalyticalLayout')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true)
  44 |   await guide.locator('summary').press('Enter')
  45 |   await expect(guide).toContainText('60 of every 100 records')
  46 |   await expect(guide).toContainText('₱20 left from each ₱100')
  47 |   await expect(page.locator('#productGroupHelp')).toBeVisible()
  48 |   await expect(page.locator('#ppReviewList li').first().locator('p')).toBeVisible()
  49 | })
  50 | 
  51 | for (const width of [390, 1440]) test(`study cards explain their exact headline and open matching evidence at ${width}px`, async ({page}, info) => {
  52 |   await open(page, width, true)
  53 |   await page.getByRole('tab', {name: 'Planning studies', exact: true}).click()
  54 |   const cards = page.locator('#ppPlanningList li')
> 55 |   await expect(cards.locator('.pp-value')).toHaveText(['60%', 'Suggested product groups', '25%', '45%'])
     |                                            ^ Error: expect(locator).toHaveText(expected) failed
  56 |   await expect(cards.nth(0).locator('.pp-metric')).toHaveText('Share of medicine sales')
  57 |   await expect(cards.nth(0).locator('.pp-note-text')).toContainText('large orders')
  58 |   await expect(cards.nth(1)).toContainText('Product links need review')
  59 |   await expect(cards.nth(2)).toContainText('First recorded does not mean a product launch')
  60 |   await expect(cards.nth(3)).toContainText('not reliable stock rules')
  61 |   await expect(page.locator('#ppStudyEvidence')).not.toHaveAttribute('open', '')
  62 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  63 |   await page.locator('#page-products').screenshot({path: info.outputPath(`product-studies-${width}.png`)})
  64 |   for (const [index, target] of ['#ingredientSegments', '#familyAbc', '#dxSurvival', '#dpProfile'].entries()) {
  65 |     await cards.nth(index).getByRole('button', {name: /Read this study/}).press('Enter')
  66 |     await expect(page.locator(target)).toBeVisible()
  67 |     await expect(page.locator(target)).toBeFocused()
  68 |     await page.locator('#ppStudyEvidence > summary').press('Enter')
  69 |     await expect(page.locator('#ppStudyEvidence')).not.toHaveAttribute('open', '')
  70 |   }
  71 | })
  72 | 
```