# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: step3-visual-acceptance.spec.ts >> Settled nine-page captures support scoped visual acceptance
- Location: e2e\step3-visual-acceptance.spec.ts:28:1

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 34

- Array []
+ Array [
+   Object {
+     "id": "color-contrast",
+     "nodes": Array [
+       Array [
+         "tr:nth-child(1) > td:nth-child(9) > .sales-quality.sales-quality-warning",
+       ],
+       Array [
+         "tr:nth-child(2) > td:nth-child(9) > .sales-quality.sales-quality-warning",
+       ],
+       Array [
+         "tr:nth-child(3) > td:nth-child(9) > .sales-quality.sales-quality-warning",
+       ],
+       Array [
+         "tr:nth-child(4) > td:nth-child(9) > .sales-quality.sales-quality-warning",
+       ],
+       Array [
+         "tr:nth-child(5) > td:nth-child(9) > .sales-quality.sales-quality-warning",
+       ],
+       Array [
+         "tr:nth-child(6) > td:nth-child(9) > .sales-quality.sales-quality-warning",
+       ],
+       Array [
+         "tr:nth-child(7) > td:nth-child(9) > .sales-quality.sales-quality-warning",
+       ],
+       Array [
+         "tr:nth-child(8) > td:nth-child(9) > .sales-quality.sales-quality-warning",
+       ],
+       Array [
+         "tr:nth-child(9) > td:nth-child(9) > .sales-quality.sales-quality-warning",
+       ],
+     ],
+   },
+ ]
```

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 10

- Array []
+ Array [
+   Object {
+     "id": "scrollable-region-focusable",
+     "nodes": Array [
+       Array [
+         "section[aria-labelledby=\"weatherEffectTitle\"] > .uploaded-data-table-wrap",
+       ],
+     ],
+   },
+ ]
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - button "Open Next.js Dev Tools" [ref=e7] [cursor=pointer]
  - alert [ref=e11]
  - generic [ref=e12]:
    - complementary [ref=e13]:
      - generic [ref=e15]:
        - img "MedShield logo" [ref=e17]
        - generic [ref=e18]:
          - generic [ref=e19]: MedShield
          - generic [ref=e20]: Pharma Corp.
      - navigation [ref=e21]:
        - generic [ref=e22]: Analytics
        - button "Overview" [ref=e23] [cursor=pointer]
        - button "Sales Diagnostics" [ref=e30] [cursor=pointer]
        - button "Product Prioritization" [ref=e34] [cursor=pointer]
        - button "Area Prioritization" [ref=e38] [cursor=pointer]
        - generic [ref=e43]: DSS
        - button "Forecast Modeling" [ref=e44] [cursor=pointer]
        - button "Prescriptive Planning" [ref=e47] [cursor=pointer]
        - button "Data Source" [ref=e51] [cursor=pointer]
        - button "View Sales Data" [ref=e56] [cursor=pointer]
        - button "Weather API Validation" [ref=e61] [cursor=pointer]
        - link "Itemized sales preview" [ref=e65] [cursor=pointer]:
          - /url: /itemized-preview
      - generic [ref=e70]:
        - group "Signed-in MedShield account" [ref=e72]:
          - generic [ref=e73]: MS
          - generic [ref=e74]:
            - generic [ref=e75]: Workspace access
            - generic [ref=e76]: Admin
            - generic [ref=e77]: admin@medshield.com
        - generic [ref=e80]:
          - button "Open help" [ref=e81] [cursor=pointer]
          - button "Log Out" [ref=e85] [cursor=pointer]
        - generic [ref=e89]: v2.5 Enterprise Decision Support
    - main [ref=e90]:
      - generic [ref=e92]:
        - button "Open navigation" [active] [ref=e93] [cursor=pointer]
        - generic [ref=e95]:
          - generic [ref=e96]: Weather API Validation
          - generic [ref=e97]: Validate PAGASA history and provider weather proxies stored in Databricks
      - generic [ref=e98]:
        - generic [ref=e99]: Exclude Contracts · 2017–2026 · Approval pending
        - group [ref=e100]:
          - generic "Source details" [ref=e101]
      - generic [ref=e102]:
        - text: ▸ Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details
        - region "Weather API Validation" [ref=e104]:
          - generic [ref=e105]:
            - generic [ref=e106]:
              - generic [ref=e107]: Weather API Validation
              - generic [ref=e108]: Compare PAGASA history with labeled NASA POWER / Open-Meteo proxies. Historical agreement does not establish forecast accuracy.
            - button "Refresh selected API" [disabled] [ref=e110]
          - generic [ref=e111]:
            - generic [ref=e112]:
              - generic [ref=e113]: Provider / model
              - combobox "Provider / model" [ref=e114]:
                - option "PAGASA official history" [selected]
                - option "NASA POWER proxy"
                - option "Open-Meteo ERA5 proxy"
                - option "Open-Meteo ERA5-Seamless proxy"
                - option "Open-Meteo ECMWF IFS proxy"
            - generic [ref=e115]:
              - generic [ref=e116]: Territory point
              - combobox "Territory point" [ref=e117]:
                - option "All Territories" [selected]
                - option "Albay"
                - option "Batangas"
                - option "Camarines Norte"
                - option "Camarines Sur"
                - option "Catanduanes"
                - option "Cavite"
                - option "Laguna"
                - option "Marinduque"
                - option "Masbate"
                - option "Metro Manila"
                - option "Occidental Mindoro"
                - option "Oriental Mindoro"
                - option "Palawan"
                - option "Quezon"
                - option "Rizal"
                - option "Romblon"
                - option "Sorsogon"
            - generic [ref=e118]:
              - generic [ref=e119]: Year
              - combobox "Year" [ref=e120]:
                - option "All Years"
                - option "2026"
                - option "2025"
                - option "2024" [selected]
                - option "2023"
                - option "2022"
                - option "2021"
                - option "2020"
                - option "2019"
                - option "2018"
                - option "2017"
            - generic [ref=e121]:
              - generic [ref=e122]: Observation grain
              - strong [ref=e123]: Monthly observations
            - generic [ref=e124]:
              - generic [ref=e125]: Columns
              - combobox "Columns" [ref=e126]:
                - option "Compact" [selected]
                - option "Full evidence"
          - generic [ref=e127]: PAGASA | Databricks Gold | Monthly aggregate | 2024-01 to 2024-12 · Candidate
          - table [ref=e129]:
            - rowgroup [ref=e130]:
              - row [ref=e131]:
                - columnheader "Period" [ref=e132]
                - columnheader "Area" [ref=e133]
                - columnheader "Provider" [ref=e134]
                - columnheader "Rainfall" [ref=e135]
            - rowgroup [ref=e136]:
              - row [ref=e137]:
                - cell "2024-01" [ref=e138]
                - cell "Batangas" [ref=e139]
                - cell "PAGASA" [ref=e140]
                - cell "14.2 mm" [ref=e141]
              - row [ref=e142]:
                - cell "2024-01" [ref=e143]
                - cell "Camarines Norte" [ref=e144]
                - cell "PAGASA" [ref=e145]
                - cell "546.0 mm" [ref=e146]
              - row [ref=e147]:
                - cell "2024-01" [ref=e148]
                - cell "Cavite" [ref=e149]
                - cell "PAGASA" [ref=e150]
                - cell "1.0 mm" [ref=e151]
              - row [ref=e152]:
                - cell "2024-01" [ref=e153]
                - cell "Quezon" [ref=e154]
                - cell "PAGASA" [ref=e155]
                - cell "104.1 mm" [ref=e156]
              - row [ref=e157]:
                - cell "2024-02" [ref=e158]
                - cell "Batangas" [ref=e159]
                - cell "PAGASA" [ref=e160]
                - cell "11.8 mm" [ref=e161]
              - row [ref=e162]:
                - cell "2024-02" [ref=e163]
                - cell "Camarines Norte" [ref=e164]
                - cell "PAGASA" [ref=e165]
                - cell "99.5 mm" [ref=e166]
              - row [ref=e167]:
                - cell "2024-02" [ref=e168]
                - cell "Cavite" [ref=e169]
                - cell "PAGASA" [ref=e170]
                - cell "2.6 mm" [ref=e171]
              - row [ref=e172]:
                - cell "2024-02" [ref=e173]
                - cell "Quezon" [ref=e174]
                - cell "PAGASA" [ref=e175]
                - cell "28.3 mm" [ref=e176]
              - row [ref=e177]:
                - cell "2024-03" [ref=e178]
                - cell "Batangas" [ref=e179]
                - cell "PAGASA" [ref=e180]
                - cell "6.0 mm" [ref=e181]
              - row [ref=e182]:
                - cell "2024-03" [ref=e183]
                - cell "Camarines Norte" [ref=e184]
                - cell "PAGASA" [ref=e185]
                - cell "97.5 mm" [ref=e186]
              - row [ref=e187]:
                - cell "2024-03" [ref=e188]
                - cell "Cavite" [ref=e189]
                - cell "PAGASA" [ref=e190]
                - cell "8.7 mm" [ref=e191]
              - row [ref=e192]:
                - cell "2024-03" [ref=e193]
                - cell "Quezon" [ref=e194]
                - cell "PAGASA" [ref=e195]
                - cell "151.2 mm" [ref=e196]
              - row [ref=e197]:
                - cell "2024-04" [ref=e198]
                - cell "Batangas" [ref=e199]
                - cell "PAGASA" [ref=e200]
                - cell "0.0 mm" [ref=e201]
              - row [ref=e202]:
                - cell "2024-04" [ref=e203]
                - cell "Camarines Norte" [ref=e204]
                - cell "PAGASA" [ref=e205]
                - cell "9.6 mm" [ref=e206]
              - row [ref=e207]:
                - cell "2024-04" [ref=e208]
                - cell "Cavite" [ref=e209]
                - cell "PAGASA" [ref=e210]
                - cell "0.0 mm" [ref=e211]
              - row [ref=e212]:
                - cell "2024-04" [ref=e213]
                - cell "Quezon" [ref=e214]
                - cell "PAGASA" [ref=e215]
                - cell "5.6 mm" [ref=e216]
              - row [ref=e217]:
                - cell "2024-05" [ref=e218]
                - cell "Batangas" [ref=e219]
                - cell "PAGASA" [ref=e220]
                - cell "134.7 mm" [ref=e221]
              - row [ref=e222]:
                - cell "2024-05" [ref=e223]
                - cell "Camarines Norte" [ref=e224]
                - cell "PAGASA" [ref=e225]
                - cell "161.3 mm" [ref=e226]
              - row [ref=e227]:
                - cell "2024-05" [ref=e228]
                - cell "Cavite" [ref=e229]
                - cell "PAGASA" [ref=e230]
                - cell "113.4 mm" [ref=e231]
              - row [ref=e232]:
                - cell "2024-05" [ref=e233]
                - cell "Quezon" [ref=e234]
                - cell "PAGASA" [ref=e235]
                - cell "498.4 mm" [ref=e236]
              - row [ref=e237]:
                - cell "2024-06" [ref=e238]
                - cell "Batangas" [ref=e239]
                - cell "PAGASA" [ref=e240]
                - cell "258.3 mm" [ref=e241]
              - row [ref=e242]:
                - cell "2024-06" [ref=e243]
                - cell "Camarines Norte" [ref=e244]
                - cell "PAGASA" [ref=e245]
                - cell "195.4 mm" [ref=e246]
              - row [ref=e247]:
                - cell "2024-06" [ref=e248]
                - cell "Cavite" [ref=e249]
                - cell "PAGASA" [ref=e250]
                - cell "248.4 mm" [ref=e251]
              - row [ref=e252]:
                - cell "2024-06" [ref=e253]
                - cell "Quezon" [ref=e254]
                - cell "PAGASA" [ref=e255]
                - cell "214.2 mm" [ref=e256]
              - row [ref=e257]:
                - cell "2024-07" [ref=e258]
                - cell "Batangas" [ref=e259]
                - cell "PAGASA" [ref=e260]
                - cell "488.8 mm" [ref=e261]
              - row [ref=e262]:
                - cell "2024-07" [ref=e263]
                - cell "Camarines Norte" [ref=e264]
                - cell "PAGASA" [ref=e265]
                - cell "286.7 mm" [ref=e266]
              - row [ref=e267]:
                - cell "2024-07" [ref=e268]
                - cell "Cavite" [ref=e269]
                - cell "PAGASA" [ref=e270]
                - cell "515.8 mm" [ref=e271]
              - row [ref=e272]:
                - cell "2024-07" [ref=e273]
                - cell "Quezon" [ref=e274]
                - cell "PAGASA" [ref=e275]
                - cell "450.0 mm" [ref=e276]
              - row [ref=e277]:
                - cell "2024-08" [ref=e278]
                - cell "Batangas" [ref=e279]
                - cell "PAGASA" [ref=e280]
                - cell "183.8 mm" [ref=e281]
              - row [ref=e282]:
                - cell "2024-08" [ref=e283]
                - cell "Camarines Norte" [ref=e284]
                - cell "PAGASA" [ref=e285]
                - cell "142.8 mm" [ref=e286]
              - row [ref=e287]:
                - cell "2024-08" [ref=e288]
                - cell "Cavite" [ref=e289]
                - cell "PAGASA" [ref=e290]
                - cell "260.9 mm" [ref=e291]
              - row [ref=e292]:
                - cell "2024-08" [ref=e293]
                - cell "Quezon" [ref=e294]
                - cell "PAGASA" [ref=e295]
                - cell "189.8 mm" [ref=e296]
              - row [ref=e297]:
                - cell "2024-09" [ref=e298]
                - cell "Batangas" [ref=e299]
                - cell "PAGASA" [ref=e300]
                - cell "178.2 mm" [ref=e301]
              - row [ref=e302]:
                - cell "2024-09" [ref=e303]
                - cell "Camarines Norte" [ref=e304]
                - cell "PAGASA" [ref=e305]
                - cell "506.0 mm" [ref=e306]
              - row [ref=e307]:
                - cell "2024-09" [ref=e308]
                - cell "Cavite" [ref=e309]
                - cell "PAGASA" [ref=e310]
                - cell "359.0 mm" [ref=e311]
              - row [ref=e312]:
                - cell "2024-09" [ref=e313]
                - cell "Quezon" [ref=e314]
                - cell "PAGASA" [ref=e315]
                - cell "484.0 mm" [ref=e316]
              - row [ref=e317]:
                - cell "2024-10" [ref=e318]
                - cell "Batangas" [ref=e319]
                - cell "PAGASA" [ref=e320]
                - cell "670.0 mm" [ref=e321]
              - row [ref=e322]:
                - cell "2024-10" [ref=e323]
                - cell "Camarines Norte" [ref=e324]
                - cell "PAGASA" [ref=e325]
                - cell "913.1 mm" [ref=e326]
              - row [ref=e327]:
                - cell "2024-10" [ref=e328]
                - cell "Cavite" [ref=e329]
                - cell "PAGASA" [ref=e330]
                - cell "302.7 mm" [ref=e331]
              - row [ref=e332]:
                - cell "2024-10" [ref=e333]
                - cell "Quezon" [ref=e334]
                - cell "PAGASA" [ref=e335]
                - cell "483.7 mm" [ref=e336]
              - row [ref=e337]:
                - cell "2024-11" [ref=e338]
                - cell "Batangas" [ref=e339]
                - cell "PAGASA" [ref=e340]
                - cell "39.4 mm" [ref=e341]
              - row [ref=e342]:
                - cell "2024-11" [ref=e343]
                - cell "Camarines Norte" [ref=e344]
                - cell "PAGASA" [ref=e345]
                - cell "670.5 mm" [ref=e346]
              - row [ref=e347]:
                - cell "2024-11" [ref=e348]
                - cell "Cavite" [ref=e349]
                - cell "PAGASA" [ref=e350]
                - cell "81.9 mm" [ref=e351]
              - row [ref=e352]:
                - cell "2024-11" [ref=e353]
                - cell "Quezon" [ref=e354]
                - cell "PAGASA" [ref=e355]
                - cell "330.5 mm" [ref=e356]
              - row [ref=e357]:
                - cell "2024-12" [ref=e358]
                - cell "Batangas" [ref=e359]
                - cell "PAGASA" [ref=e360]
                - cell "205.3 mm" [ref=e361]
              - row [ref=e362]:
                - cell "2024-12" [ref=e363]
                - cell "Camarines Norte" [ref=e364]
                - cell "PAGASA" [ref=e365]
                - cell "1185.5 mm" [ref=e366]
              - row [ref=e367]:
                - cell "2024-12" [ref=e368]
                - cell "Cavite" [ref=e369]
                - cell "PAGASA" [ref=e370]
                - cell "126.0 mm" [ref=e371]
              - row [ref=e372]:
                - cell "2024-12" [ref=e373]
                - cell "Quezon" [ref=e374]
                - cell "PAGASA" [ref=e375]
                - cell "1146.2 mm" [ref=e376]
          - generic [ref=e377]: 48 weather records · 0 sales matches
          - group [ref=e379]:
            - generic "Coverage and interpretation" [ref=e380] [cursor=pointer]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | import { writeFile } from 'node:fs/promises'
  3  | import path from 'node:path'
  4  | import { signInToReadyDashboard } from './helpers/dashboard'
  5  | 
  6  | test('Financial scope selector retains a compact single-row height at every viewport', async ({ page }, info) => {
  7  |   test.setTimeout(150000)
  8  |   await signInToReadyDashboard(page)
  9  |   const records: unknown[] = []
  10 |   for (const width of [1440, 824, 390, 320]) {
  11 |     await page.setViewportSize({ width, height: 900 })
  12 |     const geometry = await page.locator('.sales-scope-control:visible').evaluate(control => {
  13 |       const select = control.querySelector('select')!
  14 |       const label = select.closest('label')!
  15 |       return { width: innerWidth, select: select.getBoundingClientRect().toJSON(), label: label.getBoundingClientRect().toJSON(),
  16 |         direction: getComputedStyle(control).flexDirection, labelFlex: getComputedStyle(label).flex,
  17 |         selectHeight: getComputedStyle(select).height, documentWidth: document.documentElement.scrollWidth }
  18 |     })
  19 |     records.push(geometry)
  20 |     await writeFile(info.outputPath('geometry.json'), JSON.stringify(records, null, 2))
  21 |     await page.screenshot({ path: info.outputPath(`overview-${width}.png`) })
  22 |     expect.soft(geometry.select.height, `single-line selector at ${width}px`).toBeLessThanOrEqual(48)
  23 |     expect.soft(geometry.select.height).toBeGreaterThanOrEqual(36)
  24 |     expect.soft(geometry.documentWidth).toBeLessThanOrEqual(width + 1)
  25 |   }
  26 | })
  27 | 
  28 | test('Settled nine-page captures support scoped visual acceptance', async ({ page }, info) => {
  29 |   test.setTimeout(360000)
  30 |   page.setDefaultTimeout(15000)
  31 |   await signInToReadyDashboard(page)
  32 |   const ids = await page.locator('[data-dashboard-page]').evaluateAll(nodes => nodes.map(n => n.getAttribute('data-dashboard-page')))
  33 |   expect(ids).toHaveLength(9)
  34 |   const records: unknown[] = []
  35 |   for (const width of [1440, 824, 390]) {
  36 |     await page.setViewportSize({ width, height: 900 })
  37 |     await expect(page.locator('body')).toHaveAttribute('data-nav-state', width <= 1024 ? 'hidden' : 'expanded')
  38 |     for (const id of ids) {
  39 |       if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  40 |       await page.locator(`[data-dashboard-page="${id}"]`).click()
  41 |       const active = page.locator(`#page-${id}`)
  42 |       await expect(active).toHaveClass(/active/)
  43 |       await expect.poll(() => active.locator('p').evaluateAll(nodes => nodes.filter(n =>
  44 |         n.getClientRects().length > 0 && /^Loading[ .…]/i.test(n.textContent?.trim() || '')
  45 |       ).map(n => n.textContent)), { timeout: 90000, message: `${id} must settle before visual capture` }).toEqual([])
  46 |       await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  47 |       const audit = await page.evaluate(async () => {
  48 |         const result = await (window as any).axe.run('.medshield-root', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
  49 |         return { violations: result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => n.target) })),
  50 |           documentWidth: document.documentElement.scrollWidth }
  51 |       })
  52 |       records.push({ id, width, ...audit })
  53 |       await writeFile(info.outputPath('settled.json'), JSON.stringify(records, null, 2))
  54 |       await page.screenshot({ path: info.outputPath(`${id}-${width}.png`), fullPage: true, animations: 'disabled' })
> 55 |       expect.soft(audit.violations).toEqual([])
     |                                     ^ Error: expect(received).toEqual(expected) // deep equality
  56 |       expect.soft(audit.documentWidth).toBeLessThanOrEqual(width + 1)
  57 |     }
  58 |   }
  59 | })
  60 | 
  61 | test('Ledger summary keeps exact amounts on one line on narrow screens', async ({ page }, info) => {
  62 |   test.setTimeout(150000)
  63 |   await signInToReadyDashboard(page)
  64 |   await page.locator('[data-dashboard-page="sales-data"]').click()
  65 |   await expect(page.locator('#salesComputationGrid .sales-status-value')).toHaveCount(4, { timeout: 90000 })
  66 |   const records: unknown[] = []
  67 |   for (const width of [390, 320, 824, 1440]) {
  68 |     await page.setViewportSize({ width, height: 900 })
  69 |     const values = await page.locator('#salesComputationGrid .sales-status-value').evaluateAll(nodes => nodes.map(node => {
  70 |       const range = document.createRange(); range.selectNodeContents(node)
  71 |       return { text: node.textContent, lines: range.getClientRects().length, width: node.clientWidth, contentWidth: node.scrollWidth }
  72 |     }))
  73 |     records.push({ width, values })
  74 |     await writeFile(info.outputPath('ledger-geometry.json'), JSON.stringify(records, null, 2))
  75 |     await page.screenshot({ path: info.outputPath(`ledger-${width}.png`) })
  76 |     for (const value of values) {
  77 |       expect.soft(value.lines, `whole summary value at ${width}: ${value.text}`).toBe(1)
  78 |       expect.soft(value.contentWidth).toBeLessThanOrEqual(value.width + 1)
  79 |     }
  80 |   }
  81 | })
  82 | 
```