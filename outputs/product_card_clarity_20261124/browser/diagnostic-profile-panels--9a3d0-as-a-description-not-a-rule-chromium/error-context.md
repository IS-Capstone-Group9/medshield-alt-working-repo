# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: diagnostic-profile-panels.spec.ts >> Products shows survival and the product-group profile as a description, not a rule
- Location: e2e\diagnostic-profile-panels.spec.ts:96:1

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
  1   | import { test, expect, type Page } from '@playwright/test'
  2   | import { mountDashboardHarness } from './helpers/dashboard-harness'
  3   | import { signInToReadyDashboard } from './helpers/dashboard'
  4   | 
  5   | // Invented fixtures: they exercise wiring, wording and layout only, never warehouse or model acceptance.
  6   | const survival = (y2: number | null, keep: number | null) => ({ families: 300, year2_known: y2 === null ? 0 : 246, survival_y2_pct: y2, survival_y3_pct: y2 === null ? null : 16,
  7   |   value_retention_y2_pct: keep, one_month_pct: y2 === null ? null : 52.5 })
  8   | const breakdowns = {
  9   |   source: { dataset_id: 'synthetic-breakdowns-fixture', fact_version: 0, total_php: 1_000_000 },
  10  |   margin: {
  11  |     coverage: [{ year: 2019, cost_coverage_pct: 60 }, { year: 2025, cost_coverage_pct: 90 }],
  12  |     headline: { from: 2019, to: 2025, margin0_pct: 70, margin1_pct: 50, change_pts: -20, mix_pts: -15, rate_pts: -5,
  13  |       biggest_drags: [{ family: 'SYNTHETIC FAMILY WITH A LONG NAME FOR RESPONSIVE TABLE REVIEW', share0: 9, share1: 2, margin0: 80, margin1: 30, mix: -4, rate: -3 }] },
  14  |     year_on_year: [{ from: 2024, to: 2025, change_pts: -7, mix_pts: -4, rate_pts: -3 }],
  15  |   },
  16  |   bridge: [
  17  |     { from: 2017, to: 2018, matched_months: 5, change_php: 1e6, large_orders_php: 1e6, continuing_families_php: 0, new_families_php: 0, lost_families_php: 0 },
  18  |     { from: 2024, to: 2025, matched_months: 12, change_php: 60e6, large_orders_php: 36e6, continuing_families_php: 8e6, new_families_php: 21e6, lost_families_php: -5e6 },
  19  |   ],
  20  |   unusual: { months_scored: 101, routine: [], total: [
  21  |     { period: '2017-12', flag: 'LOW', value_php: 3900, usual_php: 2_400_000, cause: 'BROAD', top_families: [] },
  22  |     { period: '2025-09', flag: 'HIGH', value_php: 16e6, usual_php: 3.5e6, cause: 'LARGE ORDERS', top_families: [{ family: 'SYNTHETIC A', deviation: 1e6, new: true }] },
  23  |   ] },
  24  |   survival: { by_cohort: [{ cohort: 2020, ...survival(34, 53) }, { cohort: 2025, ...survival(null, null) }], all: survival(23.4, 27),
  25  |     early_repeat_signal: { consistent: true, yes: survival(52, 43), no: survival(19, 20) }, large_order_start: { yes: survival(25, 9), no: survival(23, 49) } },
  26  |   large_orders: {
  27  |     by_year: [{ year: 2025, months_recorded: 12, months_with_large: 11, documents: 49, large_php: 43e6, share_pct: 49 }, { year: 2026, months_recorded: 9, months_with_large: 9, documents: 74, large_php: 84e6, share_pct: 60 }],
  28  |     size: { p50: 800_000, p90: 1_500_000, max: 4_800_000, month_p10: 800_000, month_p50: 3_000_000, month_p90: 9_000_000 },
  29  |     calendar_timing_registered: { p_value: 0.134 },
  30  |     chance: { next_month_pct: 67, usable: true, holdout: { brier: 0.216, mean_predicted_pct: 61, observed_pct: 70 } },
  31  |     range: { development_coverage_pct: 83, holdout_coverage_pct: 73, misses_above: 15, next_month_low_php: 0, next_month_high_php: 14_000_000 },
  32  |     tradeoff: { selected_usable: false, options: [12, 24].flatMap(window_months => [50, 75, 90, 100].map(percentile => ({ window_months, percentile, next_month_php: 1e6 * percentile / 10,
  33  |       holdout: { coverage_pct: percentile - 20, mean_reserve_php: 5e6, mean_unused_php: 2e6, mean_shortfall_php: 1e6 } }))) },
  34  |   },
  35  |   day20: { evaluation: { estimate: { cases: 33, wape_pct: 28.8, bias_pct: -2.3 }, reference: { wape_pct: 41.8, bias_pct: -24 } },
  36  |     recent: [{ period: '2026-09', month_to_day20_php: 19e6, estimate_php: 25e6, reference_mean6_php: 20e6, actual_php: 26e6 }] },
  37  | }
  38  | const year = (y: number, median: number, big: number) => ({ year: y, net_php: 1e7,
  39  |   order_size: { documents: 1000, mean_php: median * 3, median_php: median, band_share_pct: { 'under ₱10K': 10, '₱10K–100K': 20, '₱100K–500K': 70 - big, '₱500K and over': big } },
  40  |   channel_share_pct: { GOVERNMENT: 60, HOSPITAL: 30, 'OTHER LABELS': 10 }, category: [{ category: 'medicine', share_pct: 80, margin_pct: 55 }, { category: 'medical_supply', share_pct: 20, margin_pct: null }],
  41  |   portfolio: y === 2025 ? null : { continuing: 300, new: 700, lost: 400, new_net_share_pct: 55, lost_prior_net_share_pct: 20 },
  42  |   concentration: { families: 1000, top10_share_pct: 42, hhi: 500 }, returns: { negative_lines: 2, share_of_positive_pct: 0.1 }, discount_rate_pct: 0.2,
  43  |   timing: { months: 9, median_by_day10_pct: 30, median_by_day20_pct: 74 } })
  44  | const descriptive = { source: { dataset_id: 'synthetic-descriptive-fixture', fact_version: 0, total_php: 2e7 }, channel_labels: ['GOVERNMENT', 'HOSPITAL', 'OTHER LABELS'], latest_year_months: 9,
  45  |   years: [year(2025, 12_000, 49), year(2026, 15_000, 60)], notes: { channel: 'Synthetic label note.', margin: 'Synthetic margin note.' } }
  46  | const group = (category: string, planning_class: string, plan: string, mixed = false) => ({ category, share_all_sales_pct: 10, current_net_php: 5e6, large_share_pct: planning_class === 'LARGE_ORDER' ? 62 : 30,
  47  |   routine_cv: 0.6, active_months: 24, planning_class, mixed, plan, new_product_share_pct: 28, routine_wape_current_pct: 54 })
  48  | const profile = { source: { dataset_id: 'synthetic-profile-fixture', fact_version: 0, category_mapping_scope: 'synthetic scope' }, windows: { current: ['2024-10', '2026-09'], earlier: ['2022-10', '2024-09'] },
  49  |   profile: [group('ANTIBACTERIAL', 'LARGE_ORDER', 'Plan for readiness; do not forecast'), group('VITAMINS_MINERALS', 'STEADY', 'Reorder from the 6-month average', true)],
  50  |   current_sales_by_class_pct: { LARGE_ORDER: 50, STEADY: 2.3 },
  51  |   check: { categories: 13, forecast_order_holds: true, same_class: 7, stability_pct: 53.8, usable_planning_guide: false,
  52  |     by_earlier_class: { STEADY: { categories: 1, median_wape_pct: 26 }, UNEVEN: { categories: 5, median_wape_pct: 54 }, ERRATIC: { categories: 5, median_wape_pct: 93 }, LARGE_ORDER: { categories: 2, median_wape_pct: 80 } } },
  53  |   registered: { seasonal_categories: '0 of 19', disease_links: '0 of 64' } }
  54  | const responses = () => ({ '/api/sales/diagnostic-breakdowns': breakdowns, '/api/sales/descriptive-extensions': descriptive, '/api/sales/demand-profile': profile })
  55  | 
  56  | async function openPage(page: Page, id: string) {
  57  |   if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  58  |   await page.locator(`[data-dashboard-page="${id}"]`).click()
  59  | }
  60  | /** Page layout may tuck a supporting section into a closed "<id>Context" disclosure; open it the way a keyboard user would. */
  61  | async function reveal(page: Page, id: string) {
  62  |   const context = page.locator(`#${id}Context`)
  63  |   if (await context.count() && await context.getAttribute('open') === null) await context.locator('> summary').press('Enter')
  64  |   await expect(page.locator('#' + id)).toBeVisible()
  65  | }
  66  | const fits = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  67  | 
  68  | test('Sales Diagnostics shows the breakdowns and the yearly structure, and other pages wait their turn', async ({ page }) => {
  69  |   await mountDashboardHarness(page, responses())
  70  |   await openPage(page, 'revenue')
  71  |   await expect(page.locator('#dxDiagnostics')).toBeHidden()
  72  |   await expect(page.locator('#dpStructure')).toBeHidden()
  73  |   await page.locator('#salesBreakdownDetails > summary').press('Enter')
  74  |   for (const id of ['dxDiagnostics', 'dpStructure']) await reveal(page, id)
  75  |   await expect(page.locator('#dxMargin')).toHaveText('70% → 50%')
  76  |   await expect(page.locator('#dxMix')).toHaveText('−15.0 pts')
  77  |   await expect(page.locator('#dxUnusualCount')).toHaveText('2 of 101')
  78  |   await expect(page.locator('#dxGrowth')).toHaveText('+₱60.0M (2024→2025)')
  79  |   await expect(page.locator('#dxFromLarge')).toHaveText('+₱36.0M')
  80  |   await expect(page.locator('#dxDiagnosticsFinding')).toContainText('Sales grew ₱60.0M from 2024 to 2025, mostly from big orders and new products.')
  81  |   await expect(page.locator('#dxMarginNote')).toContainText('60.0% of 2019 sales against 90.0% of 2025')
  82  |   // Year pairs with fewer than nine matched months are not shown.
  83  |   await expect(page.locator('#dxBridge tbody tr')).toHaveCount(1)
  84  |   await expect(page.locator('#dxBridge tbody tr')).toContainText('+₱36.0M')
  85  |   await expect(page.locator('#dxUnusual tbody tr').first()).toContainText('Large orders')
  86  |   await expect(page.locator('#dxUnusual tbody tr').last()).toContainText('Data gap')
  87  |   await expect(page.locator('#dxDiagnosticsStatus')).toContainText('Live data')
  88  |   await expect(page.locator('#dpMedian')).toHaveText('₱12,000 → ₱15,000')
  89  |   await expect(page.locator('#dpLarge')).toHaveText('49% → 60%')
  90  |   await expect(page.locator('#dpOrders tbody tr')).toHaveCount(2)
  91  |   await expect(page.locator('#dpStructureStatus')).toContainText('2026: 9 months')
  92  |   await expect(page.locator('#dxSurvivalStatus')).toHaveText('Open Products to load survival.')
  93  |   await expect(page.locator('#dpProfileStatus')).toHaveText('Open Products to load the profile.')
  94  | })
  95  | 
  96  | test('Products shows survival and the product-group profile as a description, not a rule', async ({ page }) => {
  97  |   await mountDashboardHarness(page, responses())
  98  |   await openPage(page, 'products')
  99  |   // Planning evidence opens the full studies from one action.
> 100 |   await page.getByRole('button', { name: 'View planning studies' }).click()
      |                                                                     ^ Error: locator.click: Test timeout of 30000ms exceeded.
  101 |   await expect(page.locator('#familyAbc')).toBeVisible()
  102 |   // The Products page removes the reference markup's sample tables when it opens; gateway panels must survive that.
  103 |   for (const id of ['familyAbc', 'dxSurvival', 'dpProfile']) await reveal(page, id)
  104 |   await expect(page.locator('#dxSurvY2')).toHaveText('23.4%')
  105 |   await expect(page.locator('#dxSurvSignal')).toHaveText('52.0% vs 19.0%')
  106 |   await expect(page.locator('#dxCohorts tbody tr').last()).toContainText('Not yet known')
  107 |   await expect(page.locator('#dpClassLarge')).toHaveText('50%')
  108 |   await expect(page.locator('#dpStability')).toHaveText('7 of 13')
  109 |   await expect(page.locator('#dpTests')).toHaveText('0 of 19 · 0 of 64')
  110 |   await expect(page.locator('#dpProfileNote')).toContainText('not a rule')
  111 |   await expect(page.locator('#dpProfileTable tbody tr').first()).toContainText('Antibacterials')
  112 |   await expect(page.locator('#dpProfileTable tbody tr').last()).toContainText('also keep ready for large orders')
  113 |   await expect(page.locator('#dpProfileStatus')).toContainText('top 200 product families')
  114 |   await expect(page.locator('#dpProfile')).toContainText('Nothing here authorizes a purchase')
  115 | })
  116 | 
  117 | test('Forecast shows readiness as a trade-off with no recommended amount and fits a phone', async ({ page }) => {
  118 |   await mountDashboardHarness(page, responses())
  119 |   await openPage(page, 'forecast')
  120 |   await page.setViewportSize({ width: 390, height: 844 })
  121 |   await reveal(page, 'dxReadiness')
  122 |   await expect(page.locator('#dxChance')).toHaveText('67%')
  123 |   await expect(page.locator('#dxDay20')).toHaveText('28.8% vs 41.8%')
  124 |   await expect(page.locator('#dxReadiness')).toContainText('No rule is recommended')
  125 |   await expect(page.locator('#dxTradeoff tbody tr')).toHaveCount(8)
  126 |   await expect(page.locator('#dxTradeoff tbody tr').nth(3)).toContainText('Highest of last 12 months')
  127 |   await expect(page.locator('#dxDay20Table')).toBeHidden()
  128 |   // Tables sit in the card's closed Details disclosure (summary-first rule); the day-20 table has its own toggle inside it.
  129 |   await page.locator('#dxReadinessDetails > summary').press('Enter')
  130 |   await page.locator('#dxReadinessDetails details', { hasText: 'Day-20 estimate of the month' }).locator('> summary').press('Enter')
  131 |   await expect(page.locator('#dxDay20Table tbody tr')).toHaveCount(1)
  132 |   const region = page.getByRole('region', { name: 'Readiness options and their past coverage', exact: true })
  133 |   await region.focus()
  134 |   await expect(region).toBeFocused()
  135 |   await fits(page)
  136 | })
  137 | 
  138 | test('a failed source shows the unavailable state with no values, then recovers on reopening', async ({ page }) => {
  139 |   await mountDashboardHarness(page, { '/api/sales/descriptive-extensions': descriptive })
  140 |   await openPage(page, 'revenue')
  141 |   await expect(page.locator('#dxDiagnosticsStatus')).toHaveText('Breakdowns unavailable. Reopen Sales Diagnostics to retry; no substitute values were used.')
  142 |   await expect(page.locator('#dxMargin')).toHaveText('Unavailable')
  143 |   await expect(page.locator('#dxBridge tbody tr')).toHaveCount(0)
  144 |   // The yearly structure has its own source and is unaffected.
  145 |   await expect(page.locator('#dpStructureStatus')).toContainText('Live data')
  146 |   await page.route('http://fixture.gateway/api/sales/diagnostic-breakdowns', route => route.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: JSON.stringify(breakdowns) }))
  147 |   await openPage(page, 'revenue')
  148 |   await expect(page.locator('#dxMargin')).toHaveText('70% → 50%')
  149 |   await openPage(page, 'products')
  150 |   await expect(page.locator('#dpProfileStatus')).toHaveText('Demand profile unavailable. Reopen the page to retry; no substitute values were used.')
  151 |   await expect(page.locator('#dpProfileTable tbody tr')).toHaveCount(0)
  152 | })
  153 | 
  154 | test('signed-in dashboard loads all five sections from the live gateway', async ({ page }) => {
  155 |   test.skip(!process.env.MEDSHIELD_E2E_USERNAME || !process.env.MEDSHIELD_E2E_PASSWORD, 'Needs MEDSHIELD_E2E_USERNAME and MEDSHIELD_E2E_PASSWORD and the gateway and frontend running')
  156 |   test.setTimeout(240000)
  157 |   await signInToReadyDashboard(page)
  158 |   for (const [nav, statuses, sections] of [
  159 |     ['revenue', ['#dxDiagnosticsStatus', '#dpStructureStatus'], ['#dxDiagnostics', '#dpStructure']],
  160 |     ['products', ['#dxSurvivalStatus', '#dpProfileStatus'], ['#dxSurvival', '#dpProfile']],
  161 |     ['forecast', ['#dxReadinessStatus'], ['#dxReadiness']],
  162 |   ] as const) {
  163 |     await openPage(page, nav)
  164 |     if (nav === 'products') await page.locator('#productPatternsDetails > summary').press('Enter')
  165 |     if (nav === 'revenue') await page.locator('#salesBreakdownDetails > summary').press('Enter')
  166 |     for (const section of sections) await reveal(page, section.slice(1))
  167 |     for (const status of statuses) await expect(page.locator(status)).toContainText('Live data', { timeout: 120000 })
  168 |     for (const section of sections) {
  169 |       await expect(page.locator(`${section} dd`, { hasText: 'Unavailable' })).toHaveCount(0)
  170 |       expect(await page.locator(`${section} table tbody tr`).count()).toBeGreaterThan(0)
  171 |     }
  172 |   }
  173 |   // Recorded net is the reconciled itemized total for the pinned release.
  174 |   await expect(page.locator('#dxReadinessStatus')).toContainText('Live data')
  175 | })
  176 | 
```