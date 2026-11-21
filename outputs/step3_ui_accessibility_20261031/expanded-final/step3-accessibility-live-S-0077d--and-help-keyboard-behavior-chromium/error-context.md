# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: step3-accessibility-live.spec.ts >> Step 3 expanded research regions and help keyboard behavior
- Location: e2e\step3-accessibility-live.spec.ts:54:1

# Error details

```
Error: products expanded at 824

expect(received).toEqual(expected) // deep equality

- Expected  -   1
+ Received  + 187

- Array []
+ Array [
+   Object {
+     "id": "scrollable-region-focusable",
+     "nodes": Array [
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(1) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(2) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(3) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(4) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(5) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(6) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(7) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(8) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(9) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(10) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(11) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(12) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(13) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(14) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(15) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(16) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(17) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(18) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(19) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
+         ],
+       },
+       Object {
+         "html": "<dl>",
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "tr:nth-child(20) > td[data-label=\"Details\"] > .product-catalog-evidence[open=\"\"] > dl",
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
        - button "Open navigation" [active] [ref=e93] [cursor=pointer]
        - generic [ref=e95]:
          - generic [ref=e96]: Forecast Modeling
          - generic [ref=e97]: Actual sales, baseline forecasts and historical validation
      - generic [ref=e98]:
        - generic [ref=e99]: Exclude Contracts · 2017–2026 · Approval pending
        - group [ref=e100]:
          - generic "Source details" [ref=e101]
      - generic [ref=e102]:
        - text: Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details Rank Product name from sales records Net sales (₱) Share of positive amounts (%) Sales group (ABC) Details
        - generic [ref=e103]:
          - region "Current-source financial research" [ref=e104]:
            - heading "Itemized sales forecast research · Unpublished" [level=2] [ref=e105]
            - paragraph [ref=e106]: Recorded net sales in pesos · All buyers · Source through September 2026. These controls are independent of the dashboard filters. Itemized-product evidence does not establish complete company sales.
            - status [ref=e107]: Jan–Sep 2026 retrospective extension · Evaluated research; publication is not approved.
            - paragraph [ref=e108]: Contracts excluded · All buyers · Independent of Analysis filters. Errors are substantial; this reference is not approved for operational forecasting. No future projections were generated.
            - paragraph [ref=e109]: "Development-selected reference: last_value. No challenger qualifies; retain best complete benchmark candidate. The 2026 extension does not change this selection."
            - generic [ref=e110]:
              - generic [ref=e111]:
                - text: Evaluation window
                - combobox "Evaluation window" [ref=e112]:
                  - option "Jan–Sep 2026 retrospective extension" [selected]
                  - option "2025 retrospective audit"
              - generic [ref=e113]:
                - text: Model
                - combobox "Model" [ref=e114]:
                  - option "last_value" [selected]
                  - option "seasonal_naive"
                  - option "mean_3"
                  - option "mean_6"
                  - option "ets_none"
                  - option "ets_damped"
                  - option "prophet_cp0.01_sp0.1"
                  - option "prophet_cp0.01_sp1.0"
                  - option "prophet_cp0.01_sp10.0"
                  - option "prophet_cp0.05_sp0.1"
                  - option "prophet_cp0.05_sp1.0"
                  - option "prophet_cp0.05_sp10.0"
                  - option "prophet_cp0.1_sp0.1"
                  - option "prophet_cp0.1_sp1.0"
                  - option "prophet_cp0.1_sp10.0"
                  - option "sarima_ar_seasonal"
                  - option "sarima_airline"
                  - option "ridge_direct_a1"
                  - option "ridge_direct_a10"
                  - option "ridge_recursive_a1"
                  - option "ridge_recursive_a10"
              - button "Reload research" [ref=e115] [cursor=pointer]
              - button "Export current research CSV" [ref=e116] [cursor=pointer]
            - paragraph [ref=e117]: 9/9 matched months · MAE ₱7,454,287.70 · WAPE 47.85% · Signed bias ₱-5,203,838.66. Positive bias means overprediction.
            - img "Current-source actual and candidate net sales in pesos" [ref=e119]
            - group [ref=e120]:
              - generic "Exact monthly values" [ref=e121]
              - region "Fixed-origin research monthly values" [ref=e122]:
                - table [ref=e123]:
                  - rowgroup [ref=e124]:
                    - row [ref=e125]:
                      - columnheader "Target month" [ref=e126]
                      - columnheader "Origin month" [ref=e127]
                      - columnheader "Lead" [ref=e128]
                      - columnheader "Recorded sales" [ref=e129]
                      - columnheader "Prediction" [ref=e130]
                      - columnheader "Prediction − actual" [ref=e131]
                  - rowgroup [ref=e132]:
                    - row [ref=e133]:
                      - cell "2026-01" [ref=e134]
                      - cell "2025-12" [ref=e135]
                      - cell "1" [ref=e136]
                      - cell "₱2,580,952.71" [ref=e137]
                      - cell "₱10,373,872.75" [ref=e138]
                      - cell "₱7,792,920.04" [ref=e139]
                    - row [ref=e140]:
                      - cell "2026-02" [ref=e141]
                      - cell "2025-12" [ref=e142]
                      - cell "2" [ref=e143]
                      - cell "₱17,872,095.25" [ref=e144]
                      - cell "₱10,373,872.75" [ref=e145]
                      - cell "₱-7,498,222.50" [ref=e146]
                    - row [ref=e147]:
                      - cell "2026-03" [ref=e148]
                      - cell "2025-12" [ref=e149]
                      - cell "3" [ref=e150]
                      - cell "₱8,597,855.26" [ref=e151]
                      - cell "₱10,373,872.75" [ref=e152]
                      - cell "₱1,776,017.49" [ref=e153]
                    - row [ref=e154]:
                      - cell "2026-04" [ref=e155]
                      - cell "2025-12" [ref=e156]
                      - cell "4" [ref=e157]
                      - cell "₱19,158,821.44" [ref=e158]
                      - cell "₱10,373,872.75" [ref=e159]
                      - cell "₱-8,784,948.69" [ref=e160]
                    - row [ref=e161]:
                      - cell "2026-05" [ref=e162]
                      - cell "2025-12" [ref=e163]
                      - cell "5" [ref=e164]
                      - cell "₱9,815,789.61" [ref=e165]
                      - cell "₱10,373,872.75" [ref=e166]
                      - cell "₱558,083.14" [ref=e167]
                    - row [ref=e168]:
                      - cell "2026-06" [ref=e169]
                      - cell "2025-12" [ref=e170]
                      - cell "6" [ref=e171]
                      - cell "₱15,028,453.90" [ref=e172]
                      - cell "₱10,373,872.75" [ref=e173]
                      - cell "₱-4,654,581.15" [ref=e174]
                    - row [ref=e175]:
                      - cell "2026-07" [ref=e176]
                      - cell "2025-12" [ref=e177]
                      - cell "7" [ref=e178]
                      - cell "₱24,686,328.78" [ref=e179]
                      - cell "₱10,373,872.75" [ref=e180]
                      - cell "₱-14,312,456.03" [ref=e181]
                    - row [ref=e182]:
                      - cell "2026-08" [ref=e183]
                      - cell "2025-12" [ref=e184]
                      - cell "8" [ref=e185]
                      - cell "₱16,404,726.91" [ref=e186]
                      - cell "₱10,373,872.75" [ref=e187]
                      - cell "₱-6,030,854.16" [ref=e188]
                    - row [ref=e189]:
                      - cell "2026-09" [ref=e190]
                      - cell "2025-12" [ref=e191]
                      - cell "9" [ref=e192]
                      - cell "₱26,054,378.81" [ref=e193]
                      - cell "₱10,373,872.75" [ref=e194]
                      - cell "₱-15,680,506.06" [ref=e195]
            - group [ref=e196]:
              - generic "Compare all frozen models" [ref=e197]
              - paragraph [ref=e198]: Each column uses matching targets within that window. Extension rankings cannot replace the development-selected model. The two windows cover different years.
              - region "Fixed-origin research model comparison" [ref=e199]:
                - table [ref=e200]:
                  - rowgroup [ref=e201]:
                    - row [ref=e202]:
                      - columnheader "Model" [ref=e203]
                      - columnheader "2025 MAE" [ref=e204]
                      - columnheader "2025 WAPE" [ref=e205]
                      - columnheader "2026 MAE" [ref=e206]
                      - columnheader "2026 WAPE" [ref=e207]
                  - rowgroup [ref=e208]:
                    - row [ref=e209]:
                      - cell "last_value (selected)" [ref=e210]
                      - cell "₱4,242,019.53" [ref=e211]
                      - cell "57.47%" [ref=e212]
                      - cell "₱7,454,287.70" [ref=e213]
                      - cell "47.85%" [ref=e214]
                    - row [ref=e215]:
                      - cell "seasonal_naive" [ref=e216]
                      - cell "₱5,021,314.93" [ref=e217]
                      - cell "68.03%" [ref=e218]
                      - cell "₱8,445,849.83" [ref=e219]
                      - cell "54.22%" [ref=e220]
                    - row [ref=e221]:
                      - cell "mean_3" [ref=e222]
                      - cell "₱5,365,830.27" [ref=e223]
                      - cell "72.70%" [ref=e224]
                      - cell "₱8,763,659.85" [ref=e225]
                      - cell "56.26%" [ref=e226]
                    - row [ref=e227]:
                      - cell "mean_6" [ref=e228]
                      - cell "₱5,209,428.97" [ref=e229]
                      - cell "70.58%" [ref=e230]
                      - cell "₱8,521,070.41" [ref=e231]
                      - cell "54.70%" [ref=e232]
                    - row [ref=e233]:
                      - cell "ets_none" [ref=e234]
                      - cell "₱4,631,643.57" [ref=e235]
                      - cell "62.75%" [ref=e236]
                      - cell "₱7,762,407.46" [ref=e237]
                      - cell "49.83%" [ref=e238]
                    - row [ref=e239]:
                      - cell "ets_damped" [ref=e240]
                      - cell "₱4,630,122.22" [ref=e241]
                      - cell "62.73%" [ref=e242]
                      - cell "₱7,491,034.37" [ref=e243]
                      - cell "48.09%" [ref=e244]
                    - row [ref=e245]:
                      - cell "prophet_cp0.01_sp0.1" [ref=e246]
                      - cell "₱4,608,501.65" [ref=e247]
                      - cell "62.44%" [ref=e248]
                      - cell "₱10,887,303.68" [ref=e249]
                      - cell "69.89%" [ref=e250]
                    - row [ref=e251]:
                      - cell "prophet_cp0.01_sp1.0" [ref=e252]
                      - cell "₱4,595,154.95" [ref=e253]
                      - cell "62.26%" [ref=e254]
                      - cell "₱10,802,133.03" [ref=e255]
                      - cell "69.34%" [ref=e256]
                    - row [ref=e257]:
                      - cell "prophet_cp0.01_sp10.0" [ref=e258]
                      - cell "₱4,595,294.66" [ref=e259]
                      - cell "62.26%" [ref=e260]
                      - cell "₱10,790,635.46" [ref=e261]
                      - cell "69.27%" [ref=e262]
                    - row [ref=e263]:
                      - cell "prophet_cp0.05_sp0.1" [ref=e264]
                      - cell "₱4,608,528.41" [ref=e265]
                      - cell "62.44%" [ref=e266]
                      - cell "₱10,788,048.58" [ref=e267]
                      - cell "69.25%" [ref=e268]
                    - row [ref=e269]:
                      - cell "prophet_cp0.05_sp1.0" [ref=e270]
                      - cell "₱4,605,302.61" [ref=e271]
                      - cell "62.40%" [ref=e272]
                      - cell "₱10,802,019.13" [ref=e273]
                      - cell "69.34%" [ref=e274]
                    - row [ref=e275]:
                      - cell "prophet_cp0.05_sp10.0" [ref=e276]
                      - cell "₱4,595,655.93" [ref=e277]
                      - cell "62.26%" [ref=e278]
                      - cell "₱10,794,494.82" [ref=e279]
                      - cell "69.29%" [ref=e280]
                    - row [ref=e281]:
                      - cell "prophet_cp0.1_sp0.1" [ref=e282]
                      - cell "₱4,608,740.53" [ref=e283]
                      - cell "62.44%" [ref=e284]
                      - cell "₱10,807,662.96" [ref=e285]
                      - cell "69.38%" [ref=e286]
                    - row [ref=e287]:
                      - cell "prophet_cp0.1_sp1.0" [ref=e288]
                      - cell "₱4,603,330.57" [ref=e289]
                      - cell "62.37%" [ref=e290]
                      - cell "₱10,795,428.49" [ref=e291]
                      - cell "69.30%" [ref=e292]
                    - row [ref=e293]:
                      - cell "prophet_cp0.1_sp10.0" [ref=e294]
                      - cell "₱4,601,631.46" [ref=e295]
                      - cell "62.35%" [ref=e296]
                      - cell "₱10,774,600.74" [ref=e297]
                      - cell "69.17%" [ref=e298]
                    - row [ref=e299]:
                      - cell "sarima_ar_seasonal" [ref=e300]
                      - cell "₱3,597,754.32" [ref=e301]
                      - cell "48.74%" [ref=e302]
                      - cell "₱11,353,699.41" [ref=e303]
                      - cell "72.88%" [ref=e304]
                    - row [ref=e305]:
                      - cell "sarima_airline" [ref=e306]
                      - cell "₱5,002,632.55" [ref=e307]
                      - cell "67.78%" [ref=e308]
                      - cell "₱7,552,428.53" [ref=e309]
                      - cell "48.48%" [ref=e310]
                    - row [ref=e311]:
                      - cell "ridge_direct_a1" [ref=e312]
                      - cell "₱4,184,879.24" [ref=e313]
                      - cell "56.70%" [ref=e314]
                      - cell "₱10,928,641.64" [ref=e315]
                      - cell "70.16%" [ref=e316]
                    - row [ref=e317]:
                      - cell "ridge_direct_a10" [ref=e318]
                      - cell "₱4,058,839.98" [ref=e319]
                      - cell "54.99%" [ref=e320]
                      - cell "₱10,742,290.34" [ref=e321]
                      - cell "68.96%" [ref=e322]
                    - row [ref=e323]:
                      - cell "ridge_recursive_a1" [ref=e324]
                      - cell "₱3,528,818.54" [ref=e325]
                      - cell "47.81%" [ref=e326]
                      - cell "₱10,836,590.51" [ref=e327]
                      - cell "69.56%" [ref=e328]
                    - row [ref=e329]:
                      - cell "ridge_recursive_a10" [ref=e330]
                      - cell "₱3,575,108.90" [ref=e331]
                      - cell "48.44%" [ref=e332]
                      - cell "₱10,820,632.50" [ref=e333]
                      - cell "69.46%" [ref=e334]
            - group [ref=e335]:
              - generic "Source and limitations" [ref=e336]
              - paragraph [ref=e337]: Gold candidate original_ee42ea80960c9954c9ba9e8e84c58e023206d241f0e906ccafd053232d5b8bf5 · Source workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates @ 0 · Dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10 · Input SHA-256 9cb44b4b031f172844f616c55b37df9ebb9851df1c6a5060370e8b2842956da0 · Artifact SHA-256 ee42ea80960c9954c9ba9e8e84c58e023206d241f0e906ccafd053232d5b8bf5
              - paragraph [ref=e338]: "Revised snapshot; historical issue-time vintages are unavailable. Previously inspected 2025/2026 dates: retrospective audit, never an untouched holdout. No external regressors or full-history STL features; all learning is origin-local. Signed original net values retained; internal gaps are null and never imputed. Observed monthly record presence does not prove complete company reporting. Itemized monetary sales are not medicine demand or approved SKU quantities. Overlapping development origins are dependent; no independent significance or calibrated interval claim. No forecast or financial approval, warehouse write or operational activation. Errors are substantial; retained benchmark is a research reference, not accepted operational accuracy."
              - paragraph [ref=e339]: No supported prediction interval is claimed. Recorded sales in pesos do not supply medicine quantities or approved purchase instructions.
          - region "Monthly-refresh itemized financial research" [ref=e340]:
            - heading "Monthly-refresh forecast research · Unpublished" [level=2] [ref=e341]
            - paragraph [ref=e342]: Recorded net sales in pesos · All buyers · Source through September 2026. These controls are independent of the dashboard filters. Itemized-product evidence does not establish complete company sales.
            - status [ref=e343]: Jan–Sep 2026 retrospective extension · Evaluated research; publication is not approved.
            - paragraph [ref=e344]: Monthly refits · 1 month(s) ahead · Contracts excluded · All buyers. Independent of Analysis filters. Substantial errors and underprediction remain; no operational activation.
            - paragraph [ref=e345]: "Development-selected reference: mean_6. No challenger qualifies; retain research benchmark. The 2026 extension does not change this selection. Selection used the 1-month lead; the 3-month lead is a separate guardrail."
            - generic [ref=e346]:
              - generic [ref=e347]:
                - text: Forecast lead
                - combobox "Forecast lead" [ref=e348]:
                  - option "1 month ahead" [selected]
                  - option "3 months ahead"
              - generic [ref=e349]:
                - text: Evaluation window
                - combobox "Evaluation window" [ref=e350]:
                  - option "Jan–Sep 2026 retrospective extension" [selected]
                  - option "2025 retrospective audit"
              - generic [ref=e351]:
                - text: Model
                - combobox "Model" [ref=e352]:
                  - option "last_value"
                  - option "seasonal_naive"
                  - option "mean_3"
                  - option "mean_6" [selected]
                  - option "ets_none"
                  - option "ets_damped"
                  - option "prophet_cp0.01_sp0.1"
                  - option "prophet_cp0.01_sp1.0"
                  - option "prophet_cp0.01_sp10.0"
                  - option "prophet_cp0.05_sp0.1"
                  - option "prophet_cp0.05_sp1.0"
                  - option "prophet_cp0.05_sp10.0"
                  - option "prophet_cp0.1_sp0.1"
                  - option "prophet_cp0.1_sp1.0"
                  - option "prophet_cp0.1_sp10.0"
                  - option "sarima_ar_seasonal"
                  - option "sarima_airline"
                  - option "ridge_direct_a1"
                  - option "ridge_direct_a10"
                  - option "ridge_recursive_a1"
                  - option "ridge_recursive_a10"
              - button "Reload research" [ref=e353] [cursor=pointer]
              - button "Export current research CSV" [ref=e354] [cursor=pointer]
            - paragraph [ref=e355]: 9/9 matched months · MAE ₱6,150,956.93 · WAPE 39.49% · Signed bias ₱-4,316,069.24. Positive bias means overprediction.
            - img "Current-source actual and candidate net sales in pesos" [ref=e357]
            - group [ref=e358]:
              - generic "Exact monthly values" [ref=e359]
              - region "Monthly-refresh research monthly values" [ref=e360]:
                - table [ref=e361]:
                  - rowgroup [ref=e362]:
                    - row [ref=e363]:
                      - columnheader "Target month" [ref=e364]
                      - columnheader "Origin month" [ref=e365]
                      - columnheader "Lead" [ref=e366]
                      - columnheader "Recorded sales" [ref=e367]
                      - columnheader "Prediction" [ref=e368]
                      - columnheader "Prediction − actual" [ref=e369]
                  - rowgroup [ref=e370]:
                    - row [ref=e371]:
                      - cell "2026-01" [ref=e372]
                      - cell "2025-12" [ref=e373]
                      - cell "1" [ref=e374]
                      - cell "₱2,580,952.71" [ref=e375]
                      - cell "₱8,335,409.08" [ref=e376]
                      - cell "₱5,754,456.37" [ref=e377]
                    - row [ref=e378]:
                      - cell "2026-02" [ref=e379]
                      - cell "2026-01" [ref=e380]
                      - cell "1" [ref=e381]
                      - cell "₱17,872,095.25" [ref=e382]
                      - cell "₱8,198,836.73" [ref=e383]
                      - cell "₱-9,673,258.52" [ref=e384]
                    - row [ref=e385]:
                      - cell "2026-03" [ref=e386]
                      - cell "2026-02" [ref=e387]
                      - cell "1" [ref=e388]
                      - cell "₱8,597,855.26" [ref=e389]
                      - cell "₱10,117,642.14" [ref=e390]
                      - cell "₱1,519,786.88" [ref=e391]
                    - row [ref=e392]:
                      - cell "2026-04" [ref=e393]
                      - cell "2026-03" [ref=e394]
                      - cell "1" [ref=e395]
                      - cell "₱19,158,821.44" [ref=e396]
                      - cell "₱8,853,571.39" [ref=e397]
                      - cell "₱-10,305,250.05" [ref=e398]
                    - row [ref=e399]:
                      - cell "2026-05" [ref=e400]
                      - cell "2026-04" [ref=e401]
                      - cell "1" [ref=e402]
                      - cell "₱9,815,789.61" [ref=e403]
                      - cell "₱10,798,540.98" [ref=e404]
                      - cell "₱982,751.37" [ref=e405]
                    - row [ref=e406]:
                      - cell "2026-06" [ref=e407]
                      - cell "2026-05" [ref=e408]
                      - cell "1" [ref=e409]
                      - cell "₱15,028,453.90" [ref=e410]
                      - cell "₱11,399,897.84" [ref=e411]
                      - cell "₱-3,628,556.06" [ref=e412]
                    - row [ref=e413]:
                      - cell "2026-07" [ref=e414]
                      - cell "2026-06" [ref=e415]
                      - cell "1" [ref=e416]
                      - cell "₱24,686,328.78" [ref=e417]
                      - cell "₱12,175,661.36" [ref=e418]
                      - cell "₱-12,510,667.42" [ref=e419]
                    - row [ref=e420]:
                      - cell "2026-08" [ref=e421]
                      - cell "2026-07" [ref=e422]
                      - cell "1" [ref=e423]
                      - cell "₱16,404,726.91" [ref=e424]
                      - cell "₱15,859,890.71" [ref=e425]
                      - cell "₱-544,836.20" [ref=e426]
                    - row [ref=e427]:
                      - cell "2026-09" [ref=e428]
                      - cell "2026-08" [ref=e429]
                      - cell "1" [ref=e430]
                      - cell "₱26,054,378.81" [ref=e431]
                      - cell "₱15,615,329.32" [ref=e432]
                      - cell "₱-10,439,049.49" [ref=e433]
            - group [ref=e434]:
              - generic "Compare all frozen models" [ref=e435]
              - paragraph [ref=e436]: Each column uses matching targets within that window. Extension rankings cannot replace the development-selected model. The two windows cover different years.
              - region "Monthly-refresh research model comparison" [ref=e437]:
                - table [ref=e438]:
                  - rowgroup [ref=e439]:
                    - row [ref=e440]:
                      - columnheader "Model" [ref=e441]
                      - columnheader "2025 MAE" [ref=e442]
                      - columnheader "2025 WAPE" [ref=e443]
                      - columnheader "2026 MAE" [ref=e444]
                      - columnheader "2026 WAPE" [ref=e445]
                  - rowgroup [ref=e446]:
                    - row [ref=e447]:
                      - cell "last_value" [ref=e448]
                      - cell "₱5,037,454.97" [ref=e449]
                      - cell "68.25%" [ref=e450]
                      - cell "₱9,451,565.95" [ref=e451]
                      - cell "60.67%" [ref=e452]
                    - row [ref=e453]:
                      - cell "seasonal_naive" [ref=e454]
                      - cell "₱5,021,314.93" [ref=e455]
                      - cell "68.03%" [ref=e456]
                      - cell "₱8,445,849.83" [ref=e457]
                      - cell "54.22%" [ref=e458]
                    - row [ref=e459]:
                      - cell "mean_3" [ref=e460]
                      - cell "₱3,464,809.98" [ref=e461]
                      - cell "46.94%" [ref=e462]
                      - cell "₱5,938,912.34" [ref=e463]
                      - cell "38.12%" [ref=e464]
                    - row [ref=e465]:
                      - cell "mean_6 (selected)" [ref=e466]
                      - cell "₱3,344,514.48" [ref=e467]
                      - cell "45.31%" [ref=e468]
                      - cell "₱6,150,956.93" [ref=e469]
                      - cell "39.49%" [ref=e470]
                    - row [ref=e471]:
                      - cell "ets_none" [ref=e472]
                      - cell "₱2,992,080.13" [ref=e473]
                      - cell "40.54%" [ref=e474]
                      - cell "₱6,164,976.64" [ref=e475]
                      - cell "39.58%" [ref=e476]
                    - row [ref=e477]:
                      - cell "ets_damped" [ref=e478]
                      - cell "₱2,986,356.56" [ref=e479]
                      - cell "40.46%" [ref=e480]
                      - cell "₱5,934,960.91" [ref=e481]
                      - cell "38.10%" [ref=e482]
                    - row [ref=e483]:
                      - cell "prophet_cp0.01_sp0.1" [ref=e484]
                      - cell "₱4,012,641.26" [ref=e485]
                      - cell "54.37%" [ref=e486]
                      - cell "₱9,499,872.63" [ref=e487]
                      - cell "60.98%" [ref=e488]
                    - row [ref=e489]:
                      - cell "prophet_cp0.01_sp1.0" [ref=e490]
                      - cell "₱3,997,555.18" [ref=e491]
                      - cell "54.16%" [ref=e492]
                      - cell "₱9,530,195.87" [ref=e493]
                      - cell "61.18%" [ref=e494]
                    - row [ref=e495]:
                      - cell "prophet_cp0.01_sp10.0" [ref=e496]
                      - cell "₱4,015,100.05" [ref=e497]
                      - cell "54.40%" [ref=e498]
                      - cell "₱9,515,649.62" [ref=e499]
                      - cell "61.09%" [ref=e500]
                    - row [ref=e501]:
                      - cell "prophet_cp0.05_sp0.1" [ref=e502]
                      - cell "₱4,015,494.23" [ref=e503]
                      - cell "54.40%" [ref=e504]
                      - cell "₱9,522,991.34" [ref=e505]
                      - cell "61.13%" [ref=e506]
                    - row [ref=e507]:
                      - cell "prophet_cp0.05_sp1.0" [ref=e508]
                      - cell "₱4,016,622.76" [ref=e509]
                      - cell "54.42%" [ref=e510]
                      - cell "₱9,527,507.94" [ref=e511]
                      - cell "61.16%" [ref=e512]
                    - row [ref=e513]:
                      - cell "prophet_cp0.05_sp10.0" [ref=e514]
                      - cell "₱4,018,393.57" [ref=e515]
                      - cell "54.44%" [ref=e516]
                      - cell "₱9,523,406.96" [ref=e517]
                      - cell "61.13%" [ref=e518]
                    - row [ref=e519]:
                      - cell "prophet_cp0.1_sp0.1" [ref=e520]
                      - cell "₱4,010,370.32" [ref=e521]
                      - cell "54.33%" [ref=e522]
                      - cell "₱8,772,004.22" [ref=e523]
                      - cell "56.31%" [ref=e524]
                    - row [ref=e525]:
                      - cell "prophet_cp0.1_sp1.0" [ref=e526]
                      - cell "₱4,022,491.78" [ref=e527]
                      - cell "54.50%" [ref=e528]
                      - cell "₱8,699,179.04" [ref=e529]
                      - cell "55.84%" [ref=e530]
                    - row [ref=e531]:
                      - cell "prophet_cp0.1_sp10.0" [ref=e532]
                      - cell "₱4,020,027.18" [ref=e533]
                      - cell "54.47%" [ref=e534]
                      - cell "₱8,829,020.18" [ref=e535]
                      - cell "56.68%" [ref=e536]
                    - row [ref=e537]:
                      - cell "sarima_ar_seasonal" [ref=e538]
                      - cell "₱3,538,797.63" [ref=e539]
                      - cell "47.95%" [ref=e540]
                      - cell "₱8,569,973.70" [ref=e541]
                      - cell "55.01%" [ref=e542]
                    - row [ref=e543]:
                      - cell "sarima_airline" [ref=e544]
                      - cell "₱3,089,188.74" [ref=e545]
                      - cell "41.85%" [ref=e546]
                      - cell "₱6,081,222.53" [ref=e547]
                      - cell "39.04%" [ref=e548]
                    - row [ref=e549]:
                      - cell "ridge_direct_a1" [ref=e550]
                      - cell "₱3,165,630.73" [ref=e551]
                      - cell "42.89%" [ref=e552]
                      - cell "₱7,317,833.14" [ref=e553]
                      - cell "46.98%" [ref=e554]
                    - row [ref=e555]:
                      - cell "ridge_direct_a10" [ref=e556]
                      - cell "₱3,115,299.92" [ref=e557]
                      - cell "42.21%" [ref=e558]
                      - cell "₱7,239,920.60" [ref=e559]
                      - cell "46.48%" [ref=e560]
                    - row [ref=e561]:
                      - cell "ridge_recursive_a1" [ref=e562]
                      - cell "₱3,165,630.73" [ref=e563]
                      - cell "42.89%" [ref=e564]
                      - cell "₱7,317,833.14" [ref=e565]
                      - cell "46.98%" [ref=e566]
                    - row [ref=e567]:
                      - cell "ridge_recursive_a10" [ref=e568]
                      - cell "₱3,115,299.92" [ref=e569]
                      - cell "42.21%" [ref=e570]
                      - cell "₱7,239,920.60" [ref=e571]
                      - cell "46.48%" [ref=e572]
            - group [ref=e573]:
              - generic "Source and limitations" [ref=e574]
              - paragraph [ref=e575]: Gold candidate rolling_2ac1325764efdac012f83a8c84fe622ffa190aefdc17acfdc9e000e1ea7d5245 · Source workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates @ 0 · Dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10 · Input SHA-256 9cb44b4b031f172844f616c55b37df9ebb9851df1c6a5060370e8b2842956da0 · Artifact SHA-256 2ac1325764efdac012f83a8c84fe622ffa190aefdc17acfdc9e000e1ea7d5245
              - paragraph [ref=e576]: "Prepared after prior audit inspection: exploratory retrospective evaluation. Historical issue-time source vintages and full reporting completeness are unavailable. Recorded itemized PHP is not verified SKU demand or complete company sales. Overlapping 3-month leads are dependent; no significance or supported intervals claimed. Substantial errors and underprediction remain. This is a separate monthly-refresh experiment; fixed-year origins/leads differ. No operational activation or calibrated interval."
              - paragraph [ref=e577]: No supported prediction interval is claimed. Recorded sales in pesos do not supply medicine quantities or approved purchase instructions.
          - region "Lead 1, 3 and 6 PHP tournament research" [ref=e578]:
            - heading "Lead 1, 3 and 6 · PHP forecast research" [level=2] [ref=e579]
            - paragraph [ref=e580]: Recorded itemized net sales · All buyers · Contracts excluded · PHP. Independent of Analysis filters. Model execution used retained history; current Gold is checked before display. This is retrospective research, with no operational activation.
            - generic [ref=e581]:
              - generic [ref=e582]:
                - text: Research window
                - combobox "Research window" [ref=e583]:
                  - 'option "Development origins: Dec 2022–Jun 2024"'
                  - 'option "Retrospective audit origins: Dec 2024–Jun 2025"'
                  - 'option "Inspected extension origins: Dec 2025–Mar 2026" [selected]'
              - generic [ref=e584]:
                - text: Months ahead
                - combobox "Months ahead" [ref=e585]:
                  - option "1" [selected]
                  - option "3"
                  - option "6"
              - generic [ref=e586]:
                - text: Model
                - combobox "Model" [ref=e587]:
                  - option "last_value"
                  - option "seasonal_naive"
                  - option "mean_3"
                  - option "mean_6" [selected]
                  - option "ets_none"
                  - option "ets_damped"
                  - option "prophet_cp0.01_sp0.1"
                  - option "prophet_cp0.01_sp1.0"
                  - option "prophet_cp0.01_sp10.0"
                  - option "prophet_cp0.05_sp0.1"
                  - option "prophet_cp0.05_sp1.0"
                  - option "prophet_cp0.05_sp10.0"
                  - option "prophet_cp0.1_sp0.1"
                  - option "prophet_cp0.1_sp1.0"
                  - option "prophet_cp0.1_sp10.0"
                  - option "sarima_ar_seasonal"
                  - option "sarima_airline"
                  - option "ridge_direct_a1"
                  - option "ridge_direct_a10"
                  - option "ridge_recursive_a1"
                  - option "ridge_recursive_a10"
                  - option "hist_gbdt_direct"
              - button "Reload tournament research" [ref=e588] [cursor=pointer]
              - button "Export tournament review" [ref=e589] [cursor=pointer]
            - status [ref=e590]: "4/4 predictions available · 1 month(s) ahead · Inspected extension origins: Dec 2025–Mar 2026. Publication and operational approval are pending."
            - paragraph [ref=e591]: "Development-only reference for lead 1: mean_6 · RESEARCH_RULE_CHALLENGER_SELECTED. Frozen rule: MASE < 1, MAE below last-value and seasonal-naive baselines, absolute normalized bias ≤ 5%. Audit/extension results do not select a winner. Existing model selections remain unchanged."
            - paragraph [ref=e592]: MAE PHP 6,813,187.96 · WAPE 56.53% · Signed bias PHP -3,176,066.33 · MASE 1.68. Positive bias means overprediction. Origin-local seasonal-naive training scale; MASE < 1 alone does not establish holdout superiority.
            - generic "Recorded PHP sales and retrospective predictions; exact values in table" [ref=e594]
            - region "Tournament prediction table" [ref=e595]:
              - table [ref=e596]:
                - rowgroup [ref=e597]:
                  - row [ref=e598]:
                    - columnheader "Origin" [ref=e599]
                    - columnheader "Target" [ref=e600]
                    - columnheader "Lead" [ref=e601]
                    - columnheader "Recorded PHP" [ref=e602]
                    - columnheader "Predicted PHP" [ref=e603]
                    - columnheader "Prediction − actual PHP" [ref=e604]
                    - columnheader "Availability" [ref=e605]
                - rowgroup [ref=e606]:
                  - row [ref=e607]:
                    - cell "2025-12" [ref=e608]
                    - cell "2026-01" [ref=e609]
                    - cell "1" [ref=e610]
                    - cell "2,580,952.71" [ref=e611]
                    - cell "8,335,409.08" [ref=e612]
                    - cell "5,754,456.37" [ref=e613]
                    - cell "Retrospective prediction" [ref=e614]
                  - row [ref=e615]:
                    - cell "2026-01" [ref=e616]
                    - cell "2026-02" [ref=e617]
                    - cell "1" [ref=e618]
                    - cell "17,872,095.25" [ref=e619]
                    - cell "8,198,836.73" [ref=e620]
                    - cell "-9,673,258.52" [ref=e621]
                    - cell "Retrospective prediction" [ref=e622]
                  - row [ref=e623]:
                    - cell "2026-02" [ref=e624]
                    - cell "2026-03" [ref=e625]
                    - cell "1" [ref=e626]
                    - cell "8,597,855.26" [ref=e627]
                    - cell "10,117,642.14" [ref=e628]
                    - cell "1,519,786.88" [ref=e629]
                    - cell "Retrospective prediction" [ref=e630]
                  - row [ref=e631]:
                    - cell "2026-03" [ref=e632]
                    - cell "2026-04" [ref=e633]
                    - cell "1" [ref=e634]
                    - cell "19,158,821.44" [ref=e635]
                    - cell "8,853,571.39" [ref=e636]
                    - cell "-10,305,250.05" [ref=e637]
                    - cell "Retrospective prediction" [ref=e638]
            - group [ref=e639]:
              - generic "All models at this window and lead" [ref=e640]
              - region "Tournament model comparison" [ref=e641]:
                - table [ref=e642]:
                  - rowgroup [ref=e643]:
                    - row [ref=e644]:
                      - columnheader "Model" [ref=e645]
                      - columnheader "Scored / expected" [ref=e646]
                      - columnheader "Complete" [ref=e647]
                      - columnheader "MAE PHP" [ref=e648]
                      - columnheader "WAPE %" [ref=e649]
                      - columnheader "Bias PHP" [ref=e650]
                      - columnheader "MASE" [ref=e651]
                  - rowgroup [ref=e652]:
                    - row [ref=e653]:
                      - cell "last_value" [ref=e654]
                      - cell "4/4" [ref=e655]
                      - cell "true" [ref=e656]
                      - cell "10,729,817.19" [ref=e657]
                      - cell "89.03" [ref=e658]
                      - cell "-2,196,237.17" [ref=e659]
                      - cell "2.65" [ref=e660]
                    - row [ref=e661]:
                      - cell "seasonal_naive" [ref=e662]
                      - cell "4/4" [ref=e663]
                      - cell "true" [ref=e664]
                      - cell "7,616,794.18" [ref=e665]
                      - cell "63.2" [ref=e666]
                      - cell "-7,538,514.45" [ref=e667]
                      - cell "1.88" [ref=e668]
                    - row [ref=e669]:
                      - cell "mean_3" [ref=e670]
                      - cell "4/4" [ref=e671]
                      - cell "true" [ref=e672]
                      - cell "7,020,032.9" [ref=e673]
                      - cell "58.25" [ref=e674]
                      - cell "-3,459,862.59" [ref=e675]
                      - cell "1.74" [ref=e676]
                    - row [ref=e677]:
                      - cell "mean_6" [ref=e678]
                      - cell "4/4" [ref=e679]
                      - cell "true" [ref=e680]
                      - cell "6,813,187.96" [ref=e681]
                      - cell "56.53" [ref=e682]
                      - cell "-3,176,066.33" [ref=e683]
                      - cell "1.68" [ref=e684]
                    - row [ref=e685]:
                      - cell "ets_none" [ref=e686]
                      - cell "4/4" [ref=e687]
                      - cell "true" [ref=e688]
                      - cell "6,742,203.53" [ref=e689]
                      - cell "55.94" [ref=e690]
                      - cell "-3,263,423.72" [ref=e691]
                      - cell "1.66" [ref=e692]
                    - row [ref=e693]:
                      - cell "ets_damped" [ref=e694]
                      - cell "4/4" [ref=e695]
                      - cell "true" [ref=e696]
                      - cell "6,759,950.28" [ref=e697]
                      - cell "56.09" [ref=e698]
                      - cell "-3,207,775.73" [ref=e699]
                      - cell "1.67" [ref=e700]
                    - row [ref=e701]:
                      - cell "prophet_cp0.01_sp0.1" [ref=e702]
                      - cell "0/4" [ref=e703]
                      - cell "false" [ref=e704]
                      - cell "Unavailable" [ref=e705]
                      - cell "Unavailable" [ref=e706]
                      - cell "Unavailable" [ref=e707]
                      - cell "Unavailable" [ref=e708]
                    - row [ref=e709]:
                      - cell "prophet_cp0.01_sp1.0" [ref=e710]
                      - cell "0/4" [ref=e711]
                      - cell "false" [ref=e712]
                      - cell "Unavailable" [ref=e713]
                      - cell "Unavailable" [ref=e714]
                      - cell "Unavailable" [ref=e715]
                      - cell "Unavailable" [ref=e716]
                    - row [ref=e717]:
                      - cell "prophet_cp0.01_sp10.0" [ref=e718]
                      - cell "0/4" [ref=e719]
                      - cell "false" [ref=e720]
                      - cell "Unavailable" [ref=e721]
                      - cell "Unavailable" [ref=e722]
                      - cell "Unavailable" [ref=e723]
                      - cell "Unavailable" [ref=e724]
                    - row [ref=e725]:
                      - cell "prophet_cp0.05_sp0.1" [ref=e726]
                      - cell "0/4" [ref=e727]
                      - cell "false" [ref=e728]
                      - cell "Unavailable" [ref=e729]
                      - cell "Unavailable" [ref=e730]
                      - cell "Unavailable" [ref=e731]
                      - cell "Unavailable" [ref=e732]
                    - row [ref=e733]:
                      - cell "prophet_cp0.05_sp1.0" [ref=e734]
                      - cell "0/4" [ref=e735]
                      - cell "false" [ref=e736]
                      - cell "Unavailable" [ref=e737]
                      - cell "Unavailable" [ref=e738]
                      - cell "Unavailable" [ref=e739]
                      - cell "Unavailable" [ref=e740]
                    - row [ref=e741]:
                      - cell "prophet_cp0.05_sp10.0" [ref=e742]
                      - cell "0/4" [ref=e743]
                      - cell "false" [ref=e744]
                      - cell "Unavailable" [ref=e745]
                      - cell "Unavailable" [ref=e746]
                      - cell "Unavailable" [ref=e747]
                      - cell "Unavailable" [ref=e748]
                    - row [ref=e749]:
                      - cell "prophet_cp0.1_sp0.1" [ref=e750]
                      - cell "0/4" [ref=e751]
                      - cell "false" [ref=e752]
                      - cell "Unavailable" [ref=e753]
                      - cell "Unavailable" [ref=e754]
                      - cell "Unavailable" [ref=e755]
                      - cell "Unavailable" [ref=e756]
                    - row [ref=e757]:
                      - cell "prophet_cp0.1_sp1.0" [ref=e758]
                      - cell "0/4" [ref=e759]
                      - cell "false" [ref=e760]
                      - cell "Unavailable" [ref=e761]
                      - cell "Unavailable" [ref=e762]
                      - cell "Unavailable" [ref=e763]
                      - cell "Unavailable" [ref=e764]
                    - row [ref=e765]:
                      - cell "prophet_cp0.1_sp10.0" [ref=e766]
                      - cell "0/4" [ref=e767]
                      - cell "false" [ref=e768]
                      - cell "Unavailable" [ref=e769]
                      - cell "Unavailable" [ref=e770]
                      - cell "Unavailable" [ref=e771]
                      - cell "Unavailable" [ref=e772]
                    - row [ref=e773]:
                      - cell "sarima_ar_seasonal" [ref=e774]
                      - cell "4/4" [ref=e775]
                      - cell "true" [ref=e776]
                      - cell "7,948,925.98" [ref=e777]
                      - cell "65.95" [ref=e778]
                      - cell "-5,941,404.07" [ref=e779]
                      - cell "1.96" [ref=e780]
                    - row [ref=e781]:
                      - cell "sarima_airline" [ref=e782]
                      - cell "4/4" [ref=e783]
                      - cell "true" [ref=e784]
                      - cell "6,672,474.2" [ref=e785]
                      - cell "55.36" [ref=e786]
                      - cell "-3,109,882.46" [ref=e787]
                      - cell "1.65" [ref=e788]
                    - row [ref=e789]:
                      - cell "ridge_direct_a1" [ref=e790]
                      - cell "4/4" [ref=e791]
                      - cell "true" [ref=e792]
                      - cell "8,614,560.47" [ref=e793]
                      - cell "71.48" [ref=e794]
                      - cell "-5,712,097" [ref=e795]
                      - cell "2.13" [ref=e796]
                    - row [ref=e797]:
                      - cell "ridge_direct_a10" [ref=e798]
                      - cell "4/4" [ref=e799]
                      - cell "true" [ref=e800]
                      - cell "8,195,280.47" [ref=e801]
                      - cell "68" [ref=e802]
                      - cell "-5,550,412.34" [ref=e803]
                      - cell "2.03" [ref=e804]
                    - row [ref=e805]:
                      - cell "ridge_recursive_a1" [ref=e806]
                      - cell "4/4" [ref=e807]
                      - cell "true" [ref=e808]
                      - cell "8,614,560.47" [ref=e809]
                      - cell "71.48" [ref=e810]
                      - cell "-5,712,097" [ref=e811]
                      - cell "2.13" [ref=e812]
                    - row [ref=e813]:
                      - cell "ridge_recursive_a10" [ref=e814]
                      - cell "4/4" [ref=e815]
                      - cell "true" [ref=e816]
                      - cell "8,195,280.47" [ref=e817]
                      - cell "68" [ref=e818]
                      - cell "-5,550,412.34" [ref=e819]
                      - cell "2.03" [ref=e820]
                    - row [ref=e821]:
                      - cell "hist_gbdt_direct" [ref=e822]
                      - cell "4/4" [ref=e823]
                      - cell "true" [ref=e824]
                      - cell "9,837,642.01" [ref=e825]
                      - cell "81.62" [ref=e826]
                      - cell "-7,061,594.33" [ref=e827]
                      - cell "2.43" [ref=e828]
            - paragraph [ref=e829]: Gold tournament_6f48c17c1e581864a42b5e34acc0747eff008fc7e8b87155e8bab0562d92055d · Dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10 · Fact Delta 0 · Artifact SHA-256 6f48c17c1e581864a42b5e34acc0747eff008fc7e8b87155e8bab0562d92055d · Registration SHA-256 de9493b198e85768cbdbd42ea05ebb52618c51fd93cae020cc086d2eecc03c65 · Execution 2026-10-30T19:52:07.191736+08:00
            - paragraph [ref=e830]: New registration is not an untouched future holdout. Revised retained source has no verified historical availability vintages. No operational publication or clinical/unit/geographic approval. Retrospective target sets differ by lead; compare models within the same stage and lead. Missing Prophet dependencies remain unavailable; incomplete models cannot enter selection. Prediction minus actual is the error sign; positive bias means overprediction. PHP sales forecasts do not establish unit demand, regional coverage, procurement quantities or TP consequences. Existing operational and frozen model selections are unchanged. No future forecast or calibrated interval is supplied.
          - region "Regional PHP forecast research" [ref=e831]:
            - heading "Regional PHP · Lead 1, 3 and 6 research" [level=2] [ref=e832]
            - paragraph [ref=e833]: Confirmed delivery regions · Recorded itemized net sales · All buyers · Contracts excluded · PHP. Independent of Analysis filters. Model execution used retained history; current Gold is checked before display. This is retrospective research, with no operational activation.
            - generic [ref=e834]:
              - generic [ref=e835]:
                - text: Confirmed delivery region
                - combobox "Confirmed delivery region" [ref=e836]:
                  - option "CALABARZON" [selected]
                  - option "MIMAROPA"
                  - option "BICOL"
              - generic [ref=e837]:
                - text: Research window
                - combobox "Research window" [ref=e838]:
                  - 'option "Development origins: Dec 2022–Jun 2024"'
                  - 'option "Retrospective audit origins: Dec 2024–Jun 2025"'
                  - 'option "Inspected extension origins: Dec 2025–Mar 2026" [selected]'
              - generic [ref=e839]:
                - text: Months ahead
                - combobox "Months ahead" [ref=e840]:
                  - option "1" [selected]
                  - option "3"
                  - option "6"
              - generic [ref=e841]:
                - text: Model
                - combobox "Model" [ref=e842]:
                  - option "last_value"
                  - option "seasonal_naive"
                  - option "mean_3"
                  - option "mean_6" [selected]
                  - option "ets_none"
                  - option "ets_damped"
                  - option "prophet_cp0.01_sp0.1"
                  - option "prophet_cp0.01_sp1.0"
                  - option "prophet_cp0.01_sp10.0"
                  - option "prophet_cp0.05_sp0.1"
                  - option "prophet_cp0.05_sp1.0"
                  - option "prophet_cp0.05_sp10.0"
                  - option "prophet_cp0.1_sp0.1"
                  - option "prophet_cp0.1_sp1.0"
                  - option "prophet_cp0.1_sp10.0"
                  - option "sarima_ar_seasonal"
                  - option "sarima_airline"
                  - option "ridge_direct_a1"
                  - option "ridge_direct_a10"
                  - option "ridge_recursive_a1"
                  - option "ridge_recursive_a10"
                  - option "hist_gbdt_direct"
              - button "Reload regional PHP research" [ref=e843] [cursor=pointer]
              - button "Export regional PHP review" [ref=e844] [cursor=pointer]
            - status [ref=e845]: "CALABARZON · 81/81 eligible months · 842 unreviewed source records in registered window · 4/4 predictions available · 1 month(s) ahead · Inspected extension origins: Dec 2025–Mar 2026. Publication and operational approval are pending."
            - paragraph [ref=e846]: "Development-only reference for lead 1: mean_6 · RESEARCH_RULE_CHALLENGER_SELECTED. Frozen rule: MASE < 1, MAE below last-value and seasonal-naive baselines, absolute normalized bias ≤ 5%. Audit/extension results do not select a winner. Existing model selections remain unchanged."
            - paragraph [ref=e847]: MAE PHP 133,903.79 · WAPE 26.14% · Signed bias PHP 47,220.69 · MASE 0.64. Positive bias means overprediction. Origin-local seasonal-naive training scale; MASE < 1 alone does not establish holdout superiority.
            - generic "Recorded PHP sales and retrospective predictions; exact values in table" [ref=e849]
            - region "Regional PHP prediction table" [ref=e850]:
              - table [ref=e851]:
                - rowgroup [ref=e852]:
                  - row [ref=e853]:
                    - columnheader "Origin" [ref=e854]
                    - columnheader "Target" [ref=e855]
                    - columnheader "Lead" [ref=e856]
                    - columnheader "Recorded PHP" [ref=e857]
                    - columnheader "Predicted PHP" [ref=e858]
                    - columnheader "Prediction − actual PHP" [ref=e859]
                    - columnheader "Target source records" [ref=e860]
                    - columnheader "Target unreviewed records" [ref=e861]
                    - columnheader "Training unreviewed records" [ref=e862]
                    - columnheader "Availability" [ref=e863]
                - rowgroup [ref=e864]:
                  - row [ref=e865]:
                    - cell "2025-12" [ref=e866]
                    - cell "2026-01" [ref=e867]
                    - cell "1" [ref=e868]
                    - cell "742,391.75" [ref=e869]
                    - cell "569,025.53" [ref=e870]
                    - cell "-173,366.22" [ref=e871]
                    - cell "100" [ref=e872]
                    - cell "100" [ref=e873]
                    - cell "0" [ref=e874]
                    - cell "Retrospective prediction" [ref=e875]
                  - row [ref=e876]:
                    - cell "2026-01" [ref=e877]
                    - cell "2026-02" [ref=e878]
                    - cell "1" [ref=e879]
                    - cell "503,901.4" [ref=e880]
                    - cell "576,733.39" [ref=e881]
                    - cell "72,831.99" [ref=e882]
                    - cell "75" [ref=e883]
                    - cell "75" [ref=e884]
                    - cell "100" [ref=e885]
                    - cell "Retrospective prediction" [ref=e886]
                  - row [ref=e887]:
                    - cell "2026-02" [ref=e888]
                    - cell "2026-03" [ref=e889]
                    - cell "1" [ref=e890]
                    - cell "455,165.3" [ref=e891]
                    - cell "558,472.46" [ref=e892]
                    - cell "103,307.16" [ref=e893]
                    - cell "78" [ref=e894]
                    - cell "78" [ref=e895]
                    - cell "175" [ref=e896]
                    - cell "Retrospective prediction" [ref=e897]
                  - row [ref=e898]:
                    - cell "2026-03" [ref=e899]
                    - cell "2026-04" [ref=e900]
                    - cell "1" [ref=e901]
                    - cell "347,759.2" [ref=e902]
                    - cell "533,869.01" [ref=e903]
                    - cell "186,109.81" [ref=e904]
                    - cell "58" [ref=e905]
                    - cell "58" [ref=e906]
                    - cell "253" [ref=e907]
                    - cell "Retrospective prediction" [ref=e908]
            - group [ref=e909]:
              - generic "All models at this window and lead" [ref=e910]
              - region "Regional PHP model comparison" [ref=e911]:
                - table [ref=e912]:
                  - rowgroup [ref=e913]:
                    - row [ref=e914]:
                      - columnheader "Model" [ref=e915]
                      - columnheader "Scored / expected" [ref=e916]
                      - columnheader "Complete" [ref=e917]
                      - columnheader "MAE PHP" [ref=e918]
                      - columnheader "WAPE %" [ref=e919]
                      - columnheader "Bias PHP" [ref=e920]
                      - columnheader "MASE" [ref=e921]
                  - rowgroup [ref=e922]:
                    - row [ref=e923]:
                      - cell "last_value" [ref=e924]
                      - cell "4/4" [ref=e925]
                      - cell "true" [ref=e926]
                      - cell "175,824.05" [ref=e927]
                      - cell "34.32" [ref=e928]
                      - cell "21,492.22" [ref=e929]
                      - cell "0.83" [ref=e930]
                    - row [ref=e931]:
                      - cell "seasonal_naive" [ref=e932]
                      - cell "4/4" [ref=e933]
                      - cell "true" [ref=e934]
                      - cell "149,222.22" [ref=e935]
                      - cell "29.13" [ref=e936]
                      - cell "149,222.22" [ref=e937]
                      - cell "0.71" [ref=e938]
                    - row [ref=e939]:
                      - cell "mean_3" [ref=e940]
                      - cell "4/4" [ref=e941]
                      - cell "true" [ref=e942]
                      - cell "143,721.42" [ref=e943]
                      - cell "28.05" [ref=e944]
                      - cell "22,818.14" [ref=e945]
                      - cell "0.68" [ref=e946]
                    - row [ref=e947]:
                      - cell "mean_6" [ref=e948]
                      - cell "4/4" [ref=e949]
                      - cell "true" [ref=e950]
                      - cell "133,903.79" [ref=e951]
                      - cell "26.14" [ref=e952]
                      - cell "47,220.69" [ref=e953]
                      - cell "0.64" [ref=e954]
                    - row [ref=e955]:
                      - cell "ets_none" [ref=e956]
                      - cell "4/4" [ref=e957]
                      - cell "true" [ref=e958]
                      - cell "97,472.34" [ref=e959]
                      - cell "19.03" [ref=e960]
                      - cell "66,825.9" [ref=e961]
                      - cell "0.46" [ref=e962]
                    - row [ref=e963]:
                      - cell "ets_damped" [ref=e964]
                      - cell "4/4" [ref=e965]
                      - cell "true" [ref=e966]
                      - cell "133,251.46" [ref=e967]
                      - cell "26.01" [ref=e968]
                      - cell "49,522.11" [ref=e969]
                      - cell "0.63" [ref=e970]
                    - row [ref=e971]:
                      - cell "prophet_cp0.01_sp0.1" [ref=e972]
                      - cell "0/4" [ref=e973]
                      - cell "false" [ref=e974]
                      - cell "Unavailable" [ref=e975]
                      - cell "Unavailable" [ref=e976]
                      - cell "Unavailable" [ref=e977]
                      - cell "Unavailable" [ref=e978]
                    - row [ref=e979]:
                      - cell "prophet_cp0.01_sp1.0" [ref=e980]
                      - cell "0/4" [ref=e981]
                      - cell "false" [ref=e982]
                      - cell "Unavailable" [ref=e983]
                      - cell "Unavailable" [ref=e984]
                      - cell "Unavailable" [ref=e985]
                      - cell "Unavailable" [ref=e986]
                    - row [ref=e987]:
                      - cell "prophet_cp0.01_sp10.0" [ref=e988]
                      - cell "0/4" [ref=e989]
                      - cell "false" [ref=e990]
                      - cell "Unavailable" [ref=e991]
                      - cell "Unavailable" [ref=e992]
                      - cell "Unavailable" [ref=e993]
                      - cell "Unavailable" [ref=e994]
                    - row [ref=e995]:
                      - cell "prophet_cp0.05_sp0.1" [ref=e996]
                      - cell "0/4" [ref=e997]
                      - cell "false" [ref=e998]
                      - cell "Unavailable" [ref=e999]
                      - cell "Unavailable" [ref=e1000]
                      - cell "Unavailable" [ref=e1001]
                      - cell "Unavailable" [ref=e1002]
                    - row [ref=e1003]:
                      - cell "prophet_cp0.05_sp1.0" [ref=e1004]
                      - cell "0/4" [ref=e1005]
                      - cell "false" [ref=e1006]
                      - cell "Unavailable" [ref=e1007]
                      - cell "Unavailable" [ref=e1008]
                      - cell "Unavailable" [ref=e1009]
                      - cell "Unavailable" [ref=e1010]
                    - row [ref=e1011]:
                      - cell "prophet_cp0.05_sp10.0" [ref=e1012]
                      - cell "0/4" [ref=e1013]
                      - cell "false" [ref=e1014]
                      - cell "Unavailable" [ref=e1015]
                      - cell "Unavailable" [ref=e1016]
                      - cell "Unavailable" [ref=e1017]
                      - cell "Unavailable" [ref=e1018]
                    - row [ref=e1019]:
                      - cell "prophet_cp0.1_sp0.1" [ref=e1020]
                      - cell "0/4" [ref=e1021]
                      - cell "false" [ref=e1022]
                      - cell "Unavailable" [ref=e1023]
                      - cell "Unavailable" [ref=e1024]
                      - cell "Unavailable" [ref=e1025]
                      - cell "Unavailable" [ref=e1026]
                    - row [ref=e1027]:
                      - cell "prophet_cp0.1_sp1.0" [ref=e1028]
                      - cell "0/4" [ref=e1029]
                      - cell "false" [ref=e1030]
                      - cell "Unavailable" [ref=e1031]
                      - cell "Unavailable" [ref=e1032]
                      - cell "Unavailable" [ref=e1033]
                      - cell "Unavailable" [ref=e1034]
                    - row [ref=e1035]:
                      - cell "prophet_cp0.1_sp10.0" [ref=e1036]
                      - cell "0/4" [ref=e1037]
                      - cell "false" [ref=e1038]
                      - cell "Unavailable" [ref=e1039]
                      - cell "Unavailable" [ref=e1040]
                      - cell "Unavailable" [ref=e1041]
                      - cell "Unavailable" [ref=e1042]
                    - row [ref=e1043]:
                      - cell "sarima_ar_seasonal" [ref=e1044]
                      - cell "4/4" [ref=e1045]
                      - cell "true" [ref=e1046]
                      - cell "162,316.86" [ref=e1047]
                      - cell "31.68" [ref=e1048]
                      - cell "47,983.88" [ref=e1049]
                      - cell "0.77" [ref=e1050]
                    - row [ref=e1051]:
                      - cell "sarima_airline" [ref=e1052]
                      - cell "4/4" [ref=e1053]
                      - cell "true" [ref=e1054]
                      - cell "99,570.95" [ref=e1055]
                      - cell "19.44" [ref=e1056]
                      - cell "69,426.32" [ref=e1057]
                      - cell "0.47" [ref=e1058]
                    - row [ref=e1059]:
                      - cell "ridge_direct_a1" [ref=e1060]
                      - cell "4/4" [ref=e1061]
                      - cell "true" [ref=e1062]
                      - cell "108,650.43" [ref=e1063]
                      - cell "21.21" [ref=e1064]
                      - cell "23,462.28" [ref=e1065]
                      - cell "0.52" [ref=e1066]
                    - row [ref=e1067]:
                      - cell "ridge_direct_a10" [ref=e1068]
                      - cell "4/4" [ref=e1069]
                      - cell "true" [ref=e1070]
                      - cell "119,323.44" [ref=e1071]
                      - cell "23.29" [ref=e1072]
                      - cell "35,316.28" [ref=e1073]
                      - cell "0.57" [ref=e1074]
                    - row [ref=e1075]:
                      - cell "ridge_recursive_a1" [ref=e1076]
                      - cell "4/4" [ref=e1077]
                      - cell "true" [ref=e1078]
                      - cell "108,650.43" [ref=e1079]
                      - cell "21.21" [ref=e1080]
                      - cell "23,462.28" [ref=e1081]
                      - cell "0.52" [ref=e1082]
                    - row [ref=e1083]:
                      - cell "ridge_recursive_a10" [ref=e1084]
                      - cell "4/4" [ref=e1085]
                      - cell "true" [ref=e1086]
                      - cell "119,323.44" [ref=e1087]
                      - cell "23.29" [ref=e1088]
                      - cell "35,316.28" [ref=e1089]
                      - cell "0.57" [ref=e1090]
                    - row [ref=e1091]:
                      - cell "hist_gbdt_direct" [ref=e1092]
                      - cell "4/4" [ref=e1093]
                      - cell "true" [ref=e1094]
                      - cell "102,369.93" [ref=e1095]
                      - cell "19.98" [ref=e1096]
                      - cell "89,493.58" [ref=e1097]
                      - cell "0.49" [ref=e1098]
            - paragraph [ref=e1099]: Gold regional_php_dbb21eef89a5a90ba68460650b4490fb5c2cd5694ff95351734abaab13e92ce1 · Dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10 · Fact Delta 0 · Artifact SHA-256 dbb21eef89a5a90ba68460650b4490fb5c2cd5694ff95351734abaab13e92ce1 · Mapping SHA-256 4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4 · Current monthly SHA-256 3c3732944ea115a3e12465bd48ee1d0322a503beb7c44e60a64e85b54cff586c · Registration SHA-256 f1d38b475de2190519bc104b6ce80c575d3310594816b1ed01b7f8d9363da7ae · Execution 2026-10-31T00:36:24.031533+08:00
            - paragraph [ref=e1100]: Retrospective revised source; historical issue-time availability is not established. This is recorded financial activity, not unit demand, regional market completeness or procurement guidance. Registered now before these fits, after historical source inspection; no untouched prospective claim. Nominal DM p-values are exploratory, unadjusted across recipes; short cohorts remain explicit. No model activation, source mutation, calibrated intervals or future forecast issuance. Retrospective PHP research only. No territorial unit forecast, future issuance or operational activation. 842 source records in the registered CALABARZON window remain unreviewed; targets use net-eligible records only. Current revised Gold is checked; historical publication vintages are unavailable. Compare models within a lead and window. Audit and inspected extension do not select a model. Four extension origins do not establish operational superiority.
          - region "BUPIRIGHT HOSPITAL channel research review" [ref=e1101]:
            - heading "BUPIRIGHT unit research · HOSPITAL channel" [level=2] [ref=e1102]
            - paragraph [ref=e1103]: Recorded fulfilled ampoules · Contracts excluded · Independent of Analysis filters. HOSPITAL is a recorded channel, not a verified delivery territory.
            - paragraph [ref=e1104]:
              - strong [ref=e1105]: Research display authorized. Operational forecasting is not approved.
              - text: No operational model is selected and no future forecast or reorder instruction is supplied.
            - status [ref=e1106]: Conditional retrospective review · 6 observed target months per method · Small evaluation; no operational approval.
            - generic [ref=e1107]:
              - generic [ref=e1108]:
                - text: Forecast lead
                - combobox "Forecast lead" [ref=e1109]:
                  - option "1 month ahead" [selected]
                  - option "3 months ahead"
              - button "Reload comparison" [ref=e1110] [cursor=pointer]
              - button "Export comparison CSV" [ref=e1111] [cursor=pointer]
            - paragraph [ref=e1112]: 18 contiguous months, 2025-04–2026-09. 50 source records in the full 35-observed-month scope; 13 retain unreviewed-export status. User confirmed the two labels and one-ampoule / box-of-one billing basis.
            - paragraph [ref=e1113]: MAE, RMSE and bias are in ampoules. WAPE is aggregate absolute error relative to actual recorded ampoules. Positive bias means overprediction. The comparison CSV includes all four baselines at the selected lead.
            - paragraph [ref=e1114]: "At 1 month ahead, Seasonal naive (12 months) had the lowest observed MAE: 13.17 ampoules across 6 scored months. This is a small conditional historical comparison, not a selected or approved forecasting method."
            - paragraph [ref=e1115]: "Evaluated origins: 2026-03–2026-08; scored targets: 2026-04–2026-09. Source observations end 2026-09. December 2026 is 3 calendar months after that source endpoint, but this artifact supplies no December prediction. Lead coverage and source availability do not establish operational validity."
            - region "Unit research baseline errors" [ref=e1116]:
              - table "Baseline errors by method" [ref=e1117]:
                - rowgroup [ref=e1118]:
                  - row [ref=e1119]:
                    - columnheader "Baseline" [ref=e1120]
                    - columnheader "Scored months" [ref=e1121]
                    - columnheader "MAE (ampoules)" [ref=e1122]
                    - columnheader "RMSE (ampoules)" [ref=e1123]
                    - columnheader "WAPE" [ref=e1124]
                    - columnheader "Bias (ampoules)" [ref=e1125]
                - rowgroup [ref=e1126]:
                  - row [ref=e1127]:
                    - cell "Last value" [ref=e1128]
                    - cell "6" [ref=e1129]
                    - cell "21.67" [ref=e1130]
                    - cell "24.15" [ref=e1131]
                    - cell "52.00%" [ref=e1132]
                    - cell "1.67" [ref=e1133]
                  - row [ref=e1134]:
                    - cell "Three-month mean" [ref=e1135]
                    - cell "6" [ref=e1136]
                    - cell "16.67" [ref=e1137]
                    - cell "22.93" [ref=e1138]
                    - cell "40.00%" [ref=e1139]
                    - cell "-1.11" [ref=e1140]
                  - row [ref=e1141]:
                    - cell "Six-month mean" [ref=e1142]
                    - cell "6" [ref=e1143]
                    - cell "15.56" [ref=e1144]
                    - cell "17.19" [ref=e1145]
                    - cell "37.33%" [ref=e1146]
                    - cell "-1.11" [ref=e1147]
                  - row [ref=e1148]:
                    - cell "Seasonal naive (12 months)" [ref=e1149]
                    - cell "6" [ref=e1150]
                    - cell "13.17" [ref=e1151]
                    - cell "15.39" [ref=e1152]
                    - cell "31.60%" [ref=e1153]
                    - cell "-4.83" [ref=e1154]
            - group [ref=e1155]:
              - generic "How consistent was the comparison?" [ref=e1156]
              - paragraph [ref=e1157]: Only 6 scored months. Seasonal naive (12 months) remains among the lowest-MAE methods in 5/6 checks that omit one scored month (ties included). Small-sample stability does not establish future performance or operational approval.
              - paragraph [ref=e1158]: Better/tied/worse compares absolute errors with Last value on the same scored months. Underprediction means prediction below recorded ampoules. Each omission removes one scored month while keeping all predictions fixed; this is an influence check, not refitting, cross-validation, a confidence interval or a future forecast. Ties use 0.000000001 ampoule tolerance and are counted for every tied method.
              - region "Unit research scored-month sensitivity" [ref=e1159]:
                - table "Paired errors and scored-month sensitivity" [ref=e1160]:
                  - rowgroup [ref=e1161]:
                    - row [ref=e1162]:
                      - columnheader "Baseline" [ref=e1163]
                      - columnheader "Better / tied / worse than Last value" [ref=e1164]
                      - columnheader "Under / over / exact" [ref=e1165]
                      - columnheader "Largest miss (ampoules)" [ref=e1166]
                      - columnheader "MAE after one scored month omitted" [ref=e1167]
                      - columnheader "Lowest MAE after omission" [ref=e1168]
                  - rowgroup [ref=e1169]:
                    - row [ref=e1170]:
                      - cell "Last value" [ref=e1171]
                      - cell "Reference" [ref=e1172]
                      - cell "2 / 3 / 1" [ref=e1173]
                      - cell "30.00" [ref=e1174]
                      - cell "20.00–26.00" [ref=e1175]
                      - cell "0 / 6 (ties included)" [ref=e1176]
                    - row [ref=e1177]:
                      - cell "Three-month mean" [ref=e1178]
                      - cell "3 / 0 / 3" [ref=e1179]
                      - cell "3 / 3 / 0" [ref=e1180]
                      - cell "43.33" [ref=e1181]
                      - cell "11.33–19.33" [ref=e1182]
                      - cell "1 / 6 (ties included)" [ref=e1183]
                    - row [ref=e1184]:
                      - cell "Six-month mean" [ref=e1185]
                      - cell "4 / 1 / 1" [ref=e1186]
                      - cell "3 / 3 / 0" [ref=e1187]
                      - cell "30.00" [ref=e1188]
                      - cell "12.67–17.33" [ref=e1189]
                      - cell "0 / 6 (ties included)" [ref=e1190]
                    - row [ref=e1191]:
                      - cell "Seasonal naive (12 months)" [ref=e1192]
                      - cell "4 / 1 / 1" [ref=e1193]
                      - cell "3 / 2 / 1" [ref=e1194]
                      - cell "20.00" [ref=e1195]
                      - cell "11.80–15.80" [ref=e1196]
                      - cell "5 / 6 (ties included)" [ref=e1197]
            - group [ref=e1198]:
              - generic "Compare recorded ampoules with a historical baseline" [ref=e1199]
              - generic [ref=e1200]:
                - text: Chart baseline
                - combobox "Chart baseline" [ref=e1201]:
                  - option "Last value" [selected]
                  - option "Three-month mean"
                  - option "Six-month mean"
                  - option "Seasonal naive (12 months)"
              - paragraph [ref=e1202]: Retrospective scored targets only. Choosing a chart baseline does not select an operational model. The exact values and errors follow below.
              - img "Recorded ampoules and Last value historical predictions at lead 1; retrospective scored targets only" [ref=e1204]
            - group [ref=e1205]:
              - generic "Exact predictions and errors" [ref=e1206]
              - region "Unit research historical predictions" [ref=e1207]:
                - table "Historical predictions and errors" [ref=e1208]:
                  - rowgroup [ref=e1209]:
                    - row [ref=e1210]:
                      - columnheader "Baseline" [ref=e1211]
                      - columnheader "Origin" [ref=e1212]
                      - columnheader "Target" [ref=e1213]
                      - columnheader "Actual (ampoules)" [ref=e1214]
                      - columnheader "Prediction (ampoules)" [ref=e1215]
                      - columnheader "Absolute error" [ref=e1216]
                      - columnheader "Signed error" [ref=e1217]
                  - rowgroup [ref=e1218]:
                    - row [ref=e1219]:
                      - cell "Last value" [ref=e1220]
                      - cell "2026-03" [ref=e1221]
                      - cell "2026-04" [ref=e1222]
                      - cell "70.00" [ref=e1223]
                      - cell "40.00" [ref=e1224]
                      - cell "30.00" [ref=e1225]
                      - cell "-30.00" [ref=e1226]
                    - row [ref=e1227]:
                      - cell "Three-month mean" [ref=e1228]
                      - cell "2026-03" [ref=e1229]
                      - cell "2026-04" [ref=e1230]
                      - cell "70.00" [ref=e1231]
                      - cell "26.67" [ref=e1232]
                      - cell "43.33" [ref=e1233]
                      - cell "-43.33" [ref=e1234]
                    - row [ref=e1235]:
                      - cell "Six-month mean" [ref=e1236]
                      - cell "2026-03" [ref=e1237]
                      - cell "2026-04" [ref=e1238]
                      - cell "70.00" [ref=e1239]
                      - cell "40.00" [ref=e1240]
                      - cell "30.00" [ref=e1241]
                      - cell "-30.00" [ref=e1242]
                    - row [ref=e1243]:
                      - cell "Seasonal naive (12 months)" [ref=e1244]
                      - cell "2026-03" [ref=e1245]
                      - cell "2026-04" [ref=e1246]
                      - cell "70.00" [ref=e1247]
                      - cell "50.00" [ref=e1248]
                      - cell "20.00" [ref=e1249]
                      - cell "-20.00" [ref=e1250]
                    - row [ref=e1251]:
                      - cell "Last value" [ref=e1252]
                      - cell "2026-04" [ref=e1253]
                      - cell "2026-05" [ref=e1254]
                      - cell "50.00" [ref=e1255]
                      - cell "70.00" [ref=e1256]
                      - cell "20.00" [ref=e1257]
                      - cell "20.00" [ref=e1258]
                    - row [ref=e1259]:
                      - cell "Three-month mean" [ref=e1260]
                      - cell "2026-04" [ref=e1261]
                      - cell "2026-05" [ref=e1262]
                      - cell "50.00" [ref=e1263]
                      - cell "43.33" [ref=e1264]
                      - cell "6.67" [ref=e1265]
                      - cell "-6.67" [ref=e1266]
                    - row [ref=e1267]:
                      - cell "Six-month mean" [ref=e1268]
                      - cell "2026-04" [ref=e1269]
                      - cell "2026-05" [ref=e1270]
                      - cell "50.00" [ref=e1271]
                      - cell "43.33" [ref=e1272]
                      - cell "6.67" [ref=e1273]
                      - cell "-6.67" [ref=e1274]
                    - row [ref=e1275]:
                      - cell "Seasonal naive (12 months)" [ref=e1276]
                      - cell "2026-04" [ref=e1277]
                      - cell "2026-05" [ref=e1278]
                      - cell "50.00" [ref=e1279]
                      - cell "30.00" [ref=e1280]
                      - cell "20.00" [ref=e1281]
                      - cell "-20.00" [ref=e1282]
                    - row [ref=e1283]:
                      - cell "Last value" [ref=e1284]
                      - cell "2026-05" [ref=e1285]
                      - cell "2026-06" [ref=e1286]
                      - cell "20.00" [ref=e1287]
                      - cell "50.00" [ref=e1288]
                      - cell "30.00" [ref=e1289]
                      - cell "30.00" [ref=e1290]
                    - row [ref=e1291]:
                      - cell "Three-month mean" [ref=e1292]
                      - cell "2026-05" [ref=e1293]
                      - cell "2026-06" [ref=e1294]
                      - cell "20.00" [ref=e1295]
                      - cell "53.33" [ref=e1296]
                      - cell "33.33" [ref=e1297]
                      - cell "33.33" [ref=e1298]
                    - row [ref=e1299]:
                      - cell "Six-month mean" [ref=e1300]
                      - cell "2026-05" [ref=e1301]
                      - cell "2026-06" [ref=e1302]
                      - cell "20.00" [ref=e1303]
                      - cell "38.33" [ref=e1304]
                      - cell "18.33" [ref=e1305]
                      - cell "18.33" [ref=e1306]
                    - row [ref=e1307]:
                      - cell "Seasonal naive (12 months)" [ref=e1308]
                      - cell "2026-05" [ref=e1309]
                      - cell "2026-06" [ref=e1310]
                      - cell "20.00" [ref=e1311]
                      - cell "6.00" [ref=e1312]
                      - cell "14.00" [ref=e1313]
                      - cell "-14.00" [ref=e1314]
                    - row [ref=e1315]:
                      - cell "Last value" [ref=e1316]
                      - cell "2026-06" [ref=e1317]
                      - cell "2026-07" [ref=e1318]
                      - cell "50.00" [ref=e1319]
                      - cell "20.00" [ref=e1320]
                      - cell "30.00" [ref=e1321]
                      - cell "-30.00" [ref=e1322]
                    - row [ref=e1323]:
                      - cell "Three-month mean" [ref=e1324]
                      - cell "2026-06" [ref=e1325]
                      - cell "2026-07" [ref=e1326]
                      - cell "50.00" [ref=e1327]
                      - cell "46.67" [ref=e1328]
                      - cell "3.33" [ref=e1329]
                      - cell "-3.33" [ref=e1330]
                    - row [ref=e1331]:
                      - cell "Six-month mean" [ref=e1332]
                      - cell "2026-06" [ref=e1333]
                      - cell "2026-07" [ref=e1334]
                      - cell "50.00" [ref=e1335]
                      - cell "36.67" [ref=e1336]
                      - cell "13.33" [ref=e1337]
                      - cell "-13.33" [ref=e1338]
                    - row [ref=e1339]:
                      - cell "Seasonal naive (12 months)" [ref=e1340]
                      - cell "2026-06" [ref=e1341]
                      - cell "2026-07" [ref=e1342]
                      - cell "50.00" [ref=e1343]
                      - cell "55.00" [ref=e1344]
                      - cell "5.00" [ref=e1345]
                      - cell "5.00" [ref=e1346]
                    - row [ref=e1347]:
                      - cell "Last value" [ref=e1348]
                      - cell "2026-07" [ref=e1349]
                      - cell "2026-08" [ref=e1350]
                      - cell "30.00" [ref=e1351]
                      - cell "50.00" [ref=e1352]
                      - cell "20.00" [ref=e1353]
                      - cell "20.00" [ref=e1354]
                    - row [ref=e1355]:
                      - cell "Three-month mean" [ref=e1356]
                      - cell "2026-07" [ref=e1357]
                      - cell "2026-08" [ref=e1358]
                      - cell "30.00" [ref=e1359]
                      - cell "40.00" [ref=e1360]
                      - cell "10.00" [ref=e1361]
                      - cell "10.00" [ref=e1362]
                    - row [ref=e1363]:
                      - cell "Six-month mean" [ref=e1364]
                      - cell "2026-07" [ref=e1365]
                      - cell "2026-08" [ref=e1366]
                      - cell "30.00" [ref=e1367]
                      - cell "41.67" [ref=e1368]
                      - cell "11.67" [ref=e1369]
                      - cell "11.67" [ref=e1370]
                    - row [ref=e1371]:
                      - cell "Seasonal naive (12 months)" [ref=e1372]
                      - cell "2026-07" [ref=e1373]
                      - cell "2026-08" [ref=e1374]
                      - cell "30.00" [ref=e1375]
                      - cell "30.00" [ref=e1376]
                      - cell "0.00" [ref=e1377]
                      - cell "0.00" [ref=e1378]
                    - row [ref=e1379]:
                      - cell "Last value" [ref=e1380]
                      - cell "2026-08" [ref=e1381]
                      - cell "2026-09" [ref=e1382]
                      - cell "30.00" [ref=e1383]
                      - cell "30.00" [ref=e1384]
                      - cell "0.00" [ref=e1385]
                      - cell "0.00" [ref=e1386]
                    - row [ref=e1387]:
                      - cell "Three-month mean" [ref=e1388]
                      - cell "2026-08" [ref=e1389]
                      - cell "2026-09" [ref=e1390]
                      - cell "30.00" [ref=e1391]
                      - cell "33.33" [ref=e1392]
                      - cell "3.33" [ref=e1393]
                      - cell "3.33" [ref=e1394]
                    - row [ref=e1395]:
                      - cell "Six-month mean" [ref=e1396]
                      - cell "2026-08" [ref=e1397]
                      - cell "2026-09" [ref=e1398]
                      - cell "30.00" [ref=e1399]
                      - cell "43.33" [ref=e1400]
                      - cell "13.33" [ref=e1401]
                      - cell "13.33" [ref=e1402]
                    - row [ref=e1403]:
                      - cell "Seasonal naive (12 months)" [ref=e1404]
                      - cell "2026-08" [ref=e1405]
                      - cell "2026-09" [ref=e1406]
                      - cell "30.00" [ref=e1407]
                      - cell "50.00" [ref=e1408]
                      - cell "20.00" [ref=e1409]
                      - cell "20.00" [ref=e1410]
            - group [ref=e1411]:
              - generic "Source, unit evidence and limitations" [ref=e1412]
              - paragraph [ref=e1413]: BUPIRIGHT + BUPIRIGHT 5MG/ML 0.5% IN 8% 4ML · User confirmed same 4 mL product, billed as one ampoule / box of one. Gold workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates @ 0 · Dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10 · Artifact 3cc6a939806a84fbd2552ba1b210ed98edefff62f0c34d41057641af41f7a3e4 · Confirmation 33412b37d29b6cd8659aae13b08045dba0f427f74be5694c722f90f51c414ded · Protocol 99ca2475f6beb9ed20a04da490005670f78ef8ed383bbc610bd8ed2af4a5be4f.
              - paragraph [ref=e1414]: Only six lead-one and four lead-three observed targets; unstable error estimates. Historical source-revision availability is not reconstructed; conditional retrospective evidence. No untouched holdout, method selection, uncertainty interval or seasonal-effect claim. Recorded fulfilled ampoules are not market demand or stockout-adjusted demand. HOSPITAL is not a verified delivery territory; original territorial SO3 remains open. Global source/master unit flags remain unchanged; the user-confirmed two-label interpretation applies to this research scope.
          - generic [ref=e1415]:
            - generic [ref=e1416]:
              - generic [ref=e1417]:
                - generic [ref=e1418]: Monthly forecast evidence
                - generic [ref=e1419]: Observed sales, historical evaluation and publication status
              - button "Export displayed evidence CSV" [ref=e1420] [cursor=pointer]
            - generic [ref=e1421]:
              - group "Buyer scope" [ref=e1422]:
                - generic [ref=e1424]:
                  - generic [ref=e1425] [cursor=pointer]:
                    - checkbox "All" [checked] [ref=e1426]
                    - text: All
                  - generic [ref=e1427] [cursor=pointer]:
                    - checkbox "Government" [ref=e1428]
                    - text: Government
                  - generic [ref=e1429] [cursor=pointer]:
                    - checkbox "Private" [ref=e1430]
                    - text: Private
                  - generic [ref=e1431] [cursor=pointer]:
                    - checkbox "Internal" [ref=e1432]
                    - text: Internal
                  - generic [ref=e1433] [cursor=pointer]:
                    - checkbox "Unknown" [ref=e1434]
                    - text: Unknown
              - generic [ref=e1435]:
                - text: Product scope
                - combobox "Product scope" [ref=e1436]:
                  - option "All products — revenue only" [selected]
              - generic [ref=e1437]:
                - text: Target measure
                - combobox "Target measure" [ref=e1438]:
                  - option "Recorded net sales (₱)" [selected]
                  - option "Delivered source units — eligibility required"
              - generic [ref=e1439]:
                - text: Model
                - combobox "Model" [ref=e1440]:
                  - option "Seasonal naive"
                  - option "Last observed value" [selected]
                  - option "Recent mean (3 months)"
                  - option "Recent mean (6 months)"
              - generic [ref=e1441]:
                - text: Display window
                - combobox "Display window" [ref=e1442]:
                  - option "3 months from current month" [selected]
                  - option "6 months from current month"
                  - option "12 months from current month"
            - region "Forecast finding and evidence quality" [ref=e1443]:
              - paragraph [ref=e1444]: "Last observed value: 32.85% historical WAPE across 3 scored observations. 3/3 displayed future months have prediction values."
              - status [ref=e1445]: Retrospective benchmark evidence · unpublished · All · All products · ₱ net sales
              - paragraph [ref=e1446]: Exploratory revenue estimates · Sales outlook and revenue-budget discussion only; operational reliability is not established.
              - paragraph [ref=e1447]: "Historical error: 2026-07 to 2026-09 · backtest origins: 2026-06 · actual leads: 1–3. Displayed future months have no measured error."
              - paragraph [ref=e1448]: "Requested: 2026-10 – 2026-12 · Last actual: 2026-09"
            - region "Unpublished revenue baseline estimates" [ref=e1449]:
              - heading "Revenue baseline estimates · Unpublished" [level=3] [ref=e1450]
              - status [ref=e1451]: 2026-10 – 2026-12 · Last observed value · Uses recorded sales through 2026-09. Each estimate repeats the latest recorded month’s net sales. Actuals remain unavailable; these baseline scenarios are not an approved model forecast.
              - region "Missing-month revenue estimates" [ref=e1452]:
                - table "Missing-month revenue estimates" [ref=e1453]:
                  - rowgroup [ref=e1454]:
                    - row [ref=e1455]:
                      - columnheader "Month" [ref=e1456]
                      - columnheader "Estimate (₱ net sales)" [ref=e1457]
                      - columnheader "Evidence" [ref=e1458]
                  - rowgroup [ref=e1459]:
                    - row [ref=e1460]:
                      - rowheader "2026-10" [ref=e1461]
                      - cell "26,054,378.81" [ref=e1462]
                      - cell "Unpublished" [ref=e1463]
                    - row [ref=e1464]:
                      - rowheader "2026-11" [ref=e1465]
                      - cell "26,054,378.81" [ref=e1466]
                      - cell "Unpublished" [ref=e1467]
                    - row [ref=e1468]:
                      - rowheader "2026-12" [ref=e1469]
                      - cell "26,054,378.81" [ref=e1470]
                      - cell "Unpublished" [ref=e1471]
            - generic [ref=e1472]:
              - generic [ref=e1473]:
                - generic [ref=e1474]: Historical MAE
                - generic [ref=e1475]: ₱7,353,357.60
                - generic [ref=e1476]: Mean absolute error in target units
              - generic [ref=e1477]:
                - generic [ref=e1478]: Historical WAPE
                - generic [ref=e1479]: 32.85%
                - generic [ref=e1480]: Absolute error / absolute actuals
              - generic [ref=e1481]:
                - generic [ref=e1482]: Historical RMSE
                - generic [ref=e1483]: ₱8,499,797.93
                - generic [ref=e1484]: Root mean squared error in target units
              - generic [ref=e1485]:
                - generic [ref=e1486]: Historical signed bias
                - generic [ref=e1487]: ₱-7,353,357.60
                - generic [ref=e1488]: Mean prediction minus actual in target units
            - img "Last observed value · monthly ₱ net sales · All · All products · ₱ net sales · observed values, historical backtest and available future evidence" [ref=e1490]
            - status [ref=e1491]: "Chart: available actuals and predictions through 2026-12. Forecast line starts at the last adjacent observed actual. Missing months stay blank; full requested months remain in the evidence table and CSV."
            - group [ref=e1492]:
              - generic "Compare historical models" [ref=e1493]
              - paragraph [ref=e1494]: Compare errors on common evaluation keys. A lower historical error does not establish future accuracy or model approval.
              - region "Historical model comparison" [ref=e1495]:
                - table "Models compared on common evaluation keys" [ref=e1496]:
                  - rowgroup [ref=e1497]:
                    - row [ref=e1498]:
                      - columnheader "Model" [ref=e1499]
                      - columnheader "Common observations" [ref=e1500]
                      - columnheader "MAE (₱)" [ref=e1501]
                      - columnheader "RMSE (₱)" [ref=e1502]
                      - columnheader "WAPE (%)" [ref=e1503]
                      - columnheader "Mean signed bias (₱)" [ref=e1504]
                      - columnheader "Selection" [ref=e1505]
                  - rowgroup [ref=e1506]:
                    - row [ref=e1507]:
                      - cell "Seasonal naive" [ref=e1508]
                      - cell "3" [ref=e1509]
                      - cell "13,734,501.7" [ref=e1510]
                      - cell "14,736,134.88" [ref=e1511]
                      - cell "61.36" [ref=e1512]
                      - cell "-13,734,501.7" [ref=e1513]
                      - cell "Exploratory benchmark; no champion approval" [ref=e1514]
                    - row [ref=e1515]:
                      - cell "Last observed value" [ref=e1516]
                      - cell "3" [ref=e1517]
                      - cell "7,353,357.6" [ref=e1518]
                      - cell "8,499,797.93" [ref=e1519]
                      - cell "32.85" [ref=e1520]
                      - cell "-7,353,357.6" [ref=e1521]
                      - cell "Exploratory benchmark; no champion approval" [ref=e1522]
                    - row [ref=e1523]:
                      - cell "Recent mean (3 months)" [ref=e1524]
                      - cell "3" [ref=e1525]
                      - cell "7,714,123.18" [ref=e1526]
                      - cell "8,813,761.59" [ref=e1527]
                      - cell "34.47" [ref=e1528]
                      - cell "-7,714,123.18" [ref=e1529]
                      - cell "Exploratory benchmark; no champion approval" [ref=e1530]
                    - row [ref=e1531]:
                      - cell "Recent mean (6 months)" [ref=e1532]
                      - cell "3" [ref=e1533]
                      - cell "10,206,150.14" [ref=e1534]
                      - cell "11,060,750.32" [ref=e1535]
                      - cell "45.6" [ref=e1536]
                      - cell "-10,206,150.14" [ref=e1537]
                      - cell "Exploratory benchmark; no champion approval" [ref=e1538]
            - group [ref=e1539]:
              - generic "Backtest error and bias by forecast lead" [ref=e1540]
              - region "Backtest errors by forecast lead" [ref=e1541]:
                - table [ref=e1542]:
                  - rowgroup [ref=e1543]:
                    - row [ref=e1544]:
                      - columnheader "Lead" [ref=e1545]
                      - columnheader "Target month" [ref=e1546]
                      - columnheader "Absolute error (₱)" [ref=e1547]
                      - columnheader "Signed error (₱)" [ref=e1548]
                      - columnheader "Scored observations" [ref=e1549]
                      - columnheader "Error unavailable reason" [ref=e1550]
                  - rowgroup [ref=e1551]:
                    - row [ref=e1552]:
                      - cell "1" [ref=e1553]
                      - cell "2026-07" [ref=e1554]
                      - cell "9,657,874.88" [ref=e1555]
                      - cell "-9,657,874.88" [ref=e1556]
                      - cell "1" [ref=e1557]
                      - cell [ref=e1558]
                    - row [ref=e1559]:
                      - cell "2" [ref=e1560]
                      - cell "2026-08" [ref=e1561]
                      - cell "1,376,273.01" [ref=e1562]
                      - cell "-1,376,273.01" [ref=e1563]
                      - cell "1" [ref=e1564]
                      - cell [ref=e1565]
                    - row [ref=e1566]:
                      - cell "3" [ref=e1567]
                      - cell "2026-09" [ref=e1568]
                      - cell "11,025,924.91" [ref=e1569]
                      - cell "-11,025,924.91" [ref=e1570]
                      - cell "1" [ref=e1571]
                      - cell [ref=e1572]
            - group [ref=e1573]:
              - generic "Monthly actuals, predictions and historical errors" [ref=e1574]
              - region "Monthly actuals predictions and historical errors" [ref=e1575]:
                - table [ref=e1576]:
                  - rowgroup [ref=e1577]:
                    - row [ref=e1578]:
                      - columnheader "Month" [ref=e1579]
                      - columnheader "Evidence" [ref=e1580]
                      - columnheader "Actual (₱)" [ref=e1581]
                      - columnheader "Prediction (₱)" [ref=e1582]
                      - columnheader "Absolute error (₱)" [ref=e1583]
                      - columnheader "Signed error (₱)" [ref=e1584]
                      - columnheader "Lower (₱)" [ref=e1585]
                      - columnheader "Upper (₱)" [ref=e1586]
                      - columnheader "Origin" [ref=e1587]
                      - columnheader "Lead" [ref=e1588]
                      - columnheader "Unavailable reason" [ref=e1589]
                      - columnheader "Error unavailable reason" [ref=e1590]
                  - rowgroup [ref=e1591]:
                    - row [ref=e1592]:
                      - cell "2024-10" [ref=e1593]
                      - cell "Historical actual" [ref=e1594]
                      - cell "1,405,131.23" [ref=e1595]
                      - cell "Unavailable" [ref=e1596]
                      - cell "Unavailable" [ref=e1597]
                      - cell "Unavailable" [ref=e1598]
                      - cell "Unavailable" [ref=e1599]
                      - cell "Unavailable" [ref=e1600]
                      - cell [ref=e1601]
                      - cell "Unavailable" [ref=e1602]
                      - cell [ref=e1603]
                      - cell "no historical backtest prediction" [ref=e1604]
                    - row [ref=e1605]:
                      - cell "2024-11" [ref=e1606]
                      - cell "Historical actual" [ref=e1607]
                      - cell "1,088,480" [ref=e1608]
                      - cell "Unavailable" [ref=e1609]
                      - cell "Unavailable" [ref=e1610]
                      - cell "Unavailable" [ref=e1611]
                      - cell "Unavailable" [ref=e1612]
                      - cell "Unavailable" [ref=e1613]
                      - cell [ref=e1614]
                      - cell "Unavailable" [ref=e1615]
                      - cell [ref=e1616]
                      - cell "no historical backtest prediction" [ref=e1617]
                    - row [ref=e1618]:
                      - cell "2024-12" [ref=e1619]
                      - cell "Historical actual" [ref=e1620]
                      - cell "3,570,738.16" [ref=e1621]
                      - cell "Unavailable" [ref=e1622]
                      - cell "Unavailable" [ref=e1623]
                      - cell "Unavailable" [ref=e1624]
                      - cell "Unavailable" [ref=e1625]
                      - cell "Unavailable" [ref=e1626]
                      - cell [ref=e1627]
                      - cell "Unavailable" [ref=e1628]
                      - cell [ref=e1629]
                      - cell "no historical backtest prediction" [ref=e1630]
                    - row [ref=e1631]:
                      - cell "2025-01" [ref=e1632]
                      - cell "Historical actual" [ref=e1633]
                      - cell "2,737,512.18" [ref=e1634]
                      - cell "Unavailable" [ref=e1635]
                      - cell "Unavailable" [ref=e1636]
                      - cell "Unavailable" [ref=e1637]
                      - cell "Unavailable" [ref=e1638]
                      - cell "Unavailable" [ref=e1639]
                      - cell [ref=e1640]
                      - cell "Unavailable" [ref=e1641]
                      - cell [ref=e1642]
                      - cell "no historical backtest prediction" [ref=e1643]
                    - row [ref=e1644]:
                      - cell "2025-02" [ref=e1645]
                      - cell "Historical actual" [ref=e1646]
                      - cell "8,895,702.32" [ref=e1647]
                      - cell "Unavailable" [ref=e1648]
                      - cell "Unavailable" [ref=e1649]
                      - cell "Unavailable" [ref=e1650]
                      - cell "Unavailable" [ref=e1651]
                      - cell "Unavailable" [ref=e1652]
                      - cell [ref=e1653]
                      - cell "Unavailable" [ref=e1654]
                      - cell [ref=e1655]
                      - cell "no historical backtest prediction" [ref=e1656]
                    - row [ref=e1657]:
                      - cell "2025-03" [ref=e1658]
                      - cell "Historical actual" [ref=e1659]
                      - cell "1,982,968.5" [ref=e1660]
                      - cell "Unavailable" [ref=e1661]
                      - cell "Unavailable" [ref=e1662]
                      - cell "Unavailable" [ref=e1663]
                      - cell "Unavailable" [ref=e1664]
                      - cell "Unavailable" [ref=e1665]
                      - cell [ref=e1666]
                      - cell "Unavailable" [ref=e1667]
                      - cell [ref=e1668]
                      - cell "no historical backtest prediction" [ref=e1669]
                    - row [ref=e1670]:
                      - cell "2025-04" [ref=e1671]
                      - cell "Historical actual" [ref=e1672]
                      - cell "4,439,483.87" [ref=e1673]
                      - cell "Unavailable" [ref=e1674]
                      - cell "Unavailable" [ref=e1675]
                      - cell "Unavailable" [ref=e1676]
                      - cell "Unavailable" [ref=e1677]
                      - cell "Unavailable" [ref=e1678]
                      - cell [ref=e1679]
                      - cell "Unavailable" [ref=e1680]
                      - cell [ref=e1681]
                      - cell "no historical backtest prediction" [ref=e1682]
                    - row [ref=e1683]:
                      - cell "2025-05" [ref=e1684]
                      - cell "Historical actual" [ref=e1685]
                      - cell "7,999,318.65" [ref=e1686]
                      - cell "Unavailable" [ref=e1687]
                      - cell "Unavailable" [ref=e1688]
                      - cell "Unavailable" [ref=e1689]
                      - cell "Unavailable" [ref=e1690]
                      - cell "Unavailable" [ref=e1691]
                      - cell [ref=e1692]
                      - cell "Unavailable" [ref=e1693]
                      - cell [ref=e1694]
                      - cell "no historical backtest prediction" [ref=e1695]
                    - row [ref=e1696]:
                      - cell "2025-06" [ref=e1697]
                      - cell "Historical actual" [ref=e1698]
                      - cell "12,502,958.23" [ref=e1699]
                      - cell "Unavailable" [ref=e1700]
                      - cell "Unavailable" [ref=e1701]
                      - cell "Unavailable" [ref=e1702]
                      - cell "Unavailable" [ref=e1703]
                      - cell "Unavailable" [ref=e1704]
                      - cell [ref=e1705]
                      - cell "Unavailable" [ref=e1706]
                      - cell [ref=e1707]
                      - cell "no historical backtest prediction" [ref=e1708]
                    - row [ref=e1709]:
                      - cell "2025-07" [ref=e1710]
                      - cell "Historical actual" [ref=e1711]
                      - cell "3,400,386.81" [ref=e1712]
                      - cell "Unavailable" [ref=e1713]
                      - cell "Unavailable" [ref=e1714]
                      - cell "Unavailable" [ref=e1715]
                      - cell "Unavailable" [ref=e1716]
                      - cell "Unavailable" [ref=e1717]
                      - cell [ref=e1718]
                      - cell "Unavailable" [ref=e1719]
                      - cell [ref=e1720]
                      - cell "no historical backtest prediction" [ref=e1721]
                    - row [ref=e1722]:
                      - cell "2025-08" [ref=e1723]
                      - cell "Historical actual" [ref=e1724]
                      - cell "6,359,262.81" [ref=e1725]
                      - cell "Unavailable" [ref=e1726]
                      - cell "Unavailable" [ref=e1727]
                      - cell "Unavailable" [ref=e1728]
                      - cell "Unavailable" [ref=e1729]
                      - cell "Unavailable" [ref=e1730]
                      - cell [ref=e1731]
                      - cell "Unavailable" [ref=e1732]
                      - cell [ref=e1733]
                      - cell "no historical backtest prediction" [ref=e1734]
                    - row [ref=e1735]:
                      - cell "2025-09" [ref=e1736]
                      - cell "Historical actual" [ref=e1737]
                      - cell "16,182,279.77" [ref=e1738]
                      - cell "Unavailable" [ref=e1739]
                      - cell "Unavailable" [ref=e1740]
                      - cell "Unavailable" [ref=e1741]
                      - cell "Unavailable" [ref=e1742]
                      - cell "Unavailable" [ref=e1743]
                      - cell [ref=e1744]
                      - cell "Unavailable" [ref=e1745]
                      - cell [ref=e1746]
                      - cell "no historical backtest prediction" [ref=e1747]
                    - row [ref=e1748]:
                      - cell "2025-10" [ref=e1749]
                      - cell "Historical actual" [ref=e1750]
                      - cell "7,489,003.91" [ref=e1751]
                      - cell "Unavailable" [ref=e1752]
                      - cell "Unavailable" [ref=e1753]
                      - cell "Unavailable" [ref=e1754]
                      - cell "Unavailable" [ref=e1755]
                      - cell "Unavailable" [ref=e1756]
                      - cell [ref=e1757]
                      - cell "Unavailable" [ref=e1758]
                      - cell [ref=e1759]
                      - cell "no historical backtest prediction" [ref=e1760]
                    - row [ref=e1761]:
                      - cell "2025-11" [ref=e1762]
                      - cell "Historical actual" [ref=e1763]
                      - cell "6,207,648.45" [ref=e1764]
                      - cell "Unavailable" [ref=e1765]
                      - cell "Unavailable" [ref=e1766]
                      - cell "Unavailable" [ref=e1767]
                      - cell "Unavailable" [ref=e1768]
                      - cell "Unavailable" [ref=e1769]
                      - cell [ref=e1770]
                      - cell "Unavailable" [ref=e1771]
                      - cell [ref=e1772]
                      - cell "no historical backtest prediction" [ref=e1773]
                    - row [ref=e1774]:
                      - cell "2025-12" [ref=e1775]
                      - cell "Historical actual" [ref=e1776]
                      - cell "10,373,872.75" [ref=e1777]
                      - cell "Unavailable" [ref=e1778]
                      - cell "Unavailable" [ref=e1779]
                      - cell "Unavailable" [ref=e1780]
                      - cell "Unavailable" [ref=e1781]
                      - cell "Unavailable" [ref=e1782]
                      - cell [ref=e1783]
                      - cell "Unavailable" [ref=e1784]
                      - cell [ref=e1785]
                      - cell "no historical backtest prediction" [ref=e1786]
                    - row [ref=e1787]:
                      - cell "2026-01" [ref=e1788]
                      - cell "Historical actual" [ref=e1789]
                      - cell "2,580,952.71" [ref=e1790]
                      - cell "Unavailable" [ref=e1791]
                      - cell "Unavailable" [ref=e1792]
                      - cell "Unavailable" [ref=e1793]
                      - cell "Unavailable" [ref=e1794]
                      - cell "Unavailable" [ref=e1795]
                      - cell [ref=e1796]
                      - cell "Unavailable" [ref=e1797]
                      - cell [ref=e1798]
                      - cell "no historical backtest prediction" [ref=e1799]
                    - row [ref=e1800]:
                      - cell "2026-02" [ref=e1801]
                      - cell "Historical actual" [ref=e1802]
                      - cell "17,872,095.25" [ref=e1803]
                      - cell "Unavailable" [ref=e1804]
                      - cell "Unavailable" [ref=e1805]
                      - cell "Unavailable" [ref=e1806]
                      - cell "Unavailable" [ref=e1807]
                      - cell "Unavailable" [ref=e1808]
                      - cell [ref=e1809]
                      - cell "Unavailable" [ref=e1810]
                      - cell [ref=e1811]
                      - cell "no historical backtest prediction" [ref=e1812]
                    - row [ref=e1813]:
                      - cell "2026-03" [ref=e1814]
                      - cell "Historical actual" [ref=e1815]
                      - cell "8,597,855.26" [ref=e1816]
                      - cell "Unavailable" [ref=e1817]
                      - cell "Unavailable" [ref=e1818]
                      - cell "Unavailable" [ref=e1819]
                      - cell "Unavailable" [ref=e1820]
                      - cell "Unavailable" [ref=e1821]
                      - cell [ref=e1822]
                      - cell "Unavailable" [ref=e1823]
                      - cell [ref=e1824]
                      - cell "no historical backtest prediction" [ref=e1825]
                    - row [ref=e1826]:
                      - cell "2026-04" [ref=e1827]
                      - cell "Historical actual" [ref=e1828]
                      - cell "19,158,821.44" [ref=e1829]
                      - cell "Unavailable" [ref=e1830]
                      - cell "Unavailable" [ref=e1831]
                      - cell "Unavailable" [ref=e1832]
                      - cell "Unavailable" [ref=e1833]
                      - cell "Unavailable" [ref=e1834]
                      - cell [ref=e1835]
                      - cell "Unavailable" [ref=e1836]
                      - cell [ref=e1837]
                      - cell "no historical backtest prediction" [ref=e1838]
                    - row [ref=e1839]:
                      - cell "2026-05" [ref=e1840]
                      - cell "Historical actual" [ref=e1841]
                      - cell "9,815,789.61" [ref=e1842]
                      - cell "Unavailable" [ref=e1843]
                      - cell "Unavailable" [ref=e1844]
                      - cell "Unavailable" [ref=e1845]
                      - cell "Unavailable" [ref=e1846]
                      - cell "Unavailable" [ref=e1847]
                      - cell [ref=e1848]
                      - cell "Unavailable" [ref=e1849]
                      - cell [ref=e1850]
                      - cell "no historical backtest prediction" [ref=e1851]
                    - row [ref=e1852]:
                      - cell "2026-06" [ref=e1853]
                      - cell "Historical actual" [ref=e1854]
                      - cell "15,028,453.9" [ref=e1855]
                      - cell "Unavailable" [ref=e1856]
                      - cell "Unavailable" [ref=e1857]
                      - cell "Unavailable" [ref=e1858]
                      - cell "Unavailable" [ref=e1859]
                      - cell "Unavailable" [ref=e1860]
                      - cell [ref=e1861]
                      - cell "Unavailable" [ref=e1862]
                      - cell [ref=e1863]
                      - cell "no historical backtest prediction" [ref=e1864]
                    - row [ref=e1865]:
                      - cell "2026-07" [ref=e1866]
                      - cell "Historical backtest" [ref=e1867]
                      - cell "24,686,328.78" [ref=e1868]
                      - cell "15,028,453.9" [ref=e1869]
                      - cell "9,657,874.88" [ref=e1870]
                      - cell "-9,657,874.88" [ref=e1871]
                      - cell "Unavailable" [ref=e1872]
                      - cell "Unavailable" [ref=e1873]
                      - cell "2026-06" [ref=e1874]
                      - cell "1" [ref=e1875]
                      - cell "insufficient_calibration_support" [ref=e1876]
                      - cell [ref=e1877]
                    - row [ref=e1878]:
                      - cell "2026-08" [ref=e1879]
                      - cell "Historical backtest" [ref=e1880]
                      - cell "16,404,726.91" [ref=e1881]
                      - cell "15,028,453.9" [ref=e1882]
                      - cell "1,376,273.01" [ref=e1883]
                      - cell "-1,376,273.01" [ref=e1884]
                      - cell "Unavailable" [ref=e1885]
                      - cell "Unavailable" [ref=e1886]
                      - cell "2026-06" [ref=e1887]
                      - cell "2" [ref=e1888]
                      - cell "insufficient_calibration_support" [ref=e1889]
                      - cell [ref=e1890]
                    - row [ref=e1891]:
                      - cell "2026-09" [ref=e1892]
                      - cell "Historical backtest" [ref=e1893]
                      - cell "26,054,378.81" [ref=e1894]
                      - cell "15,028,453.9" [ref=e1895]
                      - cell "11,025,924.91" [ref=e1896]
                      - cell "-11,025,924.91" [ref=e1897]
                      - cell "Unavailable" [ref=e1898]
                      - cell "Unavailable" [ref=e1899]
                      - cell "2026-06" [ref=e1900]
                      - cell "3" [ref=e1901]
                      - cell "insufficient_calibration_support" [ref=e1902]
                      - cell [ref=e1903]
                    - row [ref=e1904]:
                      - cell "2026-10" [ref=e1905]
                      - cell "Unpublished baseline estimate" [ref=e1906]
                      - cell "Unavailable" [ref=e1907]
                      - cell "26,054,378.81" [ref=e1908]
                      - cell "Unavailable" [ref=e1909]
                      - cell "Unavailable" [ref=e1910]
                      - cell "Unavailable" [ref=e1911]
                      - cell "Unavailable" [ref=e1912]
                      - cell "2026-09" [ref=e1913]
                      - cell "1" [ref=e1914]
                      - cell "insufficient_calibration_support" [ref=e1915]
                      - cell "future prediction not scored" [ref=e1916]
                    - row [ref=e1917]:
                      - cell "2026-11" [ref=e1918]
                      - cell "Unpublished baseline estimate" [ref=e1919]
                      - cell "Unavailable" [ref=e1920]
                      - cell "26,054,378.81" [ref=e1921]
                      - cell "Unavailable" [ref=e1922]
                      - cell "Unavailable" [ref=e1923]
                      - cell "Unavailable" [ref=e1924]
                      - cell "Unavailable" [ref=e1925]
                      - cell "2026-09" [ref=e1926]
                      - cell "2" [ref=e1927]
                      - cell "insufficient_calibration_support" [ref=e1928]
                      - cell "future prediction not scored" [ref=e1929]
                    - row [ref=e1930]:
                      - cell "2026-12" [ref=e1931]
                      - cell "Unpublished baseline estimate" [ref=e1932]
                      - cell "Unavailable" [ref=e1933]
                      - cell "26,054,378.81" [ref=e1934]
                      - cell "Unavailable" [ref=e1935]
                      - cell "Unavailable" [ref=e1936]
                      - cell "Unavailable" [ref=e1937]
                      - cell "Unavailable" [ref=e1938]
                      - cell "2026-09" [ref=e1939]
                      - cell "3" [ref=e1940]
                      - cell "insufficient_calibration_support" [ref=e1941]
                      - cell "future prediction not scored" [ref=e1942]
            - group [ref=e1943]:
              - generic "Validation methods, coverage and source" [ref=e1944] [cursor=pointer]
              - paragraph [ref=e1945]: 2026-10 to 2026-12 · 3 displayed months · true forecast leads 1–3 · last actual 2026-09 · 0 closed months behind source as-of 2026-10-31.
              - paragraph [ref=e1946]: Revenue research; medicine demand and stock requirements are unverified. Historical errors do not establish future accuracy.
              - paragraph [ref=e1947]: "Historical evaluation 2026-07 to 2026-09 · origin 2026-06: ₱67,145,434.50 recorded versus ₱45,085,361.70 predicted over 3 matching months. 3 below actual; 0 above actual. Last observed value holds the backtest-origin value fixed across the evaluated months."
              - paragraph [ref=e1948]: 0/3 future points have supported published intervals. insufficient calibration support
              - paragraph [ref=e1949]: Review benchmark errors and reporting coverage. No approved published forecast is established for this scope. Monthly errors use matching historical actuals only; positive signed error means overforecast and negative means underforecast. Future errors are unavailable.
              - paragraph [ref=e1950]: "Protocol: fixed_origin_multi_step · training cutoff 2026-06 · evaluation 2026-07 to 2026-09 · 3 scored observations. Missing actuals stay unavailable."
              - paragraph [ref=e1951]: "Measured interval coverage: Unavailable · scored interval observations: 0 · exact common evaluation keys: 3."
              - paragraph [ref=e1952]: "Source: workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates · checksum e09da1c07fe0633624b1cffa314b2c388101d444de038cccc9895dc7521c0b68 · reporting coverage: unverified · Original Gold itemized product sales only; contracts excluded and not complete company revenue. These benchmarks are recomputed from this source; older stored model/STL results are not reused. Monthly reporting completeness is unverified; benchmarks are exploratory retrospective evidence. No approved predictive release or validated future lead range is available. Separate unpublished baseline estimates use only Gold observations through the displayed origin; they are revenue review scenarios, not an activated model. Revised historical data does not reconstruct information available at historical origins. A trained model contract bound to the original Gold itemized receipt and reporting population has not been activated. Prior-source model outputs are withheld."
              - paragraph [ref=e1953]: Revenue is a commercial measure. It does not establish medicine demand, stock positions or procurement requirements. Disease/weather effects and model decomposition are unavailable unless separately published.
          - group [ref=e1954]:
            - generic "Stored predictive research · Unpublished" [ref=e1955] [cursor=pointer]
            - region [ref=e1956]:
              - heading "Stored predictive research" [level=2] [ref=e1957]
              - paragraph [ref=e1958]: Original-source company-revenue experiments, retained separately from current-source research. Not approved for operational use.
              - generic [ref=e1959]:
                - generic [ref=e1960]:
                  - generic [ref=e1961]: Stored experiment
                  - combobox "Stored experiment" [disabled] [ref=e1962]:
                    - option "Unavailable" [selected]
                - generic [ref=e1963]:
                  - generic [ref=e1964]: Evidence stage
                  - combobox "Evidence stage" [ref=e1965]:
                    - option "Development evaluation" [selected]
                    - option "Retrospective audit · Previously inspected"
                    - option "Stored candidate projections"
                - generic [ref=e1966]:
                  - generic [ref=e1967]: Forecast lead range
                  - combobox "Forecast lead range" [ref=e1968]:
                    - option "1–3 months"
                    - option "1–6 months"
                    - option "1–12 months" [selected]
                - generic [ref=e1969]:
                  - generic [ref=e1970]: Detail model
                  - combobox "Detail model" [disabled] [ref=e1971]:
                    - option "Unavailable" [selected]
                - button "Refresh research" [ref=e1972]
                - button "Export research CSV" [disabled] [ref=e1973]
              - status [ref=e1974]: Stored research evidence unavailable. No local results substituted.
              - paragraph
              - paragraph
              - paragraph [ref=e1975]: Forecast use unavailable.
              - region "Research model comparison":
                - table "Research models on common historical cases"
              - heading "Origin and target month evidence" [level=3] [ref=e1976]
              - region "Selected research model evidence":
                - table "Origin keyed research evidence"
              - paragraph
              - group [ref=e1977]:
                - generic "Research source and interpretation" [ref=e1978] [cursor=pointer]
                - paragraph
                - paragraph
                - paragraph [ref=e1979]: "MAE is mean absolute error in pesos. WAPE is total absolute error divided by total absolute actuals on the same scored cases; it is unavailable when that denominator is zero. Signed bias is prediction minus actual: positive means overforecasting. Forecast YoY change is the prediction minus eligible prior-year net sales, divided by those prior-year net sales, expressed as a percentage. It is derived forecast change; actual growth and forecast error require target-month actuals. A zero, negative, missing or ineligible baseline leaves the percentage unavailable. Repeated target months at different origins are separate cases; cumulative lead groups overlap. Revenue is recorded net sales by delivery month, not verified medicine quantities or total demand."
          - group [ref=e1980]:
            - generic "Disease and weather analysis · Mapping review required" [ref=e1981] [cursor=pointer]
            - generic [ref=e1982]:
              - status [ref=e1983]:
                - strong [ref=e1984]: Official live bulletin unavailable.
                - text: No verified official bulletin feed is connected. Historical DOH/PAGASA observations and weather proxies do not establish a current official warning.
              - generic [ref=e1985]:
                - generic [ref=e1986]:
                  - generic [ref=e1987]: "DOH & weather: context and regression"
                  - generic [ref=e1988]: Inspect sales beside earlier disease and weather observations; review model readiness before interpreting predictions.
                - button "Export regression CSV" [disabled] [ref=e1989] [cursor=pointer]
              - generic [ref=e1990]:
                - generic [ref=e1991]:
                  - text: Buyer cluster
                  - combobox "Buyer cluster" [ref=e1992]:
                    - option "Unknown"
                    - option "Government"
                    - option "Private" [selected]
                    - option "Internal"
                - generic [ref=e1993]:
                  - text: Territory
                  - combobox "Territory" [ref=e1994]:
                    - option "Quezon" [selected]
                - generic [ref=e1995]:
                  - text: Measure
                  - combobox "Measure" [ref=e1996]:
                    - option "Net sales (₱)" [selected]
                    - option "Delivered quantity"
                - generic [ref=e1997]:
                  - text: Product
                  - combobox "Product" [ref=e1998]:
                    - option "All products — revenue only" [selected]
                - generic [ref=e1999]:
                  - text: External model
                  - combobox "External model" [ref=e2000]:
                    - option "Disease only" [selected]
                    - option "Rainfall only"
                    - option "Disease + rainfall"
                - generic [ref=e2001]:
                  - text: Disease
                  - combobox "Disease" [ref=e2002]:
                    - option "Dengue" [selected]
                    - option "Leptospirosis"
                    - option "Cholera"
                    - option "Typhoid Fever"
                - generic [ref=e2003]:
                  - text: Disease lag (months)
                  - combobox "Disease lag (months)" [ref=e2004]:
                    - option "1" [selected]
                    - option "2"
                    - option "3"
                    - option "6"
                    - option "8"
                    - option "12"
                - generic [ref=e2005]:
                  - text: Weather source
                  - combobox "Weather source" [disabled] [ref=e2006]:
                    - option "PAGASA via Databricks" [selected]
                - generic [ref=e2007]:
                  - text: Rainfall lag (months)
                  - combobox "Rainfall lag (months)" [disabled] [ref=e2008]:
                    - option "1" [selected]
                    - option "2"
                    - option "3"
                    - option "6"
                    - option "8"
                    - option "12"
              - status [ref=e2009]: "Not estimable: Databricks has no approved external territory joins. Regression remains unavailable until the mapping review is published."
              - paragraph [ref=e2010]: Private ownership · Quezon · All products · ₱ net sales. Dengue lag 1 months.
              - paragraph [ref=e2011]: "0 observed sales months · 0 approved model-aligned months · 0 initial training · 0 holdout. DOH Cholera: 0 join-ready signal months · DOH Dengue: 0 join-ready signal months · DOH Leptospirosis: 0 join-ready signal months · DOH Typhoid Fever: 0 join-ready signal months · PAGASA RAINFALL_TOTAL_MM: 0 join-ready signal months"
              - region "Historical external context" [ref=e2012]:
                - heading "Sales and earlier external observations · 2017–2025" [level=3] [ref=e2013]
                - status [ref=e2014]: Private · Quezon · All products · 0/108 months with net sales · 0 co-observed months · 0 with approved joins. Candidate context; buyer assignments and external mappings require review. No eligible net sales for this buyer/product/territory; unassigned geography stays unallocated.
                - group [ref=e2015]:
                  - generic "Interpretation and source limits" [ref=e2016]
                  - paragraph [ref=e2017]: Buyer assignments are proposed and pending review; geography approval is a separate decision. Candidate territory alignment; co-observed months do not establish an approved join or causality. DOH counts are retrospective onset-month records; publication and revision timing are unverified. PAGASA values are station observations, not province-wide averages. Missing values remain unavailable. No eligible net sales for this buyer/product/territory. Unassigned geography is not allocated to fill gaps.
                - paragraph [ref=e2018]: Each external point shows the selected earlier month aligned with the sales month. Separate axes retain pesos, reported cases and millimetres. Co-observation does not establish a cause or an approved model join.
                - generic [ref=e2019]:
                  - generic [ref=e2020]:
                    - heading "Recorded net sales" [level=3] [ref=e2021]
                    - img "Recorded net sales; values in monthly context table" [ref=e2023]
                  - generic [ref=e2024]:
                    - heading "Reported Dengue cases · 1 month earlier" [level=3] [ref=e2025]
                    - img "Reported Dengue cases · 1 month earlier; values in monthly context table" [ref=e2027]
                - button "Export displayed context CSV" [ref=e2028] [cursor=pointer]
                - group [ref=e2029]:
                  - generic "Monthly context values and mapping status" [ref=e2030]
                  - region "Monthly external context and mapping status" [ref=e2031]:
                    - table [ref=e2032]:
                      - rowgroup [ref=e2033]:
                        - row [ref=e2034]:
                          - columnheader "Sales month" [ref=e2035]
                          - columnheader "Net sales (₱)" [ref=e2036]
                          - 'columnheader "Source rows: original / adjusted" [ref=e2037]'
                          - columnheader "DOH Dengue (reported cases)" [ref=e2038]
                      - rowgroup [ref=e2039]:
                        - row [ref=e2040]:
                          - rowheader "2017-01" [ref=e2041]
                          - cell "Unavailable" [ref=e2042]
                          - cell "Unavailable / Unavailable" [ref=e2043]
                          - cell "Unavailable · 2016-12 · no_observation · no_observation" [ref=e2044]
                        - row [ref=e2045]:
                          - rowheader "2017-02" [ref=e2046]
                          - cell "Unavailable" [ref=e2047]
                          - cell "Unavailable / Unavailable" [ref=e2048]
                          - cell "Unavailable · 2017-01 · no_observation · no_observation" [ref=e2049]
                        - row [ref=e2050]:
                          - rowheader "2017-03" [ref=e2051]
                          - cell "Unavailable" [ref=e2052]
                          - cell "Unavailable / Unavailable" [ref=e2053]
                          - cell "Unavailable · 2017-02 · no_observation · no_observation" [ref=e2054]
                        - row [ref=e2055]:
                          - rowheader "2017-04" [ref=e2056]
                          - cell "Unavailable" [ref=e2057]
                          - cell "Unavailable / Unavailable" [ref=e2058]
                          - cell "Unavailable · 2017-03 · no_observation · no_observation" [ref=e2059]
                        - row [ref=e2060]:
                          - rowheader "2017-05" [ref=e2061]
                          - cell "Unavailable" [ref=e2062]
                          - cell "Unavailable / Unavailable" [ref=e2063]
                          - cell "Unavailable · 2017-04 · no_observation · no_observation" [ref=e2064]
                        - row [ref=e2065]:
                          - rowheader "2017-06" [ref=e2066]
                          - cell "Unavailable" [ref=e2067]
                          - cell "Unavailable / Unavailable" [ref=e2068]
                          - cell "Unavailable · 2017-05 · no_observation · no_observation" [ref=e2069]
                        - row [ref=e2070]:
                          - rowheader "2017-07" [ref=e2071]
                          - cell "Unavailable" [ref=e2072]
                          - cell "Unavailable / Unavailable" [ref=e2073]
                          - cell "Unavailable · 2017-06 · no_observation · no_observation" [ref=e2074]
                        - row [ref=e2075]:
                          - rowheader "2017-08" [ref=e2076]
                          - cell "Unavailable" [ref=e2077]
                          - cell "Unavailable / Unavailable" [ref=e2078]
                          - cell "Unavailable · 2017-07 · no_observation · no_observation" [ref=e2079]
                        - row [ref=e2080]:
                          - rowheader "2017-09" [ref=e2081]
                          - cell "Unavailable" [ref=e2082]
                          - cell "Unavailable / Unavailable" [ref=e2083]
                          - cell "Unavailable · 2017-08 · no_observation · no_observation" [ref=e2084]
                        - row [ref=e2085]:
                          - rowheader "2017-10" [ref=e2086]
                          - cell "Unavailable" [ref=e2087]
                          - cell "Unavailable / Unavailable" [ref=e2088]
                          - cell "Unavailable · 2017-09 · no_observation · no_observation" [ref=e2089]
                        - row [ref=e2090]:
                          - rowheader "2017-11" [ref=e2091]
                          - cell "Unavailable" [ref=e2092]
                          - cell "Unavailable / Unavailable" [ref=e2093]
                          - cell "Unavailable · 2017-10 · no_observation · no_observation" [ref=e2094]
                        - row [ref=e2095]:
                          - rowheader "2017-12" [ref=e2096]
                          - cell "Unavailable" [ref=e2097]
                          - cell "Unavailable / Unavailable" [ref=e2098]
                          - cell "Unavailable · 2017-11 · no_observation · no_observation" [ref=e2099]
                        - row [ref=e2100]:
                          - rowheader "2018-01" [ref=e2101]
                          - cell "Unavailable" [ref=e2102]
                          - cell "Unavailable / Unavailable" [ref=e2103]
                          - cell "Unavailable · 2017-12 · no_observation · no_observation" [ref=e2104]
                        - row [ref=e2105]:
                          - rowheader "2018-02" [ref=e2106]
                          - cell "Unavailable" [ref=e2107]
                          - cell "Unavailable / Unavailable" [ref=e2108]
                          - cell "167 · 2018-01 · pending · OBSERVED_ALL_MONTHS" [ref=e2109]
                        - row [ref=e2110]:
                          - rowheader "2018-03" [ref=e2111]
                          - cell "Unavailable" [ref=e2112]
                          - cell "Unavailable / Unavailable" [ref=e2113]
                          - cell "118 · 2018-02 · pending · OBSERVED_ALL_MONTHS" [ref=e2114]
                        - row [ref=e2115]:
                          - rowheader "2018-04" [ref=e2116]
                          - cell "Unavailable" [ref=e2117]
                          - cell "Unavailable / Unavailable" [ref=e2118]
                          - cell "96 · 2018-03 · pending · OBSERVED_ALL_MONTHS" [ref=e2119]
                        - row [ref=e2120]:
                          - rowheader "2018-05" [ref=e2121]
                          - cell "Unavailable" [ref=e2122]
                          - cell "Unavailable / Unavailable" [ref=e2123]
                          - cell "59 · 2018-04 · pending · OBSERVED_ALL_MONTHS" [ref=e2124]
                        - row [ref=e2125]:
                          - rowheader "2018-06" [ref=e2126]
                          - cell "Unavailable" [ref=e2127]
                          - cell "Unavailable / Unavailable" [ref=e2128]
                          - cell "77 · 2018-05 · pending · OBSERVED_ALL_MONTHS" [ref=e2129]
                        - row [ref=e2130]:
                          - rowheader "2018-07" [ref=e2131]
                          - cell "Unavailable" [ref=e2132]
                          - cell "Unavailable / Unavailable" [ref=e2133]
                          - cell "196 · 2018-06 · pending · OBSERVED_ALL_MONTHS" [ref=e2134]
                        - row [ref=e2135]:
                          - rowheader "2018-08" [ref=e2136]
                          - cell "Unavailable" [ref=e2137]
                          - cell "Unavailable / Unavailable" [ref=e2138]
                          - cell "273 · 2018-07 · pending · OBSERVED_ALL_MONTHS" [ref=e2139]
                        - row [ref=e2140]:
                          - rowheader "2018-09" [ref=e2141]
                          - cell "Unavailable" [ref=e2142]
                          - cell "Unavailable / Unavailable" [ref=e2143]
                          - cell "499 · 2018-08 · pending · OBSERVED_ALL_MONTHS" [ref=e2144]
                        - row [ref=e2145]:
                          - rowheader "2018-10" [ref=e2146]
                          - cell "Unavailable" [ref=e2147]
                          - cell "Unavailable / Unavailable" [ref=e2148]
                          - cell "486 · 2018-09 · pending · OBSERVED_ALL_MONTHS" [ref=e2149]
                        - row [ref=e2150]:
                          - rowheader "2018-11" [ref=e2151]
                          - cell "Unavailable" [ref=e2152]
                          - cell "Unavailable / Unavailable" [ref=e2153]
                          - cell "731 · 2018-10 · pending · OBSERVED_ALL_MONTHS" [ref=e2154]
                        - row [ref=e2155]:
                          - rowheader "2018-12" [ref=e2156]
                          - cell "Unavailable" [ref=e2157]
                          - cell "Unavailable / Unavailable" [ref=e2158]
                          - cell "627 · 2018-11 · pending · OBSERVED_ALL_MONTHS" [ref=e2159]
                        - row [ref=e2160]:
                          - rowheader "2019-01" [ref=e2161]
                          - cell "Unavailable" [ref=e2162]
                          - cell "Unavailable / Unavailable" [ref=e2163]
                          - cell "364 · 2018-12 · pending · OBSERVED_ALL_MONTHS" [ref=e2164]
                        - row [ref=e2165]:
                          - rowheader "2019-02" [ref=e2166]
                          - cell "Unavailable" [ref=e2167]
                          - cell "Unavailable / Unavailable" [ref=e2168]
                          - cell "611 · 2019-01 · pending · OBSERVED_ALL_MONTHS" [ref=e2169]
                        - row [ref=e2170]:
                          - rowheader "2019-03" [ref=e2171]
                          - cell "Unavailable" [ref=e2172]
                          - cell "Unavailable / Unavailable" [ref=e2173]
                          - cell "315 · 2019-02 · pending · OBSERVED_ALL_MONTHS" [ref=e2174]
                        - row [ref=e2175]:
                          - rowheader "2019-04" [ref=e2176]
                          - cell "Unavailable" [ref=e2177]
                          - cell "Unavailable / Unavailable" [ref=e2178]
                          - cell "215 · 2019-03 · pending · OBSERVED_ALL_MONTHS" [ref=e2179]
                        - row [ref=e2180]:
                          - rowheader "2019-05" [ref=e2181]
                          - cell "Unavailable" [ref=e2182]
                          - cell "Unavailable / Unavailable" [ref=e2183]
                          - cell "139 · 2019-04 · pending · OBSERVED_ALL_MONTHS" [ref=e2184]
                        - row [ref=e2185]:
                          - rowheader "2019-06" [ref=e2186]
                          - cell "Unavailable" [ref=e2187]
                          - cell "Unavailable / Unavailable" [ref=e2188]
                          - cell "276 · 2019-05 · pending · OBSERVED_ALL_MONTHS" [ref=e2189]
                        - row [ref=e2190]:
                          - rowheader "2019-07" [ref=e2191]
                          - cell "Unavailable" [ref=e2192]
                          - cell "Unavailable / Unavailable" [ref=e2193]
                          - cell "788 · 2019-06 · pending · OBSERVED_ALL_MONTHS" [ref=e2194]
                        - row [ref=e2195]:
                          - rowheader "2019-08" [ref=e2196]
                          - cell "Unavailable" [ref=e2197]
                          - cell "Unavailable / Unavailable" [ref=e2198]
                          - cell "1,737 · 2019-07 · pending · OBSERVED_ALL_MONTHS" [ref=e2199]
                        - row [ref=e2200]:
                          - rowheader "2019-09" [ref=e2201]
                          - cell "Unavailable" [ref=e2202]
                          - cell "Unavailable / Unavailable" [ref=e2203]
                          - cell "2,234 · 2019-08 · pending · OBSERVED_ALL_MONTHS" [ref=e2204]
                        - row [ref=e2205]:
                          - rowheader "2019-10" [ref=e2206]
                          - cell "Unavailable" [ref=e2207]
                          - cell "Unavailable / Unavailable" [ref=e2208]
                          - cell "1,843 · 2019-09 · pending · OBSERVED_ALL_MONTHS" [ref=e2209]
                        - row [ref=e2210]:
                          - rowheader "2019-11" [ref=e2211]
                          - cell "Unavailable" [ref=e2212]
                          - cell "Unavailable / Unavailable" [ref=e2213]
                          - cell "1,037 · 2019-10 · pending · OBSERVED_ALL_MONTHS" [ref=e2214]
                        - row [ref=e2215]:
                          - rowheader "2019-12" [ref=e2216]
                          - cell "Unavailable" [ref=e2217]
                          - cell "Unavailable / Unavailable" [ref=e2218]
                          - cell "505 · 2019-11 · pending · OBSERVED_ALL_MONTHS" [ref=e2219]
                        - row [ref=e2220]:
                          - rowheader "2020-01" [ref=e2221]
                          - cell "Unavailable" [ref=e2222]
                          - cell "Unavailable / Unavailable" [ref=e2223]
                          - cell "325 · 2019-12 · pending · OBSERVED_ALL_MONTHS" [ref=e2224]
                        - row [ref=e2225]:
                          - rowheader "2020-02" [ref=e2226]
                          - cell "Unavailable" [ref=e2227]
                          - cell "Unavailable / Unavailable" [ref=e2228]
                          - cell "336 · 2020-01 · pending · OBSERVED_ALL_MONTHS" [ref=e2229]
                        - row [ref=e2230]:
                          - rowheader "2020-03" [ref=e2231]
                          - cell "Unavailable" [ref=e2232]
                          - cell "Unavailable / Unavailable" [ref=e2233]
                          - cell "163 · 2020-02 · pending · OBSERVED_ALL_MONTHS" [ref=e2234]
                        - row [ref=e2235]:
                          - rowheader "2020-04" [ref=e2236]
                          - cell "Unavailable" [ref=e2237]
                          - cell "Unavailable / Unavailable" [ref=e2238]
                          - cell "50 · 2020-03 · pending · OBSERVED_ALL_MONTHS" [ref=e2239]
                        - row [ref=e2240]:
                          - rowheader "2020-05" [ref=e2241]
                          - cell "Unavailable" [ref=e2242]
                          - cell "Unavailable / Unavailable" [ref=e2243]
                          - cell "7 · 2020-04 · pending · OBSERVED_ALL_MONTHS" [ref=e2244]
                        - row [ref=e2245]:
                          - rowheader "2020-06" [ref=e2246]
                          - cell "Unavailable" [ref=e2247]
                          - cell "Unavailable / Unavailable" [ref=e2248]
                          - cell "7 · 2020-05 · pending · OBSERVED_ALL_MONTHS" [ref=e2249]
                        - row [ref=e2250]:
                          - rowheader "2020-07" [ref=e2251]
                          - cell "Unavailable" [ref=e2252]
                          - cell "Unavailable / Unavailable" [ref=e2253]
                          - cell "10 · 2020-06 · pending · OBSERVED_ALL_MONTHS" [ref=e2254]
                        - row [ref=e2255]:
                          - rowheader "2020-08" [ref=e2256]
                          - cell "Unavailable" [ref=e2257]
                          - cell "Unavailable / Unavailable" [ref=e2258]
                          - cell "53 · 2020-07 · pending · OBSERVED_ALL_MONTHS" [ref=e2259]
                        - row [ref=e2260]:
                          - rowheader "2020-09" [ref=e2261]
                          - cell "Unavailable" [ref=e2262]
                          - cell "Unavailable / Unavailable" [ref=e2263]
                          - cell "38 · 2020-08 · pending · OBSERVED_ALL_MONTHS" [ref=e2264]
                        - row [ref=e2265]:
                          - rowheader "2020-10" [ref=e2266]
                          - cell "Unavailable" [ref=e2267]
                          - cell "Unavailable / Unavailable" [ref=e2268]
                          - cell "14 · 2020-09 · pending · OBSERVED_ALL_MONTHS" [ref=e2269]
                        - row [ref=e2270]:
                          - rowheader "2020-11" [ref=e2271]
                          - cell "Unavailable" [ref=e2272]
                          - cell "Unavailable / Unavailable" [ref=e2273]
                          - cell "16 · 2020-10 · pending · OBSERVED_ALL_MONTHS" [ref=e2274]
                        - row [ref=e2275]:
                          - rowheader "2020-12" [ref=e2276]
                          - cell "Unavailable" [ref=e2277]
                          - cell "Unavailable / Unavailable" [ref=e2278]
                          - cell "3 · 2020-11 · pending · OBSERVED_ALL_MONTHS" [ref=e2279]
                        - row [ref=e2280]:
                          - rowheader "2021-01" [ref=e2281]
                          - cell "Unavailable" [ref=e2282]
                          - cell "Unavailable / Unavailable" [ref=e2283]
                          - cell "3 · 2020-12 · pending · OBSERVED_ALL_MONTHS" [ref=e2284]
                        - row [ref=e2285]:
                          - rowheader "2021-02" [ref=e2286]
                          - cell "Unavailable" [ref=e2287]
                          - cell "Unavailable / Unavailable" [ref=e2288]
                          - cell "17 · 2021-01 · pending · OBSERVED_ALL_MONTHS" [ref=e2289]
                        - row [ref=e2290]:
                          - rowheader "2021-03" [ref=e2291]
                          - cell "Unavailable" [ref=e2292]
                          - cell "Unavailable / Unavailable" [ref=e2293]
                          - cell "11 · 2021-02 · pending · OBSERVED_ALL_MONTHS" [ref=e2294]
                        - row [ref=e2295]:
                          - rowheader "2021-04" [ref=e2296]
                          - cell "Unavailable" [ref=e2297]
                          - cell "Unavailable / Unavailable" [ref=e2298]
                          - cell "16 · 2021-03 · pending · OBSERVED_ALL_MONTHS" [ref=e2299]
                        - row [ref=e2300]:
                          - rowheader "2021-05" [ref=e2301]
                          - cell "Unavailable" [ref=e2302]
                          - cell "Unavailable / Unavailable" [ref=e2303]
                          - cell "12 · 2021-04 · pending · OBSERVED_ALL_MONTHS" [ref=e2304]
                        - row [ref=e2305]:
                          - rowheader "2021-06" [ref=e2306]
                          - cell "Unavailable" [ref=e2307]
                          - cell "Unavailable / Unavailable" [ref=e2308]
                          - cell "9 · 2021-05 · pending · OBSERVED_ALL_MONTHS" [ref=e2309]
                        - row [ref=e2310]:
                          - rowheader "2021-07" [ref=e2311]
                          - cell "Unavailable" [ref=e2312]
                          - cell "Unavailable / Unavailable" [ref=e2313]
                          - cell "28 · 2021-06 · pending · OBSERVED_ALL_MONTHS" [ref=e2314]
                        - row [ref=e2315]:
                          - rowheader "2021-08" [ref=e2316]
                          - cell "Unavailable" [ref=e2317]
                          - cell "Unavailable / Unavailable" [ref=e2318]
                          - cell "32 · 2021-07 · pending · OBSERVED_ALL_MONTHS" [ref=e2319]
                        - row [ref=e2320]:
                          - rowheader "2021-09" [ref=e2321]
                          - cell "Unavailable" [ref=e2322]
                          - cell "Unavailable / Unavailable" [ref=e2323]
                          - cell "65 · 2021-08 · pending · OBSERVED_ALL_MONTHS" [ref=e2324]
                        - row [ref=e2325]:
                          - rowheader "2021-10" [ref=e2326]
                          - cell "Unavailable" [ref=e2327]
                          - cell "Unavailable / Unavailable" [ref=e2328]
                          - cell "50 · 2021-09 · pending · OBSERVED_ALL_MONTHS" [ref=e2329]
                        - row [ref=e2330]:
                          - rowheader "2021-11" [ref=e2331]
                          - cell "Unavailable" [ref=e2332]
                          - cell "Unavailable / Unavailable" [ref=e2333]
                          - cell "75 · 2021-10 · pending · OBSERVED_ALL_MONTHS" [ref=e2334]
                        - row [ref=e2335]:
                          - rowheader "2021-12" [ref=e2336]
                          - cell "Unavailable" [ref=e2337]
                          - cell "Unavailable / Unavailable" [ref=e2338]
                          - cell "87 · 2021-11 · pending · OBSERVED_ALL_MONTHS" [ref=e2339]
                        - row [ref=e2340]:
                          - rowheader "2022-01" [ref=e2341]
                          - cell "Unavailable" [ref=e2342]
                          - cell "Unavailable / Unavailable" [ref=e2343]
                          - cell "23 · 2021-12 · pending · OBSERVED_ALL_MONTHS" [ref=e2344]
                        - row [ref=e2345]:
                          - rowheader "2022-02" [ref=e2346]
                          - cell "Unavailable" [ref=e2347]
                          - cell "Unavailable / Unavailable" [ref=e2348]
                          - cell "56 · 2022-01 · pending · OBSERVED_ALL_MONTHS" [ref=e2349]
                        - row [ref=e2350]:
                          - rowheader "2022-03" [ref=e2351]
                          - cell "Unavailable" [ref=e2352]
                          - cell "Unavailable / Unavailable" [ref=e2353]
                          - cell "73 · 2022-02 · pending · OBSERVED_ALL_MONTHS" [ref=e2354]
                        - row [ref=e2355]:
                          - rowheader "2022-04" [ref=e2356]
                          - cell "Unavailable" [ref=e2357]
                          - cell "Unavailable / Unavailable" [ref=e2358]
                          - cell "135 · 2022-03 · pending · OBSERVED_ALL_MONTHS" [ref=e2359]
                        - row [ref=e2360]:
                          - rowheader "2022-05" [ref=e2361]
                          - cell "Unavailable" [ref=e2362]
                          - cell "Unavailable / Unavailable" [ref=e2363]
                          - cell "150 · 2022-04 · pending · OBSERVED_ALL_MONTHS" [ref=e2364]
                        - row [ref=e2365]:
                          - rowheader "2022-06" [ref=e2366]
                          - cell "Unavailable" [ref=e2367]
                          - cell "Unavailable / Unavailable" [ref=e2368]
                          - cell "341 · 2022-05 · pending · OBSERVED_ALL_MONTHS" [ref=e2369]
                        - row [ref=e2370]:
                          - rowheader "2022-07" [ref=e2371]
                          - cell "Unavailable" [ref=e2372]
                          - cell "Unavailable / Unavailable" [ref=e2373]
                          - cell "585 · 2022-06 · pending · OBSERVED_ALL_MONTHS" [ref=e2374]
                        - row [ref=e2375]:
                          - rowheader "2022-08" [ref=e2376]
                          - cell "Unavailable" [ref=e2377]
                          - cell "Unavailable / Unavailable" [ref=e2378]
                          - cell "838 · 2022-07 · pending · OBSERVED_ALL_MONTHS" [ref=e2379]
                        - row [ref=e2380]:
                          - rowheader "2022-09" [ref=e2381]
                          - cell "Unavailable" [ref=e2382]
                          - cell "Unavailable / Unavailable" [ref=e2383]
                          - cell "418 · 2022-08 · pending · OBSERVED_ALL_MONTHS" [ref=e2384]
                        - row [ref=e2385]:
                          - rowheader "2022-10" [ref=e2386]
                          - cell "Unavailable" [ref=e2387]
                          - cell "Unavailable / Unavailable" [ref=e2388]
                          - cell "289 · 2022-09 · pending · OBSERVED_ALL_MONTHS" [ref=e2389]
                        - row [ref=e2390]:
                          - rowheader "2022-11" [ref=e2391]
                          - cell "Unavailable" [ref=e2392]
                          - cell "Unavailable / Unavailable" [ref=e2393]
                          - cell "220 · 2022-10 · pending · OBSERVED_ALL_MONTHS" [ref=e2394]
                        - row [ref=e2395]:
                          - rowheader "2022-12" [ref=e2396]
                          - cell "Unavailable" [ref=e2397]
                          - cell "Unavailable / Unavailable" [ref=e2398]
                          - cell "282 · 2022-11 · pending · OBSERVED_ALL_MONTHS" [ref=e2399]
                        - row [ref=e2400]:
                          - rowheader "2023-01" [ref=e2401]
                          - cell "Unavailable" [ref=e2402]
                          - cell "Unavailable / Unavailable" [ref=e2403]
                          - cell "212 · 2022-12 · pending · OBSERVED_ALL_MONTHS" [ref=e2404]
                        - row [ref=e2405]:
                          - rowheader "2023-02" [ref=e2406]
                          - cell "Unavailable" [ref=e2407]
                          - cell "Unavailable / Unavailable" [ref=e2408]
                          - cell "208 · 2023-01 · pending · OBSERVED_ALL_MONTHS" [ref=e2409]
                        - row [ref=e2410]:
                          - rowheader "2023-03" [ref=e2411]
                          - cell "Unavailable" [ref=e2412]
                          - cell "Unavailable / Unavailable" [ref=e2413]
                          - cell "121 · 2023-02 · pending · OBSERVED_ALL_MONTHS" [ref=e2414]
                        - row [ref=e2415]:
                          - rowheader "2023-04" [ref=e2416]
                          - cell "Unavailable" [ref=e2417]
                          - cell "Unavailable / Unavailable" [ref=e2418]
                          - cell "125 · 2023-03 · pending · OBSERVED_ALL_MONTHS" [ref=e2419]
                        - row [ref=e2420]:
                          - rowheader "2023-05" [ref=e2421]
                          - cell "Unavailable" [ref=e2422]
                          - cell "Unavailable / Unavailable" [ref=e2423]
                          - cell "130 · 2023-04 · pending · OBSERVED_ALL_MONTHS" [ref=e2424]
                        - row [ref=e2425]:
                          - rowheader "2023-06" [ref=e2426]
                          - cell "Unavailable" [ref=e2427]
                          - cell "Unavailable / Unavailable" [ref=e2428]
                          - cell "190 · 2023-05 · pending · OBSERVED_ALL_MONTHS" [ref=e2429]
                        - row [ref=e2430]:
                          - rowheader "2023-07" [ref=e2431]
                          - cell "Unavailable" [ref=e2432]
                          - cell "Unavailable / Unavailable" [ref=e2433]
                          - cell "440 · 2023-06 · pending · OBSERVED_ALL_MONTHS" [ref=e2434]
                        - row [ref=e2435]:
                          - rowheader "2023-08" [ref=e2436]
                          - cell "Unavailable" [ref=e2437]
                          - cell "Unavailable / Unavailable" [ref=e2438]
                          - cell "506 · 2023-07 · pending · OBSERVED_ALL_MONTHS" [ref=e2439]
                        - row [ref=e2440]:
                          - rowheader "2023-09" [ref=e2441]
                          - cell "Unavailable" [ref=e2442]
                          - cell "Unavailable / Unavailable" [ref=e2443]
                          - cell "485 · 2023-08 · pending · OBSERVED_ALL_MONTHS" [ref=e2444]
                        - row [ref=e2445]:
                          - rowheader "2023-10" [ref=e2446]
                          - cell "Unavailable" [ref=e2447]
                          - cell "Unavailable / Unavailable" [ref=e2448]
                          - cell "408 · 2023-09 · pending · OBSERVED_ALL_MONTHS" [ref=e2449]
                        - row [ref=e2450]:
                          - rowheader "2023-11" [ref=e2451]
                          - cell "Unavailable" [ref=e2452]
                          - cell "Unavailable / Unavailable" [ref=e2453]
                          - cell "508 · 2023-10 · pending · OBSERVED_ALL_MONTHS" [ref=e2454]
                        - row [ref=e2455]:
                          - rowheader "2023-12" [ref=e2456]
                          - cell "Unavailable" [ref=e2457]
                          - cell "Unavailable / Unavailable" [ref=e2458]
                          - cell "515 · 2023-11 · pending · OBSERVED_ALL_MONTHS" [ref=e2459]
                        - row [ref=e2460]:
                          - rowheader "2024-01" [ref=e2461]
                          - cell "Unavailable" [ref=e2462]
                          - cell "Unavailable / Unavailable" [ref=e2463]
                          - cell "345 · 2023-12 · pending · OBSERVED_ALL_MONTHS" [ref=e2464]
                        - row [ref=e2465]:
                          - rowheader "2024-02" [ref=e2466]
                          - cell "Unavailable" [ref=e2467]
                          - cell "Unavailable / Unavailable" [ref=e2468]
                          - cell "290 · 2024-01 · pending · OBSERVED_ALL_MONTHS" [ref=e2469]
                        - row [ref=e2470]:
                          - rowheader "2024-03" [ref=e2471]
                          - cell "Unavailable" [ref=e2472]
                          - cell "Unavailable / Unavailable" [ref=e2473]
                          - cell "235 · 2024-02 · pending · OBSERVED_ALL_MONTHS" [ref=e2474]
                        - row [ref=e2475]:
                          - rowheader "2024-04" [ref=e2476]
                          - cell "Unavailable" [ref=e2477]
                          - cell "Unavailable / Unavailable" [ref=e2478]
                          - cell "216 · 2024-03 · pending · OBSERVED_ALL_MONTHS" [ref=e2479]
                        - row [ref=e2480]:
                          - rowheader "2024-05" [ref=e2481]
                          - cell "Unavailable" [ref=e2482]
                          - cell "Unavailable / Unavailable" [ref=e2483]
                          - cell "220 · 2024-04 · pending · OBSERVED_ALL_MONTHS" [ref=e2484]
                        - row [ref=e2485]:
                          - rowheader "2024-06" [ref=e2486]
                          - cell "Unavailable" [ref=e2487]
                          - cell "Unavailable / Unavailable" [ref=e2488]
                          - cell "239 · 2024-05 · pending · OBSERVED_ALL_MONTHS" [ref=e2489]
                        - row [ref=e2490]:
                          - rowheader "2024-07" [ref=e2491]
                          - cell "Unavailable" [ref=e2492]
                          - cell "Unavailable / Unavailable" [ref=e2493]
                          - cell "447 · 2024-06 · pending · OBSERVED_ALL_MONTHS" [ref=e2494]
                        - row [ref=e2495]:
                          - rowheader "2024-08" [ref=e2496]
                          - cell "Unavailable" [ref=e2497]
                          - cell "Unavailable / Unavailable" [ref=e2498]
                          - cell "871 · 2024-07 · pending · OBSERVED_ALL_MONTHS" [ref=e2499]
                        - row [ref=e2500]:
                          - rowheader "2024-09" [ref=e2501]
                          - cell "Unavailable" [ref=e2502]
                          - cell "Unavailable / Unavailable" [ref=e2503]
                          - cell "1,194 · 2024-08 · pending · OBSERVED_ALL_MONTHS" [ref=e2504]
                        - row [ref=e2505]:
                          - rowheader "2024-10" [ref=e2506]
                          - cell "Unavailable" [ref=e2507]
                          - cell "Unavailable / Unavailable" [ref=e2508]
                          - cell "691 · 2024-09 · pending · OBSERVED_ALL_MONTHS" [ref=e2509]
                        - row [ref=e2510]:
                          - rowheader "2024-11" [ref=e2511]
                          - cell "Unavailable" [ref=e2512]
                          - cell "Unavailable / Unavailable" [ref=e2513]
                          - cell "623 · 2024-10 · pending · OBSERVED_ALL_MONTHS" [ref=e2514]
                        - row [ref=e2515]:
                          - rowheader "2024-12" [ref=e2516]
                          - cell "Unavailable" [ref=e2517]
                          - cell "Unavailable / Unavailable" [ref=e2518]
                          - cell "673 · 2024-11 · pending · OBSERVED_ALL_MONTHS" [ref=e2519]
                        - row [ref=e2520]:
                          - rowheader "2025-01" [ref=e2521]
                          - cell "Unavailable" [ref=e2522]
                          - cell "Unavailable / Unavailable" [ref=e2523]
                          - cell "472 · 2024-12 · pending · OBSERVED_ALL_MONTHS" [ref=e2524]
                        - row [ref=e2525]:
                          - rowheader "2025-02" [ref=e2526]
                          - cell "Unavailable" [ref=e2527]
                          - cell "Unavailable / Unavailable" [ref=e2528]
                          - cell "727 · 2025-01 · pending · OBSERVED_ALL_MONTHS" [ref=e2529]
                        - row [ref=e2530]:
                          - rowheader "2025-03" [ref=e2531]
                          - cell "Unavailable" [ref=e2532]
                          - cell "Unavailable / Unavailable" [ref=e2533]
                          - cell "611 · 2025-02 · pending · OBSERVED_ALL_MONTHS" [ref=e2534]
                        - row [ref=e2535]:
                          - rowheader "2025-04" [ref=e2536]
                          - cell "Unavailable" [ref=e2537]
                          - cell "Unavailable / Unavailable" [ref=e2538]
                          - cell "475 · 2025-03 · pending · OBSERVED_ALL_MONTHS" [ref=e2539]
                        - row [ref=e2540]:
                          - rowheader "2025-05" [ref=e2541]
                          - cell "Unavailable" [ref=e2542]
                          - cell "Unavailable / Unavailable" [ref=e2543]
                          - cell "314 · 2025-04 · pending · OBSERVED_ALL_MONTHS" [ref=e2544]
                        - row [ref=e2545]:
                          - rowheader "2025-06" [ref=e2546]
                          - cell "Unavailable" [ref=e2547]
                          - cell "Unavailable / Unavailable" [ref=e2548]
                          - cell "212 · 2025-05 · pending · OBSERVED_ALL_MONTHS" [ref=e2549]
                        - row [ref=e2550]:
                          - rowheader "2025-07" [ref=e2551]
                          - cell "Unavailable" [ref=e2552]
                          - cell "Unavailable / Unavailable" [ref=e2553]
                          - cell "290 · 2025-06 · pending · OBSERVED_ALL_MONTHS" [ref=e2554]
                        - row [ref=e2555]:
                          - rowheader "2025-08" [ref=e2556]
                          - cell "Unavailable" [ref=e2557]
                          - cell "Unavailable / Unavailable" [ref=e2558]
                          - cell "492 · 2025-07 · pending · OBSERVED_ALL_MONTHS" [ref=e2559]
                        - row [ref=e2560]:
                          - rowheader "2025-09" [ref=e2561]
                          - cell "Unavailable" [ref=e2562]
                          - cell "Unavailable / Unavailable" [ref=e2563]
                          - cell "481 · 2025-08 · pending · OBSERVED_ALL_MONTHS" [ref=e2564]
                        - row [ref=e2565]:
                          - rowheader "2025-10" [ref=e2566]
                          - cell "Unavailable" [ref=e2567]
                          - cell "Unavailable / Unavailable" [ref=e2568]
                          - cell "514 · 2025-09 · pending · OBSERVED_ALL_MONTHS" [ref=e2569]
                        - row [ref=e2570]:
                          - rowheader "2025-11" [ref=e2571]
                          - cell "Unavailable" [ref=e2572]
                          - cell "Unavailable / Unavailable" [ref=e2573]
                          - cell "510 · 2025-10 · pending · OBSERVED_ALL_MONTHS" [ref=e2574]
                        - row [ref=e2575]:
                          - rowheader "2025-12" [ref=e2576]
                          - cell "Unavailable" [ref=e2577]
                          - cell "Unavailable / Unavailable" [ref=e2578]
                          - cell "162 · 2025-11 · pending · OBSERVED_ALL_MONTHS" [ref=e2579]
              - paragraph [ref=e2580]: Regression estimates conditional associations, not causality. Revenue is a financial target; use one product's delivered units to investigate fulfilled demand. Different drug families and pack sizes are not interchangeable.
              - paragraph
              - region "External regression model metrics":
                - table
              - group [ref=e2581]:
                - generic "Source readiness and coverage" [ref=e2582]
                - region "External source readiness and coverage" [ref=e2583]:
                  - table [ref=e2584]:
                    - rowgroup [ref=e2585]:
                      - row [ref=e2586]:
                        - columnheader "Provider" [ref=e2587]
                        - columnheader "Readiness" [ref=e2588]
                        - columnheader "Source" [ref=e2589]
                    - rowgroup [ref=e2590]:
                      - row [ref=e2591]:
                        - cell "DOH" [ref=e2592]
                        - cell "0/6 Databricks signal months join-ready" [ref=e2593]
                        - cell "workspace.medshield_gold.vw_dss_external_signals_candidate" [ref=e2594]
                      - row [ref=e2595]:
                        - cell "DOH" [ref=e2596]
                        - cell "0/96 Databricks signal months join-ready" [ref=e2597]
                        - cell "workspace.medshield_gold.vw_dss_external_signals_candidate" [ref=e2598]
                      - row [ref=e2599]:
                        - cell "DOH" [ref=e2600]
                        - cell "0/67 Databricks signal months join-ready" [ref=e2601]
                        - cell "workspace.medshield_gold.vw_dss_external_signals_candidate" [ref=e2602]
                      - row [ref=e2603]:
                        - cell "DOH" [ref=e2604]
                        - cell "0/87 Databricks signal months join-ready" [ref=e2605]
                        - cell "workspace.medshield_gold.vw_dss_external_signals_candidate" [ref=e2606]
                      - row [ref=e2607]:
                        - cell "PAGASA" [ref=e2608]
                        - cell "0/96 Databricks signal months join-ready" [ref=e2609]
                        - cell "workspace.medshield_gold.vw_dss_external_signals_candidate" [ref=e2610]
              - group [ref=e2611]:
                - generic "Holdout observations and residuals" [ref=e2612]
                - region "External regression holdout observations and residuals":
                  - table
              - group [ref=e2613]:
                - generic "Model specification and limits" [ref=e2614]
                - paragraph [ref=e2615]: "Sales-only regression: intercept + time trend + annual sine/cosine seasonality + previous-month sales. The augmented regression adds the selected earlier disease count (per 100 cases), rainfall (per 100 mm), or both. A lag of 8 means March's signal is paired with November's sales."
                - paragraph [ref=e2616]: At least 36 matched pre-holdout months and 6 observations in the last 12 calendar months are required. Both models use identical training and evaluation observations. Each held-out month is predicted using an expanding fit ending before that month; this is one-month rolling evaluation, not a fixed 12-month forecast. No missing observations are imputed as zero.
                - paragraph [ref=e2617]: The coefficient chart uses the initial training fit before the holdout. It shows the change in the target associated with 100 additional cases or 100 mm rainfall, holding the other model inputs fixed. It has no causal interpretation or significance claim. Raw linear predictions, including negatives, are retained for evaluation.
                - paragraph [ref=e2618]: DOH onset counts are final retrospective data; reporting/revision timestamps are unavailable. Any improvement is therefore retrospective, not verified real-time forecast skill. Choosing lags after viewing holdout results makes the result exploratory; no lag search or automatic model promotion is performed. PAGASA observations use Databricks-published station metadata and remain unavailable for regression until territory mappings are approved.
                - paragraph [ref=e2619]: "Sales checksum: 4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945. DOH checksum: 93253cda2b29447815a75435d86bd1c2a9d5f573adf0cfe47369c6479ae04af7. DOH checksum: d5382345bdf2e1879b40bd2b5ef28d45bfe91d5dc11b7005994dfdd91f86b3a0. DOH checksum: e41c7ae82c1706ffd42cb9e6f564311475b3f6c4e5fbcedeb1af5f994c34e27c. DOH checksum: d2a1f5a051948fc7d5d7431dfd53348f6ec5ee2d56da33ded2e32205cad72457. PAGASA checksum: 00cd4849bdf965257c43e8c28f9668375baf441b0646f695ccba08f62aab6aa0"
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test'
  2   | import { writeFile } from 'node:fs/promises'
  3   | import path from 'node:path'
  4   | import { signInToReadyDashboard, waitForReadyDashboard } from './helpers/dashboard'
  5   | 
  6   | // Real local frontend/gateway/Gold. axe checks supplement visual and human AT review.
  7   | test('Step 3 current nine-page responsive accessibility audit', async ({ page }, info) => {
  8   |   test.setTimeout(360000)
  9   |   const errors: string[] = []
  10  |   page.on('pageerror', error => errors.push(error.message))
  11  |   await signInToReadyDashboard(page)
  12  |   await page.emulateMedia({ reducedMotion: 'reduce' })
  13  |   const records: unknown[] = []
  14  |   const ids = ['overview', 'revenue', 'products', 'territory', 'forecast', 'inventory', 'data', 'salesdata', 'weather']
  15  |   const actualIds = await page.locator('[data-dashboard-page]').evaluateAll(nodes => nodes.map(n => n.getAttribute('data-dashboard-page')))
  16  |   // Discover appended ledger/weather IDs from actual markup; never silently omit a page.
  17  |   expect(actualIds.length).toBe(9)
  18  |   expect(actualIds.slice(0, 7)).toEqual(ids.slice(0, 7))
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
  60  |     await page.route('**/api/monthly*', route => {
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
  73  |     await page.unroute('**/api/monthly*')
  74  |     await page.reload()
  75  |     await waitForReadyDashboard(page)
  76  |     await expect(page.locator('canvas').first()).toBeAttached()
  77  |     await expect(page.locator('.medshield-root [role="alert"]')).toHaveCount(0)
  78  |     await writeFile(info.outputPath('recovery.json'), JSON.stringify({ failure, intercepted,
  79  |       stale_analytics_removed: true, ready_after_override_removed: true,
  80  |       real_warehouse_outage: false, hosted_or_disaster_recovery_verified: false }, null, 2))
  81  |   })
  82  | }
  83  | 
  84  | test('Step 3 expanded research regions and help keyboard behavior', async ({ page }, info) => {
  85  |   test.setTimeout(240000)
  86  |   page.setDefaultTimeout(15000)
  87  |   await signInToReadyDashboard(page)
  88  |   await page.emulateMedia({ reducedMotion: 'reduce' })
  89  |   const records: unknown[] = []
  90  |   for (const width of [1440, 824, 390]) {
  91  |     await page.setViewportSize({ width, height: 900 })
  92  |     await expect(page.locator('body')).toHaveAttribute('data-nav-state', width <= 1024 ? 'hidden' : 'expanded')
  93  |     for (const id of ['products', 'forecast']) {
  94  |       if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  95  |       await page.locator(`[data-dashboard-page="${id}"]`).click()
  96  |       const active = page.locator(`#page-${id}`)
  97  |       const summaries = active.locator('details > summary')
  98  |       let expanded = 0
  99  |       for (const summary of await summaries.all()) {
> 100 |         if (await summary.isVisible() && !(await summary.evaluate(s => (s.parentElement as HTMLDetailsElement).open))) {
      |                                                             ^ Error: products expanded at 824
  101 |           await summary.focus()
  102 |           await summary.press('Enter')
  103 |           await expect(summary.locator('..')).toHaveAttribute('open', '')
  104 |           expanded++
  105 |         }
  106 |       }
  107 |       await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  108 |       const violations = await active.evaluate(async element => {
  109 |         const result = await (window as any).axe.run(element, {
  110 |           runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  111 |         })
  112 |         return result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, html: n.html, summary: n.failureSummary })) }))
  113 |       })
  114 |       const wrappers = active.locator('.abc-scroll,.tournament-scroll,.regional-php-scroll')
  115 |       for (const wrapper of await wrappers.all()) {
  116 |         await expect(wrapper).toHaveAttribute('role', 'region')
  117 |         await expect(wrapper).toHaveAttribute('aria-label', /.+/)
  118 |         await wrapper.focus()
  119 |         await expect(wrapper).toBeFocused()
  120 |         const before = await wrapper.evaluate(e => e.scrollLeft)
  121 |         await wrapper.press('ArrowRight')
  122 |         const state = await wrapper.evaluate(e => ({ left: e.scrollLeft, width: e.clientWidth, scrollWidth: e.scrollWidth,
  123 |           outline: getComputedStyle(e).outlineStyle }))
  124 |         expect(state.outline).not.toBe('none')
  125 |         if (state.scrollWidth > state.width + 1) await expect.poll(() => wrapper.evaluate(e => e.scrollLeft)).toBeGreaterThan(before)
  126 |       }
  127 |       records.push({ width, id, expanded, regions: await wrappers.count(), violations })
  128 |       await writeFile(info.outputPath('expanded.json'), JSON.stringify(records, null, 2))
  129 |       await page.screenshot({ path: info.outputPath(`${id}-expanded-${width}.png`), fullPage: true, animations: 'disabled' })
  130 |       expect.soft(violations, `${id} expanded at ${width}`).toEqual([])
  131 |     }
  132 |     if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  133 |     const opener = page.getByRole('button', { name: 'Open help', exact: true })
  134 |     await opener.focus(); await opener.press('Enter')
  135 |     const dialog = page.getByRole('dialog')
  136 |     await expect(dialog).toBeVisible()
  137 |     await expect(dialog).toHaveAccessibleName(/.+/)
  138 |     for (let i = 0; i < 8; i++) {
  139 |       await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab')
  140 |       expect(await dialog.evaluate(d => d.contains(document.activeElement))).toBe(true)
  141 |     }
  142 |     await page.keyboard.press('Escape')
  143 |     await expect(dialog).not.toBeVisible()
  144 |     await expect(width <= 1024 ? page.locator('.nav-toggle') : opener).toBeFocused()
  145 |   }
  146 | })
  147 | 
```