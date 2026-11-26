# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ingredient-segments.spec.ts >> Products shows how to plan each active ingredient
- Location: e2e\ingredient-segments.spec.ts:31:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'View planning studies' })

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
        - heading "Product Sales" [active] [level=1] [ref=e100]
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
          - tab "Sales summary" [selected] [ref=e128] [cursor=pointer]
          - tab "Find a product" [ref=e129] [cursor=pointer]
          - tab "Planning studies" [ref=e130] [cursor=pointer]
        - tabpanel "Sales summary" [ref=e131]:
          - generic [ref=e132]:
            - heading "Which products bring in sales?" [level=2] [ref=e133]
            - paragraph [ref=e134]: Start with the totals, then compare products and check items that need review.
          - generic "Sales figures" [ref=e135]:
            - generic [ref=e136]:
              - term [ref=e137]: Net sales
              - definition [ref=e138]: ₱47.04M
              - generic [ref=e139]: Recorded sales after adjustments
            - generic [ref=e140]:
              - term [ref=e141]: Gross margin
              - definition [ref=e142]: Unavailable
              - generic [ref=e143]: A margin needs matching sales and cost figures.
            - generic [ref=e144]:
              - term [ref=e145]: Records with costs
              - definition [ref=e146]: Unavailable
              - generic [ref=e147]: We do not have enough detail to count records with costs.
            - generic [ref=e148]:
              - term [ref=e149]: Recorded product names
              - definition [ref=e150]: "32"
              - generic [ref=e151]: Different recorded names may refer to the same item
          - group [ref=e152]:
            - generic "What these figures mean" [ref=e153] [cursor=pointer]
          - region "Product ranking and ABC concentration" [ref=e154]:
            - generic [ref=e155]:
              - generic [ref=e156]:
                - generic [ref=e157]:
                  - generic [ref=e158]: Top products by sales
                  - generic [ref=e159]: Top 6 products · No negative adjustments among these names
                - generic [ref=e160]: Candidate
                - generic [ref=e161]:
                  - text: Show
                  - combobox "Number of leading products" [ref=e162] [cursor=pointer]:
                    - option "Top 6" [selected]
                    - option "Top 3"
              - paragraph [ref=e164]: FIXTURE PRODUCT 1 leads with ₱2.4M in sales before adjustments.
              - 'img "Top 6 product names: sales before adjustments. Exact values follow the chart." [ref=e166]'
              - group [ref=e167]:
                - generic "Exact amounts and negative adjustments" [ref=e168] [cursor=pointer]
            - region [ref=e169]:
              - heading "How sales are spread" [level=3] [ref=e170]
              - status [ref=e171]: Sales groups · 32 recorded names · Candidate
              - paragraph [ref=e172]:
                - strong [ref=e173]: 21 product names
                - generic [ref=e174]: contribute 80.4% of sales before adjustments.
              - paragraph [ref=e175]: "Top bar: share of sales value. Bottom bar: share of recorded product names. A, B and C group products by sales contribution."
              - img "ABC positive-sales share compared with product-name share" [ref=e177]
              - list [ref=e179]:
                - listitem [ref=e180]:
                  - generic [ref=e182]:
                    - text: A · Largest contributors
                    - generic [ref=e183]: ₱37.8M · 21 names · 65.6% of names
                  - strong [ref=e184]: 80.4%
                - listitem [ref=e185]:
                  - generic [ref=e187]:
                    - text: B · Next contributors
                    - generic [ref=e188]: ₱7.4M · 8 names · 25.0% of names
                  - strong [ref=e189]: 15.8%
                - listitem [ref=e190]:
                  - generic [ref=e192]:
                    - text: C · Remaining contributors
                    - generic [ref=e193]: ₱1.8M · 3 names · 9.4% of names
                  - strong [ref=e194]: 3.8%
              - paragraph [ref=e195]: ₱47M · Sales before adjustments
              - group [ref=e196]:
                - generic "Exact shares and method" [ref=e197] [cursor=pointer]
          - region [ref=e198]:
            - heading "Products to review" [level=3] [ref=e199]
            - paragraph [ref=e200]: Each item shows what to check next. Open View sales evidence to check its figures.
            - list "Products to review" [ref=e201]:
              - listitem [ref=e202]:
                - strong [ref=e203]: FIXTURE PRODUCT 1
                - paragraph [ref=e204]: Confirm the cost and margin evidence
              - listitem [ref=e205]:
                - strong [ref=e206]: FIXTURE PRODUCT 2
                - paragraph [ref=e207]: Confirm the cost and margin evidence
              - listitem [ref=e208]:
                - strong [ref=e209]: FIXTURE PRODUCT 3
                - paragraph [ref=e210]: Confirm the cost and margin evidence
            - button "View sales evidence" [ref=e211] [cursor=pointer]
          - group:
            - option "Largest positive-sales contributors" [selected]
            - option "Recorded sales declines — comparison unavailable" [disabled]
            - option "Negative supported gross profit (0)"
            - option "Margin gaps by unsupported net sales (32)"
        - button "Export selected rows" [ref=e213] [cursor=pointer]
```

# Test source

```ts
  1  | import { test, expect, type Page } from '@playwright/test'
  2  | import { mountDashboardHarness } from './helpers/dashboard-harness'
  3  | 
  4  | // Invented fixture: exercises wiring, wording and layout only.
  5  | const reading = (key: string, label: string, n: number, share: number, err: { low: number; high: number } | null, top: string[]) =>
  6  |   ({ reading: key, label, ingredients: n, value_share_pct: share, past_forecast_error_pct: err, top_ingredients: top })
  7  | const ing = (name: string, pattern: string, large: boolean, r: string, net: number) =>
  8  |   ({ ingredient: name, atc_group: 'J Antiinfectives For Systemic Use', abc: 'A', pattern, large_order_led: large, routine_months: 12, abc_previous: 'A', pattern_previous: pattern, net_php: net, reading: r })
  9  | const payload = {
  10 |   source: { window_current: '2024-10..2026-09', window_classified: '2022-10..2024-09', rules_sha256: 'f'.repeat(64), catalog_version: 'catalog v2 (19-20 Nov 2026)' },
  11 |   coverage: { ingredients: 5, share_of_current_sales_pct: 73.6 },
  12 |   checks: { A_class_stable: { ingredient: 55.7, label: 13, rule: 'r', outcome: 'fail' }, pattern_stable: { ingredient: 79.1, label: 58.6, rule: 'r', outcome: 'pass' },
  13 |     error_order: { ingredient: null, label: null, rule: 'r', outcome: 'fail' } },
  14 |   readings: [reading('forecast', 'Forecast usable: reorder from the forecast', 1, 2.5, { low: 50.4, high: 50.4 }, ['vitamin c']),
  15 |     reading('buffer', 'Forecast rough: reorder with a larger buffer', 1, 20.9, { low: 88.5, high: 88.5 }, ['cefuroxime']),
  16 |     reading('on_demand', 'Forecast unreliable: order on demand and review', 1, 17.3, { low: 114.2, high: 119 }, ['omeprazole']),
  17 |     reading('readiness', 'Large orders lead: plan for readiness, not a forecast', 1, 58.7, null, ['rabies vaccine']),
  18 |     reading('too_few', 'Too few routine sales to classify', 1, 0.6, null, ['bcg vaccine'])],
  19 |   ingredients: [ing('rabies vaccine', 'intermittent', true, 'readiness', 24_925_310), ing('cefuroxime', 'erratic', false, 'buffer', 9_000_000),
  20 |     ing('omeprazole', 'lumpy', false, 'on_demand', 7_000_000)],
  21 |   notes: { basis: 'Basis note.', status: 'Status note.', limits: 'Limits note.' },
  22 | }
  23 | async function openProducts(page: Page) {
  24 |   if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  25 |   await page.locator('[data-dashboard-page="products"]').first().click()
  26 |   // Planning evidence opens the full studies from one action.
> 27 |   await page.getByRole('button', { name: 'View planning studies' }).click()
     |                                                                     ^ Error: locator.click: Test timeout of 30000ms exceeded.
  28 |   await expect(page.locator('#ingredientSegments')).toBeVisible()
  29 | }
  30 | 
  31 | test('Products shows how to plan each active ingredient', async ({ page }) => {
  32 |   await mountDashboardHarness(page, { '/api/sales/ingredient-segments': payload })
  33 |   await openProducts(page)
  34 |   await expect(page.locator('#segFinding')).toHaveText('In Oct 2024–Sep 2026, 59% of medicine sales came from ingredients led by large orders, where a monthly forecast does not help; plan for readiness instead. A point forecast is worth using for only 2.5% of sales.')
  35 |   await expect(page.locator('#segPattern')).toContainText('79%')
  36 |   await expect(page.locator('#segPattern')).toContainText('check passed')
  37 |   await expect(page.locator('#segAbc')).toContainText('check failed, so it is refreshed each period')
  38 |   await expect(page.locator('#segForecast')).toContainText('past error about 50%')
  39 |   await expect(page.locator('#segReadings tbody tr')).toHaveCount(5)
  40 |   await expect(page.locator('#segReadings tbody tr').nth(2)).toContainText('114%–119%')
  41 |   await expect(page.locator('#segReadings tbody tr').nth(3)).toContainText('No point forecast')
  42 |   await expect(page.locator('#segIngredients tbody tr').first()).toContainText('Rabies vaccine')
  43 |   await expect(page.locator('#segIngredients tbody tr').first()).toContainText('Plan for readiness')
  44 |   await expect(page.locator('#segStatus')).toContainText('candidate')
  45 |   await expect(page.locator('#segChart')).toBeVisible()
  46 | })
  47 | 
  48 | test('ingredient segments show an unavailable state with no values and fit a phone', async ({ page }) => {
  49 |   await page.setViewportSize({ width: 390, height: 844 })
  50 |   await mountDashboardHarness(page, {})
  51 |   await openProducts(page)
  52 |   await expect(page.locator('#segStatus')).toContainText('unavailable')
  53 |   await expect(page.locator('#segReadiness')).toHaveText('–')
  54 |   await expect(page.locator('#segReadings tbody tr')).toHaveCount(0)
  55 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  56 | })
  57 | 
  58 | test('populated segments fit a phone without page overflow', async ({ page }) => {
  59 |   await page.setViewportSize({ width: 390, height: 844 })
  60 |   await mountDashboardHarness(page, { '/api/sales/ingredient-segments': payload })
  61 |   await openProducts(page)
  62 |   await expect(page.locator('#segIngredients tbody tr')).toHaveCount(3)
  63 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  64 |   await page.locator('#ingredientSegments').screenshot({ path: test.info().outputPath('segments-390.png') })
  65 | })
  66 | 
```