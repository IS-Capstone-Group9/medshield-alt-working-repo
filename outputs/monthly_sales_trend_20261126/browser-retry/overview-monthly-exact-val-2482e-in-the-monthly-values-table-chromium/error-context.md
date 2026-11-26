# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: overview-monthly.spec.ts >> exact values: by keyboard (arrow keys), on hover, and in the monthly values table
- Location: e2e\overview-monthly.spec.ts:92:1

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 150
Received:   36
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
      - heading "Overview" [level=1] [ref=e100]
    - group [ref=e102]:
      - generic "Source details" [ref=e103]
    - generic [ref=e104]:
      - generic [ref=e105]:
        - generic [ref=e106]:
          - heading "Sales overview" [level=1] [ref=e107]
          - generic [ref=e108]: Candidate data · Approval pending
        - generic [ref=e110]:
          - paragraph [ref=e111]: Oct 2025–Sep 2026 · Monthly · All sectors
          - group "Filters" [ref=e112]:
            - generic [ref=e113]:
              - generic [ref=e114]: Interval
              - group "Interval" [ref=e115]:
                - button "Yearly" [ref=e116] [cursor=pointer]
                - button "Monthly" [pressed] [ref=e117] [cursor=pointer]
          - button "Export CSV" [ref=e118] [cursor=pointer]
          - button "Filters" [ref=e119] [cursor=pointer]
      - generic [ref=e123]:
        - region "Monthly overview" [ref=e124]:
          - group "Headline metrics" [ref=e125]:
            - generic "₱75,000,000" [ref=e126]:
              - generic [ref=e127]: Net sales
              - generic [ref=e128]: ₱75.0M
              - generic [ref=e129]: Oct 2025–Sep 2026
            - generic "Oct 2025–Sep 2026 vs Oct 2024–Sep 2025" [ref=e130]:
              - generic [ref=e131]: Sales growth
              - generic [ref=e132]: ▲ +97.4%
              - generic [ref=e133]: vs Oct 2024–Sep 2025
            - generic "50.0%" [ref=e134]:
              - generic [ref=e135]: Latest gross margin
              - generic [ref=e136]: ≈50%
              - generic [ref=e137]: September 2026
            - generic [ref=e138]:
              - generic [ref=e139]: Sales records
              - generic [ref=e140]: 11 of 12
              - generic [ref=e141]: months recorded · Oct 2025–Sep 2026
          - region [ref=e144]:
            - generic [ref=e145]:
              - generic [ref=e146]:
                - heading "Monthly performance" [level=2] [ref=e147]
                - paragraph [ref=e148]: Net sales (₱ millions) · recorded months only · 2026 is a partial year, Oct–Sep recorded
              - group "Measure" [ref=e149]:
                - button "Net sales" [pressed] [ref=e150] [cursor=pointer]
                - button "Gross profit" [ref=e151] [cursor=pointer]
                - button "Gross margin" [ref=e152] [cursor=pointer]
            - paragraph [ref=e153]:
              - generic [ref=e154]: Net sales, selected months (recorded)
              - generic [ref=e157]: Prior-year net sales (same months)
            - generic [ref=e160]:
              - img "Monthly column performance chart; exact values in the table below" [ref=e161]
              - group "Exact values by month. Use the arrow keys to move between months.":
                - 'button "Oct 2025: ₱4.00M; Oct 2024: ₱2.00M" [active] [ref=e162]'
                - 'button "Nov 2025: ₱5.00M; Nov 2024: ₱2.00M" [ref=e163]'
                - 'button "Dec 2025: ₱6.00M; Dec 2024: ₱3.00M" [ref=e164]'
                - 'button "Jan 2026: ₱3.00M; Jan 2025: ₱2.00M" [ref=e165]'
                - 'button "Feb 2026: ₱8.00M; Feb 2025: ₱4.00M" [ref=e166]'
                - 'button "Mar 2026: ₱0; Mar 2025: ₱2.00M" [ref=e167]'
                - 'button "Apr 2026: No record; Apr 2025: ₱2.00M" [ref=e168]'
                - 'button "May 2026: ₱12.00M; May 2025: ₱6.00M" [ref=e169]'
                - 'button "Jun 2026: ₱9.00M; Jun 2025: ₱3.00M" [ref=e170]'
                - 'button "Jul 2026: ₱10.00M; Jul 2025: ₱5.00M" [ref=e171]'
                - 'button "Aug 2026: ₱7.00M; Aug 2025: ₱4.00M" [ref=e172]'
                - 'button "Sep 2026: ₱11.00M; Sep 2025: ₱5.00M" [ref=e173]'
            - generic [ref=e174]:
              - group [ref=e175]:
                - generic "▸ View monthly values" [ref=e176] [cursor=pointer]
              - generic [ref=e177]: Hover, or focus a month and use the arrow keys, for its exact value. Missing records stay blank; real zeros sit on the zero line.
          - generic [ref=e178]:
            - generic [ref=e179]:
              - generic [ref=e180]:
                - heading "Sales change by buyer sector" [level=2] [ref=e181]
                - generic [ref=e182]:
                  - paragraph
                - paragraph [ref=e183]: Candidate · Buyer mapping under review
              - status [ref=e184]: Fixture source unavailable (503; /api/sales/diagnostics)
              - paragraph [ref=e185]
              - group [ref=e186]:
                - generic "▸ View sector details" [ref=e187] [cursor=pointer]
                - text: ▸ ▸
            - button "Sales outlook Estimates unavailable Forecast evidence · open for details" [ref=e189] [cursor=pointer]:
              - generic [ref=e190]:
                - strong [ref=e191]: Sales outlook
                - generic [ref=e192]: Estimates unavailable
                - emphasis [ref=e193]: Forecast evidence · open for details
              - generic [ref=e194]: ›
          - region [ref=e195]:
            - heading "Sales history" [level=2] [ref=e196]
            - region "Observed sales patterns and coverage" [ref=e198]:
              - region [ref=e199]:
                - heading "Monthly averages and coverage" [level=2] [ref=e200]
                - generic [ref=e201]:
                  - region [ref=e202]:
                    - generic [ref=e204]:
                      - heading "Average net sales by month" [level=2] [ref=e205]
                      - paragraph [ref=e206]: 11 recorded months · Estimates excluded
                    - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e208]
                    - group [ref=e209]:
                      - generic "▸ Method and observed month counts" [ref=e210] [cursor=pointer]
                  - region [ref=e211]:
                    - generic [ref=e213]:
                      - heading "Sales record coverage by year" [level=2] [ref=e214]
                      - paragraph [ref=e215]: 11 of 12 elapsed months recorded
                    - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e217]
                    - group [ref=e218]:
                      - generic "▸ Coverage denominator and values" [ref=e219] [cursor=pointer]
              - generic [ref=e220]:
                - generic [ref=e222]:
                  - heading "Monthly sales calendar" [level=2] [ref=e223]
                  - paragraph [ref=e224]: "Highest observed month: 2026-05 · ₱12,000,000"
                - generic [ref=e225]:
                  - table "Monthly net sales calendar. Colour bands show sales amounts, not performance targets." [ref=e226]:
                    - rowgroup [ref=e227]:
                      - row [ref=e228]:
                        - columnheader "Year" [ref=e229]
                        - columnheader "Jan" [ref=e230]
                        - columnheader "Feb" [ref=e231]
                        - columnheader "Mar" [ref=e232]
                        - columnheader "Apr" [ref=e233]
                        - columnheader "May" [ref=e234]
                        - columnheader "Jun" [ref=e235]
                        - columnheader "Jul" [ref=e236]
                        - columnheader "Aug" [ref=e237]
                        - columnheader "Sep" [ref=e238]
                        - columnheader "Oct" [ref=e239]
                        - columnheader "Nov" [ref=e240]
                        - columnheader "Dec" [ref=e241]
                    - rowgroup [ref=e242]:
                      - row [ref=e243]:
                        - rowheader "2025 · selected dates" [ref=e244]
                        - cell [ref=e245]:
                          - 'button "2025-01: Outside the selected period" [ref=e246] [cursor=pointer]'
                        - cell [ref=e247]:
                          - 'button "2025-02: Outside the selected period" [ref=e248] [cursor=pointer]'
                        - cell [ref=e249]:
                          - 'button "2025-03: Outside the selected period" [ref=e250] [cursor=pointer]'
                        - cell [ref=e251]:
                          - 'button "2025-04: Outside the selected period" [ref=e252] [cursor=pointer]'
                        - cell [ref=e253]:
                          - 'button "2025-05: Outside the selected period" [ref=e254] [cursor=pointer]'
                        - cell [ref=e255]:
                          - 'button "2025-06: Outside the selected period" [ref=e256] [cursor=pointer]'
                        - cell [ref=e257]:
                          - 'button "2025-07: Outside the selected period" [ref=e258] [cursor=pointer]'
                        - cell [ref=e259]:
                          - 'button "2025-08: Outside the selected period" [ref=e260] [cursor=pointer]'
                        - cell [ref=e261]:
                          - 'button "2025-09: Outside the selected period" [ref=e262] [cursor=pointer]'
                        - cell [ref=e263]:
                          - 'button "2025-10: ₱4,000,000 observed net sales" [ref=e264] [cursor=pointer]'
                        - cell [ref=e265]:
                          - 'button "2025-11: ₱5,000,000 observed net sales" [ref=e266] [cursor=pointer]'
                        - cell [ref=e267]:
                          - 'button "2025-12: ₱6,000,000 observed net sales" [ref=e268] [cursor=pointer]'
                      - row [ref=e269]:
                        - rowheader "2026 · selected dates" [ref=e270]
                        - cell [ref=e271]:
                          - 'button "2026-01: ₱3,000,000 observed net sales" [ref=e272] [cursor=pointer]'
                        - cell [ref=e273]:
                          - 'button "2026-02: ₱8,000,000 observed net sales" [ref=e274] [cursor=pointer]'
                        - cell [ref=e275]:
                          - 'button "2026-03: ₱0 observed net sales" [ref=e276] [cursor=pointer]': "0"
                        - cell [ref=e277]:
                          - 'button "2026-04: No observation in selected scope" [ref=e278] [cursor=pointer]': –
                        - cell [ref=e279]:
                          - 'button "2026-05: ₱12,000,000 observed net sales" [ref=e280] [cursor=pointer]'
                        - cell [ref=e281]:
                          - 'button "2026-06: ₱9,000,000 observed net sales" [ref=e282] [cursor=pointer]'
                        - cell [ref=e283]:
                          - 'button "2026-07: ₱10,000,000 observed net sales" [ref=e284] [cursor=pointer]'
                        - cell [ref=e285]:
                          - 'button "2026-08: ₱7,000,000 observed net sales" [ref=e286] [cursor=pointer]'
                        - cell [ref=e287]:
                          - 'button "2026-09: ₱11,000,000 observed net sales" [ref=e288] [cursor=pointer]'
                        - cell [ref=e289]:
                          - 'button "2026-10: Outside the selected period" [ref=e290] [cursor=pointer]'
                        - cell [ref=e291]:
                          - 'button "2026-11: Outside the selected period" [ref=e292] [cursor=pointer]'
                        - cell [ref=e293]:
                          - 'button "2026-12: Outside the selected period" [ref=e294] [cursor=pointer]'
                  - paragraph [ref=e295]: Hover or focus a month to see its exact value or status.
                - paragraph [ref=e296]:
                  - generic [ref=e297]: Low >₱0 and <₱5M
                  - generic [ref=e299]: Mid ₱5M–<₱10M
                  - generic [ref=e301]: High ≥₱10M
                  - generic [ref=e303]:
                    - generic [ref=e304]: "0"
                    - text: Zero
                  - generic [ref=e305]:
                    - generic [ref=e306]: −
                    - text: Negative
                  - generic [ref=e307]:
                    - generic [ref=e308]: –
                    - text: Missing
                  - generic [ref=e309]: Outside period
                - paragraph [ref=e311]: Colour bands show sales amounts, not performance targets. Missing months have no recorded value.
                - group [ref=e312]:
                  - generic "▸ How to read this calendar" [ref=e313] [cursor=pointer]
              - text: ▸
        - region [ref=e314]:
          - generic [ref=e315]:
            - generic [ref=e316]:
              - heading "Planning brief" [level=2] [ref=e317]
              - paragraph [ref=e318]: A quick review of seasonal patterns, possible extra stock and cash readiness. Use it to decide what to check before ordering.
              - paragraph [ref=e319]: Prepared November 26, 2026 · Independent of Overview filters
            - button "Print or save as PDF" [ref=e320] [cursor=pointer]
          - generic [ref=e322]:
            - region "Season watch" [ref=e323]:
              - generic [ref=e324]:
                - heading "Season watch" [level=3] [ref=e325]
                - paragraph [ref=e326]: Unavailable right now; no substitute values shown.
            - generic [ref=e327]:
              - region "Extra-stock scenario" [ref=e328]:
                - generic [ref=e329]:
                  - heading "Extra-stock scenario" [level=3] [ref=e330]
                  - paragraph [ref=e331]: Unavailable right now; no substitute values shown.
              - region "Government order range" [ref=e332]:
                - generic [ref=e333]:
                  - heading "Government order range" [level=3] [ref=e334]
                  - paragraph [ref=e335]: Unavailable right now; no substitute values shown.
            - region "Candidate stock target" [ref=e336]:
              - generic [ref=e337]:
                - heading "Candidate stock target" [level=3] [ref=e338]
                - paragraph [ref=e339]: Unavailable right now; no substitute values shown.
            - group [ref=e340]:
              - generic "Details and simple example" [ref=e341] [cursor=pointer]
            - paragraph [ref=e343]: For planning review only · Amounts show sales value, not a purchase budget.
```

# Test source

```ts
  7   | const CUR: Record<string, number | null> = { '2025-10': 4, '2025-11': 5, '2025-12': 6, '2026-01': 3, '2026-02': 8, '2026-03': 0, '2026-04': null, '2026-05': 12, '2026-06': 9, '2026-07': 10, '2026-08': 7, '2026-09': 11 }
  8   | const PRIOR: Record<string, number> = { '2024-10': 2, '2024-11': 2, '2024-12': 3, '2025-01': 2, '2025-02': 4, '2025-03': 2, '2025-04': 2, '2025-05': 6, '2025-06': 3, '2025-07': 5, '2025-08': 4, '2025-09': 5 }
  9   | const rows = () => [...Object.entries(PRIOR), ...Object.entries(CUR)].filter(([, v]) => v != null).map(([period, v]) => ({ period, revenue: (v as number) * M, income: (v as number) * M * 0.5, margin_revenue_basis: (v as number) * M }))
  10  | 
  11  | async function open(page: Page, width: number, setup = '12') {
  12  |   await page.setViewportSize({ width, height: 1000 })
  13  |   await mountDashboardHarness(page)
  14  |   await page.evaluate(({ monthly, setup }) => {
  15  |     const app = window as any
  16  |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'Synthetic fixture amounts.' } }
  17  |     const daily = monthly.map((row: any) => ({ ...row, date: row.period + '-15', sector: 'All', evidence: 'actual' }))
  18  |     app.setOverviewSectorData({ daily, source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
  19  |     app.applyDatasetPatch({ release, monthly, year_summary: [] })
  20  |     app.showPage('overview'); app.setDescriptivePeriod(setup); app.setDescriptiveGranularity('monthly'); app.buildCharts()
  21  |   }, { monthly: rows(), setup })
  22  |   await expect(page.locator('#overviewMonthly')).toBeVisible()
  23  | }
  24  | const chartData = (page: Page) => page.evaluate(() => {
  25  |   const chart = (window as any).Chart.getChart(document.getElementById('ovmChart'))
  26  |   return { labels: chart.data.labels, datasets: chart.data.datasets.map((d: any) => ({ label: d.label, data: d.data, colors: d.backgroundColor, dash: d.borderDash ?? null })),
  27  |     yTitle: chart.options.scales.y.title.text, xTitle: chart.options.scales.x.title.text, ticks: chart.scales.x.ticks.map((t: any) => t.label) }
  28  | })
  29  | 
  30  | test('Monthly layout: title, one status line, headline strip and distinct KPI arithmetic', async ({ page }) => {
  31  |   await open(page, 1440)
  32  |   await expect(page.locator('#overviewWelcomeHeading')).toHaveText('Sales overview')
  33  |   await expect(page.locator('#ovmStatus')).not.toContainText('ontracts')
  34  |   await expect(page.locator('#ovmStatus .ovm-chip')).toHaveText('Candidate data · Approval pending')
  35  |   await expect(page.locator('#ovmKpis .ovm-kpilabel')).toHaveText(['Net sales', 'Sales growth', 'Latest gross margin', 'Sales records'])
  36  |   const values = await page.locator('#ovmKpis .ovm-kpivalue').allTextContents()
  37  |   expect(values).toEqual(['₱75.0M', '▲ +97.4%', '≈50%', '11 of 12'])
  38  |   await expect(page.locator('#ovmKpis .ovm-kpivalue').nth(1)).toHaveClass(/pos/)
  39  |   const contexts = await page.locator('#ovmKpis .ovm-kpictx').allTextContents()
  40  |   expect(contexts[0]).toBe('Oct 2025–Sep 2026'); expect(contexts[1]).toMatch(/^vs Oct 2024–Sep 2025/); expect(contexts[2]).toBe('September 2026')
  41  |   // legacy duplicates are out of the way while Monthly is active
  42  |   for (const hidden of ['.overview-decision-kpis', '#overviewTrendComparison', '#overviewCompactCards']) await expect(page.locator(hidden)).toBeHidden()
  43  |   const tops = await page.locator('#ovmKpis .ovm-kpi').evaluateAll(cards => cards.map(card => Math.round(card.getBoundingClientRect().top)))
  44  |   expect(new Set(tops).size).toBe(1)
  45  | })
  46  | 
  47  | test('filters sit beside the title with Monthly selected; Yearly returns the existing Overview', async ({ page }) => {
  48  |   await open(page, 1440)
  49  |   const title = (await page.locator('#overviewPageHeader h1').boundingBox())!
  50  |   for (const id of ['#ovmInterval']) {
  51  |     const box = (await page.locator(id).boundingBox())!
  52  |     expect(box.y).toBeLessThan(title.y + title.height + 40) // same header block as the title
  53  |   }
  54  |   await expect(page.locator('#ovmInterval button[data-g="monthly"]')).toHaveAttribute('aria-pressed', 'true')
  55  |   await expect(page.locator('#ovmInterval button[data-g="yearly"]')).toHaveAttribute('aria-pressed', 'false')
  56  |   await page.locator('#ovmInterval button[data-g="yearly"]').click()
  57  |   await expect(page.locator('#ovmChartTitle')).toHaveText('Yearly performance')
  58  |   await expect(page.locator('#page-overview')).toHaveAttribute('data-overview-interval', 'yearly')
  59  |   await expect(page.locator('#overviewWelcomeHeading')).toHaveText('Sales overview')
  60  |   await expect(page.locator('.overview-decision-kpis')).toBeHidden()
  61  |   await expect(page.locator('#overviewTrendComparison')).toBeHidden()
  62  |   await expect(page.locator('#ovmInterval button[data-g="yearly"]')).toHaveAttribute('aria-pressed', 'true')
  63  |   await page.locator('#ovmInterval button[data-g="monthly"]').click()
  64  |   await expect(page.locator('#overviewMonthly')).toBeVisible()
  65  |   // the date-range and buyer-sector filters are the existing controls: changing them re-renders the Monthly view
  66  |   await page.locator('#overviewFiltersButton').click()
  67  |   await page.locator('#choices-descriptivePeriodSelect button[data-value="6"]').click()
  68  |   await expect(page.locator('#ovmKpis .ovm-kpictx').first()).toHaveText('Apr–Sep 2026')
  69  | })
  70  | 
  71  | test('chart: one measure at a time, 2026 columns with a dashed prior-year line, gaps, zero and the single peak', async ({ page }) => {
  72  |   await open(page, 1440)
  73  |   let d = await chartData(page)
  74  |   expect(d.datasets[0].data).toEqual([4 * M, 5 * M, 6 * M, 3 * M, 8 * M, 0, null, 12 * M, 9 * M, 10 * M, 7 * M, 11 * M]) // gap for Apr, real zero for Mar
  75  |   const prior = d.datasets.find((set: { label: string }) => set.label === 'Prior year')!
  76  |   expect(prior.dash).toEqual([7, 5]); expect(prior.data[0]).toBe(2 * M)
  77  |   expect(d.datasets.filter((set: { label: string }) => set.label === 'halo')).toHaveLength(1)
  78  |   expect(d.datasets[0].colors.filter((c: string) => c === '#1F4E8C')).toHaveLength(1); expect(d.datasets[0].colors[7]).toBe('#1F4E8C') // May is the peak
  79  |   expect(d.yTitle).toContain('Net sales'); expect(d.xTitle).toBe('Month')
  80  |   await expect(page.locator('#ovmChartSub')).toContainText('recorded months only')
  81  |   await expect(page.locator('#ovmChartSub')).toContainText('2026 is a partial year, Oct–Sep recorded')
  82  |   await expect(page.locator('#ovmLegend')).toContainText('Prior-year net sales (same months)')
  83  |   await page.locator('#ovmMeasure button[data-m="profit"]').click()
  84  |   d = await chartData(page); expect(d.datasets[0].data[0]).toBe(2 * M); expect(d.yTitle).toContain('Gross profit')
  85  |   await page.locator('#ovmMeasure button[data-m="margin"]').click()
  86  |   d = await chartData(page); expect(d.yTitle).toBe('Gross margin (%)'); expect(d.datasets[0].data[0]).toBeCloseTo(50, 5)
  87  |   expect(d.datasets[0].data[6]).toBeNull(); expect(d.datasets[0].data[5]).toBeNull() // zero sales has no interpretable margin
  88  |   expect(d.datasets[0].colors[11]).toBe('#1F4E8C') // margin highlights the latest month
  89  |   await expect(page.locator('#ovmMeasure button[aria-pressed="true"]')).toHaveText('Gross margin')
  90  | })
  91  | 
  92  | test('exact values: by keyboard (arrow keys), on hover, and in the monthly values table', async ({ page }) => {
  93  |   await open(page, 1440)
  94  |   const hits = page.locator('#ovmHits .ovm-hit')
  95  |   await expect(hits).toHaveCount(12)
  96  |   await expect(hits.nth(0)).toHaveAttribute('tabindex', '0'); await expect(hits.nth(1)).toHaveAttribute('tabindex', '-1')
  97  |   await expect(hits.nth(7)).toHaveAttribute('aria-label', /^May 2026: ₱12\.00M; May 2025: ₱6\.00M/)
  98  |   await expect(hits.nth(6)).toHaveAttribute('aria-label', /^Apr 2026: No record/)
  99  |   await expect(hits.nth(5)).toHaveAttribute('aria-label', /^Mar 2026: ₱0M|^Mar 2026: ₱0/)
  100 |   await hits.nth(0).focus()
  101 |   await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight')
  102 |   await expect(hits.nth(2)).toBeFocused()
  103 |   const active = await page.evaluate(() => (window as any).Chart.getChart(document.getElementById('ovmChart')).tooltip.getActiveElements().map((e: any) => e.index))
  104 |   expect(active).toContain(2)
  105 |   await page.keyboard.press('End'); await expect(hits.nth(11)).toBeFocused()
  106 |   await page.keyboard.press('Home'); await expect(hits.nth(0)).toBeFocused()
> 107 |   const box = (await hits.nth(3).boundingBox())!; expect(box.height).toBeGreaterThan(150); expect(box.width).toBeGreaterThan(20)
      |                                                                      ^ Error: expect(received).toBeGreaterThan(expected)
  108 |   await page.locator('#ovmValues summary').focus(); await page.keyboard.press('Enter')
  109 |   await expect(page.locator('#ovmValues')).toHaveJSProperty('open', true)
  110 |   await expect(page.locator('#ovmTable tbody tr')).toHaveCount(12)
  111 |   await expect(page.locator('#ovmTable tbody tr').nth(6)).toContainText('No record')
  112 |   await expect(page.locator('#ovmTable tbody tr').nth(5)).toContainText('₱0')
  113 |   await expect(page.locator('#ovmTable tbody tr').nth(7)).toContainText('₱12,000,000')
  114 | })
  115 | 
  116 | test('supporting rows, sector panel and history open the existing views', async ({ page }) => {
  117 |   await open(page, 1440)
  118 |   await expect(page.locator('#overviewMonthly #overviewSectorComparison')).toBeVisible()
  119 |   await expect(page.locator('.ovm-sector-title')).toHaveText('Sales change by buyer sector')
  120 |   await expect(page.locator('#overviewMappingBadge')).toBeVisible()
  121 |   await expect(page.locator('.ovm-sector-more > summary')).toHaveText('View sector details')
  122 |   await expect(page.locator('#overviewContributionExport')).toBeAttached()
  123 |   await expect(page.locator('#ovmRowOutlook')).toContainText('Estimates unavailable')
  124 |   await expect(page.locator('#ovmRowOutlook')).toContainText('Forecast evidence')
  125 |   await expect(page.locator('#ovmHistory')).toHaveJSProperty('tagName', 'SECTION')
  126 |   await expect(page.locator('#overviewSalesCalendar')).toBeVisible()
  127 |   for (const id of ['#overviewMonthAverageChart', '#overviewCoverageChart', '#overviewSalesCalendar']) await expect(page.locator(id)).toBeVisible()
  128 |   await page.locator('#ovmRowOutlook').click()
  129 |   await expect(page.locator('#page-forecast')).toHaveClass(/active/)
  130 | })
  131 | 
  132 | test('long history keeps every month with year-only labels and no prior-year line; empty data shows the unavailable state', async ({ page }) => {
  133 |   await open(page, 1440, 'all')
  134 |   await expect(page.locator('#overviewMonthly')).toBeVisible()
  135 |   const d = await chartData(page)
  136 |   expect(d.labels.length).toBe(33); expect(d.datasets.map((set: { label: string }) => set.label)).toEqual(['Current'])
  137 |   const shown = d.ticks.filter(Boolean); expect(shown.length).toBeGreaterThan(0)
  138 |   expect(shown.every((label: unknown) => /^\d{4}$/.test(String(label)))).toBe(true) // only years label a long axis
  139 |   expect(d.xTitle).toContain('Year')
  140 |   await expect(page.locator('#ovmHits .ovm-hit')).toHaveCount(33)
  141 |   await expect(page.locator('#ovmLegend')).not.toContainText('Prior-year')
  142 |   // nothing recorded: short unavailable state, no chart and no invented figures
  143 |   await page.evaluate(() => {
  144 |     const app = window as any
  145 |     const release = { dataset_id: 'fixture-dataset', fact_delta_version: 0, policy_version: 'fixture-policy', financial_scope: { id: 'itemized', label: 'Exclude Contracts', note: 'x' } }
  146 |     app.setOverviewSectorData({ daily: [], source: { release }, observations: { start: '2024-10-01', end: '2026-09-30' } })
  147 |     app.applyDatasetPatch({ release, monthly: [], year_summary: [] })
  148 |     app.setDescriptivePeriod('12'); app.setDescriptiveGranularity('monthly')
  149 |   })
  150 |   await expect(page.locator('#ovmUnavailable')).toBeVisible()
  151 |   await expect(page.locator('#ovmChartWrap')).toBeHidden()
  152 |   await expect(page.locator('#ovmKpis .ovm-kpivalue').first()).toHaveText('Unavailable')
  153 | })
  154 | 
  155 | test('phone: Filters control with the active scope visible, title, KPIs and a tall chart with sparse labels', async ({ page }) => {
  156 |   await open(page, 390)
  157 |   await expect(page.locator('#overviewWelcomeHeading')).toBeVisible()
  158 |   await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  159 |   await expect(page.locator('#ovmFilterSummary')).toBeVisible()
  160 |   await expect(page.locator('#ovmFilterSummary')).toHaveText('Oct 2025–Sep 2026 · Monthly · All sectors')
  161 |   await expect(page.locator('#descriptivePeriodSelect')).toBeHidden() // lives in the Filters panel on phones
  162 |   await page.locator('#overviewFiltersButton').click()
  163 |   await expect(page.locator('#choices-descriptivePeriodSelect')).toBeVisible(); await expect(page.locator('#choices-overviewBuyerSector')).toBeVisible()
  164 |   await expect(page.locator('#filterBar select:visible')).toHaveCount(0)
  165 |   await page.locator('#overviewFiltersButton').click()
  166 |   const kpiBoxes = await page.locator('#ovmKpis .ovm-kpi').evaluateAll(cards => cards.map(card => { const r = card.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)] }))
  167 |   expect(kpiBoxes[0][1]).toBe(kpiBoxes[1][1]); expect(kpiBoxes[2][1]).toBe(kpiBoxes[3][1]); expect(kpiBoxes[2][1]).toBeGreaterThan(kpiBoxes[0][1])
  168 |   expect((await page.locator('#ovmChartWrap').boundingBox())!.height).toBeGreaterThanOrEqual(320)
  169 |   const ticks = (await chartData(page)).ticks.filter(Boolean)
  170 |   expect(ticks.length).toBeLessThanOrEqual(6); expect(ticks[0]).toEqual(['Oct', '2025']) // sparse, horizontal, year at the first and January labels
  171 |   await expect(page.locator('#ovmHistory')).toBeVisible()
  172 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  173 |   await page.screenshot({ path: test.info().outputPath('overview-monthly-390.png'), fullPage: true })
  174 |   await page.setViewportSize({ width: 320, height: 800 })
  175 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  176 | })
  177 | 
```