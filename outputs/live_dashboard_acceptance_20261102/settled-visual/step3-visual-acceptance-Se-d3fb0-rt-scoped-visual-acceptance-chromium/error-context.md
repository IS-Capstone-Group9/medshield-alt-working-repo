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
+ Received  + 40

- Array []
+ Array [
+   Object {
+     "id": "color-contrast",
+     "nodes": Array [
+       Array [
+         "section[data-analytics-tab=\"revenue\"] > .analytics-output-hub__evidence",
+       ],
+       Array [
+         ".kpi-card:nth-child(1) > .kpi-label",
+       ],
+       Array [
+         "div[data-sales-metric-period=\"\"]",
+       ],
+       Array [
+         "#page-revenue > .kpi-grid > .kpi-card:nth-child(2) > .kpi-label",
+       ],
+       Array [
+         ".kpi-card:nth-child(2) > .kpi-sub",
+       ],
+       Array [
+         "#page-revenue > .kpi-grid > .kpi-card:nth-child(3) > .kpi-label",
+       ],
+       Array [
+         ".kpi-card:nth-child(3) > .kpi-sub",
+       ],
+       Array [
+         "#salesOutputScope",
+       ],
+       Array [
+         "#salesComparisonSubtitle",
+       ],
+       Array [
+         "#salesTrendReadCue",
+       ],
+       Array [
+         "#salesMovementCaption",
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
        - generic [ref=e103]:
          - region [ref=e104]:
            - paragraph [ref=e105]: Historical observations and provider proxies
            - heading "What observations and provider agreement are available?" [level=2] [ref=e106]
            - paragraph [ref=e107]: Use this page’s provider, location, year and weather-variable controls. These observations are not an official warning feed.
            - generic [ref=e108]:
              - generic [ref=e109]:
                - term [ref=e110]: Observation status
                - definition [ref=e111]: PAGASA | Databricks Gold | Monthly aggregate | 2024-01 to 2024-12 · Candidate
              - generic [ref=e112]:
                - term [ref=e113]: Coverage
                - definition [ref=e114]: 48 weather records · 0 sales matches
            - group "Weather API Validation outputs" [ref=e115]:
              - button "Download displayed summary" [ref=e116] [cursor=pointer]
              - button "Inspect weather observations" [ref=e117] [cursor=pointer]
              - button "Read provider evidence" [ref=e118] [cursor=pointer]
            - paragraph [ref=e119]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
            - group [ref=e120]:
              - generic "How to interpret these outputs" [ref=e121] [cursor=pointer]
          - region [ref=e122]:
            - generic [ref=e123]:
              - generic [ref=e124]:
                - heading "Weather API Validation" [level=2] [ref=e125]
                - generic [ref=e126]: Compare PAGASA history with labeled NASA POWER / Open-Meteo proxies. Historical agreement does not establish forecast accuracy.
              - button "Refresh selected API" [disabled] [ref=e128]
            - generic [ref=e129]:
              - generic [ref=e130]:
                - generic [ref=e131]: Provider / model
                - combobox "Provider / model" [ref=e132]:
                  - option "PAGASA official history" [selected]
                  - option "NASA POWER proxy"
                  - option "Open-Meteo ERA5 proxy"
                  - option "Open-Meteo ERA5-Seamless proxy"
                  - option "Open-Meteo ECMWF IFS proxy"
              - generic [ref=e133]:
                - generic [ref=e134]: Territory point
                - combobox "Territory point" [ref=e135]:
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
              - generic [ref=e136]:
                - generic [ref=e137]: Year
                - combobox "Year" [ref=e138]:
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
              - generic [ref=e139]:
                - generic [ref=e140]: Observation grain
                - strong [ref=e141]: Monthly observations
              - generic [ref=e142]:
                - generic [ref=e143]: Columns
                - combobox "Columns" [ref=e144]:
                  - option "Compact" [selected]
                  - option "Full evidence"
            - generic [ref=e145]: PAGASA | Databricks Gold | Monthly aggregate | 2024-01 to 2024-12 · Candidate
            - region "Weather observations, scroll for all columns" [ref=e146]:
              - table [ref=e147]:
                - rowgroup [ref=e148]:
                  - row [ref=e149]:
                    - columnheader "Period" [ref=e150]
                    - columnheader "Area" [ref=e151]
                    - columnheader "Provider" [ref=e152]
                    - columnheader "Rainfall" [ref=e153]
                - rowgroup [ref=e154]:
                  - row [ref=e155]:
                    - cell "2024-01" [ref=e156]
                    - cell "Batangas" [ref=e157]
                    - cell "PAGASA" [ref=e158]
                    - cell "14.2 mm" [ref=e159]
                  - row [ref=e160]:
                    - cell "2024-01" [ref=e161]
                    - cell "Camarines Norte" [ref=e162]
                    - cell "PAGASA" [ref=e163]
                    - cell "546.0 mm" [ref=e164]
                  - row [ref=e165]:
                    - cell "2024-01" [ref=e166]
                    - cell "Cavite" [ref=e167]
                    - cell "PAGASA" [ref=e168]
                    - cell "1.0 mm" [ref=e169]
                  - row [ref=e170]:
                    - cell "2024-01" [ref=e171]
                    - cell "Quezon" [ref=e172]
                    - cell "PAGASA" [ref=e173]
                    - cell "104.1 mm" [ref=e174]
                  - row [ref=e175]:
                    - cell "2024-02" [ref=e176]
                    - cell "Batangas" [ref=e177]
                    - cell "PAGASA" [ref=e178]
                    - cell "11.8 mm" [ref=e179]
                  - row [ref=e180]:
                    - cell "2024-02" [ref=e181]
                    - cell "Camarines Norte" [ref=e182]
                    - cell "PAGASA" [ref=e183]
                    - cell "99.5 mm" [ref=e184]
                  - row [ref=e185]:
                    - cell "2024-02" [ref=e186]
                    - cell "Cavite" [ref=e187]
                    - cell "PAGASA" [ref=e188]
                    - cell "2.6 mm" [ref=e189]
                  - row [ref=e190]:
                    - cell "2024-02" [ref=e191]
                    - cell "Quezon" [ref=e192]
                    - cell "PAGASA" [ref=e193]
                    - cell "28.3 mm" [ref=e194]
                  - row [ref=e195]:
                    - cell "2024-03" [ref=e196]
                    - cell "Batangas" [ref=e197]
                    - cell "PAGASA" [ref=e198]
                    - cell "6.0 mm" [ref=e199]
                  - row [ref=e200]:
                    - cell "2024-03" [ref=e201]
                    - cell "Camarines Norte" [ref=e202]
                    - cell "PAGASA" [ref=e203]
                    - cell "97.5 mm" [ref=e204]
                  - row [ref=e205]:
                    - cell "2024-03" [ref=e206]
                    - cell "Cavite" [ref=e207]
                    - cell "PAGASA" [ref=e208]
                    - cell "8.7 mm" [ref=e209]
                  - row [ref=e210]:
                    - cell "2024-03" [ref=e211]
                    - cell "Quezon" [ref=e212]
                    - cell "PAGASA" [ref=e213]
                    - cell "151.2 mm" [ref=e214]
                  - row [ref=e215]:
                    - cell "2024-04" [ref=e216]
                    - cell "Batangas" [ref=e217]
                    - cell "PAGASA" [ref=e218]
                    - cell "0.0 mm" [ref=e219]
                  - row [ref=e220]:
                    - cell "2024-04" [ref=e221]
                    - cell "Camarines Norte" [ref=e222]
                    - cell "PAGASA" [ref=e223]
                    - cell "9.6 mm" [ref=e224]
                  - row [ref=e225]:
                    - cell "2024-04" [ref=e226]
                    - cell "Cavite" [ref=e227]
                    - cell "PAGASA" [ref=e228]
                    - cell "0.0 mm" [ref=e229]
                  - row [ref=e230]:
                    - cell "2024-04" [ref=e231]
                    - cell "Quezon" [ref=e232]
                    - cell "PAGASA" [ref=e233]
                    - cell "5.6 mm" [ref=e234]
                  - row [ref=e235]:
                    - cell "2024-05" [ref=e236]
                    - cell "Batangas" [ref=e237]
                    - cell "PAGASA" [ref=e238]
                    - cell "134.7 mm" [ref=e239]
                  - row [ref=e240]:
                    - cell "2024-05" [ref=e241]
                    - cell "Camarines Norte" [ref=e242]
                    - cell "PAGASA" [ref=e243]
                    - cell "161.3 mm" [ref=e244]
                  - row [ref=e245]:
                    - cell "2024-05" [ref=e246]
                    - cell "Cavite" [ref=e247]
                    - cell "PAGASA" [ref=e248]
                    - cell "113.4 mm" [ref=e249]
                  - row [ref=e250]:
                    - cell "2024-05" [ref=e251]
                    - cell "Quezon" [ref=e252]
                    - cell "PAGASA" [ref=e253]
                    - cell "498.4 mm" [ref=e254]
                  - row [ref=e255]:
                    - cell "2024-06" [ref=e256]
                    - cell "Batangas" [ref=e257]
                    - cell "PAGASA" [ref=e258]
                    - cell "258.3 mm" [ref=e259]
                  - row [ref=e260]:
                    - cell "2024-06" [ref=e261]
                    - cell "Camarines Norte" [ref=e262]
                    - cell "PAGASA" [ref=e263]
                    - cell "195.4 mm" [ref=e264]
                  - row [ref=e265]:
                    - cell "2024-06" [ref=e266]
                    - cell "Cavite" [ref=e267]
                    - cell "PAGASA" [ref=e268]
                    - cell "248.4 mm" [ref=e269]
                  - row [ref=e270]:
                    - cell "2024-06" [ref=e271]
                    - cell "Quezon" [ref=e272]
                    - cell "PAGASA" [ref=e273]
                    - cell "214.2 mm" [ref=e274]
                  - row [ref=e275]:
                    - cell "2024-07" [ref=e276]
                    - cell "Batangas" [ref=e277]
                    - cell "PAGASA" [ref=e278]
                    - cell "488.8 mm" [ref=e279]
                  - row [ref=e280]:
                    - cell "2024-07" [ref=e281]
                    - cell "Camarines Norte" [ref=e282]
                    - cell "PAGASA" [ref=e283]
                    - cell "286.7 mm" [ref=e284]
                  - row [ref=e285]:
                    - cell "2024-07" [ref=e286]
                    - cell "Cavite" [ref=e287]
                    - cell "PAGASA" [ref=e288]
                    - cell "515.8 mm" [ref=e289]
                  - row [ref=e290]:
                    - cell "2024-07" [ref=e291]
                    - cell "Quezon" [ref=e292]
                    - cell "PAGASA" [ref=e293]
                    - cell "450.0 mm" [ref=e294]
                  - row [ref=e295]:
                    - cell "2024-08" [ref=e296]
                    - cell "Batangas" [ref=e297]
                    - cell "PAGASA" [ref=e298]
                    - cell "183.8 mm" [ref=e299]
                  - row [ref=e300]:
                    - cell "2024-08" [ref=e301]
                    - cell "Camarines Norte" [ref=e302]
                    - cell "PAGASA" [ref=e303]
                    - cell "142.8 mm" [ref=e304]
                  - row [ref=e305]:
                    - cell "2024-08" [ref=e306]
                    - cell "Cavite" [ref=e307]
                    - cell "PAGASA" [ref=e308]
                    - cell "260.9 mm" [ref=e309]
                  - row [ref=e310]:
                    - cell "2024-08" [ref=e311]
                    - cell "Quezon" [ref=e312]
                    - cell "PAGASA" [ref=e313]
                    - cell "189.8 mm" [ref=e314]
                  - row [ref=e315]:
                    - cell "2024-09" [ref=e316]
                    - cell "Batangas" [ref=e317]
                    - cell "PAGASA" [ref=e318]
                    - cell "178.2 mm" [ref=e319]
                  - row [ref=e320]:
                    - cell "2024-09" [ref=e321]
                    - cell "Camarines Norte" [ref=e322]
                    - cell "PAGASA" [ref=e323]
                    - cell "506.0 mm" [ref=e324]
                  - row [ref=e325]:
                    - cell "2024-09" [ref=e326]
                    - cell "Cavite" [ref=e327]
                    - cell "PAGASA" [ref=e328]
                    - cell "359.0 mm" [ref=e329]
                  - row [ref=e330]:
                    - cell "2024-09" [ref=e331]
                    - cell "Quezon" [ref=e332]
                    - cell "PAGASA" [ref=e333]
                    - cell "484.0 mm" [ref=e334]
                  - row [ref=e335]:
                    - cell "2024-10" [ref=e336]
                    - cell "Batangas" [ref=e337]
                    - cell "PAGASA" [ref=e338]
                    - cell "670.0 mm" [ref=e339]
                  - row [ref=e340]:
                    - cell "2024-10" [ref=e341]
                    - cell "Camarines Norte" [ref=e342]
                    - cell "PAGASA" [ref=e343]
                    - cell "913.1 mm" [ref=e344]
                  - row [ref=e345]:
                    - cell "2024-10" [ref=e346]
                    - cell "Cavite" [ref=e347]
                    - cell "PAGASA" [ref=e348]
                    - cell "302.7 mm" [ref=e349]
                  - row [ref=e350]:
                    - cell "2024-10" [ref=e351]
                    - cell "Quezon" [ref=e352]
                    - cell "PAGASA" [ref=e353]
                    - cell "483.7 mm" [ref=e354]
                  - row [ref=e355]:
                    - cell "2024-11" [ref=e356]
                    - cell "Batangas" [ref=e357]
                    - cell "PAGASA" [ref=e358]
                    - cell "39.4 mm" [ref=e359]
                  - row [ref=e360]:
                    - cell "2024-11" [ref=e361]
                    - cell "Camarines Norte" [ref=e362]
                    - cell "PAGASA" [ref=e363]
                    - cell "670.5 mm" [ref=e364]
                  - row [ref=e365]:
                    - cell "2024-11" [ref=e366]
                    - cell "Cavite" [ref=e367]
                    - cell "PAGASA" [ref=e368]
                    - cell "81.9 mm" [ref=e369]
                  - row [ref=e370]:
                    - cell "2024-11" [ref=e371]
                    - cell "Quezon" [ref=e372]
                    - cell "PAGASA" [ref=e373]
                    - cell "330.5 mm" [ref=e374]
                  - row [ref=e375]:
                    - cell "2024-12" [ref=e376]
                    - cell "Batangas" [ref=e377]
                    - cell "PAGASA" [ref=e378]
                    - cell "205.3 mm" [ref=e379]
                  - row [ref=e380]:
                    - cell "2024-12" [ref=e381]
                    - cell "Camarines Norte" [ref=e382]
                    - cell "PAGASA" [ref=e383]
                    - cell "1185.5 mm" [ref=e384]
                  - row [ref=e385]:
                    - cell "2024-12" [ref=e386]
                    - cell "Cavite" [ref=e387]
                    - cell "PAGASA" [ref=e388]
                    - cell "126.0 mm" [ref=e389]
                  - row [ref=e390]:
                    - cell "2024-12" [ref=e391]
                    - cell "Quezon" [ref=e392]
                    - cell "PAGASA" [ref=e393]
                    - cell "1146.2 mm" [ref=e394]
            - generic [ref=e395]: 48 weather records · 0 sales matches
            - group [ref=e397]:
              - generic "Coverage and interpretation" [ref=e398] [cursor=pointer]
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