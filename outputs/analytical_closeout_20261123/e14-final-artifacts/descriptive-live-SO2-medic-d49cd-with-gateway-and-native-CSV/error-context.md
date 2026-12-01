# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: descriptive-live.spec.ts >> SO2 medical product ranking, Jan–Sep dates and coverage agree with gateway and native CSV
- Location: e2e\descriptive-live.spec.ts:142:1

# Error details

```
Test timeout of 240000ms exceeded.
```

```
Error: page.selectOption: Test timeout of 240000ms exceeded.
Call log:
  - waiting for locator('#chartGranularitySelect')
    - locator resolved to <select class="topbar-select" id="chartGranularitySelect" aria-label="Chart interval">…</select>
  - attempting select option action
    2 × waiting for element to be visible and enabled
      - element is not visible
    - retrying select option action
    - waiting 20ms
    2 × waiting for element to be visible and enabled
      - element is not visible
    - retrying select option action
      - waiting 100ms
    415 × waiting for element to be visible and enabled
        - element is not visible
      - retrying select option action
        - waiting 500ms
    - waiting for element to be visible and enabled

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
              - text: 1 Jan 2026 – 24 Nov 2026 · 2026 data through Sep 2026 · All categories · All labels
              - generic [ref=e111]: Sales approved
          - generic [ref=e112]:
            - region [ref=e113]:
              - generic [ref=e114]:
                - generic [ref=e115]:
                  - paragraph [ref=e116]: Product sales
                  - heading "Which products bring in the most sales?" [level=2] [ref=e117]
                - group [ref=e119]:
                  - generic "Exports" [ref=e120] [cursor=pointer]
            - button "Filters" [expanded] [ref=e121] [cursor=pointer]
        - region [ref=e125]:
          - heading "Analysis filters" [level=2] [ref=e126]
          - generic [ref=e127]:
            - generic [ref=e128]:
              - generic [ref=e129]: Data range
              - combobox "Data range" [ref=e130] [cursor=pointer]:
                - option "All available years" [selected]
                - option "Study · Jan 2017–Sep 2026"
            - generic [ref=e131]:
              - generic [ref=e132]: Date range
              - combobox "Date range" [ref=e133] [cursor=pointer]:
                - option "Last 3 Months"
                - option "Last 6 Months"
                - option "Last 12 Months"
                - option "All recorded dates"
                - option "Custom Date Range" [selected]
            - group "Custom historical date range" [ref=e134]:
              - generic [ref=e135]:
                - generic [ref=e136]: From
                - textbox "Custom range start date" [active] [ref=e137]: 2026-01-01
              - generic [ref=e138]:
                - generic [ref=e139]: To
                - textbox "Custom range end date" [ref=e140]: 2026-11-24
          - status [ref=e141]: "1 Jan 2026 – 24 Nov 2026 · Monthly · Latest recorded month: 2026-09"
          - region "Product filters" [ref=e142]:
            - heading "Product filters" [level=3] [ref=e143]
            - generic [ref=e144]:
              - generic [ref=e145]:
                - text: Category
                - combobox "Category" [ref=e146] [cursor=pointer]:
                  - option "All" [selected]
                  - option "Medical"
                  - option "Non-Medical"
                  - option "Unclassified"
              - generic [ref=e147]:
                - text: Products to include
                - combobox "Products to include" [ref=e148] [cursor=pointer]:
                  - option "Top 5% of labels"
                  - option "Top 10% of labels"
                  - option "Top 20% of labels"
                  - option "All labels" [selected]
            - paragraph [ref=e149]: Category affects all product results. Products to include limits the ranking, table and export; sales groups always use the full selected population.
        - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
        - generic [ref=e150]:
          - region "Product ranking and ABC concentration" [ref=e151]:
            - generic [ref=e152]:
              - generic [ref=e153]:
                - generic [ref=e154]:
                  - generic [ref=e155]: Top products by sales
                  - generic [ref=e156]: Top 6 selected names · Positive sales and adjustments in pesos
                - generic [ref=e157]: Candidate
              - generic [ref=e158]:
                - paragraph [ref=e159]: "Jan 1, 2026 – Nov 24, 2026 · All · Recorded net sales: ₱140,199,403 across 1314 names."
                - paragraph [ref=e160]: SPEEDA leads with ₱19,645,000 in sales before adjustments.
                - button "Export selected rows" [ref=e161] [cursor=pointer]
              - 'img "Top 6 product names: positive amounts and negative adjustments. Exact values follow the chart." [ref=e163]'
              - group [ref=e164]:
                - generic "Exact amounts and negative adjustments" [ref=e165] [cursor=pointer]
            - region [ref=e166]:
              - heading "How sales are spread" [level=3] [ref=e167]
              - paragraph [ref=e168]: Jan 1, 2026 – Nov 24, 2026 · All categories · Candidate ABC
              - status [ref=e169]: Positive sales before adjustments · All matching products
              - generic [ref=e170]:
                - generic [ref=e171]:
                  - img "Share of positive sales by ABC group" [ref=e172]
                  - generic:
                    - strong: ₱140.2M
                    - generic: Positive sales
                - list [ref=e173]:
                  - listitem [ref=e174]:
                    - generic [ref=e176]: A · Largest contributors
                    - strong [ref=e177]: 80.0%
                  - listitem [ref=e178]:
                    - generic [ref=e180]: B · Next contributors
                    - strong [ref=e181]: 15.0%
                  - listitem [ref=e182]:
                    - generic [ref=e184]: C · Remaining contributors
                    - strong [ref=e185]: 5.0%
              - group [ref=e186]:
                - generic "Exact shares and method" [ref=e187] [cursor=pointer]
          - group [ref=e188]:
            - generic "Search products and exact sales" [ref=e189] [cursor=pointer]
          - group [ref=e190]:
            - generic "Sales concentration details" [ref=e191] [cursor=pointer]
          - group [ref=e192]:
            - generic [ref=e193]:
              - heading "Products by area" [level=2] [ref=e194]
              - status [ref=e195]: Live data · top 10 products per area
              - paragraph [ref=e196]: "Government (buyer group): ₱74.3M in 2026 (53% of sales). Top product: SPEEDA (22%)."
              - button "View products by area" [ref=e197] [cursor=pointer]
          - group [ref=e198]:
            - generic [ref=e199]:
              - heading "Product catalog" [level=2] [ref=e200]
              - status [ref=e201]: "Live data · 2017–2026 (2026: Jan–Sep)"
              - generic [ref=e202]:
                - generic [ref=e203]:
                  - term [ref=e204]: Product names
                  - definition [ref=e205]: 5,623
                - generic [ref=e206]:
                  - term [ref=e207]: New in 2026
                  - definition [ref=e208]: 1,133
                - generic [ref=e209]:
                  - term [ref=e210]: Not sold since 2024
                  - definition [ref=e211]: 3,502
                - generic [ref=e212]:
                  - term [ref=e213]: Grouped
                  - definition [ref=e214]: 671 (64% of sales)
              - button "Download full list (CSV)" [ref=e216] [cursor=pointer]
              - group [ref=e217]:
                - generic "Browse catalog" [ref=e218] [cursor=pointer]
          - group [ref=e219]:
            - generic [ref=e220]:
              - heading "Sales by active ingredient" [level=2] [ref=e221]
              - status [ref=e222]: Itemized sales · 2017–2026 · Candidate mapping
              - paragraph [ref=e223]: Cefuroxime leads at ₱39.4M in net sales.
              - button "View ingredient sales" [ref=e224] [cursor=pointer]
          - group [ref=e225]:
            - generic "ABC research & methods Candidate research" [ref=e226] [cursor=pointer]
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
          - heading "Sales overview" [level=2] [ref=e228]
          - heading "Sales review" [level=2] [ref=e230]
          - heading "Sales breakdowns" [level=2] [ref=e232]
          - heading "Planning evidence" [level=2] [ref=e234]
          - generic "Sales figures" [ref=e235]:
            - generic [ref=e236]:
              - term [ref=e237]: Net sales
              - definition [ref=e238]: ₱140,199,403
            - generic [ref=e239]:
              - term [ref=e240]: Gross margin
              - definition [ref=e241]: 50.10%
              - definition [ref=e242]: Sales with recorded costs
            - generic [ref=e243]:
              - term [ref=e244]: Margin record coverage
              - definition [ref=e245]: 92.31%
              - definition [ref=e246]: Share of net sales with cost records
          - region [ref=e247]:
            - heading "Products to review" [level=3] [ref=e248]
            - list "Products to review" [ref=e249]:
              - listitem [ref=e250]:
                - strong [ref=e251]: SPEEDA
                - generic [ref=e252]: Review customer requirements and service availability
              - listitem [ref=e253]:
                - strong [ref=e254]: SHARJVAX
                - generic [ref=e255]: Reconcile records missing paired cost support
              - listitem [ref=e256]:
                - strong [ref=e257]: SEROALBUMIN
                - generic [ref=e258]: Review customer requirements and service availability
            - button "View sales evidence" [ref=e259] [cursor=pointer]
          - region [ref=e260]:
            - heading "Study results" [level=3] [ref=e261]
            - list [ref=e262]:
              - listitem [ref=e263]:
                - generic [ref=e264]: Ingredient planning
                - generic [ref=e265]: "Led by large orders: plan for readiness"
                - strong [ref=e266]: 59%51 ingredients
                - generic [ref=e267]: In Oct 2024–Sep 2026, 59% of medicine sales came from ingredients led by large orders, where a monthly forecast does not help; plan for r…
              - listitem [ref=e268]:
                - generic [ref=e269]: Product families
                - strong [ref=e270]: See finding
                - generic [ref=e271]: Most top families (91 of 112) sell irregularly, so plan to be ready rather than reorder on a schedule.
                - generic [ref=e272]: Candidate mapping
              - listitem [ref=e273]:
                - generic [ref=e274]: New-product retention
                - generic [ref=e275]: Still sold in year 2
                - strong [ref=e276]: 23.4%
                - generic [ref=e277]: "Most new products don't last: only 23% still sell in their second year."
              - listitem [ref=e278]:
                - generic [ref=e279]: Product-group sales
                - generic [ref=e280]: From big orders
                - strong [ref=e281]: 50%
                - generic [ref=e282]: 50% of recent sales come from big orders; only 2% from steady sellers.
            - button "View planning studies" [ref=e283] [cursor=pointer]
```

# Test source

```ts
  58  |   await expect(page.locator('#productTable tbody details').first()).toContainText('Product provenance')
  59  |   const downloadPromise = page.waitForEvent('download')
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
> 158 |   await page.locator('#customDateStart').fill('2026-01-01')
      |              ^ Error: page.selectOption: Test timeout of 240000ms exceeded.
  159 |   await page.locator('#customDateStart').press('Tab')
  160 |   await page.locator('#customDateEnd').fill('2026-09-30')
  161 |   await page.locator('#customDateEnd').press('Tab')
  162 |   await page.selectOption('#productCategorySelect','Medical')
  163 |   await page.selectOption('#productCohortSelect','all')
  164 |   await expect(page.locator('#productScopeText')).toContainText('Medical')
  165 |   const eligible = api.rows.filter((row:any)=>row.category==='Medical' && row.evidence!=='estimate' &&
  166 |     row.revenue!=null && row.date>='2026-01-01' && row.date<='2026-09-30')
  167 |   const groups = new Map<string,{positive:number,net:number,months:Set<string>}>()
  168 |   for (const row of eligible) {
  169 |     const id = row.canonical_group_id || String(row.canonical_title || row.product || '').trim() || 'Unspecified product'
  170 |     const group = groups.get(id) ?? {positive:0,net:0,months:new Set<string>()}
  171 |     group.net += Number(row.revenue)
  172 |     group.positive += Number(row.positive_sales)
  173 |     group.months.add(row.date.slice(0,7))
  174 |     groups.set(id,group)
  175 |   }
  176 |   expect(groups.size).toBeGreaterThan(0)
  177 |   const ranked = [...groups].sort(([a,x],[b,y])=>y.positive-x.positive || a.localeCompare(b))
  178 |   await page.locator('#productLookupDetails > summary').click()
  179 |   const table = page.locator('#productTable tbody tr')
  180 |   await expect(table.first().locator('td').first()).toHaveText('1')
  181 |   await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  182 |   const download = page.waitForEvent('download')
  183 |   await page.getByRole('button',{name:'Export Selected product rows CSV',exact:true}).click()
  184 |   const file = await download
  185 |   const bytes = await readFile((await file.path())!)
  186 |   const [columns,...values] = bytes.toString('utf8').trim().split('\r\n').map(line=>
  187 |     [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(field=>field[1].replace(/""/g,'"')))
  188 |   expect(values).toHaveLength(ranked.length)
  189 |   for (const [index, fields] of values.entries()) {
  190 |     const row = Object.fromEntries(columns.map((column,i)=>[column,fields[i]]))
  191 |     const [id,expected] = ranked[index]
  192 |     expect(row['Rank']).toBe(String(index+1))
  193 |     expect(row['Reporting ID']).toBe(id)
  194 |     expect(row.Category).toBe('Medical')
  195 |     expect(row['Dataset ID']).toBe(release.dataset_id)
  196 |     expect(Number(row['Net sales PHP'])).toBeCloseTo(expected.net,2)
  197 |     expect(Number(row['Positive sales PHP'])).toBeCloseTo(expected.positive,2)
  198 |     expect(Number(row['Observed months'])).toBe(expected.months.size)
  199 |     expect(row['Reporting scope']).toBe('Jan 1, 2026 – Sep 30, 2026')
  200 |     if (index < await table.count()) await expect(table.nth(index).locator('td').nth(1)).toHaveText(row['Source product label'])
  201 |   }
  202 |   await writeFile(info.outputPath('product-filter-parity.json'),JSON.stringify({category:'Medical',start:'2026-01-01',end:'2026-09-30',
  203 |     dataset_id:release.dataset_id,rows:ranked.length,observed_months:new Set(eligible.map((row:any)=>row.date.slice(0,7))).size,
  204 |     csv_sha256:createHash('sha256').update(bytes).digest('hex')},null,2))
  205 | })
  206 | 
```