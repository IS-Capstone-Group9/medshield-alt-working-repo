# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: descriptive-live.spec.ts >> SO2 medical product ranking, Jan–Sep dates and coverage agree with gateway and native CSV
- Location: e2e\descriptive-live.spec.ts:134:1

# Error details

```
Error: response.json: Protocol error (Network.getResponseBody): Request content was evicted from inspector cache
Response body is not available for a response that was navigated away from. Read response.body() before triggering any navigation.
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
          - heading "Product Prioritization" [active] [level=1] [ref=e100]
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
                  - generic "Exports" [ref=e120] [cursor=pointer]
            - button "Filters" [ref=e121] [cursor=pointer]
        - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
        - generic [ref=e125]:
          - region "Product ranking and ABC concentration" [ref=e126]:
            - generic [ref=e127]:
              - generic [ref=e128]:
                - generic [ref=e129]:
                  - generic [ref=e130]: Top products by sales
                  - generic [ref=e131]: Top 6 selected names · Positive sales and adjustments in pesos
                - generic [ref=e132]: Candidate
              - generic [ref=e133]:
                - paragraph [ref=e134]: "All Time · 2017–2026 YTD · Yearly · All · Recorded net sales: ₱638,015,352 across 5623 names."
                - paragraph [ref=e135]: SPEEDA leads with ₱27,203,971 in sales before adjustments.
                - button "Export selected rows" [ref=e136] [cursor=pointer]
              - 'img "Top 6 product names: positive amounts and negative adjustments. Exact values follow the chart." [ref=e138]'
              - group [ref=e139]:
                - generic "Exact amounts and negative adjustments" [ref=e140] [cursor=pointer]
            - region [ref=e141]:
              - heading "How sales are spread" [level=3] [ref=e142]
              - paragraph [ref=e143]: All Time · 2017–2026 YTD · Yearly · All categories · Candidate ABC
              - status [ref=e144]: Positive sales before adjustments · All matching products
              - generic [ref=e145]:
                - generic [ref=e146]:
                  - img "Share of positive sales by ABC group" [ref=e147]
                  - generic:
                    - strong: ₱639.6M
                    - generic: Positive sales
                - list [ref=e148]:
                  - listitem [ref=e149]:
                    - generic [ref=e151]: A · Largest contributors
                    - strong [ref=e152]: 80.0%
                  - listitem [ref=e153]:
                    - generic [ref=e155]: B · Next contributors
                    - strong [ref=e156]: 15.0%
                  - listitem [ref=e157]:
                    - generic [ref=e159]: C · Remaining contributors
                    - strong [ref=e160]: 5.0%
              - group [ref=e161]:
                - generic "Exact shares and method" [ref=e162] [cursor=pointer]
          - group [ref=e163]:
            - generic "Search products and exact sales" [ref=e164] [cursor=pointer]
          - group [ref=e165]:
            - generic "Sales concentration details" [ref=e166] [cursor=pointer]
          - group [ref=e167]:
            - generic [ref=e168]:
              - heading "Products by area" [level=2] [ref=e169]
              - status [ref=e170]: Loading from Gold…
              - paragraph
              - button "View products by area" [ref=e171] [cursor=pointer]
          - group [ref=e172]:
            - generic [ref=e173]:
              - heading "Product catalog" [level=2] [ref=e174]
              - status [ref=e175]: Loading from Gold…
              - generic [ref=e176]:
                - generic [ref=e177]:
                  - term [ref=e178]: Product names
                  - definition [ref=e179]: –
                - generic [ref=e180]:
                  - term [ref=e181]: New in 2026
                  - definition [ref=e182]: –
                - generic [ref=e183]:
                  - term [ref=e184]: Not sold since 2024
                  - definition [ref=e185]: –
                - generic [ref=e186]:
                  - term [ref=e187]: Grouped
                  - definition [ref=e188]: –
              - button "Download full list (CSV)" [disabled] [ref=e190]
              - group [ref=e191]:
                - generic "Browse catalog" [ref=e192] [cursor=pointer]
          - group [ref=e193]:
            - generic [ref=e194]:
              - heading "Sales by active ingredient" [level=2] [ref=e195]
              - status [ref=e196]: Loading from Gold…
              - paragraph
              - button "View ingredient sales" [ref=e197] [cursor=pointer]
          - group [ref=e198]:
            - generic "ABC research & methods Candidate research" [ref=e199] [cursor=pointer]
          - heading "Sales overview" [level=2] [ref=e201]
          - heading "Sales review" [level=2] [ref=e203]
          - heading "Sales breakdowns" [level=2] [ref=e205]
          - heading "Planning evidence" [level=2] [ref=e207]
          - generic "Sales figures" [ref=e208]:
            - generic [ref=e209]:
              - term [ref=e210]: Net sales
              - definition [ref=e211]: ₱638,015,352
            - generic [ref=e212]:
              - term [ref=e213]: Gross margin
              - definition [ref=e214]: 59.03%
              - definition [ref=e215]: Sales with recorded costs
            - generic [ref=e216]:
              - term [ref=e217]: Margin record coverage
              - definition [ref=e218]: 91.60%
              - definition [ref=e219]: Share of net sales with cost records
          - region [ref=e220]:
            - heading "Products to review" [level=3] [ref=e221]
            - list "Products to review" [ref=e222]:
              - listitem [ref=e223]:
                - strong [ref=e224]: SPEEDA
                - generic [ref=e225]: Reconcile records missing paired cost support
              - listitem [ref=e226]:
                - strong [ref=e227]: PROFUREX 750MG
                - generic [ref=e228]: Reconcile records missing paired cost support
              - listitem [ref=e229]:
                - strong [ref=e230]: SHARJVAX
                - generic [ref=e231]: Reconcile records missing paired cost support
            - button "View sales evidence" [ref=e232] [cursor=pointer]
          - region [ref=e233]:
            - heading "Study results" [level=3] [ref=e234]
            - list [ref=e235]:
              - listitem [ref=e236]:
                - generic [ref=e237]: Ingredient planning
                - strong [ref=e238]: Loading…
                - generic [ref=e239]: Loading from the warehouse…
              - listitem [ref=e240]:
                - generic [ref=e241]: Product families
                - strong [ref=e242]: Loading…
                - generic [ref=e243]: Loading family classes…
                - generic [ref=e244]: Candidate mapping
              - listitem [ref=e245]:
                - generic [ref=e246]: New-product retention
                - generic [ref=e247]: Still sold in year 2
                - strong [ref=e248]: 23.4%
                - generic [ref=e249]: "Most new products don't last: only 23% still sell in their second year."
              - listitem [ref=e250]:
                - generic [ref=e251]: Product-group sales
                - strong [ref=e252]: Loading…
                - generic [ref=e253]: Loading from Gold…
            - button "View planning studies" [ref=e254] [cursor=pointer]
```

# Test source

```ts
  39  |     expect(row[9]).toBe(expectedPolicy)
  40  |   }
  41  | 
  42  |   await page.getByRole('tab', { name: 'Growth & margin', exact: true }).click()
  43  |   await expect(page.locator('#marginChart')).toBeVisible()
  44  |   await expect(page.locator('#marginChart').locator('xpath=ancestor::div[contains(@class,"chart-card")]')).toContainText('Yearly Gross Margin')
  45  |   const margin = await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('marginChart')).data)
  46  |   expect(margin.labels).toHaveLength(10)
  47  |   await expect(page.getByRole('tab', { name: 'Quantities', exact: true })).toHaveCount(0)
  48  |   await page.screenshot({ path: testInfo.outputPath('sales.png'), fullPage: true })
  49  |   await openDashboardPage(page,'products')
  50  |   await page.locator('#productLookupDetails > summary').click()
  51  |   await expect(page.locator('#productPriorityScope')).toContainText('Recorded net sales: ₱638,015,352', { timeout: 60000 })
  52  |   await expect(page.locator('#productTable tbody tr')).toHaveCount(10)
  53  |   await expect(page.locator('#productTableStatus')).toContainText('Showing 1–10')
  54  |   await expect(page.locator('#productPriorityScope')).toContainText('ABC policy candidate — CEO approval pending')
  55  |   await expect(page.locator('#productTable thead th')).toHaveCount(6)
  56  |   await expect(page.locator('#productTable tbody details').first()).toContainText('Negative adjustments')
  57  |   await expect(page.locator('#productTable tbody details').first()).toContainText('Product provenance')
  58  |   const downloadPromise = page.waitForEvent('download')
  59  |   await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  60  |   await page.getByRole('button', {name:'Selected product rows CSV',exact:true}).click()
  61  |   const download = await downloadPromise
  62  |   const exported = await readFile((await download.path())!, 'utf8')
  63  |   // This exporter quotes every field; normalized source labels have no newlines.
  64  |   const records = exported.trim().split('\r\n').map(line => [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(match => match[1].replace(/""/g,'"')))
  65  |   const headers = records.shift()!
  66  |   const csv = records.map(record => { expect(record.length).toBe(headers.length); return Object.fromEntries(headers.map((key,i)=>[key,record[i]])) })
  67  |   expect(csv.length).toBeGreaterThan(100)
  68  |   expect(csv.every(row=>row['Fact Delta version']===expectedFactVersion)).toBeTruthy()
  69  |   const sum = (key: string) => csv.reduce((total,row)=>total+Number(row[key]),0)
  70  |   expect(sum('Net sales PHP')).toBeCloseTo(638015351.53,2)
  71  |   expect(sum('Positive sales PHP')+sum('Returns PHP')).toBeCloseTo(sum('Net sales PHP'),2)
  72  |   expect(csv.every(row=>row['Policy status']==='positive_sales_crossing_inclusive_v2_candidate')).toBeTruthy()
  73  |   await expect(page.locator('#page-products')).not.toContainText(/WHO VEN|Zero-Stockout|Surge Multiplier|Expand stock presence|Hospital demand similarity/)
  74  |   await expect(page.locator('#productPublicationLimits')).toContainText('Product-region recommendations are not published')
  75  |   await expect(page.locator('#page-products')).not.toContainText('Class A (70%)')
  76  |   await page.screenshot({ path: testInfo.outputPath('products.png'), fullPage: true })
  77  |   expect(errors).toEqual([])
  78  | })
  79  | 
  80  | test('descriptive API rejects broadened filters and preserves future empty years', async ({page, request}) => {
  81  |   test.setTimeout(150000)
  82  |   const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  83  |   await signInToReadyDashboard(page)
  84  |   const liveRequest = await credentials
  85  |   const authorization = (await liveRequest.allHeaders()).authorization
  86  |   const gateway = new URL('/api',liveRequest.url()).href
  87  |   expect(authorization).toBeTruthy()
  88  |   for (const path of ['/sales/summary?year=2024&year=2025','/sales/summary?year=2.025e3','/sales/transactions?search[x]=a','/weather/effects?year=2024&year=2025']) {
  89  |     const response = await request.get(gateway+path,{headers:{Authorization:authorization}})
  90  |     expect(response.status(),path).toBe(400)
  91  |   }
  92  |   const future=await request.get(gateway+'/sales/summary?year=2100',{headers:{Authorization:authorization}})
  93  |   expect(future.status()).toBe(200)
  94  |   const data=await future.json()
  95  |   expect(data.counts.rows).toBe(0)
  96  | })
  97  | 
  98  | test('authenticated descriptive endpoints identify the selected candidate', async ({ page, request }, testInfo) => {
  99  |   test.setTimeout(150000)
  100 |   const expectedVersion = process.env.MEDSHIELD_E2E_FACT_VERSION
  101 |   const expectedPolicy = process.env.MEDSHIELD_E2E_POLICY_VERSION
  102 |   expect(expectedVersion).toMatch(/^\d+$/)
  103 |   expect(expectedPolicy).toBeTruthy()
  104 |   const credentials = page.waitForRequest(req => new URL(req.url()).pathname === '/api/financial/dashboard')
  105 |   await signInToReadyDashboard(page)
  106 |   const liveRequest = await credentials
  107 |   const authorization = (await liveRequest.allHeaders()).authorization
  108 |   const gateway = new URL('/api',liveRequest.url()).href
  109 |   expect(authorization).toBeTruthy()
  110 |   const evidence: Record<string, unknown> = {}
  111 |   let dataset = ''
  112 |   for (const endpoint of ['/dashboard_status', '/sales/status', '/sales/sectors', '/sales/heatmap', '/seasonality/stl', '/products']) {
  113 |     const response = await request.get(gateway + endpoint, { headers: { Authorization: authorization } })
  114 |     expect(response.status(), endpoint).toBe(200)
  115 |     const identities: any[] = []
  116 |     const visit = (value: any) => {
  117 |       if (!value || typeof value !== 'object') return
  118 |       if (value.fact_delta_version !== undefined && value.dataset_id && value.policy_version) identities.push(value)
  119 |       else Object.values(value).forEach(visit)
  120 |     }
  121 |     visit(await response.json())
  122 |     expect(identities.length, endpoint + ' must expose release identity').toBeGreaterThan(0)
  123 |     for (const release of identities) {
  124 |       expect(String(release.fact_delta_version), endpoint).toBe(expectedVersion)
  125 |       expect(release.policy_version, endpoint).toBe(expectedPolicy)
  126 |       dataset ||= release.dataset_id
  127 |       expect(release.dataset_id, endpoint).toBe(dataset)
  128 |     }
  129 |     evidence[endpoint] = { status: response.status(), identity: identities[0], matching_identities: identities.length }
  130 |   }
  131 |   await testInfo.attach('candidate-api-identities', { body: JSON.stringify(evidence, null, 2), contentType: 'application/json' })
  132 | })
  133 | 
  134 | test('SO2 medical product ranking, Jan–Sep dates and coverage agree with gateway and native CSV', async ({page}, info) => {
  135 |   test.setTimeout(240000)
  136 |   const pending = page.waitForResponse(response => new URL(response.url()).pathname === '/api/sales/sectors' && response.ok(), {timeout:120000})
  137 |   await signInToReadyDashboard(page)
  138 |   await openDashboardPage(page,'products')
> 139 |   const api = await (await pending).json()
      |                                     ^ Error: response.json: Protocol error (Network.getResponseBody): Request content was evicted from inspector cache
  140 |   const release = api.source.release
  141 |   expect(release.fact_delta_version).toBe(0)
  142 |   await openDashboardFilters(page,'productFiltersButton')
  143 |   await page.selectOption('#descriptivePeriodSelect','custom')
  144 |   await page.selectOption('#chartGranularitySelect','monthly')
  145 |   await page.locator('#customDateStart').fill('2026-01-01')
  146 |   await page.locator('#customDateStart').press('Tab')
  147 |   await page.locator('#customDateEnd').fill('2026-09-30')
  148 |   await page.locator('#customDateEnd').press('Tab')
  149 |   await page.selectOption('#productCategorySelect','Medical')
  150 |   await page.selectOption('#productCohortSelect','all')
  151 |   await expect(page.locator('#productScopeText')).toContainText('Medical')
  152 |   const eligible = api.rows.filter((row:any)=>row.category==='Medical' && row.evidence!=='estimate' &&
  153 |     row.revenue!=null && row.date>='2026-01-01' && row.date<='2026-09-30')
  154 |   const groups = new Map<string,{positive:number,net:number,months:Set<string>}>()
  155 |   for (const row of eligible) {
  156 |     const id = row.canonical_group_id || String(row.canonical_title || row.product || '').trim() || 'Unspecified product'
  157 |     const group = groups.get(id) ?? {positive:0,net:0,months:new Set<string>()}
  158 |     group.net += Number(row.revenue)
  159 |     group.positive += Number(row.positive_sales)
  160 |     group.months.add(row.date.slice(0,7))
  161 |     groups.set(id,group)
  162 |   }
  163 |   expect(groups.size).toBeGreaterThan(0)
  164 |   const ranked = [...groups].sort(([a,x],[b,y])=>y.positive-x.positive || a.localeCompare(b))
  165 |   await page.locator('#productLookupDetails > summary').click()
  166 |   const table = page.locator('#productTable tbody tr')
  167 |   await expect(table.first().locator('td').first()).toHaveText('1')
  168 |   await page.locator('#productPageHeader .analytics-output-hub__menu > summary').click()
  169 |   const download = page.waitForEvent('download')
  170 |   await page.getByRole('button',{name:'Selected product rows CSV',exact:true}).click()
  171 |   const file = await download
  172 |   const bytes = await readFile((await file.path())!)
  173 |   const [columns,...values] = bytes.toString('utf8').trim().split('\r\n').map(line=>
  174 |     [...line.matchAll(/"((?:[^"]|"")*)"(?:,|$)/g)].map(field=>field[1].replace(/""/g,'"')))
  175 |   expect(values).toHaveLength(ranked.length)
  176 |   for (const [index, fields] of values.entries()) {
  177 |     const row = Object.fromEntries(columns.map((column,i)=>[column,fields[i]]))
  178 |     const [id,expected] = ranked[index]
  179 |     expect(row['Rank']).toBe(String(index+1))
  180 |     expect(row['Reporting ID']).toBe(id)
  181 |     expect(row.Category).toBe('Medical')
  182 |     expect(row['Dataset ID']).toBe(release.dataset_id)
  183 |     expect(Number(row['Net sales PHP'])).toBeCloseTo(expected.net,2)
  184 |     expect(Number(row['Positive sales PHP'])).toBeCloseTo(expected.positive,2)
  185 |     expect(Number(row['Observed months'])).toBe(expected.months.size)
  186 |     expect(row['Reporting scope']).toBe('Jan 1, 2026 – Sep 30, 2026')
  187 |     if (index < await table.count()) await expect(table.nth(index).locator('td').nth(1)).toHaveText(row['Source product label'])
  188 |   }
  189 |   await writeFile(info.outputPath('product-filter-parity.json'),JSON.stringify({category:'Medical',start:'2026-01-01',end:'2026-09-30',
  190 |     dataset_id:release.dataset_id,rows:ranked.length,observed_months:new Set(eligible.map((row:any)=>row.date.slice(0,7))).size,
  191 |     csv_sha256:createHash('sha256').update(bytes).digest('hex')},null,2))
  192 | })
  193 | 
```