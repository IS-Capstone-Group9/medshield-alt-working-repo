# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: step3-visual-acceptance.spec.ts >> Ledger summary keeps exact amounts on one line on narrow screens
- Location: e2e\step3-visual-acceptance.spec.ts:27:1

# Error details

```
Error: whole summary value at 390: 638,015,351.53

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2
```

```
Error: whole summary value at 390: 334,666,271.55

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2
```

```
Error: whole summary value at 390: GOVERNMENT

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2
```

```
Error: whole summary value at 320: 638,015,351.53

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2
```

```
Error: whole summary value at 320: 334,666,271.55

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2
```

```
Error: whole summary value at 320: GOVERNMENT

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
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
        - button "Collapse navigation" [expanded] [ref=e93] [cursor=pointer]
        - generic [ref=e95]:
          - generic [ref=e96]: View Sales Data
          - generic [ref=e97]: Browse transactions and filtered sales totals
      - generic [ref=e98]:
        - generic [ref=e99]: Exclude Contracts · 2017–2026 · Approval pending
        - group [ref=e100]:
          - generic "Source details" [ref=e101]
      - generic [ref=e103]:
        - generic [ref=e104]:
          - generic [ref=e105]:
            - text: Financial scope
            - combobox "Financial scope" [ref=e106]:
              - option "Exclude Contracts" [selected]
              - option "Contracts Only"
              - option "Include Contracts — unreconciled"
          - button "Refresh scope" [ref=e107] [cursor=pointer]
          - status [ref=e108]: Applies to financial totals. Product, area, quantity, diagnostic and model analyses remain itemized-only.
        - region [ref=e109]:
          - generic [ref=e110]:
            - generic [ref=e111]:
              - heading "Sales transactions" [level=2] [ref=e112]
              - paragraph [ref=e113]: Read-only records from Databricks Gold. Search and filter to inspect a smaller set.
            - generic [ref=e114]:
              - generic [ref=e115]: Databricks Gold · Candidate
              - button "Refresh" [ref=e116]
              - button "Export filtered financial ledger" [ref=e117] [cursor=pointer]
          - generic [ref=e118]:
            - generic [ref=e119]:
              - generic [ref=e120]: Search transactions
              - searchbox "Search transactions" [ref=e121]
            - generic [ref=e122]:
              - generic [ref=e123]: Year
              - combobox "Year" [ref=e124]:
                - option "All Years" [selected]
                - option "2026"
                - option "2025"
                - option "2024"
                - option "2023"
                - option "2022"
                - option "2021"
                - option "2020"
                - option "2019"
                - option "2018"
                - option "2017"
            - generic [ref=e125]:
              - generic [ref=e126]: Quality
              - combobox "Quality" [ref=e127]:
                - option "All Rows" [selected]
                - option "Valid"
                - option "Warning"
                - option "Rejected"
            - button "Reset filters" [ref=e128]
          - region [ref=e129]:
            - generic [ref=e130]:
              - generic [ref=e131]:
                - heading "Filtered summary" [level=3] [ref=e132]
                - paragraph [ref=e133]: Summary covers all matching rows, across every page.
              - generic [ref=e134]:
                - generic [ref=e135]: Show
                - combobox "Show" [ref=e136]:
                  - option "Overview KPIs" [selected]
                  - option "Sums"
                  - option "Averages"
                  - option "Counts / SKU"
            - generic [ref=e137]:
              - generic [ref=e138]:
                - generic [ref=e139]: Net Sales Revenue (₱)
                - generic [ref=e140]: 638,015,351.53
              - generic [ref=e141]:
                - generic [ref=e142]: Gross Profit (₱)
                - generic [ref=e143]: 334,666,271.55
              - generic [ref=e144]:
                - generic [ref=e145]: Gross Margin % (Weighted)
                - generic [ref=e146]: 59.03%
              - generic [ref=e147]:
                - generic [ref=e148]: Top Area
                - generic [ref=e149]: GOVERNMENT
          - generic [ref=e150]:
            - generic [ref=e151]:
              - heading "Transactions" [level=3] [ref=e152]
              - paragraph [ref=e153]: Amounts in PHP (₱). Quantities in source units.
            - generic [ref=e154]:
              - generic [ref=e155]: Columns
              - combobox "Columns" [ref=e156]:
                - option "Compact" [selected]
                - option "Full Ledger"
          - region "Sales transactions" [ref=e157]:
            - table "Filtered sales transactions" [ref=e158]:
              - rowgroup [ref=e159]:
                - row [ref=e160]:
                  - columnheader "Record Type" [ref=e161]
                  - columnheader "Date" [ref=e162]
                  - columnheader "Area" [ref=e163]
                  - columnheader "Product" [ref=e164]
                  - columnheader "Units Sold (Source)" [ref=e165]
                  - columnheader "Net Sales Revenue" [ref=e166]
                  - columnheader "Acquisition Cost" [ref=e167]
                  - columnheader "Gross Profit" [ref=e168]
                  - columnheader "Quality" [ref=e169]
              - rowgroup [ref=e170]:
                - row [ref=e171]:
                  - cell "itemized_sale" [ref=e172]
                  - cell "2026-09-30" [ref=e173]
                  - cell "GOVERNMENT" [ref=e174]
                  - cell "SPEEDA Original source detail" [ref=e175]:
                    - text: SPEEDA
                    - generic [ref=e176]: Original source detail
                  - cell "200" [ref=e177]
                  - cell "320,000.00" [ref=e178]
                  - cell "160,000.00" [ref=e179]
                  - cell "160,000.00" [ref=e180]
                  - cell "warning" [ref=e181]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e182]: warning
                - row [ref=e183]:
                  - cell "itemized_sale" [ref=e184]
                  - cell "2026-09-30" [ref=e185]
                  - cell "GOVERNMENT" [ref=e186]
                  - cell "LOMOH Original source detail" [ref=e187]:
                    - text: LOMOH
                    - generic [ref=e188]: Original source detail
                  - cell "36" [ref=e189]
                  - cell "22,309.92" [ref=e190]
                  - cell "14,220.00" [ref=e191]
                  - cell "8,089.92" [ref=e192]
                  - cell "warning" [ref=e193]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e194]: warning
                - row [ref=e195]:
                  - cell "itemized_sale" [ref=e196]
                  - cell "2026-09-30" [ref=e197]
                  - cell "GOVERNMENT" [ref=e198]
                  - 'cell "SURGICAL BLADE #10 PARTNERS Original source detail" [ref=e199]':
                    - text: "SURGICAL BLADE #10 PARTNERS"
                    - generic [ref=e200]: Original source detail
                  - cell "500" [ref=e201]
                  - cell "3,045.00" [ref=e202]
                  - cell "1,350.00" [ref=e203]
                  - cell "1,695.00" [ref=e204]
                  - cell "warning" [ref=e205]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e206]: warning
                - row [ref=e207]:
                  - cell "itemized_sale" [ref=e208]
                  - cell "2026-09-29" [ref=e209]
                  - cell "ADMIN" [ref=e210]
                  - cell "APCELAC Original source detail" [ref=e211]:
                    - text: APCELAC
                    - generic [ref=e212]: Original source detail
                  - cell "7" [ref=e213]
                  - cell "4,585.00" [ref=e214]
                  - cell "2,800.00" [ref=e215]
                  - cell "1,785.00" [ref=e216]
                  - cell "warning" [ref=e217]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e218]: warning
                - row [ref=e219]:
                  - cell "itemized_sale" [ref=e220]
                  - cell "2026-09-29" [ref=e221]
                  - cell "HOSPITAL" [ref=e222]
                  - cell "AIRCON CLEANING Original source detail" [ref=e223]:
                    - text: AIRCON CLEANING
                    - generic [ref=e224]: Original source detail
                  - cell "1" [ref=e225]
                  - cell "11,675.00" [ref=e226]
                  - cell "7,300.00" [ref=e227]
                  - cell "4,375.00" [ref=e228]
                  - cell "warning" [ref=e229]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e230]: warning
                - row [ref=e231]:
                  - cell "itemized_sale" [ref=e232]
                  - cell "2026-09-29" [ref=e233]
                  - cell "HOSPITAL" [ref=e234]
                  - cell "AIRCON CLEANING Original source detail" [ref=e235]:
                    - text: AIRCON CLEANING
                    - generic [ref=e236]: Original source detail
                  - cell "2" [ref=e237]
                  - cell "23,350.00" [ref=e238]
                  - cell "14,600.00" [ref=e239]
                  - cell "8,750.00" [ref=e240]
                  - cell "warning" [ref=e241]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e242]: warning
                - row [ref=e243]:
                  - cell "itemized_sale" [ref=e244]
                  - cell "2026-09-29" [ref=e245]
                  - cell "HOSPITAL" [ref=e246]
                  - cell "AIRCON CLEANING Original source detail" [ref=e247]:
                    - text: AIRCON CLEANING
                    - generic [ref=e248]: Original source detail
                  - cell "1" [ref=e249]
                  - cell "11,675.00" [ref=e250]
                  - cell "-" [ref=e251]
                  - cell "11,675.00" [ref=e252]
                  - cell "warning" [ref=e253]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e254]: warning
                - row [ref=e255]:
                  - cell "itemized_sale" [ref=e256]
                  - cell "2026-09-29" [ref=e257]
                  - cell "HOSPITAL" [ref=e258]
                  - cell "BRAKE PAD Original source detail" [ref=e259]:
                    - text: BRAKE PAD
                    - generic [ref=e260]: Original source detail
                  - cell "1" [ref=e261]
                  - cell "6,235.00" [ref=e262]
                  - cell "3,900.00" [ref=e263]
                  - cell "2,335.00" [ref=e264]
                  - cell "warning" [ref=e265]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e266]: warning
                - row [ref=e267]:
                  - cell "itemized_sale" [ref=e268]
                  - cell "2026-09-29" [ref=e269]
                  - cell "HOSPITAL" [ref=e270]
                  - cell "AIRCON CLEANING Original source detail" [ref=e271]:
                    - text: AIRCON CLEANING
                    - generic [ref=e272]: Original source detail
                  - cell "1" [ref=e273]
                  - cell "10,075.00" [ref=e274]
                  - cell "7,300.00" [ref=e275]
                  - cell "2,775.00" [ref=e276]
                  - cell "warning" [ref=e277]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e278]: warning
                - row [ref=e279]:
                  - cell "itemized_sale" [ref=e280]
                  - cell "2026-09-29" [ref=e281]
                  - cell "HOSPITAL" [ref=e282]
                  - cell "WIPER BLADE Original source detail" [ref=e283]:
                    - text: WIPER BLADE
                    - generic [ref=e284]: Original source detail
                  - cell "2" [ref=e285]
                  - cell "1,654.00" [ref=e286]
                  - cell "-" [ref=e287]
                  - cell "1,654.00" [ref=e288]
                  - cell "warning" [ref=e289]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e290]: warning
                - row [ref=e291]:
                  - cell "itemized_sale" [ref=e292]
                  - cell "2026-09-29" [ref=e293]
                  - cell "HOSPITAL" [ref=e294]
                  - cell "EARLY WARNING DEVICE Original source detail" [ref=e295]:
                    - text: EARLY WARNING DEVICE
                    - generic [ref=e296]: Original source detail
                  - cell "1" [ref=e297]
                  - cell "1,531.00" [ref=e298]
                  - cell "960.00" [ref=e299]
                  - cell "571.00" [ref=e300]
                  - cell "warning" [ref=e301]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e302]: warning
                - row [ref=e303]:
                  - cell "itemized_sale" [ref=e304]
                  - cell "2026-09-29" [ref=e305]
                  - cell "HOSPITAL" [ref=e306]
                  - cell "BATTERY Original source detail" [ref=e307]:
                    - text: BATTERY
                    - generic [ref=e308]: Original source detail
                  - cell "1" [ref=e309]
                  - cell "13,115.00" [ref=e310]
                  - cell "8,900.00" [ref=e311]
                  - cell "4,215.00" [ref=e312]
                  - cell "warning" [ref=e313]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e314]: warning
                - row [ref=e315]:
                  - cell "itemized_sale" [ref=e316]
                  - cell "2026-09-29" [ref=e317]
                  - cell "HOSPITAL" [ref=e318]
                  - cell "AIR FILTER Original source detail" [ref=e319]:
                    - text: AIR FILTER
                    - generic [ref=e320]: Original source detail
                  - cell "1" [ref=e321]
                  - cell "2,155.00" [ref=e322]
                  - cell "1,350.00" [ref=e323]
                  - cell "805.00" [ref=e324]
                  - cell "warning" [ref=e325]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e326]: warning
                - row [ref=e327]:
                  - cell "itemized_sale" [ref=e328]
                  - cell "2026-09-29" [ref=e329]
                  - cell "ADMIN" [ref=e330]
                  - cell "CIUMADE Original source detail" [ref=e331]:
                    - text: CIUMADE
                    - generic [ref=e332]: Original source detail
                  - cell "7" [ref=e333]
                  - cell "4,749.99" [ref=e334]
                  - cell "3,150.00" [ref=e335]
                  - cell "1,599.99" [ref=e336]
                  - cell "warning" [ref=e337]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e338]: warning
                - row [ref=e339]:
                  - cell "itemized_sale" [ref=e340]
                  - cell "2026-09-29" [ref=e341]
                  - cell "ADMIN" [ref=e342]
                  - cell "EXECORE Original source detail" [ref=e343]:
                    - text: EXECORE
                    - generic [ref=e344]: Original source detail
                  - cell "1" [ref=e345]
                  - cell "2,380.00" [ref=e346]
                  - cell "780.00" [ref=e347]
                  - cell "1,600.00" [ref=e348]
                  - cell "warning" [ref=e349]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e350]: warning
                - row [ref=e351]:
                  - cell "itemized_sale" [ref=e352]
                  - cell "2026-09-29" [ref=e353]
                  - cell "ADMIN" [ref=e354]
                  - cell "CIUMADE Original source detail" [ref=e355]:
                    - text: CIUMADE
                    - generic [ref=e356]: Original source detail
                  - cell "7" [ref=e357]
                  - cell "4,749.99" [ref=e358]
                  - cell "3,150.00" [ref=e359]
                  - cell "1,599.99" [ref=e360]
                  - cell "warning" [ref=e361]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e362]: warning
                - row [ref=e363]:
                  - cell "itemized_sale" [ref=e364]
                  - cell "2026-09-29" [ref=e365]
                  - cell "ADMIN" [ref=e366]
                  - cell "SANOMAX-FA Original source detail" [ref=e367]:
                    - text: SANOMAX-FA
                    - generic [ref=e368]: Original source detail
                  - cell "7" [ref=e369]
                  - cell "5,999.98" [ref=e370]
                  - cell "3,920.00" [ref=e371]
                  - cell "2,079.98" [ref=e372]
                  - cell "warning" [ref=e373]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e374]: warning
                - row [ref=e375]:
                  - cell "itemized_sale" [ref=e376]
                  - cell "2026-09-29" [ref=e377]
                  - cell "HOSPITAL" [ref=e378]
                  - cell "BATTERY CHARGER Original source detail" [ref=e379]:
                    - text: BATTERY CHARGER
                    - generic [ref=e380]: Original source detail
                  - cell "1" [ref=e381]
                  - cell "4,475.00" [ref=e382]
                  - cell "2,800.00" [ref=e383]
                  - cell "1,675.00" [ref=e384]
                  - cell "warning" [ref=e385]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e386]: warning
                - row [ref=e387]:
                  - cell "itemized_sale" [ref=e388]
                  - cell "2026-09-29" [ref=e389]
                  - cell "HOSPITAL" [ref=e390]
                  - cell "OIL FILTER Original source detail" [ref=e391]:
                    - text: OIL FILTER
                    - generic [ref=e392]: Original source detail
                  - cell "1" [ref=e393]
                  - cell "1,083.00" [ref=e394]
                  - cell "680.00" [ref=e395]
                  - cell "403.00" [ref=e396]
                  - cell "warning" [ref=e397]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e398]: warning
                - row [ref=e399]:
                  - cell "itemized_sale" [ref=e400]
                  - cell "2026-09-28" [ref=e401]
                  - cell "HOSPITAL" [ref=e402]
                  - cell "ALUMINUM FOIL Original source detail" [ref=e403]:
                    - text: ALUMINUM FOIL
                    - generic [ref=e404]: Original source detail
                  - cell "20" [ref=e405]
                  - cell "16,940.00" [ref=e406]
                  - cell "-" [ref=e407]
                  - cell "16,940.00" [ref=e408]
                  - cell "warning" [ref=e409]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e410]: warning
                - row [ref=e411]:
                  - cell "itemized_sale" [ref=e412]
                  - cell "2026-09-28" [ref=e413]
                  - cell "QUEZON" [ref=e414]
                  - cell "HYCLENS WOUND SPRAY Original source detail" [ref=e415]:
                    - text: HYCLENS WOUND SPRAY
                    - generic [ref=e416]: Original source detail
                  - cell "36" [ref=e417]
                  - cell "9,072.00" [ref=e418]
                  - cell "4,127.76" [ref=e419]
                  - cell "4,944.24" [ref=e420]
                  - cell "warning" [ref=e421]:
                    - generic "MARGIN_PCT_DERIVED" [ref=e422]: warning
                - row [ref=e423]:
                  - cell "itemized_sale" [ref=e424]
                  - cell "2026-09-28" [ref=e425]
                  - cell "HOSPITAL" [ref=e426]
                  - cell "SANDO BAG SMALL Original source detail" [ref=e427]:
                    - text: SANDO BAG SMALL
                    - generic [ref=e428]: Original source detail
                  - cell "10" [ref=e429]
                  - cell "470.00" [ref=e430]
                  - cell "-" [ref=e431]
                  - cell "470.00" [ref=e432]
                  - cell "warning" [ref=e433]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e434]: warning
                - row [ref=e435]:
                  - cell "itemized_sale" [ref=e436]
                  - cell "2026-09-28" [ref=e437]
                  - cell "HOSPITAL" [ref=e438]
                  - cell "GLOVES Original source detail" [ref=e439]:
                    - text: GLOVES
                    - generic [ref=e440]: Original source detail
                  - cell "30" [ref=e441]
                  - cell "5,610.00" [ref=e442]
                  - cell "-" [ref=e443]
                  - cell "5,610.00" [ref=e444]
                  - cell "warning" [ref=e445]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e446]: warning
                - row [ref=e447]:
                  - cell "itemized_sale" [ref=e448]
                  - cell "2026-09-28" [ref=e449]
                  - cell "QUEZON" [ref=e450]
                  - cell "EXECORE Original source detail" [ref=e451]:
                    - text: EXECORE
                    - generic [ref=e452]: Original source detail
                  - cell "1" [ref=e453]
                  - cell "2,450.00" [ref=e454]
                  - cell "780.00" [ref=e455]
                  - cell "1,670.00" [ref=e456]
                  - cell "warning" [ref=e457]:
                    - generic "MARGIN_PCT_DERIVED" [ref=e458]: warning
                - row [ref=e459]:
                  - cell "itemized_sale" [ref=e460]
                  - cell "2026-09-28" [ref=e461]
                  - cell "HOSPITAL" [ref=e462]
                  - cell "DECORATIVE SCREW Original source detail" [ref=e463]:
                    - text: DECORATIVE SCREW
                    - generic [ref=e464]: Original source detail
                  - cell "60" [ref=e465]
                  - cell "8,040.00" [ref=e466]
                  - cell "3,240.00" [ref=e467]
                  - cell "4,800.00" [ref=e468]
                  - cell "warning" [ref=e469]:
                    - generic "DISCOUNT_DASH_INTERPRETED_AS_ZERO; MARGIN_PCT_DERIVED" [ref=e470]: warning
          - generic [ref=e471]:
            - generic [ref=e472]:
              - generic [ref=e473]:
                - generic [ref=e474]: Rows per page
                - combobox "Rows per page" [ref=e475]:
                  - option "25" [selected]
                  - option "50"
                  - option "100"
              - status [ref=e476]: Showing 1–25 of 40,171 recorded entries.
            - generic [ref=e477]:
              - button "Previous" [disabled] [ref=e478]
              - generic [ref=e479]: Page 1 of 1607
              - button "Next" [ref=e480]
          - group [ref=e481]:
            - generic "Source and validationNo reconciliation differences" [ref=e482] [cursor=pointer]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | import { writeFile } from 'node:fs/promises'
  3  | import { signInToReadyDashboard } from './helpers/dashboard'
  4  | 
  5  | test('Financial scope selector retains a compact single-row height at every viewport', async ({ page }, info) => {
  6  |   test.setTimeout(150000)
  7  |   await signInToReadyDashboard(page)
  8  |   const records: unknown[] = []
  9  |   for (const width of [1440, 824, 390, 320]) {
  10 |     await page.setViewportSize({ width, height: 900 })
  11 |     const geometry = await page.locator('.sales-scope-control:visible').evaluate(control => {
  12 |       const select = control.querySelector('select')!
  13 |       const label = select.closest('label')!
  14 |       return { width: innerWidth, select: select.getBoundingClientRect().toJSON(), label: label.getBoundingClientRect().toJSON(),
  15 |         direction: getComputedStyle(control).flexDirection, labelFlex: getComputedStyle(label).flex,
  16 |         selectHeight: getComputedStyle(select).height, documentWidth: document.documentElement.scrollWidth }
  17 |     })
  18 |     records.push(geometry)
  19 |     await writeFile(info.outputPath('geometry.json'), JSON.stringify(records, null, 2))
  20 |     await page.screenshot({ path: info.outputPath(`overview-${width}.png`) })
  21 |     expect.soft(geometry.select.height, `single-line selector at ${width}px`).toBeLessThanOrEqual(48)
  22 |     expect.soft(geometry.select.height).toBeGreaterThanOrEqual(36)
  23 |     expect.soft(geometry.documentWidth).toBeLessThanOrEqual(width + 1)
  24 |   }
  25 | })
  26 | 
  27 | test('Ledger summary keeps exact amounts on one line on narrow screens', async ({ page }, info) => {
  28 |   test.setTimeout(150000)
  29 |   await signInToReadyDashboard(page)
  30 |   await page.locator('[data-dashboard-page="sales-data"]').click()
  31 |   await expect(page.locator('#salesComputationGrid .sales-status-value')).toHaveCount(4, { timeout: 90000 })
  32 |   const records: unknown[] = []
  33 |   for (const width of [390, 320, 824, 1440]) {
  34 |     await page.setViewportSize({ width, height: 900 })
  35 |     const values = await page.locator('#salesComputationGrid .sales-status-value').evaluateAll(nodes => nodes.map(node => {
  36 |       const range = document.createRange(); range.selectNodeContents(node)
  37 |       return { text: node.textContent, lines: range.getClientRects().length, width: node.clientWidth, contentWidth: node.scrollWidth }
  38 |     }))
  39 |     records.push({ width, values })
  40 |     await writeFile(info.outputPath('ledger-geometry.json'), JSON.stringify(records, null, 2))
  41 |     await page.screenshot({ path: info.outputPath(`ledger-${width}.png`) })
  42 |     for (const value of values) {
> 43 |       expect.soft(value.lines, `whole summary value at ${width}: ${value.text}`).toBe(1)
     |                                                                                  ^ Error: whole summary value at 320: GOVERNMENT
  44 |       expect.soft(value.contentWidth).toBeLessThanOrEqual(value.width + 1)
  45 |     }
  46 |   }
  47 | })
  48 | 
```