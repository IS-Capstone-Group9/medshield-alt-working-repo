# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: descriptive-live.spec.ts >> live descriptive views use Databricks candidate sales and no demonstration recommendations
- Location: e2e\descriptive-live.spec.ts:8:1

# Error details

```
Test timeout of 150000ms exceeded.
```

```
Error: page.waitForEvent: Test timeout of 150000ms exceeded.
=========================== logs ===========================
waiting for event "download"
============================================================
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - alert [ref=e2]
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
            - generic [ref=e79]: Ads
            - generic [ref=e80]: adrianbenedicto.11@gmail.com
        - generic [ref=e83]:
          - button "Open help" [ref=e84] [cursor=pointer]:
            - generic [ref=e88]: Help
          - button "Sign out" [ref=e89] [cursor=pointer]
    - main [ref=e94]:
      - generic [ref=e96]:
        - button "Collapse navigation" [expanded] [ref=e97] [cursor=pointer]
        - generic [ref=e99]:
          - heading "Product Prioritization" [level=1] [ref=e100]
          - generic [ref=e101]: Descriptive product sales · Databricks candidate data
      - generic [ref=e102]:
        - generic "Review source details for coverage and publication limits." [ref=e103]: Sales approved · 2017–2026
        - group [ref=e104]:
          - generic "Source details" [ref=e105]
      - generic [ref=e106]:
        - generic [ref=e107]:
          - generic [ref=e108]:
            - heading "Product Prioritization" [level=1] [ref=e109]
            - paragraph [ref=e110]:
              - text: 1 Jan 2017 – 30 Sep 2026 · 2026 data through Sep 2026 · All categories · All labels
              - generic [ref=e111]: Sales approved
          - generic [ref=e112]:
            - region [ref=e113]:
              - generic [ref=e114]:
                - generic [ref=e115]:
                  - paragraph [ref=e116]: Product sales
                  - heading "Which products bring in the most sales?" [level=2] [ref=e117]
                - group [ref=e119]:
                  - generic "Exports" [active] [ref=e120] [cursor=pointer]
                  - group "Product Prioritization outputs" [ref=e121]:
                    - button "Download displayed summary" [ref=e122] [cursor=pointer]
                    - button "Export Selected product rows CSV" [ref=e123] [cursor=pointer]
                    - button "Export ABC evaluation metrics CSV" [ref=e124] [cursor=pointer]
                    - button "Export ABC evaluated cases CSV" [ref=e125] [cursor=pointer]
                    - paragraph [ref=e126]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
                    - paragraph [ref=e127]: Go to
                    - button "Inspect product contribution" [ref=e128] [cursor=pointer]
                    - button "Open commercial review" [ref=e129] [cursor=pointer]
                    - button "Open ABC classifier research" [ref=e130] [cursor=pointer]
                    - button "Read the product table" [ref=e131] [cursor=pointer]
                    - button "Investigate recorded sales for selected dates" [ref=e132] [cursor=pointer]
            - button "Filters" [ref=e133] [cursor=pointer]
        - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
        - generic [ref=e137]:
          - region "Product ranking and ABC concentration" [ref=e138]:
            - generic [ref=e139]:
              - generic [ref=e140]:
                - generic [ref=e141]:
                  - generic [ref=e142]: Top products by sales
                  - generic [ref=e143]: Top 6 selected names · Positive sales and adjustments in pesos
                - generic [ref=e144]: Candidate
              - generic [ref=e145]:
                - paragraph [ref=e146]: "All Time · 2017–2026 YTD · Yearly · All · Recorded net sales: ₱638,015,352 across 5623 names."
                - paragraph [ref=e147]: SPEEDA leads with ₱27,203,971 in sales before adjustments.
                - button "Export selected rows" [ref=e148] [cursor=pointer]
              - 'img "Top 6 product names: positive amounts and negative adjustments. Exact values follow the chart." [ref=e150]'
              - group [ref=e151]:
                - generic "Exact amounts and negative adjustments" [ref=e152] [cursor=pointer]
            - region [ref=e153]:
              - heading "How sales are spread" [level=3] [ref=e154]
              - paragraph [ref=e155]: All Time · 2017–2026 YTD · Yearly · All categories · Candidate ABC
              - status [ref=e156]: Positive sales before adjustments · All matching products
              - generic [ref=e157]:
                - generic [ref=e158]:
                  - img "Share of positive sales by ABC group" [ref=e159]
                  - generic:
                    - strong: ₱639.6M
                    - generic: Positive sales
                - list [ref=e160]:
                  - listitem [ref=e161]:
                    - generic [ref=e163]: A · Largest contributors
                    - strong [ref=e164]: 80.0%
                  - listitem [ref=e165]:
                    - generic [ref=e167]: B · Next contributors
                    - strong [ref=e168]: 15.0%
                  - listitem [ref=e169]:
                    - generic [ref=e171]: C · Remaining contributors
                    - strong [ref=e172]: 5.0%
              - group [ref=e173]:
                - generic "Exact shares and method" [ref=e174] [cursor=pointer]
          - group [ref=e175]:
            - generic "Search products and exact sales" [ref=e176] [cursor=pointer]
            - generic [ref=e177]:
              - generic [ref=e179]:
                - generic [ref=e180]: Product Performance Table
                - generic [ref=e181]: Search this table; export includes the full selected cohort.
              - generic [ref=e182]:
                - generic [ref=e183]: Search product names
                - searchbox "Search product names" [ref=e184]
                - button "Previous product page" [disabled] [ref=e185]: Previous
                - button "Next product page" [ref=e186] [cursor=pointer]: Next
              - status [ref=e187]: Showing 1–10 of 5623 selected names. Export includes all 5623 selected names.
              - region "Scrollable product sales table" [ref=e188]:
                - table [ref=e189]:
                  - caption [ref=e190]: Selected product names ranked by positive sales. Search and paging affect only this table.
                  - rowgroup [ref=e191]:
                    - row [ref=e192]:
                      - columnheader "Rank" [ref=e193]
                      - columnheader "Product name from sales records" [ref=e194]
                      - columnheader "Net sales (₱)" [ref=e195]
                      - columnheader "Share of positive amounts (%)" [ref=e196]
                      - columnheader "Sales group (ABC)" [ref=e197]
                      - columnheader "Details" [ref=e198]
                  - rowgroup [ref=e199]:
                    - row [ref=e200]:
                      - cell "1" [ref=e201]
                      - cell "SPEEDA" [ref=e202]
                      - cell "27,203,970.97" [ref=e203]
                      - cell "4.25" [ref=e204]
                      - cell "A · Largest contributors" [ref=e205]
                      - cell [ref=e206]:
                        - group [ref=e207]:
                          - generic "View evidence for SPEEDA" [ref=e208] [cursor=pointer]: View evidence
                    - row [ref=e209]:
                      - cell "2" [ref=e210]
                      - cell "PROFUREX 750MG" [ref=e211]
                      - cell "11,987,494.40" [ref=e212]
                      - cell "1.87" [ref=e213]
                      - cell "A · Largest contributors" [ref=e214]
                      - cell [ref=e215]:
                        - group [ref=e216]:
                          - generic "View evidence for PROFUREX 750MG" [ref=e217] [cursor=pointer]: View evidence
                    - row [ref=e218]:
                      - cell "3" [ref=e219]
                      - cell "SHARJVAX" [ref=e220]
                      - cell "10,908,515.00" [ref=e221]
                      - cell "1.71" [ref=e222]
                      - cell "A · Largest contributors" [ref=e223]
                      - cell [ref=e224]:
                        - group [ref=e225]:
                          - generic "View evidence for SHARJVAX" [ref=e226] [cursor=pointer]: View evidence
                    - row [ref=e227]:
                      - cell "4" [ref=e228]
                      - cell "EVAPROST 250MCG/ML" [ref=e229]
                      - cell "9,401,497.00" [ref=e230]
                      - cell "1.47" [ref=e231]
                      - cell "A · Largest contributors" [ref=e232]
                      - cell [ref=e233]:
                        - group [ref=e234]:
                          - generic "View evidence for EVAPROST 250MCG/ML" [ref=e235] [cursor=pointer]: View evidence
                    - row [ref=e236]:
                      - cell "5" [ref=e237]
                      - cell "SEROALBUMIN" [ref=e238]
                      - cell "8,634,183.36" [ref=e239]
                      - cell "1.35" [ref=e240]
                      - cell "A · Largest contributors" [ref=e241]
                      - cell [ref=e242]:
                        - group [ref=e243]:
                          - generic "View evidence for SEROALBUMIN" [ref=e244] [cursor=pointer]: View evidence
                    - row [ref=e245]:
                      - cell "6" [ref=e246]
                      - cell "MONOWEL 1G IV" [ref=e247]
                      - cell "8,111,735.00" [ref=e248]
                      - cell "1.27" [ref=e249]
                      - cell "A · Largest contributors" [ref=e250]
                      - cell [ref=e251]:
                        - group [ref=e252]:
                          - generic "View evidence for MONOWEL 1G IV" [ref=e253] [cursor=pointer]: View evidence
                    - row [ref=e254]:
                      - cell "7" [ref=e255]
                      - cell "MAXIFER 20MG/ML" [ref=e256]
                      - cell "7,290,626.40" [ref=e257]
                      - cell "1.14" [ref=e258]
                      - cell "A · Largest contributors" [ref=e259]
                      - cell [ref=e260]:
                        - group [ref=e261]:
                          - generic "View evidence for MAXIFER 20MG/ML" [ref=e262] [cursor=pointer]: View evidence
                    - row [ref=e263]:
                      - cell "8" [ref=e264]
                      - cell "EUROXONE 1G" [ref=e265]
                      - cell "6,986,714.95" [ref=e266]
                      - cell "1.09" [ref=e267]
                      - cell "A · Largest contributors" [ref=e268]
                      - cell [ref=e269]:
                        - group [ref=e270]:
                          - generic "View evidence for EUROXONE 1G" [ref=e271] [cursor=pointer]: View evidence
                    - row [ref=e272]:
                      - cell "9" [ref=e273]
                      - cell "SITIXON 1G" [ref=e274]
                      - cell "5,006,278.78" [ref=e275]
                      - cell "0.78" [ref=e276]
                      - cell "A · Largest contributors" [ref=e277]
                      - cell [ref=e278]:
                        - group [ref=e279]:
                          - generic "View evidence for SITIXON 1G" [ref=e280] [cursor=pointer]: View evidence
                    - row [ref=e281]:
                      - cell "10" [ref=e282]
                      - cell "BUPIRIGHT AMPULE" [ref=e283]
                      - cell "4,711,236.74" [ref=e284]
                      - cell "0.74" [ref=e285]
                      - cell "A · Largest contributors" [ref=e286]
                      - cell [ref=e287]:
                        - group [ref=e288]:
                          - generic "View evidence for BUPIRIGHT AMPULE" [ref=e289] [cursor=pointer]: View evidence
          - group [ref=e290]:
            - generic "Sales concentration details" [ref=e291] [cursor=pointer]
          - group [ref=e292]:
            - generic [ref=e293]:
              - heading "Products by area" [level=2] [ref=e294]
              - status [ref=e295]: Live data · top 10 products per area
              - paragraph [ref=e296]: "Government (buyer group): ₱74.3M in 2026 (53% of sales). Top product: SPEEDA (22%)."
              - button "View products by area" [ref=e297] [cursor=pointer]
          - group [ref=e298]:
            - generic [ref=e299]:
              - heading "Product catalog" [level=2] [ref=e300]
              - status [ref=e301]: "Live data · 2017–2026 (2026: Jan–Sep)"
              - generic [ref=e302]:
                - generic [ref=e303]:
                  - term [ref=e304]: Product names
                  - definition [ref=e305]: 5,623
                - generic [ref=e306]:
                  - term [ref=e307]: New in 2026
                  - definition [ref=e308]: 1,133
                - generic [ref=e309]:
                  - term [ref=e310]: Not sold since 2024
                  - definition [ref=e311]: 3,502
                - generic [ref=e312]:
                  - term [ref=e313]: Grouped
                  - definition [ref=e314]: 671 (64% of sales)
              - button "Download full list (CSV)" [ref=e316] [cursor=pointer]
              - group [ref=e317]:
                - generic "Browse catalog" [ref=e318] [cursor=pointer]
          - group [ref=e319]:
            - generic [ref=e320]:
              - heading "Sales by active ingredient" [level=2] [ref=e321]
              - status [ref=e322]: Itemized sales · 2017–2026 · Candidate mapping
              - paragraph [ref=e323]: Cefuroxime leads at ₱39.4M in net sales.
              - button "View ingredient sales" [ref=e324] [cursor=pointer]
          - group [ref=e325]:
            - generic "ABC research & methods Candidate research" [ref=e326] [cursor=pointer]
            - option "development validation"
            - option "retrospective test 2025" [selected]
            - option "partial 2026 extension"
            - option "majority"
            - option "prior_abc" [selected]
            - option "xgb_depth_2"
            - option "xgb_depth_3"
            - option "all" [selected]
            - option "no prior observation"
            - option "prior ineligible only"
            - option "low history 1 to 6 observed months"
            - option "more than 6 observed months"
          - heading "Sales overview" [level=2] [ref=e328]
          - heading "Sales review" [level=2] [ref=e330]
          - heading "Sales breakdowns" [level=2] [ref=e332]
          - heading "Planning evidence" [level=2] [ref=e334]
          - generic "Sales figures" [ref=e335]:
            - generic [ref=e336]:
              - term [ref=e337]: Net sales
              - definition [ref=e338]: ₱638,015,352
            - generic [ref=e339]:
              - term [ref=e340]: Gross margin
              - definition [ref=e341]: 59.03%
              - definition [ref=e342]: Sales with recorded costs
            - generic [ref=e343]:
              - term [ref=e344]: Margin record coverage
              - definition [ref=e345]: 91.60%
              - definition [ref=e346]: Share of net sales with cost records
          - region [ref=e347]:
            - heading "Products to review" [level=3] [ref=e348]
            - list "Products to review" [ref=e349]:
              - listitem [ref=e350]:
                - strong [ref=e351]: SPEEDA
                - generic [ref=e352]: Reconcile records missing paired cost support
              - listitem [ref=e353]:
                - strong [ref=e354]: PROFUREX 750MG
                - generic [ref=e355]: Reconcile records missing paired cost support
              - listitem [ref=e356]:
                - strong [ref=e357]: SHARJVAX
                - generic [ref=e358]: Reconcile records missing paired cost support
            - button "View sales evidence" [ref=e359] [cursor=pointer]
          - region [ref=e360]:
            - heading "Study results" [level=3] [ref=e361]
            - list [ref=e362]:
              - listitem [ref=e363]:
                - generic [ref=e364]: Ingredient planning
                - generic [ref=e365]: "Led by large orders: plan for readiness"
                - strong [ref=e366]: 59%51 ingredients
                - generic [ref=e367]: In Oct 2024–Sep 2026, 59% of medicine sales came from ingredients led by large orders, where a monthly forecast does not help; plan for r…
              - listitem [ref=e368]:
                - generic [ref=e369]: Product families
                - strong [ref=e370]: See finding
                - generic [ref=e371]: Most top families (91 of 112) sell irregularly, so plan to be ready rather than reorder on a schedule.
                - generic [ref=e372]: Candidate mapping
              - listitem [ref=e373]:
                - generic [ref=e374]: New-product retention
                - generic [ref=e375]: Still sold in year 2
                - strong [ref=e376]: 23.4%
                - generic [ref=e377]: "Most new products don't last: only 23% still sell in their second year."
              - listitem [ref=e378]:
                - generic [ref=e379]: Product-group sales
                - generic [ref=e380]: From big orders
                - strong [ref=e381]: 50%
                - generic [ref=e382]: 50% of recent sales come from big orders; only 2% from steady sellers.
            - button "View planning studies" [ref=e383] [cursor=pointer]
```

# Test source

```ts
  1   | import { readFile, writeFile } from 'node:fs/promises'
  2   | import { createHash } from 'node:crypto'
  3   | import { test, expect } from '@playwright/test'
  4   | import { openDashboardFilters, openDashboardPage, signInToReadyDashboard } from './helpers/dashboard'
  5   | 
  6   | test.use({trace:'off',video:'off',screenshot:'off'})
  7   | 
  8   | test('live descriptive views use Databricks candidate sales and no demonstration recommendations', async ({ page }, testInfo) => {
  9   |   test.setTimeout(150000)
  10  |   const expectedFactVersion = process.env.MEDSHIELD_E2E_FACT_VERSION
  11  |   const expectedPolicy = process.env.MEDSHIELD_E2E_POLICY_VERSION
  12  |   expect(expectedFactVersion, 'Set MEDSHIELD_E2E_FACT_VERSION to the candidate under review').toMatch(/^\d+$/)
  13  |   expect(expectedPolicy, 'Set MEDSHIELD_E2E_POLICY_VERSION to the candidate policy').toBeTruthy()
  14  |   const errors: string[] = []
  15  |   page.on('pageerror', error => errors.push(error.message))
  16  |   await signInToReadyDashboard(page)
  17  |   await openDashboardPage(page,'revenue')
  18  |   await openDashboardFilters(page,'salesGrowthFilters')
  19  |   await page.selectOption('#descriptivePeriodSelect','all')
  20  |   await expect(page.locator('#salesGrossMargin')).toHaveText('59.03%', { timeout: 15000 })
  21  |   await expect(page.locator('[data-metric-definitions]')).toContainText('same margin-eligible transactions')
  22  |   await page.getByRole('tab', { name: 'Seasonality', exact: true }).click()
  23  |   const qualifyingMonths = 81 // Continuous pinned Gold segment from January 2020 through September 2026.
  24  |   await expect(page.locator('#descriptiveStlPanel')).toContainText(`${qualifyingMonths} qualifying months · 2020-01–2026-09`, {timeout:60000})
  25  |   await expect(page.locator('#descriptiveStlPanel')).toContainText(`Fact version ${expectedFactVersion}`)
  26  |   await expect(page.locator('#descriptiveStlPanel canvas')).toHaveCount(3)
  27  |   const stlDownload = page.waitForEvent('download')
  28  |   await page.getByRole('button',{name:'Export STL components'}).click()
  29  |   const stlCsv = await readFile((await (await stlDownload).path())!, 'utf8')
  30  |   expect(stlCsv.trim().split('\r\n')).toHaveLength(qualifyingMonths+1)
  31  |   expect(stlCsv).toContain(`"${expectedFactVersion}","${expectedPolicy}","candidate_not_approved"`)
  32  |   await expect(page.locator('#descriptiveStlPanel table tbody tr')).toHaveCount(qualifyingMonths)
  33  |   const stlRecords = stlCsv.trim().split('\r\n').slice(1).map(line =>
  34  |     [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(match => match[1].replace(/""/g, '"')))
  35  |   for (const row of stlRecords) {
  36  |     const [observed, trend, seasonal, residual] = row.slice(1, 5).map(Number)
  37  |     expect([observed, trend, seasonal, residual].every(Number.isFinite)).toBeTruthy()
  38  |     expect(trend + seasonal + residual).toBeCloseTo(observed, 4)
  39  |     expect(row[8]).toBe(expectedFactVersion)
  40  |     expect(row[9]).toBe(expectedPolicy)
  41  |   }
  42  | 
  43  |   await page.getByRole('tab', { name: 'Growth & margin', exact: true }).click()
  44  |   await expect(page.locator('#marginChart')).toBeVisible()
  45  |   await expect(page.locator('#marginChart').locator('xpath=ancestor::div[contains(@class,"chart-card")]')).toContainText('Yearly Gross Margin')
  46  |   const margin = await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('marginChart')).data)
  47  |   expect(margin.labels).toHaveLength(10)
  48  |   await expect(page.getByRole('tab', { name: 'Quantities', exact: true })).toHaveCount(0)
  49  |   await page.screenshot({ path: testInfo.outputPath('sales.png'), fullPage: true })
  50  |   await openDashboardPage(page,'products')
  51  |   await page.locator('#productLookupDetails > summary').click()
  52  |   await expect(page.locator('#productPriorityScope')).toContainText('Recorded net sales: ₱638,015,352', { timeout: 60000 })
  53  |   await expect(page.locator('#productTable tbody tr')).toHaveCount(10)
  54  |   await expect(page.locator('#productTableStatus')).toContainText('Showing 1–10')
  55  |   await expect(page.locator('#productPriorityScope')).toContainText('ABC policy candidate — CEO approval pending')
  56  |   await expect(page.locator('#productTable thead th')).toHaveCount(6)
  57  |   await expect(page.locator('#productTable tbody details').first()).toContainText('Negative adjustments')
  58  |   await expect(page.locator('#productTable tbody details').first()).toContainText('Product provenance')
> 59  |   const downloadPromise = page.waitForEvent('download')
      |                                ^ Error: page.waitForEvent: Test timeout of 150000ms exceeded.
  60  |   await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  61  |   await page.getByRole('button', {name:'Export Selected product rows CSV',exact:true}).click()
  62  |   const download = await downloadPromise
  63  |   const exported = await readFile((await download.path())!, 'utf8')
  64  |   // This exporter quotes every field; normalized source labels have no newlines.
  65  |   const records = exported.trim().split('\r\n').map(line => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(match => match[1].replace(/""/g,'"')))
  66  |   const headers = records.shift()!
  67  |   const csv = records.map(record => { expect(record.length).toBe(headers.length); return Object.fromEntries(headers.map((key,i)=>[key,record[i]])) })
  68  |   expect(csv.length).toBeGreaterThan(100)
  69  |   expect(csv.every(row=>row['Fact Delta version']===expectedFactVersion)).toBeTruthy()
  70  |   const sum = (key: string) => csv.reduce((total,row)=>total+Number(row[key]),0)
  71  |   expect(sum('Net sales PHP')).toBeCloseTo(638015351.53,2)
  72  |   expect(sum('Positive sales PHP')+sum('Returns PHP')).toBeCloseTo(sum('Net sales PHP'),2)
  73  |   expect(csv.every(row=>row['Policy status']==='positive_sales_crossing_inclusive_v2_candidate')).toBeTruthy()
  74  |   await expect(page.locator('#page-products')).not.toContainText(/WHO VEN|Zero-Stockout|Surge Multiplier|Expand stock presence|Hospital demand similarity/)
  75  |   await expect(page.locator('#productPublicationLimits')).toContainText('Product-region recommendations are not published')
  76  |   await expect(page.locator('#page-products')).not.toContainText('Class A (70%)')
  77  |   await page.screenshot({ path: testInfo.outputPath('products.png'), fullPage: true })
  78  |   expect(errors).toEqual([])
  79  | })
  80  | 
  81  | test('descriptive API rejects broadened filters and preserves future empty years', async ({page, request}) => {
  82  |   test.setTimeout(150000)
  83  |   const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  84  |   await signInToReadyDashboard(page)
  85  |   const liveRequest = await credentials
  86  |   const authorization = (await liveRequest.allHeaders()).authorization
  87  |   const gateway = new URL('/api',liveRequest.url()).href
  88  |   expect(authorization).toBeTruthy()
  89  |   for (const path of ['/sales/summary?year=2024&year=2025','/sales/summary?year=2.025e3','/sales/transactions?search[x]=a','/weather/effects?year=2024&year=2025']) {
  90  |     const response = await request.get(gateway+path,{headers:{Authorization:authorization}})
  91  |     expect(response.status(),path).toBe(400)
  92  |   }
  93  |   const future=await request.get(gateway+'/sales/summary?year=2100',{headers:{Authorization:authorization}})
  94  |   expect(future.status()).toBe(200)
  95  |   const data=await future.json()
  96  |   expect(data.counts.rows).toBe(0)
  97  | })
  98  | 
  99  | test('authenticated descriptive endpoints identify the selected candidate', async ({ page, request }, testInfo) => {
  100 |   test.setTimeout(150000)
  101 |   const expectedVersion = process.env.MEDSHIELD_E2E_FACT_VERSION
  102 |   const expectedPolicy = process.env.MEDSHIELD_E2E_POLICY_VERSION
  103 |   expect(expectedVersion).toMatch(/^\d+$/)
  104 |   expect(expectedPolicy).toBeTruthy()
  105 |   const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  106 |   await signInToReadyDashboard(page)
  107 |   const liveRequest = await credentials
  108 |   const authorization = (await liveRequest.allHeaders()).authorization
  109 |   const gateway = new URL('/api',liveRequest.url()).href
  110 |   expect(authorization).toBeTruthy()
  111 |   const evidence: Record<string, unknown> = {}
  112 |   let dataset = ''
  113 |   for (const endpoint of ['/dashboard_status', '/sales/status', '/sales/sectors', '/sales/heatmap', '/seasonality/stl', '/products']) {
  114 |     const response = await request.get(gateway + endpoint, { headers: { Authorization: authorization } })
  115 |     if (endpoint === '/sales/heatmap' && expectedVersion === '0' && expectedPolicy === 'original_source_layers_v1_candidate_only') {
  116 |       // The pinned original-itemized release has no verified physical units for this legacy endpoint.
  117 |       expect(response.status(), endpoint).toBe(503)
  118 |       expect((await response.json()).error).toMatch(/unavailable/i)
  119 |       evidence[endpoint] = {status:503, reason:'Physical quantity units are unapproved for the original-itemized release'}
  120 |       continue
  121 |     }
  122 |     expect(response.status(), endpoint).toBe(200)
  123 |     const identities: any[] = []
  124 |     const visit = (value: any) => {
  125 |       if (!value || typeof value !== 'object') return
  126 |       if (value.fact_delta_version !== undefined && value.dataset_id && value.policy_version) identities.push(value)
  127 |       else Object.values(value).forEach(visit)
  128 |     }
  129 |     visit(await response.json())
  130 |     expect(identities.length, endpoint + ' must expose release identity').toBeGreaterThan(0)
  131 |     for (const release of identities) {
  132 |       expect(String(release.fact_delta_version), endpoint).toBe(expectedVersion)
  133 |       expect(release.policy_version, endpoint).toBe(expectedPolicy)
  134 |       dataset ||= release.dataset_id
  135 |       expect(release.dataset_id, endpoint).toBe(dataset)
  136 |     }
  137 |     evidence[endpoint] = { status: response.status(), identity: identities[0], matching_identities: identities.length }
  138 |   }
  139 |   await testInfo.attach('candidate-api-identities', { body: JSON.stringify(evidence, null, 2), contentType: 'application/json' })
  140 | })
  141 | 
  142 | test('SO2 medical product ranking, Jan–Sep dates and coverage agree with gateway and native CSV', async ({page,request}, info) => {
  143 |   test.setTimeout(240000)
  144 |   const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  145 |   await signInToReadyDashboard(page)
  146 |   const liveRequest = await credentials
  147 |   const authorization = (await liveRequest.allHeaders()).authorization
  148 |   expect(authorization).toMatch(/^Bearer /)
  149 |   await openDashboardPage(page,'products')
  150 |   const response = await request.get(new URL('/api/sales/sectors?category=Medical',liveRequest.url()).href,
  151 |     {headers:{authorization},timeout:120000})
  152 |   expect(response.status()).toBe(200)
  153 |   const api = await response.json()
  154 |   const release = api.source.release
  155 |   expect(release.fact_delta_version).toBe(0)
  156 |   await openDashboardFilters(page,'productFiltersButton')
  157 |   await page.selectOption('#descriptivePeriodSelect','custom')
  158 |   await page.selectOption('#chartGranularitySelect','monthly')
  159 |   await page.locator('#customDateStart').fill('2026-01-01')
```