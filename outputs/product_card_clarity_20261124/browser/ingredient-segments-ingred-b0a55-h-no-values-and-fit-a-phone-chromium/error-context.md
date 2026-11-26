# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: ingredient-segments.spec.ts >> ingredient segments show an unavailable state with no values and fit a phone
- Location: e2e\ingredient-segments.spec.ts:48:1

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
        - heading "Product Sales" [active] [level=1] [ref=e103]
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
          - tab "Sales summary" [selected] [ref=e131] [cursor=pointer]
          - tab "Find a product" [ref=e132] [cursor=pointer]
          - tab "Planning studies" [ref=e133] [cursor=pointer]
        - tabpanel "Sales summary" [ref=e134]:
          - generic [ref=e135]:
            - heading "Which products bring in sales?" [level=2] [ref=e136]
            - paragraph [ref=e137]: Start with the totals, then compare products and check items that need review.
          - generic "Sales figures" [ref=e138]:
            - generic [ref=e139]:
              - term [ref=e140]: Net sales
              - definition [ref=e141]: ₱47.04M
              - generic [ref=e142]: Recorded sales after adjustments
            - generic [ref=e143]:
              - term [ref=e144]: Gross margin
              - definition [ref=e145]: Unavailable
              - generic [ref=e146]: A margin needs matching sales and cost figures.
            - generic [ref=e147]:
              - term [ref=e148]: Records with costs
              - definition [ref=e149]: Unavailable
              - generic [ref=e150]: We do not have enough detail to count records with costs.
            - generic [ref=e151]:
              - term [ref=e152]: Recorded product names
              - definition [ref=e153]: "32"
              - generic [ref=e154]: Different recorded names may refer to the same item
          - group [ref=e155]:
            - generic "What these figures mean" [ref=e156] [cursor=pointer]
          - region "Product ranking and ABC concentration" [ref=e157]:
            - generic [ref=e158]:
              - generic [ref=e159]:
                - generic [ref=e160]:
                  - generic [ref=e161]: Top products by sales
                  - generic [ref=e162]: Top 6 products · No negative adjustments among these names
                - generic [ref=e163]: Candidate
                - generic [ref=e164]:
                  - text: Show
                  - combobox "Number of leading products" [ref=e165] [cursor=pointer]:
                    - option "Top 6" [selected]
                    - option "Top 3"
              - paragraph [ref=e167]: FIXTURE PRODUCT 1 leads with ₱2.4M in sales before adjustments.
              - list "Top products ranked by positive sales" [ref=e168]:
                - listitem [ref=e169]:
                  - strong [ref=e170]: FIXTURE PRODUCT 1
                  - generic [ref=e171]: Net sales ₱2.4M
                - listitem [ref=e172]:
                  - strong [ref=e173]: FIXTURE PRODUCT 2
                  - generic [ref=e174]: Net sales ₱2.3M
                - listitem [ref=e175]:
                  - strong [ref=e176]: FIXTURE PRODUCT 3
                  - generic [ref=e177]: Net sales ₱2.3M
                - listitem [ref=e178]:
                  - strong [ref=e179]: FIXTURE PRODUCT 4
                  - generic [ref=e180]: Net sales ₱2.2M
                - listitem [ref=e181]:
                  - strong [ref=e182]: FIXTURE PRODUCT 5
                  - generic [ref=e183]: Net sales ₱2.2M
                - listitem [ref=e184]:
                  - strong [ref=e185]: FIXTURE PRODUCT 6
                  - generic [ref=e186]: Net sales ₱2.1M
              - group [ref=e187]:
                - generic "Exact amounts and negative adjustments" [ref=e188] [cursor=pointer]
            - region [ref=e189]:
              - heading "How sales are spread" [level=3] [ref=e190]
              - status [ref=e191]: Sales groups · 32 recorded names · Candidate
              - paragraph [ref=e192]:
                - strong [ref=e193]: 21 product names
                - generic [ref=e194]: contribute 80.4% of sales before adjustments.
              - paragraph [ref=e195]: "Top bar: share of sales value. Bottom bar: share of recorded product names. A, B and C group products by sales contribution."
              - img "ABC positive-sales share compared with product-name share" [ref=e197]
              - list [ref=e199]:
                - listitem [ref=e200]:
                  - generic [ref=e202]:
                    - text: A · Largest contributors
                    - generic [ref=e203]: ₱37.8M · 21 names · 65.6% of names
                  - strong [ref=e204]: 80.4%
                - listitem [ref=e205]:
                  - generic [ref=e207]:
                    - text: B · Next contributors
                    - generic [ref=e208]: ₱7.4M · 8 names · 25.0% of names
                  - strong [ref=e209]: 15.8%
                - listitem [ref=e210]:
                  - generic [ref=e212]:
                    - text: C · Remaining contributors
                    - generic [ref=e213]: ₱1.8M · 3 names · 9.4% of names
                  - strong [ref=e214]: 3.8%
              - paragraph [ref=e215]: ₱47M · Sales before adjustments
              - group [ref=e216]:
                - generic "Exact shares and method" [ref=e217] [cursor=pointer]
          - region [ref=e218]:
            - heading "Products to review" [level=3] [ref=e219]
            - paragraph [ref=e220]: Each item shows what to check next. Open View sales evidence to check its figures.
            - list "Products to review" [ref=e221]:
              - listitem [ref=e222]:
                - strong [ref=e223]: FIXTURE PRODUCT 1
                - paragraph [ref=e224]: Confirm the cost and margin evidence
              - listitem [ref=e225]:
                - strong [ref=e226]: FIXTURE PRODUCT 2
                - paragraph [ref=e227]: Confirm the cost and margin evidence
              - listitem [ref=e228]:
                - strong [ref=e229]: FIXTURE PRODUCT 3
                - paragraph [ref=e230]: Confirm the cost and margin evidence
            - button "View sales evidence" [ref=e231] [cursor=pointer]
          - group:
            - option "Largest positive-sales contributors" [selected]
            - option "Recorded sales declines — comparison unavailable" [disabled]
            - option "Negative supported gross profit (0)"
            - option "Margin gaps by unsupported net sales (32)"
        - text: ₱ ₱ ₱ ₱ ₱
        - button "Export selected rows" [ref=e233] [cursor=pointer]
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