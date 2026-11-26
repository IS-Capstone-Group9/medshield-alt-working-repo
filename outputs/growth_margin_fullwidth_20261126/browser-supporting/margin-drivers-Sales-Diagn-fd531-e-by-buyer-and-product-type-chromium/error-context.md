# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: margin-drivers.spec.ts >> Sales Diagnostics explains margin change by buyer and product type
- Location: e2e\margin-drivers.spec.ts:34:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.press: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByText('View detail tables', { exact: true })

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
        - heading "Sales Diagnostics" [level=1] [ref=e100]
        - generic [ref=e101]: Revenue, growth, and margin trends
    - generic [ref=e102]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e103]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e104]:
        - generic "Source details" [ref=e105]
    - generic [ref=e106]:
      - generic [ref=e107]:
        - generic [ref=e108]:
          - heading "Growth & margin" [level=2] [ref=e109]
          - paragraph [ref=e110]: 1 Jan 2017 – 30 Sep 2026
        - generic [ref=e111]:
          - paragraph [ref=e112]: Approval pending
          - button "Filters" [ref=e113] [cursor=pointer]
          - region [ref=e118]:
            - generic [ref=e119]:
              - generic [ref=e120]:
                - paragraph [ref=e121]: Sales and profit
                - heading "When did sales go up or down?" [level=2] [ref=e122]
              - group [ref=e124]:
                - generic "Exports" [ref=e125] [cursor=pointer]
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
      - generic [ref=e127]:
        - tablist "Sales analytical outputs" [ref=e128]:
          - tab "Sales trend" [ref=e129] [cursor=pointer]
          - tab "Growth & margin" [selected] [ref=e130] [cursor=pointer]
          - tab "Seasonality" [ref=e131] [cursor=pointer]
          - tab "Disease & weather" [ref=e132] [cursor=pointer]
          - tab "Investigate changes" [ref=e133] [cursor=pointer]
          - tab "Territory baseline" [ref=e134] [cursor=pointer]
        - text: ▸
        - tabpanel "Growth & margin" [ref=e135]:
          - region "Latest sales comparison and gross margin" [ref=e136]:
            - generic [ref=e137]:
              - generic [ref=e138]:
                - heading "Latest sales comparison" [level=2] [ref=e139]
                - paragraph [ref=e140]: Jan 2026–Sep 2026 vs Jan 2025–Sep 2025 · 9 matched months
              - generic [ref=e141]:
                - generic [ref=e142]: View
                - group "Growth interval" [ref=e143]:
                  - button "Yearly" [pressed] [ref=e144] [cursor=pointer]
                  - button "Monthly" [ref=e145] [cursor=pointer]
            - generic [ref=e146]:
              - generic [ref=e147]:
                - heading "Net sales" [level=3] [ref=e148]
                - strong [ref=e149]: ₱105.21M
                - paragraph [ref=e150]: Recorded sales in the matching periods
              - generic [ref=e151]:
                - heading "Sales growth" [level=3] [ref=e152]
                - strong [ref=e153]: +8.8%
                - paragraph [ref=e154]: +₱8.53M in sales
                - paragraph [ref=e155]: Compared with the same periods last year
              - generic [ref=e156]:
                - heading "Gross margin" [level=3] [ref=e157]
                - strong [ref=e158]: 52.0%
                - paragraph [ref=e159]: About ₱52 left from each ₱100 of sales
                - paragraph [ref=e160]: 2026 YTD · 9 recorded months
                - generic [ref=e161]: Sales with usable cost records. Before operating expenses.
          - generic [ref=e163]:
            - generic [ref=e164]:
              - generic [ref=e165]:
                - generic [ref=e166]: Are sales growing?
                - generic [ref=e167]: Change from the same recorded months last year · 9/10 comparisons available
              - button "Export Growth CSV" [ref=e168]
            - img "Mixed chart showing year-over-year net sales revenue growth percentage and annual net sales revenue in Philippine pesos." [ref=e170]
            - paragraph [ref=e171]: 2026 YTD · through Sep
            - group [ref=e172]:
              - generic "Details" [ref=e173] [cursor=pointer]
          - generic [ref=e175]:
            - generic [ref=e177]:
              - generic [ref=e178]: What is left after product costs?
              - generic [ref=e179]: Gross margin (%) · All selected recorded months with usable cost data · Before operating expenses · 10/10 periods available.
            - img "Line chart showing gross margin over time; exact values are available in Details" [ref=e181]
            - group [ref=e182]:
              - generic "Details" [ref=e183] [cursor=pointer]
          - group [ref=e184]:
            - generic "What changed in margins?" [active] [ref=e185] [cursor=pointer]
            - region [ref=e186]:
              - heading "Gross margin drivers" [level=2] [ref=e187]
              - status [ref=e188]: "Itemized sales with usable recorded costs · 2024–2025 (2025: 9 months)"
              - paragraph [ref=e189]: "Margin fell from 60% to 45%. Biggest drops: 2025 (Government margins fell)."
              - generic [ref=e190]:
                - generic [ref=e191]:
                  - term [ref=e192]: Margin, then → now
                  - definition [ref=e193]: 60% → 45%
                - generic [ref=e194]:
                  - term [ref=e195]: Biggest drop
                  - definition [ref=e196]: "-15 pts (2025)"
                - generic [ref=e197]:
                  - term [ref=e198]: Main reason
                  - definition [ref=e199]: Government margins fell
                - generic [ref=e200]:
                  - term [ref=e201]: Low-margin best sellers
                  - definition [ref=e202]: "1"
              - 'img "Yearly change in margin: from buyer shifts and from margin changes within buyers" [ref=e204]'
              - group [ref=e205]:
                - generic "Details" [ref=e206] [cursor=pointer]
                - option "2024 → 2025" [selected]
                - option "Buyer label" [selected]
                - option "Product type"
          - group [ref=e207]:
            - generic "Where did sales growth come from?" [ref=e208] [cursor=pointer]
          - group [ref=e209]:
            - generic "Definitions, exact values & source notes" [ref=e210] [cursor=pointer]
```

# Test source

```ts
  1  | import { test, expect, type Page } from '@playwright/test'
  2  | import { mountDashboardHarness } from './helpers/dashboard-harness'
  3  | 
  4  | // Invented fixture: exercises wiring, wording and layout only, never warehouse acceptance.
  5  | const split = (mix: number, rate: number, segments: unknown[]) => ({ mix_pts: mix, rate_pts: rate, segments })
  6  | const drivers = {
  7  |   source: { dataset_id: 'synthetic-margin-fixture', fact_version: 0 }, latest_year: 2025, latest_year_months: 9,
  8  |   years: [
  9  |     { year: 2024, months: 12, net_php: 1_000_000, gross_margin_php: 600_000, margin_pct: 60, margin_coverage_pct: 95, change: null },
  10 |     { year: 2025, months: 9, net_php: 2_000_000, gross_margin_php: 900_000, margin_pct: 45, margin_coverage_pct: 90, change: { from_year: 2024, change_pts: -15,
  11 |       by_buyer: split(-3, -12, [{ segment: 'GOVERNMENT', share_before_pct: 50, share_after_pct: 60, margin_before_pct: 70, margin_after_pct: 50, mix_pts: 7, rate_pts: -12 },
  12 |         { segment: 'QUEZON', share_before_pct: 50, share_after_pct: 40, margin_before_pct: 50, margin_after_pct: 50, mix_pts: -10, rate_pts: 0 }]),
  13 |       by_category: split(-1, -14, [{ segment: 'medical_supply', share_before_pct: 20, share_after_pct: 20, margin_before_pct: 60, margin_after_pct: 30, mix_pts: -1, rate_pts: -14 }]) } },
  14 |   ],
  15 |   products: { year: 2025, compared_with: 2024, company_margin_pct: 45,
  16 |     top: [{ product: 'SYNTHETIC PRODUCT WITH A LONG SOURCE LABEL FOR RESPONSIVE REVIEW', net_php: 500_000, margin_pct: 20, prior_net_php: null, prior_margin_pct: null }],
  17 |     low_margin: [{ product: 'SYNTHETIC PRODUCT WITH A LONG SOURCE LABEL FOR RESPONSIVE REVIEW', net_php: 500_000, margin_pct: 20, prior_net_php: null, prior_margin_pct: null }] },
  18 |   regularity: { from: '2024-01', to: '2025-09', buyers: [{ buyer: 'GOVERNMENT', share_pct: 60, active_months: 21, months: 21, total_orders: 300, median_orders_per_active_month: 14, monthly_sales_cv: 0.8, pattern: 'Regular' }] },
  19 |   notes: { margin: 'Margin note.', split: 'Split note.', labels: 'Labels note.', regularity: 'Regularity note.' },
  20 | }
  21 | 
  22 | async function openRevenue(page: Page) {
  23 |   if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  24 |   await page.locator('[data-dashboard-page="revenue"]').click()
  25 | }
  26 | async function openGrowth(page: Page) {
  27 |   await expect(page.locator('#mdMarginDrivers')).toBeHidden()
  28 |   await page.getByRole('tab', { name: 'Growth & margin', exact: true }).click()
  29 |   await expect(page.locator('#growthMarginMore')).not.toHaveAttribute('open')
  30 |   await page.locator('#growthMarginMore > summary').press('Enter')
  31 |   await expect(page.locator('#mdMarginDrivers')).toBeVisible()
  32 | }
  33 | 
  34 | test('Sales Diagnostics explains margin change by buyer and product type', async ({ page }) => {
  35 |   await mountDashboardHarness(page, { '/api/sales/margin-drivers': drivers })
  36 |   await openRevenue(page); await openGrowth(page)
  37 |   await expect(page.locator('#mdRange')).toHaveText('60% → 45%')
  38 |   await expect(page.locator('#mdDrop')).toHaveText('-15 pts (2025)')
  39 |   await expect(page.locator('#mdCause')).toHaveText('Government margins fell')
  40 |   await expect(page.locator('#mdFinding')).toHaveText('Margin fell from 60% to 45%. Biggest drops: 2025 (Government margins fell).')
  41 |   await expect(page.locator('#mdChart')).toBeVisible()
  42 |   const chart = await page.locator('#mdChart').evaluate(canvas => {
  43 |     const chart = (window as any).Chart.getChart(canvas)
  44 |     return {
  45 |       labels: chart.data.labels,
  46 |       series: chart.data.datasets.map((dataset: { label: string; backgroundColor: string }) => [dataset.label, dataset.backgroundColor]),
  47 |       axes: [chart.options.scales.x.title.text, chart.options.scales.y.title.text],
  48 |       partial: chart.config.plugins.some((plugin: { id: string }) => plugin.id === 'salesPartialYear'),
  49 |     }
  50 |   })
  51 |   expect(chart).toEqual({
  52 |     labels: ['2025 YTD'],
  53 |     series: [['Buyer mix', '#21827D'], ['Within-buyer margin', '#263F7C']],
  54 |     axes: ['Year', 'Margin change (pts)'],
  55 |     partial: true,
  56 |   })
  57 |   await expect(page.locator('#mdSegments')).toBeHidden()  // tables sit in the closed Details disclosure
> 58 |   await page.getByText('View detail tables', { exact: true }).press('Enter')
     |                                                               ^ Error: locator.press: Test timeout of 30000ms exceeded.
  59 |   await expect(page.locator('#mdSegments tbody tr')).toHaveCount(3)
  60 |   await expect(page.locator('#mdSegments tbody tr').last()).toContainText('−15.0 pts')
  61 |   await page.locator('#mdDim').selectOption('by_category')
  62 |   await expect(page.locator('#mdSegments tbody tr').first()).toContainText('Medical supply')
  63 |   await expect(page.locator('#mdStatus')).toHaveText('Itemized sales with usable recorded costs · 2024–2025 (2025: 9 months)')
  64 |   await page.getByText('View detail tables', { exact: true }).press('Enter')
  65 |   await page.setViewportSize({ width: 390, height: 844 })
  66 |   await expect.poll(() => page.locator('#mdChart').evaluate(canvas => {
  67 |     const chart = (window as any).Chart.getChart(canvas)
  68 |     const bounds = canvas.getBoundingClientRect()
  69 |     return bounds.right <= innerWidth && chart.chartArea.width > 100 && chart.chartArea.height > 100
  70 |       && chart.legend.legendHitBoxes.length === 2
  71 |       && chart.legend.legendHitBoxes.every((item: { left: number; width: number }) => item.left >= 0 && item.left + item.width <= chart.width)
  72 |   })).toBe(true)
  73 | })
  74 | 
  75 | test('margin drivers show an unavailable state with no values when the gateway fails, and fit a phone', async ({ page }) => {
  76 |   await page.setViewportSize({ width: 390, height: 844 })
  77 |   await mountDashboardHarness(page, {})
  78 |   await openRevenue(page); await openGrowth(page)
  79 |   await expect(page.locator('#mdStatus')).toContainText('unavailable')
  80 |   await expect(page.locator('#mdRange')).toHaveText('–')
  81 |   await expect(page.locator('#mdChart')).toBeHidden()
  82 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  83 | })
  84 | 
```