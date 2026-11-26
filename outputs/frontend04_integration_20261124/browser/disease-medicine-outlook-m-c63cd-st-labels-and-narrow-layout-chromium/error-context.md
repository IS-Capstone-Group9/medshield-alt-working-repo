# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: disease-medicine-outlook.spec.ts >> medicine outlook: cases, territory need, honest labels and narrow layout
- Location: e2e\disease-medicine-outlook.spec.ts:30:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('tab', { name: 'Seasonal plan', exact: true })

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
        - heading "Prescriptive Planning" [active] [level=1] [ref=e100]
        - generic [ref=e101]: Priority products, constrained allocation and scenario review
    - generic [ref=e102]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e103]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e104]:
        - generic "Source details" [ref=e105]
    - generic [ref=e106]:
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸ Candidate research
      - generic [ref=e107]:
        - region [ref=e108]:
          - generic [ref=e109]:
            - generic [ref=e110]:
              - paragraph [ref=e111]: Planning
              - heading "Review stock estimates or build a scenario" [level=2] [ref=e112]
            - group [ref=e114]:
              - generic "Exports and links" [ref=e115] [cursor=pointer]
          - group [ref=e116]:
            - 'generic "Scenario Derived Scenario assumptions: Stock estimates are in pesos, not packs. Check scenario stock, lead time, costs and expiry. This is not an approved purchase. Help" [ref=e117] [cursor=pointer]':
              - generic [ref=e118]:
                - generic [ref=e119]: Scenario
                - generic [ref=e120]: Derived
              - generic [ref=e121]:
                - strong [ref=e122]: "Scenario assumptions:"
                - text: Stock estimates are in pesos, not packs. Check scenario stock, lead time, costs and expiry. This is not an approved purchase.
              - generic [ref=e123]: Help
        - generic [ref=e124]:
          - heading "Next quarter at a glance" [level=2] [ref=e125]
          - paragraph [ref=e126]: Based on past sales records. These are planning guides, not purchase approvals.
          - generic [ref=e127]:
            - article [ref=e128]:
              - heading "1. Orders coming" [level=3] [ref=e129]
              - paragraph [ref=e130]: How busy will we be?
              - paragraph [ref=e132]: Unavailable right now. No substitute figure is shown.
            - article [ref=e133]:
              - heading "2. Money to have ready" [level=3] [ref=e134]
              - paragraph [ref=e135]: How much cash or credit should we prepare?
              - generic [ref=e136]:
                - paragraph [ref=e137]: "Regular sales range: Unavailable right now. No substitute figure is shown."
                - paragraph [ref=e138]: "Government big-order range: Unavailable right now. No substitute figure is shown."
                - paragraph [ref=e139]: "Ranges, not exact amounts: big orders make peso sales hard to predict."
            - article [ref=e140]:
              - heading "3. When to prepare" [level=3] [ref=e141]
              - paragraph [ref=e142]: Which months need extra attention?
              - paragraph [ref=e144]: Unavailable right now. No substitute figure is shown.
          - heading "How ready do you want to be for big orders?" [level=2] [ref=e145]
          - article [ref=e147]:
            - heading "4. Big-order readiness" [level=3] [ref=e148]
            - paragraph [ref=e149]: Being ready more often means more money sitting idle. You choose.
            - paragraph [ref=e151]: Unavailable right now. No substitute figure is shown.
          - heading "What to stock" [level=2] [ref=e152]
          - generic [ref=e153]:
            - article [ref=e154]:
              - heading "5. Products to watch" [level=3] [ref=e155]
              - paragraph [ref=e156]: What should we have on hand first?
              - generic [ref=e157]:
                - paragraph [ref=e158]: "A list of product families likely to sell next month, ranked from past sales (it passed its test: right far more often than chance)."
                - paragraph [ref=e159]:
                  - link "Open Medicine watchlist below" [ref=e160] [cursor=pointer]:
                    - /url: "#"
                - paragraph [ref=e161]: Shows past months only; confirm current stock before buying.
            - article [ref=e162]:
              - heading "6. New products" [level=3] [ref=e163]
              - paragraph [ref=e164]: Should we keep stocking a new item?
              - paragraph [ref=e166]: Unavailable right now. No substitute figure is shown.
          - heading "What would make this better" [level=2] [ref=e167]
          - article [ref=e169]:
            - heading "7. The one thing to ask the client for" [level=3] [ref=e170]
            - paragraph [ref=e171]: What information would improve planning the most?
            - generic [ref=e172]:
              - paragraph [ref=e173]: Record big orders when they are issued
              - paragraph [ref=e174]:
                - text: For each tender or purchase order, write down the
                - strong [ref=e175]: expected amount
                - text: and
                - strong [ref=e176]: delivery month
                - text: .
              - paragraph [ref=e177]:
                - text: Past records show this would cut the money forecast error from about
                - strong [ref=e178]: 50% to about 21%
                - text: . Knowing only the month barely helps (about 46%).
              - paragraph [ref=e179]: From the pipeline-value study (23 Nov 2026), a best-case estimate on past months.
        - tablist "Planning task" [ref=e180]:
          - tab "Stock estimates" [selected] [ref=e181]
          - tab "Build a scenario" [ref=e182]
        - tabpanel "Stock estimates" [ref=e183]:
          - heading "Stock value estimate (₱)" [level=2] [ref=e184]
          - paragraph [ref=e185]: Candidate for review · not a purchase order. Suggested stock levels for high-value product families, in pesos, not packs.
          - group [ref=e186]:
            - generic "How these levels are set" [ref=e187] [cursor=pointer]
          - generic [ref=e188]:
            - generic [ref=e189]:
              - text: Supplier lead time (assumption)
              - combobox "Supplier lead time (assumption)" [ref=e190] [cursor=pointer]:
                - option "7 days"
                - option "14 days" [selected]
                - option "30 days"
            - button "Export CSV" [disabled] [ref=e191]
          - status [ref=e192]: Recommended stock levels unavailable (the family mapping or Gold sales could not be verified). No substitute values were used.
          - region [ref=e193]:
            - generic [ref=e194]:
              - generic [ref=e195]:
                - heading "Outbreak and typhoon season" [level=2] [ref=e196]
                - paragraph [ref=e197]: When outbreaks and typhoons usually hit, and how much extra stock a buffer would take. This helps you prepare; it does not predict sales.
              - generic [ref=e198]:
                - text: Area
                - combobox "Area" [ref=e199] [cursor=pointer]:
                  - option "All three regions" [selected]
                  - option "CALABARZON"
                  - option "MIMAROPA"
                  - option "Bicol"
            - status [ref=e200]: Season calendar unavailable (the saved calendar, mappings or Gold sales could not be verified). No substitute values were used.
            - region [ref=e201]:
              - generic [ref=e202]:
                - heading "Medicine outlook · October 2026" [level=2] [ref=e203]
                - text: Territory need · not a sales forecast
              - paragraph [ref=e204]: Expected disease cases next month in the 7 provinces with DOH data, and the medicines treating them would need.
              - status
              - generic [ref=e205]:
                - generic [ref=e206]:
                  - generic [ref=e207]:
                    - text: Dengue
                    - strong [ref=e208]: 1,194 cases
                    - generic [ref=e209]: Range 493–2,035
                    - generic [ref=e210]: Forecast from recent cases and the season (weather did not improve it)
                  - generic [ref=e211]:
                    - text: Leptospirosis
                    - strong [ref=e212]: 46 cases
                    - generic [ref=e213]: Range 4–137
                    - generic [ref=e214]: Typical for this month in past years (no reliable forecast)
                  - generic [ref=e215]:
                    - text: Typhoid
                    - strong [ref=e216]: 86 cases
                    - generic [ref=e217]: Range 5–215
                    - generic [ref=e218]: Typical for this month in past years (no reliable forecast)
                - table [ref=e220]:
                  - caption [ref=e221]: Medicine need in the territory by purpose, October 2026
                  - rowgroup [ref=e222]:
                    - row [ref=e223]:
                      - columnheader "Medicine group and product" [ref=e224]
                      - columnheader "Expected need" [ref=e225]
                      - columnheader "Range" [ref=e226]
                      - columnheader "Sold by MedShield before" [ref=e227]
                      - columnheader "Dose source" [ref=e228]
                  - rowgroup [ref=e229]:
                    - row [ref=e230]:
                      - rowheader "Fever relief Dengue, leptospirosis and typhoid" [ref=e231]:
                        - text: Fever relief
                        - generic [ref=e232]: Dengue, leptospirosis and typhoid
                    - row [ref=e233]:
                      - rowheader "paracetamol 500 mg tablet" [ref=e234]
                      - cell "19,070 tablets" [ref=e235]
                      - cell "4,816–57,288" [ref=e236]
                      - cell "Yes" [ref=e237]
                      - cell "Dose checked" [ref=e238]
                  - rowgroup [ref=e239]:
                    - row [ref=e240]:
                      - rowheader "Rehydration for dengue Dengue patients at home (oral) and in hospital (IV)" [ref=e241]:
                        - text: Rehydration for dengue
                        - generic [ref=e242]: Dengue patients at home (oral) and in hospital (IV)
                    - row [ref=e243]:
                      - rowheader "isotonic crystalloid 0.9% NaCl (or lactated Ringer's) 1 L" [ref=e244]
                      - cell "3,344 litre bags" [ref=e245]
                      - cell "493–14,652" [ref=e246]
                      - cell "Yes" [ref=e247]
                      - cell "Partly checked" [ref=e248]
                    - row [ref=e249]:
                      - rowheader "ORS sachet" [ref=e250]
                      - cell "2,149 sachets" [ref=e251]
                      - cell "196–10,175" [ref=e252]
                      - cell "Yes" [ref=e253]
                      - cell "Partly checked" [ref=e254]
                  - rowgroup [ref=e255]:
                    - row [ref=e256]:
                      - rowheader "Antibiotics for typhoid Typhoid after floods contaminate water" [ref=e257]:
                        - text: Antibiotics for typhoid
                        - generic [ref=e258]: Typhoid after floods contaminate water
                    - row [ref=e259]:
                      - rowheader "ceftriaxone 1 g vial" [ref=e260]
                      - cell "1,062 vials" [ref=e261]
                      - cell "29–4,515" [ref=e262]
                      - cell "Yes" [ref=e263]
                      - cell "Dose checked" [ref=e264]
                    - row [ref=e265]:
                      - rowheader "azithromycin 500 mg tablet" [ref=e266]
                      - cell "273 tablets" [ref=e267]
                      - cell "10–1,805" [ref=e268]
                      - cell "Yes" [ref=e269]
                      - cell "Dose checked" [ref=e270]
                    - row [ref=e271]:
                      - rowheader "cefixime 200 mg capsule" [ref=e272]
                      - cell "260 capsules" [ref=e273]
                      - cell "4–1,505" [ref=e274]
                      - cell "Yes" [ref=e275]
                      - cell "Dose checked" [ref=e276]
                    - row [ref=e277]:
                      - rowheader "ciprofloxacin 500 mg tablet" [ref=e278]
                      - cell "87 tablets" [ref=e279]
                      - cell "0–601" [ref=e280]
                      - cell "Yes" [ref=e281]
                      - cell "Not confirmed" [ref=e282]
                  - rowgroup [ref=e283]:
                    - row [ref=e284]:
                      - rowheader "Antibiotics for leptospirosis Leptospirosis after floodwater exposure" [ref=e285]:
                        - text: Antibiotics for leptospirosis
                        - generic [ref=e286]: Leptospirosis after floodwater exposure
                    - row [ref=e287]:
                      - rowheader "penicillin G 1.5 MU vial" [ref=e288]
                      - cell "635 vials" [ref=e289]
                      - cell "33–2,685" [ref=e290]
                      - cell "Yes" [ref=e291]
                      - cell "Dose checked" [ref=e292]
                    - row [ref=e293]:
                      - rowheader "doxycycline 100 mg capsule" [ref=e294]
                      - cell "161 capsules" [ref=e295]
                      - cell "5–767" [ref=e296]
                      - cell "Yes" [ref=e297]
                      - cell "Dose checked" [ref=e298]
                    - row [ref=e299]:
                      - rowheader "ceftriaxone 1 g vial" [ref=e300]
                      - cell "65 vials" [ref=e301]
                      - cell "1–334" [ref=e302]
                      - cell "Yes" [ref=e303]
                      - cell "Not confirmed" [ref=e304]
                - group [ref=e305]:
                  - generic "Cases by province" [ref=e306] [cursor=pointer]
                - paragraph [ref=e307]: Reported cases only (true illness is higher). Doses come from Philippine and WHO guidelines, checked against the sources but not clinically reviewed. This is need across the whole territory, not MedShield's share, and it is not a purchase order.
                - paragraph [ref=e308]: "Source: candidate outlook aaaaaaaaaaaa… (decision 033). Planning aid for preparedness; authorizes no purchase."
```

# Test source

```ts
  1  | import { test, expect, type Page } from '@playwright/test'
  2  | import { readFileSync } from 'node:fs'
  3  | import path from 'node:path'
  4  | import { mountDashboardHarness } from './helpers/dashboard-harness'
  5  | 
  6  | // Shape comes from the saved outlook payload (decision 033); territory totals are summed here as the gateway does.
  7  | const payload = JSON.parse(readFileSync(path.resolve('../outputs/disease_outlook_20261123/outlook_table_payload.json'), 'utf8'))
  8  | type Need = { disease: string; generic: string; product: string; unit: string; catalogue_status: string; protocol_verification: string; units_low: number; units_mid: number; units_high: number }
  9  | type Cases = { disease: string; basis: string; cases_low: number; cases_mid: number; cases_high: number }
  10 | function outlook() {
  11 |   const sums = new Map<string, Need>()
  12 |   for (const n of payload.province_need as Need[]) {
  13 |     const k = `${n.disease}|${n.product}`, t = sums.get(k) ?? { ...n, units_low: 0, units_mid: 0, units_high: 0 }
  14 |     t.units_low += n.units_low; t.units_mid += n.units_mid; t.units_high += n.units_high; sums.set(k, t)
  15 |   }
  16 |   const diseases = [...new Set((payload.cases as Cases[]).map(c => c.disease))].map(disease => {
  17 |     const rows = (payload.cases as Cases[]).filter(c => c.disease === disease)
  18 |     return { disease, basis: rows[0].basis, cases_low: rows.reduce((s, c) => s + c.cases_low, 0), cases_mid: rows.reduce((s, c) => s + c.cases_mid, 0), cases_high: rows.reduce((s, c) => s + c.cases_high, 0) }
  19 |   })
  20 |   return { month: payload.month, label: payload.label, protocol_status: payload.protocol_status, diseases, provinces: payload.cases,
  21 |     territory_need: [...sums.values()], source: { payload_sha256: 'a'.repeat(64) }, sales_forecast: false, procurement_approved: false }
  22 | }
  23 | 
  24 | async function openSeasonalPlan(page: Page) {
  25 |   if ((page.viewportSize()?.width ?? 0) <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  26 |   await page.locator('[data-dashboard-page="inventory"]').click()
> 27 |   await page.getByRole('tab', { name: 'Seasonal plan', exact: true }).click()
     |                                                                       ^ Error: locator.click: Test timeout of 30000ms exceeded.
  28 | }
  29 | 
  30 | test('medicine outlook: cases, territory need, honest labels and narrow layout', async ({ page }, info) => {
  31 |   await mountDashboardHarness(page, { '/api/planning/disease-medicine-outlook': outlook() })
  32 |   await openSeasonalPlan(page)
  33 |   const panel = page.locator('#medicineOutlook')
  34 |   await expect(panel.locator('#medicineOutlookBody')).toBeVisible()
  35 |   await expect(panel.locator('#medicineOutlookTitle')).toHaveText('Medicine outlook · October 2026')
  36 |   await expect(panel).toContainText('Territory need · not a sales forecast')
  37 |   await expect(panel.locator('.mo-card')).toHaveCount(3)
  38 |   await expect(panel.locator('.mo-card').first()).toContainText('weather did not improve it')
  39 |   // Grouped by purpose: 4 groups, 10 products (paracetamol for three diseases is one summed row).
  40 |   await expect(panel.locator('#medicineOutlookNeed .mo-group')).toHaveCount(4)
  41 |   await expect(panel.locator('#medicineOutlookNeed .mo-group-row')).toHaveText([/Fever relief/, /Rehydration for dengue/, /Antibiotics for typhoid/, /Antibiotics for leptospirosis/])
  42 |   await expect(panel.locator('#medicineOutlookNeed th.mo-product')).toHaveCount(10)
  43 |   await expect(panel.locator('[data-group="fever"] th.mo-product')).toHaveText(['paracetamol 500 mg tablet'])
  44 |   await expect(panel.locator('[data-group="fever"] td.n').first()).toHaveText('19,070 tablets')
  45 |   await expect(panel.locator('[data-group="lepto"]')).toContainText('ceftriaxone 1 g vial')
  46 |   await expect(panel.locator('#medicineOutlookLimits')).toContainText('not clinically reviewed')
  47 |   await expect(panel.locator('#medicineOutlookLimits')).toContainText('not a purchase order')
  48 |   await expect(panel).not.toContainText(/sales forecast:|predicted sales|weather-driven/i)
  49 |   await panel.locator('summary', { hasText: 'Cases by province' }).click()
  50 |   await expect(panel.locator('#medicineOutlookProvinces tbody tr')).toHaveCount(21)
  51 |   await expect(panel.locator('#medicineOutlookProvinces')).toContainText('Camarines Sur')
  52 |   await panel.screenshot({ path: info.outputPath('outlook-desktop.png') })
  53 |   await page.setViewportSize({ width: 390, height: 844 })
  54 |   await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  55 |   await panel.screenshot({ path: info.outputPath('outlook-390.png') })
  56 | })
  57 | 
  58 | test('medicine outlook shows an explicit unavailable state without substitute values', async ({ page }) => {
  59 |   await mountDashboardHarness(page, {})
  60 |   await openSeasonalPlan(page)
  61 |   await expect(page.locator('#medicineOutlookStatus')).toContainText('unavailable')
  62 |   await expect(page.locator('#medicineOutlookStatus')).toContainText('No substitute cases or medicine needs were used')
  63 |   await expect(page.locator('#medicineOutlookBody')).toBeHidden()
  64 | })
  65 | 
```