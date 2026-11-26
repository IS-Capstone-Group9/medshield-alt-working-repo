# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: product-card-guidance.spec.ts >> cost coverage describes record counts even when their sales amounts differ
- Location: e2e\product-card-guidance.spec.ts:31:1

# Error details

```
Error: expect(locator).toHaveText(expected) failed

Locator:  locator('.pp-kpi dd').nth(2)
Expected: "50.00%"
Received: "20.00%"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" with timeout 5000ms
  - waiting for locator('.pp-kpi dd').nth(2)
    3 × locator resolved to <dd class="pp-na" aria-live="polite" title="Unavailable">Unavailable</dd>
      - unexpected value "Unavailable"
    10 × locator resolved to <dd class="" title="20.00%" aria-live="polite">20.00%</dd>
       - unexpected value "20.00%"

```

```yaml
- definition: 20.00%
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
> 39 |   await expect(page.locator('.pp-kpi dd').nth(2)).toHaveText('50.00%')
     |                                                   ^ Error: expect(locator).toHaveText(expected) failed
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
  55 |   await expect(cards.locator('.pp-value')).toHaveText(['60%', 'Suggested product groups', '25.0%', '45%'])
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