# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: step3-accessibility-live.spec.ts >> Step 3 blank Planning expanded fields retain names and keyboard access
- Location: e2e\step3-accessibility-live.spec.ts:85:1

# Error details

```
Error: Planning expanded at 1440

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 13

- Array []
+ Array [
+   Object {
+     "id": "definition-list",
+     "nodes": Array [
+       Object {
+         "html": "<dl class=\"analytics-output-hub__readings\">",
+         "target": Array [
+           "section[data-analytics-tab=\"inventory\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: Planning expanded at 824

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 13

- Array []
+ Array [
+   Object {
+     "id": "definition-list",
+     "nodes": Array [
+       Object {
+         "html": "<dl class=\"analytics-output-hub__readings\">",
+         "target": Array [
+           "section[data-analytics-tab=\"inventory\"] > .analytics-output-hub__readings",
+         ],
+       },
+     ],
+   },
+ ]
```

```
Error: Planning expanded at 390

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 13

- Array []
+ Array [
+   Object {
+     "id": "definition-list",
+     "nodes": Array [
+       Object {
+         "html": "<dl class=\"analytics-output-hub__readings\">",
+         "target": Array [
+           "section[data-analytics-tab=\"inventory\"] > .analytics-output-hub__readings",
+         ],
+       },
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
        - button "Open navigation" [ref=e93] [cursor=pointer]
        - generic [ref=e95]:
          - generic [ref=e96]: Prescriptive Planning
          - generic [ref=e97]: Priority products, constrained allocation and scenario review
      - generic [ref=e98]:
        - generic [ref=e99]: Exclude Contracts · 2017–2026 · Approval pending
        - group [ref=e100]:
          - generic "Source details" [ref=e101]
      - generic [ref=e103]:
        - region [ref=e104]:
          - paragraph [ref=e105]: Explicitly entered planning scenarios
          - heading "What changes under these planning assumptions?" [level=2] [ref=e106]
          - paragraph [ref=e107]: Enter stock, demand, costs, lead time and expiry explicitly. Compare the no-purchase baseline with the calculated scenario.
          - generic [ref=e108]:
            - generic [ref=e109]:
              - term [ref=e110]: Scenario result
              - status [ref=e111]: The historical shortlist captures 28.33% of positive-product net sales across 5 products. No scenario result has been calculated.
            - generic [ref=e112]:
              - term [ref=e113]: Scenario scope
              - status [ref=e114]: All · all · historical net sales in ₱ · 2025-10 to 2026-09. Scenario inputs are separate from the observed source values.
          - group "Prescriptive Planning outputs" [ref=e115]:
            - button "Download displayed summary" [ref=e116] [cursor=pointer]
            - button "Calculated scenario CSV" [disabled] [ref=e117]
            - button "Save entered draft" [ref=e118] [cursor=pointer]
            - button "Dated review snapshot" [disabled] [ref=e119]
            - button "Review entered assumptions" [ref=e120] [cursor=pointer]
            - button "Inspect feasibility" [ref=e121] [cursor=pointer]
          - paragraph [ref=e122]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
          - group [ref=e123]:
            - generic "How to interpret these outputs" [ref=e124] [cursor=pointer]
            - paragraph [ref=e125]: A saved draft contains inputs, not a solved plan. Whole-pack optima and bounded results retain their proof scope. Modeled coverage and expiry exposure are scenarios, not measured company outcomes.
        - generic [ref=e126]:
          - generic [ref=e127]:
            - generic [ref=e128]:
              - heading "Purchase allocation scenario" [level=2] [ref=e129]
              - generic [ref=e132]: Enter demand, stock, packaging and supplier costs.
            - button "Export scenario CSV" [disabled] [ref=e134] [cursor=pointer]
          - region "Planning finding and evidence quality" [ref=e138]:
            - paragraph [ref=e139]: The historical shortlist captures 28.33% of positive-product net sales across 5 products. No scenario result has been calculated.
            - paragraph [ref=e140]: All · all · historical net sales in ₱ · 2025-10 to 2026-09. Scenario inputs are separate from the observed source values.
          - paragraph [ref=e141]: Scenario only · Entered assumptions · No purchase is executed.
          - generic [ref=e142]:
            - generic [ref=e143]: "Fill blank inputs with examples:"
            - button "Base example" [ref=e144] [cursor=pointer]
            - button "Higher demand example (1.45×)" [ref=e145] [cursor=pointer]
            - button "Higher demand example (1.20×)" [ref=e146] [cursor=pointer]
          - paragraph [ref=e147]: Examples fill blank fields only.
          - generic [ref=e148]:
            - generic [ref=e149]:
              - text: Buyer Cluster
              - combobox "Buyer Cluster" [ref=e150]:
                - option "All" [selected]
                - option "Unknown"
                - option "Government"
                - option "Private"
                - option "Internal"
            - generic [ref=e151]:
              - text: Territory Scope
              - combobox "Territory Scope" [ref=e152]:
                - option "All within selected cluster" [selected]
            - generic [ref=e153]:
              - text: Planning Horizon
              - combobox "Planning Horizon" [ref=e154]:
                - option "1 month"
                - option "3 months" [selected]
                - option "6 months"
                - option "12 months"
            - generic [ref=e155]:
              - text: Purchase Budget Cap (₱)
              - spinbutton "Purchase Budget Cap (₱)" [ref=e156]: "20000000"
            - generic [ref=e157]:
              - text: Minimum Fulfillment Target (%)
              - spinbutton "Minimum Fulfillment Target (%)" [ref=e158]: "0"
            - generic [ref=e159]:
              - text: Allocation method
              - combobox "Allocation method" [ref=e160]:
                - option "Balance fulfillment (greedy)" [selected]
                - option "Weighted priority (integer packs)"
          - group [ref=e161]:
            - generic "Optional shared purchase capacity" [ref=e162]
            - paragraph [ref=e163]: Limit newly purchased units across products with the same entered unit. Leave the cap blank to apply no shared limit; zero permits no purchases. Enter a matching unit label for every product below. This is a scenario assumption, not verified storage capacity; existing stock is excluded.
            - generic [ref=e164]:
              - generic [ref=e165]:
                - text: Shared purchase cap (units)
                - spinbutton "Shared purchase cap (units)" [ref=e166]
              - generic [ref=e167]:
                - text: Common unit label
                - textbox "Common unit label" [ref=e168]:
                  - /placeholder: e.g. ampoules
          - group [ref=e169]:
            - generic "Weights for weighted allocation" [ref=e170]
            - paragraph [ref=e171]: Enter integer weights adding to 100. Higher normalized product scores mean higher priority. These are scenario assumptions; outbreak scores are not official alerts. A zero-weight criterion may stay blank in the product scores. Weights are unused in balanced mode.
            - generic [ref=e172]:
              - generic [ref=e173]:
                - text: Revenue contribution weight (%)
                - spinbutton "Revenue contribution weight (%)" [ref=e174]
              - generic [ref=e175]:
                - text: Demand growth weight (%)
                - spinbutton "Demand growth weight (%)" [ref=e176]
              - generic [ref=e177]:
                - text: Outbreak risk weight (%)
                - spinbutton "Outbreak risk weight (%)" [ref=e178]
          - status [ref=e179]: Source-ranked shortlist · scenario inputs required
          - paragraph [ref=e180]: 2025-10 to 2026-09 · 5 of 1783 positive-revenue products · 28.33% of positive-product revenue. 1 closed months behind current history.
          - heading "Historical sales contribution" [level=3] [ref=e181]
          - img "Historical shortlisted product shares of positive-product net sales" [ref=e183]
          - paragraph [ref=e184]: Share of historical positive-product net sales · Commercial ranking only.
          - region "Scenario input table, scroll horizontally for all fields" [ref=e185]:
            - table "Product evidence and required scenario inputs" [ref=e186]:
              - rowgroup [ref=e187]:
                - row [ref=e188]:
                  - columnheader "Product / Historical Reference" [ref=e189]
                  - columnheader "Product unit for shared cap" [ref=e190]
                  - columnheader "Horizon Demand (Units)" [ref=e191]
                  - columnheader "Usable Stock (Units)" [ref=e192]
                  - columnheader "Safety Reserve (Units)" [ref=e193]
                  - columnheader "Units Per Pack" [ref=e194]
                  - columnheader "Cost Per Pack (₱)" [ref=e195]
                  - columnheader "Supplier Max Limit (Packs)" [ref=e196]
                  - columnheader "EOQ / reorder-point inputs" [ref=e197]
              - rowgroup [ref=e198]:
                - row [ref=e199]:
                  - cell [ref=e200]:
                    - strong [ref=e201]: SPEEDA
                    - text: ₱19,645,000 · Source Qty unavailable · 7/12 observed months
                  - cell [ref=e202]:
                    - textbox "SPEEDA scenario unit label" [ref=e203]:
                      - /placeholder: Same unit as shared cap
                  - cell [ref=e204]:
                    - spinbutton "SPEEDA Horizon Demand (Units)" [ref=e205]
                  - cell [ref=e206]:
                    - spinbutton "SPEEDA Usable Stock (Units)" [ref=e207]
                  - cell [ref=e208]:
                    - spinbutton "SPEEDA Safety Reserve (Units)" [ref=e209]
                  - cell [ref=e210]:
                    - spinbutton "SPEEDA Units Per Pack" [ref=e211]
                  - cell [ref=e212]:
                    - spinbutton "SPEEDA Cost Per Pack (₱)" [ref=e213]
                  - cell [ref=e214]:
                    - spinbutton "SPEEDA Supplier Max Limit (Packs)" [ref=e215]
                  - cell [ref=e216]:
                    - group [ref=e217]:
                      - generic "Optional model inputs" [ref=e218]
                      - paragraph [ref=e219]: Leave the first six fields blank to skip. Otherwise enter all six, including explicit zeros. Shelf life and input reference remain optional. Use the same product unit as stock and pack; Safety Reserve supplies the reorder-point safety stock. No values are inferred from sales.
                      - generic [ref=e220]:
                        - text: Annual demand (product units)
                        - spinbutton "SPEEDA Annual demand (product units)" [ref=e221]
                      - generic [ref=e222]:
                        - text: Cost per order (₱)
                        - spinbutton "SPEEDA Cost per order (₱)" [ref=e223]
                      - generic [ref=e224]:
                        - text: Holding cost per unit per year (₱)
                        - spinbutton "SPEEDA Holding cost per unit per year (₱)" [ref=e225]
                      - generic [ref=e226]:
                        - text: Lead time (calendar days)
                        - spinbutton "SPEEDA Lead time (calendar days)" [ref=e227]
                      - generic [ref=e228]:
                        - text: Inbound due within lead time (units)
                        - spinbutton "SPEEDA Inbound due within lead time (units)" [ref=e229]
                      - generic [ref=e230]:
                        - text: Backordered units
                        - spinbutton "SPEEDA Backordered units" [ref=e231]
                      - generic [ref=e232]:
                        - text: Optional usable shelf life after receipt (days)
                        - spinbutton "SPEEDA Optional usable shelf life after receipt (days)" [ref=e233]
                      - generic [ref=e234]:
                        - text: Input reference (optional, no personal data)
                        - textbox "SPEEDA policy input reference" [ref=e235]
                    - group [ref=e236]:
                      - generic "Weighted priority scores" [ref=e237]
                      - paragraph [ref=e238]: Integer 0–100, higher means higher priority. Required only for criteria with positive weights. These do not verify revenue rank, growth or outbreak risk.
                      - generic [ref=e239]:
                        - text: Normalized revenue contribution score
                        - spinbutton "SPEEDA Normalized revenue contribution score" [ref=e240]
                      - generic [ref=e241]:
                        - text: Normalized demand growth score
                        - spinbutton "SPEEDA Normalized demand growth score" [ref=e242]
                      - generic [ref=e243]:
                        - text: Normalized outbreak risk score
                        - spinbutton "SPEEDA Normalized outbreak risk score" [ref=e244]
                - row [ref=e245]:
                  - cell [ref=e246]:
                    - strong [ref=e247]: SHARJVAX
                    - text: ₱9,879,025 · Source Qty unavailable · 7/12 observed months
                  - cell [ref=e248]:
                    - textbox "SHARJVAX scenario unit label" [active] [ref=e249]:
                      - /placeholder: Same unit as shared cap
                  - cell [ref=e250]:
                    - spinbutton "SHARJVAX Horizon Demand (Units)" [ref=e251]
                  - cell [ref=e252]:
                    - spinbutton "SHARJVAX Usable Stock (Units)" [ref=e253]
                  - cell [ref=e254]:
                    - spinbutton "SHARJVAX Safety Reserve (Units)" [ref=e255]
                  - cell [ref=e256]:
                    - spinbutton "SHARJVAX Units Per Pack" [ref=e257]
                  - cell [ref=e258]:
                    - spinbutton "SHARJVAX Cost Per Pack (₱)" [ref=e259]
                  - cell [ref=e260]:
                    - spinbutton "SHARJVAX Supplier Max Limit (Packs)" [ref=e261]
                  - cell [ref=e262]:
                    - group [ref=e263]:
                      - generic "Optional model inputs" [ref=e264]
                      - paragraph [ref=e265]: Leave the first six fields blank to skip. Otherwise enter all six, including explicit zeros. Shelf life and input reference remain optional. Use the same product unit as stock and pack; Safety Reserve supplies the reorder-point safety stock. No values are inferred from sales.
                      - generic [ref=e266]:
                        - text: Annual demand (product units)
                        - spinbutton "SHARJVAX Annual demand (product units)" [ref=e267]
                      - generic [ref=e268]:
                        - text: Cost per order (₱)
                        - spinbutton "SHARJVAX Cost per order (₱)" [ref=e269]
                      - generic [ref=e270]:
                        - text: Holding cost per unit per year (₱)
                        - spinbutton "SHARJVAX Holding cost per unit per year (₱)" [ref=e271]
                      - generic [ref=e272]:
                        - text: Lead time (calendar days)
                        - spinbutton "SHARJVAX Lead time (calendar days)" [ref=e273]
                      - generic [ref=e274]:
                        - text: Inbound due within lead time (units)
                        - spinbutton "SHARJVAX Inbound due within lead time (units)" [ref=e275]
                      - generic [ref=e276]:
                        - text: Backordered units
                        - spinbutton "SHARJVAX Backordered units" [ref=e277]
                      - generic [ref=e278]:
                        - text: Optional usable shelf life after receipt (days)
                        - spinbutton "SHARJVAX Optional usable shelf life after receipt (days)" [ref=e279]
                      - generic [ref=e280]:
                        - text: Input reference (optional, no personal data)
                        - textbox "SHARJVAX policy input reference" [ref=e281]
                    - group [ref=e282]:
                      - generic "Weighted priority scores" [ref=e283]
                      - paragraph [ref=e284]: Integer 0–100, higher means higher priority. Required only for criteria with positive weights. These do not verify revenue rank, growth or outbreak risk.
                      - generic [ref=e285]:
                        - text: Normalized revenue contribution score
                        - spinbutton "SHARJVAX Normalized revenue contribution score" [ref=e286]
                      - generic [ref=e287]:
                        - text: Normalized demand growth score
                        - spinbutton "SHARJVAX Normalized demand growth score" [ref=e288]
                      - generic [ref=e289]:
                        - text: Normalized outbreak risk score
                        - spinbutton "SHARJVAX Normalized outbreak risk score" [ref=e290]
                - row [ref=e291]:
                  - cell [ref=e292]:
                    - strong [ref=e293]: SEROALBUMIN
                    - text: ₱8,634,183.36 · Source Qty unavailable · 4/12 observed months
                  - cell [ref=e294]:
                    - textbox "SEROALBUMIN scenario unit label" [ref=e295]:
                      - /placeholder: Same unit as shared cap
                  - cell [ref=e296]:
                    - spinbutton "SEROALBUMIN Horizon Demand (Units)" [ref=e297]
                  - cell [ref=e298]:
                    - spinbutton "SEROALBUMIN Usable Stock (Units)" [ref=e299]
                  - cell [ref=e300]:
                    - spinbutton "SEROALBUMIN Safety Reserve (Units)" [ref=e301]
                  - cell [ref=e302]:
                    - spinbutton "SEROALBUMIN Units Per Pack" [ref=e303]
                  - cell [ref=e304]:
                    - spinbutton "SEROALBUMIN Cost Per Pack (₱)" [ref=e305]
                  - cell [ref=e306]:
                    - spinbutton "SEROALBUMIN Supplier Max Limit (Packs)" [ref=e307]
                  - cell [ref=e308]:
                    - group [ref=e309]:
                      - generic "Optional model inputs" [ref=e310]
                      - paragraph [ref=e311]: Leave the first six fields blank to skip. Otherwise enter all six, including explicit zeros. Shelf life and input reference remain optional. Use the same product unit as stock and pack; Safety Reserve supplies the reorder-point safety stock. No values are inferred from sales.
                      - generic [ref=e312]:
                        - text: Annual demand (product units)
                        - spinbutton "SEROALBUMIN Annual demand (product units)" [ref=e313]
                      - generic [ref=e314]:
                        - text: Cost per order (₱)
                        - spinbutton "SEROALBUMIN Cost per order (₱)" [ref=e315]
                      - generic [ref=e316]:
                        - text: Holding cost per unit per year (₱)
                        - spinbutton "SEROALBUMIN Holding cost per unit per year (₱)" [ref=e317]
                      - generic [ref=e318]:
                        - text: Lead time (calendar days)
                        - spinbutton "SEROALBUMIN Lead time (calendar days)" [ref=e319]
                      - generic [ref=e320]:
                        - text: Inbound due within lead time (units)
                        - spinbutton "SEROALBUMIN Inbound due within lead time (units)" [ref=e321]
                      - generic [ref=e322]:
                        - text: Backordered units
                        - spinbutton "SEROALBUMIN Backordered units" [ref=e323]
                      - generic [ref=e324]:
                        - text: Optional usable shelf life after receipt (days)
                        - spinbutton "SEROALBUMIN Optional usable shelf life after receipt (days)" [ref=e325]
                      - generic [ref=e326]:
                        - text: Input reference (optional, no personal data)
                        - textbox "SEROALBUMIN policy input reference" [ref=e327]
                    - group [ref=e328]:
                      - generic "Weighted priority scores" [ref=e329]
                      - paragraph [ref=e330]: Integer 0–100, higher means higher priority. Required only for criteria with positive weights. These do not verify revenue rank, growth or outbreak risk.
                      - generic [ref=e331]:
                        - text: Normalized revenue contribution score
                        - spinbutton "SEROALBUMIN Normalized revenue contribution score" [ref=e332]
                      - generic [ref=e333]:
                        - text: Normalized demand growth score
                        - spinbutton "SEROALBUMIN Normalized demand growth score" [ref=e334]
                      - generic [ref=e335]:
                        - text: Normalized outbreak risk score
                        - spinbutton "SEROALBUMIN Normalized outbreak risk score" [ref=e336]
                - row [ref=e337]:
                  - cell [ref=e338]:
                    - strong [ref=e339]: SHARJVAX 1500IU/0.7ML
                    - text: ₱4,507,250 · Source Qty unavailable · 2/12 observed months
                  - cell [ref=e340]:
                    - textbox "SHARJVAX 1500IU/0.7ML scenario unit label" [ref=e341]:
                      - /placeholder: Same unit as shared cap
                  - cell [ref=e342]:
                    - spinbutton "SHARJVAX 1500IU/0.7ML Horizon Demand (Units)" [ref=e343]
                  - cell [ref=e344]:
                    - spinbutton "SHARJVAX 1500IU/0.7ML Usable Stock (Units)" [ref=e345]
                  - cell [ref=e346]:
                    - spinbutton "SHARJVAX 1500IU/0.7ML Safety Reserve (Units)" [ref=e347]
                  - cell [ref=e348]:
                    - spinbutton "SHARJVAX 1500IU/0.7ML Units Per Pack" [ref=e349]
                  - cell [ref=e350]:
                    - spinbutton "SHARJVAX 1500IU/0.7ML Cost Per Pack (₱)" [ref=e351]
                  - cell [ref=e352]:
                    - spinbutton "SHARJVAX 1500IU/0.7ML Supplier Max Limit (Packs)" [ref=e353]
                  - cell [ref=e354]:
                    - group [ref=e355]:
                      - generic "Optional model inputs" [ref=e356]
                      - paragraph [ref=e357]: Leave the first six fields blank to skip. Otherwise enter all six, including explicit zeros. Shelf life and input reference remain optional. Use the same product unit as stock and pack; Safety Reserve supplies the reorder-point safety stock. No values are inferred from sales.
                      - generic [ref=e358]:
                        - text: Annual demand (product units)
                        - spinbutton "SHARJVAX 1500IU/0.7ML Annual demand (product units)" [ref=e359]
                      - generic [ref=e360]:
                        - text: Cost per order (₱)
                        - spinbutton "SHARJVAX 1500IU/0.7ML Cost per order (₱)" [ref=e361]
                      - generic [ref=e362]:
                        - text: Holding cost per unit per year (₱)
                        - spinbutton "SHARJVAX 1500IU/0.7ML Holding cost per unit per year (₱)" [ref=e363]
                      - generic [ref=e364]:
                        - text: Lead time (calendar days)
                        - spinbutton "SHARJVAX 1500IU/0.7ML Lead time (calendar days)" [ref=e365]
                      - generic [ref=e366]:
                        - text: Inbound due within lead time (units)
                        - spinbutton "SHARJVAX 1500IU/0.7ML Inbound due within lead time (units)" [ref=e367]
                      - generic [ref=e368]:
                        - text: Backordered units
                        - spinbutton "SHARJVAX 1500IU/0.7ML Backordered units" [ref=e369]
                      - generic [ref=e370]:
                        - text: Optional usable shelf life after receipt (days)
                        - spinbutton "SHARJVAX 1500IU/0.7ML Optional usable shelf life after receipt (days)" [ref=e371]
                      - generic [ref=e372]:
                        - text: Input reference (optional, no personal data)
                        - textbox "SHARJVAX 1500IU/0.7ML policy input reference" [ref=e373]
                    - group [ref=e374]:
                      - generic "Weighted priority scores" [ref=e375]
                      - paragraph [ref=e376]: Integer 0–100, higher means higher priority. Required only for criteria with positive weights. These do not verify revenue rank, growth or outbreak risk.
                      - generic [ref=e377]:
                        - text: Normalized revenue contribution score
                        - spinbutton "SHARJVAX 1500IU/0.7ML Normalized revenue contribution score" [ref=e378]
                      - generic [ref=e379]:
                        - text: Normalized demand growth score
                        - spinbutton "SHARJVAX 1500IU/0.7ML Normalized demand growth score" [ref=e380]
                      - generic [ref=e381]:
                        - text: Normalized outbreak risk score
                        - spinbutton "SHARJVAX 1500IU/0.7ML Normalized outbreak risk score" [ref=e382]
                - row [ref=e383]:
                  - cell [ref=e384]:
                    - strong [ref=e385]: MONOWEL 1G IV
                    - text: ₱3,864,000 · Source Qty unavailable · 2/12 observed months
                  - cell [ref=e386]:
                    - textbox "MONOWEL 1G IV scenario unit label" [ref=e387]:
                      - /placeholder: Same unit as shared cap
                  - cell [ref=e388]:
                    - spinbutton "MONOWEL 1G IV Horizon Demand (Units)" [ref=e389]
                  - cell [ref=e390]:
                    - spinbutton "MONOWEL 1G IV Usable Stock (Units)" [ref=e391]
                  - cell [ref=e392]:
                    - spinbutton "MONOWEL 1G IV Safety Reserve (Units)" [ref=e393]
                  - cell [ref=e394]:
                    - spinbutton "MONOWEL 1G IV Units Per Pack" [ref=e395]
                  - cell [ref=e396]:
                    - spinbutton "MONOWEL 1G IV Cost Per Pack (₱)" [ref=e397]
                  - cell [ref=e398]:
                    - spinbutton "MONOWEL 1G IV Supplier Max Limit (Packs)" [ref=e399]
                  - cell [ref=e400]:
                    - group [ref=e401]:
                      - generic "Optional model inputs" [ref=e402]
                      - paragraph [ref=e403]: Leave the first six fields blank to skip. Otherwise enter all six, including explicit zeros. Shelf life and input reference remain optional. Use the same product unit as stock and pack; Safety Reserve supplies the reorder-point safety stock. No values are inferred from sales.
                      - generic [ref=e404]:
                        - text: Annual demand (product units)
                        - spinbutton "MONOWEL 1G IV Annual demand (product units)" [ref=e405]
                      - generic [ref=e406]:
                        - text: Cost per order (₱)
                        - spinbutton "MONOWEL 1G IV Cost per order (₱)" [ref=e407]
                      - generic [ref=e408]:
                        - text: Holding cost per unit per year (₱)
                        - spinbutton "MONOWEL 1G IV Holding cost per unit per year (₱)" [ref=e409]
                      - generic [ref=e410]:
                        - text: Lead time (calendar days)
                        - spinbutton "MONOWEL 1G IV Lead time (calendar days)" [ref=e411]
                      - generic [ref=e412]:
                        - text: Inbound due within lead time (units)
                        - spinbutton "MONOWEL 1G IV Inbound due within lead time (units)" [ref=e413]
                      - generic [ref=e414]:
                        - text: Backordered units
                        - spinbutton "MONOWEL 1G IV Backordered units" [ref=e415]
                      - generic [ref=e416]:
                        - text: Optional usable shelf life after receipt (days)
                        - spinbutton "MONOWEL 1G IV Optional usable shelf life after receipt (days)" [ref=e417]
                      - generic [ref=e418]:
                        - text: Input reference (optional, no personal data)
                        - textbox "MONOWEL 1G IV policy input reference" [ref=e419]
                    - group [ref=e420]:
                      - generic "Weighted priority scores" [ref=e421]
                      - paragraph [ref=e422]: Integer 0–100, higher means higher priority. Required only for criteria with positive weights. These do not verify revenue rank, growth or outbreak risk.
                      - generic [ref=e423]:
                        - text: Normalized revenue contribution score
                        - spinbutton "MONOWEL 1G IV Normalized revenue contribution score" [ref=e424]
                      - generic [ref=e425]:
                        - text: Normalized demand growth score
                        - spinbutton "MONOWEL 1G IV Normalized demand growth score" [ref=e426]
                      - generic [ref=e427]:
                        - text: Normalized outbreak risk score
                        - spinbutton "MONOWEL 1G IV Normalized outbreak risk score" [ref=e428]
          - group [ref=e429]:
            - generic "Dated stock, receipt and demand timeline review" [ref=e430]
            - paragraph [ref=e431]: Download a template for this shortlist and enter batch/receipt records in one stated product unit. Optionally set horizon_end and demand_calendar with one explicit quantity for every day from the snapshot date, including zeros (maximum 366 days). Add up to five proposed_receipts per product (receipt_id, units, expected_on, expires_on) to compare each lot alone and all lots together against the same baseline. Individual effects must not be added. Costs, budget and supplier limits are not checked by this comparison. Import for structural review and a FEFO timeline scenario. Expiry is unavailable from the start of its date; expected receipts are assumed released at the start of their date. Daily demand consumes earliest-expiring stock while protecting reserve; unmet demand is not carried forward. This does not verify inputs, change allocation, measure expiry losses or approve purchases. Keep personal data and secrets out of references.
            - generic [ref=e432]:
              - button "Download snapshot template" [ref=e433] [cursor=pointer]
              - button "Review entered snapshot" [ref=e434] [cursor=pointer]
              - button "Export review record" [disabled] [ref=e435] [cursor=pointer]
            - status [ref=e436]: No current dated-input review. Reimport after changing planning inputs or scope.
            - list
            - button "Check dated plan against budget and limits" [disabled] [ref=e437] [cursor=pointer]
            - status
            - paragraph [ref=e438]: Optional server review sends the entered snapshot to the authenticated gateway for calculation only. Add purchase_budget and, for every product, purchase_constraints with units_per_pack, pack_cost, supplier_max_packs, maximum_projected_expired_units and minimum_fulfillment_pct. Complete daily timelines are required. Optionally add snapshot purchase_capacity_units (numeric whole number, zero included) and capacity_unit_label matching every product unit_label. Omit both for no cap; null is invalid. Capacity counts all proposed full-pack purchase units, excluding stock and expected receipts. No automatic unit conversion, transfer from ordinary capacity, or verified physical storage. Values remain assumptions; no purchases or source records are written.
            - button "Select dated purchase quantities" [disabled] [ref=e439] [cursor=pointer]
            - status
            - paragraph [ref=e440]: Selection requires exactly one proposed dated receipt slot per product. Add selection_max_packs (0–20, within supplier cap) and selection_weight (0–100) in each purchase_constraints record. It searches quantities within those bounds to maximize entered-weighted fulfillment, then minimize spend. It does not optimize dates/suppliers or change planning inputs. Unverified assumptions; no procurement approval.
          - region "Planning draft files" [ref=e441]:
            - generic [ref=e442]:
              - button "Save input draft" [ref=e443] [cursor=pointer]
              - button "Load input draft" [ref=e444] [cursor=pointer]
            - paragraph [ref=e445]: Save incomplete inputs for later review. Drafts contain entered assumptions and product labels. Loading requires the same source and shortlist; it clears calculated results and your review acknowledgment.
            - status
          - generic [ref=e447] [cursor=pointer]:
            - checkbox "I reviewed these inputs as scenario assumptions. MedShield has not verified the demand, inventory or supplier values." [ref=e448]
            - text: I reviewed these inputs as scenario assumptions. MedShield has not verified the demand, inventory or supplier values.
          - generic [ref=e449]:
            - button "Calculate scenario" [ref=e450] [cursor=pointer]
            - button "Fill blank inputs with base example" [ref=e453] [cursor=pointer]
          - status
          - paragraph
          - status
          - paragraph
          - status
          - status
          - generic "Calculated scenario summary" [ref=e454]:
            - generic [ref=e455]:
              - generic [ref=e456]: Scenario purchase products
              - generic [ref=e457]: Not solved
              - generic [ref=e458]: Products with purchase packs > 0
            - generic [ref=e459]:
              - generic [ref=e460]: Scenario unmet products
              - generic [ref=e461]: Not solved
              - generic [ref=e462]: Products with unmet demand > 0
            - generic [ref=e463]:
              - generic [ref=e464]: Scenario spend
              - generic [ref=e465]: Not solved
              - generic [ref=e466]: Entered cost per pack
            - generic [ref=e467]:
              - generic [ref=e468]: Expiry loss
              - generic [ref=e469]: Unavailable
              - generic [ref=e470]: Shelf life and batch data not modeled
            - generic [ref=e471]:
              - generic [ref=e472]: Scenario mean fulfillment
              - generic [ref=e473]: Not solved
              - generic [ref=e474]: Equal weight per product; not pooled units
          - group [ref=e475]:
            - generic "Scenario assumptions, allocation method and source" [ref=e476] [cursor=pointer]
            - generic [ref=e477]:
              - paragraph [ref=e478]: Scenario only · Product-specific units and entered costs. Operational inventory, expiry and clinical priority are unverified. No purchase is executed.
              - paragraph [ref=e479]: Examples fill blanks only. Demand, stock and supplier values are unverified assumptions.
              - paragraph [ref=e480]: Review each product’s demand, usable stock, reserve, packaging and supplier costs before solving.
              - paragraph [ref=e481]:
                - strong [ref=e482]: "Allocation:"
                - text: Balanced mode meets entered minimum fulfillment, then greedily adds affordable packs to lower-fulfillment products. Weighted mode maximizes entered-priority-weighted fulfillment with integer packs and a capped branch-and-bound search. Review its proof status and gap; an optimal result applies only to this entered objective and constraints, not actual procurement.
              - paragraph [ref=e483]:
                - strong [ref=e484]: "Assumptions:"
                - text: Demand covers the entire selected horizon. Usable stock, protected reserve, units per pack, pack cost, supplier limit, budget and minimum fulfillment come from the entered values.
              - paragraph [ref=e485]:
                - strong [ref=e486]: "Example inputs:"
                - text: Base demand is 30% of historical source units, rounded with a 100-unit minimum. Higher-demand examples multiply it by 1.45 or 1.20. Example stock is 40% of base demand; reserve is 15% (35% for the 1.45 example); a pack contains 100 units at ₱250, with a 500-pack supplier limit. These values fill blank fields only and do not vary with the horizon. The initial ₱20,000,000 budget is an editable example.
              - paragraph [ref=e487]:
                - strong [ref=e488]: "Limits:"
                - text: Product units are not pooled across packaging. Optional EOQ/reorder-point inputs produce a separate constant-demand model review. Revenue/growth/outbreak scores and weights are entered assumptions. Disease effects, clinical priority and expiry reduction are not computed.
              - paragraph [ref=e489]: "workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates · checksum cf1074e2053065286b191a80413701d1e1fd8d97598b0f519ad7c0dc871f5cb6 · excluded nonpositive-revenue products: 16. Source transaction exclusions: {}. Raw identities and observed units remain unnormalized."
```

# Test source

```ts
  19  |   for (const width of [1440, 824, 390]) {
  20  |     await page.setViewportSize({ width, height: width === 1440 ? 900 : 1024 })
  21  |     for (const id of actualIds) {
  22  |       const nav = page.locator(`[data-dashboard-page="${id}"]`)
  23  |       if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') {
  24  |         await page.locator('.nav-toggle').click()
  25  |       }
  26  |       await nav.focus()
  27  |       await nav.press('Enter')
  28  |       await expect(page.locator('.page.active')).toHaveAttribute('id', `page-${id}`)
  29  |       await expect(nav).toHaveAttribute('aria-current', 'page')
  30  |       if (width <= 1024) await expect(page.locator('.sidebar')).toHaveAttribute('inert', '')
  31  |       await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  32  |       const audit = await page.evaluate(async () => {
  33  |         const result = await (window as any).axe.run('.medshield-root', {
  34  |           runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  35  |         })
  36  |         return {
  37  |           violations: result.violations.map((v: any) => ({ id: v.id, impact: v.impact,
  38  |             help: v.help, nodes: v.nodes.map((n: any) => ({ target: n.target, summary: n.failureSummary })) })),
  39  |           incomplete: result.incomplete.map((v: any) => ({ id: v.id, nodes: v.nodes.length })),
  40  |           passes: result.passes.length,
  41  |         }
  42  |       })
  43  |       const geometry = await page.evaluate(() => ({ width: innerWidth, documentWidth: document.documentElement.scrollWidth }))
  44  |       records.push({ id, width, geometry, ...audit })
  45  |       await writeFile(info.outputPath('audit.json'), JSON.stringify({ records, errors }, null, 2))
  46  |       await page.screenshot({ path: info.outputPath(`${id}-${width}.png`), fullPage: true, animations: 'disabled' })
  47  |       expect.soft(geometry.documentWidth, `${id} document overflow at ${width}`).toBeLessThanOrEqual(width + 1)
  48  |       expect.soft(audit.violations, `${id} automated WCAG violations at ${width}`).toEqual([])
  49  |     }
  50  |   }
  51  |   expect(errors).toEqual([])
  52  | })
  53  | 
  54  | for (const failure of ['503', 'network'] as const) {
  55  |   test(`Step 3 source ${failure} clears stale UI and recovers`, async ({ page }, info) => {
  56  |     test.setTimeout(150000)
  57  |     await signInToReadyDashboard(page)
  58  |     await expect(page.locator('canvas').first()).toBeAttached()
  59  |     let intercepted = 0
  60  |     await page.route('**/api/financial/dashboard*', route => {
  61  |       intercepted++
  62  |       return failure === '503'
  63  |         ? route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"Browser-only QA simulation"}' })
  64  |         : route.abort('failed')
  65  |     })
  66  |     await page.reload()
  67  |     await expect(page.locator('.medshield-root')).toHaveAttribute('data-source-state', 'unavailable', { timeout: 90000 })
  68  |     const alert = page.locator('.medshield-root [role="alert"]')
  69  |     await expect(alert).toContainText('Databricks data is unavailable')
  70  |     await expect(page.locator('canvas, #planExport, #researchExport')).toHaveCount(0)
  71  |     expect(intercepted).toBeGreaterThan(0)
  72  |     await alert.screenshot({ path: info.outputPath('unavailable.png') })
  73  |     await page.unroute('**/api/financial/dashboard*')
  74  |     await page.reload()
  75  |     await waitForReadyDashboard(page)
  76  |     await expect(page.locator('canvas').first()).toBeAttached()
  77  |     // Empty validation live regions remain mounted in the ready dashboard.
  78  |     await expect(page.locator('.medshield-root [role="alert"]').filter({ hasText: 'Databricks data is unavailable' })).toHaveCount(0)
  79  |     await writeFile(info.outputPath('recovery.json'), JSON.stringify({ failure, intercepted,
  80  |       stale_analytics_removed: true, ready_after_override_removed: true,
  81  |       real_warehouse_outage: false, hosted_or_disaster_recovery_verified: false }, null, 2))
  82  |   })
  83  | }
  84  | 
  85  | test('Step 3 blank Planning expanded fields retain names and keyboard access', async ({ page }, info) => {
  86  |   test.setTimeout(180000)
  87  |   page.setDefaultTimeout(15000)
  88  |   await signInToReadyDashboard(page)
  89  |   await page.locator('[data-dashboard-page="inventory"]').click()
  90  |   await page.selectOption('#planTerritory', 'all')
  91  |   await expect.poll(() => page.locator('#planInputs input').count(), { timeout: 90000 }).toBeGreaterThan(0)
  92  |   const records: unknown[] = []
  93  |   for (const width of [1440, 824, 390]) {
  94  |     await page.setViewportSize({ width, height: 900 })
  95  |     const active = page.locator('#page-inventory')
  96  |     let opened = 0
  97  |     while (await active.locator('details:not([open]) > summary:visible').count()) {
  98  |       expect(opened).toBeLessThan(100)
  99  |       await active.locator('details:not([open]) > summary:visible').first().press('Enter')
  100 |       opened++
  101 |     }
  102 |     const inputs = page.locator('#planInputs input')
  103 |     expect(await inputs.evaluateAll(nodes => nodes.every(n => (n as HTMLInputElement).value === ''))).toBe(true)
  104 |     await expect(page.locator('#planAcknowledged')).not.toBeChecked()
  105 |     await expect(page.locator('#planExport')).toBeDisabled()
  106 |     await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  107 |     const violations = await active.evaluate(async element => {
  108 |       const result = await (window as any).axe.run(element, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
  109 |       return result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, html: n.html })) }))
  110 |     })
  111 |     await inputs.first().focus()
  112 |     for (let step = 0; step < 20; step++) {
  113 |       expect(await page.evaluate(() => !!document.activeElement?.closest('#page-inventory') && !document.activeElement?.closest('[inert]'))).toBe(true)
  114 |       await page.keyboard.press('Tab')
  115 |     }
  116 |     records.push({ width, opened, blank_inputs: await inputs.count(), focus_steps: 20, violations })
  117 |     await writeFile(info.outputPath('planning.json'), JSON.stringify(records, null, 2))
  118 |     await page.screenshot({ path: info.outputPath(`planning-expanded-${width}.png`), animations: 'disabled' })
> 119 |     expect.soft(violations, `Planning expanded at ${width}`).toEqual([])
      |                                                              ^ Error: Planning expanded at 390
  120 |   }
  121 | })
  122 | 
  123 | test('Step 3 expanded research regions and help keyboard behavior', async ({ page }, info) => {
  124 |   test.setTimeout(240000)
  125 |   page.setDefaultTimeout(15000)
  126 |   await signInToReadyDashboard(page)
  127 |   await page.emulateMedia({ reducedMotion: 'reduce' })
  128 |   const records: unknown[] = []
  129 |   for (const width of [1440, 824, 390]) {
  130 |     await page.setViewportSize({ width, height: 900 })
  131 |     await expect(page.locator('body')).toHaveAttribute('data-nav-state', width <= 1024 ? 'hidden' : 'expanded')
  132 |     for (const id of ['products', 'forecast']) {
  133 |       if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  134 |       await page.locator(`[data-dashboard-page="${id}"]`).click()
  135 |       const active = page.locator(`#page-${id}`)
  136 |       let expanded = 0
  137 |       // Responsive rendering can replace evidence rows; rediscover each summary.
  138 |       while (await active.locator('details:not([open]) > summary:visible').count()) {
  139 |         expect(expanded, 'bounded expansion must finish').toBeLessThan(100)
  140 |         await active.locator('details:not([open]) > summary:visible').first().press('Enter')
  141 |         expanded++
  142 |       }
  143 |       await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  144 |       const violations = await active.evaluate(async element => {
  145 |         const result = await (window as any).axe.run(element, {
  146 |           runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  147 |         })
  148 |         return result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, html: n.html, summary: n.failureSummary })) }))
  149 |       })
  150 |       const wrappers = active.locator('.abc-scroll,.tournament-scroll,.regional-php-scroll')
  151 |       for (const wrapper of await wrappers.all()) {
  152 |         await expect(wrapper).toHaveAttribute('role', 'region')
  153 |         await expect(wrapper).toHaveAttribute('aria-label', /.+/)
  154 |         await wrapper.focus()
  155 |         await expect(wrapper).toBeFocused()
  156 |         const before = await wrapper.evaluate(e => e.scrollLeft)
  157 |         await wrapper.press('ArrowRight')
  158 |         const state = await wrapper.evaluate(e => ({ left: e.scrollLeft, width: e.clientWidth, scrollWidth: e.scrollWidth,
  159 |           outline: getComputedStyle(e).outlineStyle }))
  160 |         expect(state.outline).not.toBe('none')
  161 |         if (state.scrollWidth > state.width + 1) await expect.poll(() => wrapper.evaluate(e => e.scrollLeft)).toBeGreaterThan(before)
  162 |       }
  163 |       records.push({ width, id, expanded, regions: await wrappers.count(), violations })
  164 |       await writeFile(info.outputPath('expanded.json'), JSON.stringify(records, null, 2))
  165 |       await page.screenshot({ path: info.outputPath(`${id}-expanded-${width}.png`), fullPage: true, animations: 'disabled' })
  166 |       expect.soft(violations, `${id} expanded at ${width}`).toEqual([])
  167 |     }
  168 |     if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  169 |     const opener = page.getByRole('button', { name: 'Open help', exact: true })
  170 |     await opener.focus(); await opener.press('Enter')
  171 |     const dialog = page.getByRole('dialog')
  172 |     await expect(dialog).toBeVisible()
  173 |     await expect(dialog).toHaveAccessibleName(/.+/)
  174 |     for (let i = 0; i < 8; i++) {
  175 |       await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab')
  176 |       expect(await dialog.evaluate(d => d.contains(document.activeElement))).toBe(true)
  177 |     }
  178 |     await page.keyboard.press('Escape')
  179 |     await expect(dialog).not.toBeVisible()
  180 |     await expect(width <= 1024 ? page.locator('.nav-toggle') : opener).toBeFocused()
  181 |   }
  182 | })
  183 | 
```