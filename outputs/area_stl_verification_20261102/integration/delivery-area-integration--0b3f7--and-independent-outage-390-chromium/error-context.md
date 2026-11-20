# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: delivery-area-integration.spec.ts >> current area STL API/table accessibility and independent outage 390
- Location: e2e\delivery-area-integration.spec.ts:7:31

# Error details

```
Error: expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 39

- Array []
+ Array [
+   Object {
+     "id": "scrollable-region-focusable",
+     "nodes": Array [
+       Object {
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           ".delivery-area-review > .area-scroll",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           "details[open=\"\"]:nth-child(11) > .area-scroll",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           ".area-scroll:nth-child(6)",
+         ],
+       },
+       Object {
+         "summary": "Fix any of the following:
+   Element should have focusable content
+   Element should be focusable",
+         "target": Array [
+           ".area-scroll:nth-child(7)",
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
          - generic [ref=e96]: Sales Diagnostics
          - generic [ref=e97]: Revenue, growth, and margin trends
      - generic [ref=e98]:
        - generic [ref=e99]: Exclude Contracts · 2017–2026 · Approval pending
        - group [ref=e100]:
          - generic "Source details" [ref=e101]
      - generic [ref=e102]:
        - region [ref=e103]:
          - heading "Analysis filters" [level=2] [ref=e104]
          - generic [ref=e105]:
            - generic [ref=e106]:
              - generic [ref=e107]:
                - text: Financial scope
                - combobox "Financial scope" [ref=e108]:
                  - option "Exclude Contracts" [selected]
                  - option "Contracts Only"
                  - option "Include Contracts — unreconciled"
              - button "Refresh scope" [ref=e109] [cursor=pointer]
              - status [ref=e110]: Applies to financial totals. Product, area, quantity, diagnostic and model analyses remain itemized-only.
            - generic [ref=e111]:
              - generic [ref=e112]: Data range
              - combobox "Data range" [ref=e113]:
                - option "All available years" [selected]
                - option "Study · Jan 2017–Sep 2026"
            - generic [ref=e114]:
              - generic [ref=e115]: Date range
              - combobox "Date range" [ref=e116]:
                - option "Last 3 Months"
                - option "Last 6 Months"
                - option "Last 12 Months"
                - option "All recorded dates" [selected]
                - option "Custom Date Range"
            - generic [ref=e118]:
              - generic [ref=e119]: Chart comparison
              - combobox "Chart comparison" [ref=e120]:
                - option "No prior-year overlay" [selected]
                - option "Same dates last year"
            - generic [ref=e121]:
              - generic [ref=e122]: Chart interval
              - combobox "Chart interval" [ref=e123]:
                - option "Automatic · yearly" [selected]
                - option "Monthly"
                - option "Yearly"
          - status [ref=e124]: "1 Jan 2017 – 30 Sep 2026 · Yearly · Latest recorded month: 2026-09"
        - generic "Selected financial scope" [ref=e125]: "Financial scope: Exclude Contracts"
        - generic [ref=e127]:
          - region [ref=e128]:
            - paragraph [ref=e129]: Observed and derived financial analysis
            - heading "Where did recorded sales change?" [level=2] [ref=e130]
            - paragraph [ref=e131]: Use the seven output tabs below. Disease & weather and Territory baseline state their own historical controls.
            - generic [ref=e132]:
              - generic [ref=e133]:
                - term [ref=e134]: Selected output
                - definition [ref=e135]: "Analysis filters: All Time · 2017–2026 YTD · Yearly · Money in Philippine pesos · Each review states its own filter scope."
              - generic [ref=e136]:
                - term [ref=e137]: Current finding
                - definition [ref=e138]: ₱638,015,351.53 recorded eligible sales · 107/117 recorded months. Missing observations stay unavailable.
            - group "Sales Diagnostic outputs" [ref=e139]:
              - button "Download displayed summary" [ref=e140] [cursor=pointer]
              - button "Territory financial CSV" [ref=e141] [cursor=pointer]
              - button "Territory comparison CSV" [ref=e142] [cursor=pointer]
              - button "Contribution CSV" [ref=e143] [cursor=pointer]
              - button "Daily sensitivity CSV" [ref=e144] [cursor=pointer]
              - button "Choose an analytical output" [ref=e145] [cursor=pointer]
            - paragraph [ref=e146]: The summary captures displayed text. Use each source-specific export for full values, identities and method details.
            - group [ref=e147]:
              - generic "How to interpret these outputs" [ref=e148] [cursor=pointer]
          - group [ref=e149]:
            - generic "How these metrics are calculated" [ref=e150] [cursor=pointer]
          - group [ref=e151]:
            - generic "About this sales view" [ref=e152]
          - generic [ref=e153]:
            - generic [ref=e154]:
              - generic [ref=e155]: Net Sales Revenue
              - generic [ref=e156]: ₱638,015,352
              - generic [ref=e157]: "Selected period: All Time · 2017–2026 YTD · Yearly"
            - generic [ref=e158]:
              - generic [ref=e159]: Gross Profit
              - generic [ref=e160]: ₱334,666,272
              - generic [ref=e161]: Before operating expenses
            - generic [ref=e162]:
              - generic [ref=e163]: Gross Margin %
              - generic [ref=e164]: 59.03%
              - generic [ref=e165]: Gross profit ÷ revenue from the same margin-eligible records
          - generic [ref=e166]:
            - tablist "Sales analytical outputs" [ref=e167]:
              - tab "Sales Trend" [ref=e168] [cursor=pointer]
              - tab "Growth" [ref=e169] [cursor=pointer]
              - tab "Quantities" [ref=e170] [cursor=pointer]
              - tab "Seasonality" [ref=e171] [cursor=pointer]
              - tab "Disease & weather" [ref=e172] [cursor=pointer]
              - tab "Change investigation" [ref=e173] [cursor=pointer]
              - tab "Territory baseline" [selected] [ref=e174] [cursor=pointer]
            - paragraph [ref=e175]: "Analysis filters: All Time · 2017–2026 YTD · Yearly · Money in Philippine pesos · Each review states its own filter scope."
            - text: ▸
            - tabpanel "Territory baseline" [ref=e176]:
              - region "Delivery area sales comparison" [ref=e177]:
                - heading "Delivery area sales" [level=2] [ref=e178]
                - paragraph [ref=e179]: Recorded itemized deliveries · PHP · All buyers · Contracts excluded. These controls are independent of Analysis filters. Financial publication remains unapproved; PHP sales are not medicine-unit demand.
                - generic [ref=e180]:
                  - generic [ref=e181]:
                    - text: Delivery area
                    - combobox "Delivery area" [ref=e182]:
                      - option "QUEZON" [selected]
                      - option "BATANGAS"
                      - option "CAVITE"
                      - option "LOWER CAVITE"
                      - option "LAGUNA"
                      - option "MARINDUQUE"
                      - option "ALBAY"
                      - option "CAM NORTE"
                      - option "CAM SUR"
                      - option "Cavite province (Cavite + Lower Cavite)"
                  - generic [ref=e183]:
                    - text: Compare with
                    - combobox "Compare with" [ref=e184]:
                      - option "QUEZON"
                      - option "BATANGAS" [selected]
                      - option "CAVITE"
                      - option "LOWER CAVITE"
                      - option "LAGUNA"
                      - option "MARINDUQUE"
                      - option "ALBAY"
                      - option "CAM NORTE"
                      - option "CAM SUR"
                      - option "Cavite province (Cavite + Lower Cavite)"
                  - generic [ref=e185]:
                    - text: Year
                    - combobox "Year" [ref=e186]:
                      - option "Historical common observed periods"
                      - option "2017"
                      - option "2018"
                      - option "2019"
                      - option "2020"
                      - option "2021"
                      - option "2022"
                      - option "2023"
                      - option "2024"
                      - option "2025"
                      - option "2026" [selected]
                  - generic [ref=e187]:
                    - text: Base year
                    - combobox "Base year" [ref=e188]:
                      - option "2017"
                      - option "2018"
                      - option "2019"
                      - option "2020"
                      - option "2021"
                      - option "2022"
                      - option "2023"
                      - option "2024"
                      - option "2025" [selected]
                      - option "2026"
                  - generic [ref=e189]:
                    - text: Through month
                    - combobox "Through month" [ref=e190]:
                      - option "01"
                      - option "02"
                      - option "03"
                      - option "04"
                      - option "05"
                      - option "06"
                      - option "07"
                      - option "08"
                      - option "09" [selected]
                      - option "10"
                      - option "11"
                      - option "12"
                  - button "Reload areas" [ref=e191]
                  - button "Export area monthly CSV" [ref=e192]
                - status [ref=e193]: 9 common observed months; 9 common matched YoY months. Missing observations are unavailable, not zero.
                - paragraph [ref=e194]: "KPI/table basis: 9 common observed months within 2026-01 – 2026-09; 0 excluded months. YoY 2025 → 2026: 9 common matched months; 0 excluded. Chart shows each area's actual observations; KPI totals use only common months. No unequal lifetime ranking."
                - group [ref=e195]:
                  - generic "Exact comparison months and exclusions" [ref=e196]
                  - paragraph [ref=e197]: "Common months: 2026-01, 2026-02, 2026-03, 2026-04, 2026-05, 2026-06, 2026-07, 2026-08, 2026-09. Excluded months: none. Matched YoY months: 2026-01, 2026-02, 2026-03, 2026-04, 2026-05, 2026-06, 2026-07, 2026-08, 2026-09; excluded YoY months: none."
                - generic [ref=e198]:
                  - article [ref=e199]:
                    - heading "QUEZON" [level=3] [ref=e200]
                    - generic [ref=e201]:
                      - term [ref=e202]: Common-period net sales
                      - definition [ref=e203]: ₱4,176,874.21
                      - term [ref=e204]: Supported gross profit
                      - definition [ref=e205]: ₱2,179,143.97
                      - term [ref=e206]: Paired gross margin
                      - definition [ref=e207]: 61.04%
                      - term [ref=e208]: Cost-supported records
                      - definition [ref=e209]: 554/583 (95.03%)
                      - term [ref=e210]: Net-eligible records
                      - definition [ref=e211]: 583/583
                  - article [ref=e212]:
                    - heading "BATANGAS" [level=3] [ref=e213]
                    - generic [ref=e214]:
                      - term [ref=e215]: Common-period net sales
                      - definition [ref=e216]: ₱1,602,265.30
                      - term [ref=e217]: Supported gross profit
                      - definition [ref=e218]: ₱1,107,183.76
                      - term [ref=e219]: Paired gross margin
                      - definition [ref=e220]: 69.10%
                      - term [ref=e221]: Cost-supported records
                      - definition [ref=e222]: 259/259 (100.00%)
                      - term [ref=e223]: Net-eligible records
                      - definition [ref=e224]: 259/259
                - img "Delivery area monthly recorded net sales in PHP; gaps are unavailable" [ref=e226]
                - table "Common-period delivery area comparison" [ref=e228]:
                  - rowgroup [ref=e229]:
                    - row [ref=e230]:
                      - columnheader "Area" [ref=e231]
                      - columnheader "First / latest eligible" [ref=e232]
                      - columnheader "Observed history months" [ref=e233]
                      - columnheader "Selected observed / calendar" [ref=e234]
                      - columnheader "Common net sales" [ref=e235]
                      - columnheader "Paired margin" [ref=e236]
                      - columnheader "Base matched net" [ref=e237]
                      - columnheader "Target matched net" [ref=e238]
                      - columnheader "YoY change" [ref=e239]
                      - columnheader "YoY %" [ref=e240]
                  - rowgroup [ref=e241]:
                    - row [ref=e242]:
                      - cell "QUEZON" [ref=e243]
                      - cell "2017-01 / 2026-09" [ref=e244]
                      - cell "103" [ref=e245]
                      - cell "9/9" [ref=e246]
                      - cell "₱4,176,874.21" [ref=e247]
                      - cell "61.04%" [ref=e248]
                      - cell "₱2,869,780.21" [ref=e249]
                      - cell "₱4,176,874.21" [ref=e250]
                      - cell "₱1,307,094.00" [ref=e251]
                      - cell "45.55%" [ref=e252]
                    - row [ref=e253]:
                      - cell "BATANGAS" [ref=e254]
                      - cell "2017-01 / 2026-09" [ref=e255]
                      - cell "104" [ref=e256]
                      - cell "9/9" [ref=e257]
                      - cell "₱1,602,265.30" [ref=e258]
                      - cell "69.10%" [ref=e259]
                      - cell "₱2,784,651.01" [ref=e260]
                      - cell "₱1,602,265.30" [ref=e261]
                      - cell "₱-1,182,385.71" [ref=e262]
                      - cell "-42.46%" [ref=e263]
                - group [ref=e264]:
                  - generic "Monthly observations and coverage" [ref=e265]
                  - table "Delivery area monthly observations" [ref=e267]:
                    - rowgroup [ref=e268]:
                      - row [ref=e269]:
                        - columnheader "Area" [ref=e270]
                        - columnheader "Month" [ref=e271]
                        - columnheader "Status" [ref=e272]
                        - columnheader "Common KPI month" [ref=e273]
                        - columnheader "Records" [ref=e274]
                        - columnheader "Net sales" [ref=e275]
                        - columnheader "Supported gross profit" [ref=e276]
                        - columnheader "Paired revenue" [ref=e277]
                    - rowgroup [ref=e278]:
                      - row [ref=e279]:
                        - cell "QUEZON" [ref=e280]
                        - cell "2026-01" [ref=e281]
                        - cell "observed" [ref=e282]
                        - cell "Yes" [ref=e283]
                        - cell "57" [ref=e284]
                        - cell "₱442,097.75" [ref=e285]
                        - cell "₱284,532.99" [ref=e286]
                        - cell "₱442,097.75" [ref=e287]
                      - row [ref=e288]:
                        - cell "QUEZON" [ref=e289]
                        - cell "2026-02" [ref=e290]
                        - cell "observed" [ref=e291]
                        - cell "Yes" [ref=e292]
                        - cell "32" [ref=e293]
                        - cell "₱288,172.40" [ref=e294]
                        - cell "₱177,905.98" [ref=e295]
                        - cell "₱288,172.40" [ref=e296]
                      - row [ref=e297]:
                        - cell "QUEZON" [ref=e298]
                        - cell "2026-03" [ref=e299]
                        - cell "observed" [ref=e300]
                        - cell "Yes" [ref=e301]
                        - cell "56" [ref=e302]
                        - cell "₱291,139.30" [ref=e303]
                        - cell "₱180,242.00" [ref=e304]
                        - cell "₱291,139.30" [ref=e305]
                      - row [ref=e306]:
                        - cell "QUEZON" [ref=e307]
                        - cell "2026-04" [ref=e308]
                        - cell "observed" [ref=e309]
                        - cell "Yes" [ref=e310]
                        - cell "33" [ref=e311]
                        - cell "₱180,590.70" [ref=e312]
                        - cell "₱113,781.20" [ref=e313]
                        - cell "₱180,590.70" [ref=e314]
                      - row [ref=e315]:
                        - cell "QUEZON" [ref=e316]
                        - cell "2026-05" [ref=e317]
                        - cell "observed" [ref=e318]
                        - cell "Yes" [ref=e319]
                        - cell "41" [ref=e320]
                        - cell "₱248,519.75" [ref=e321]
                        - cell "₱152,718.57" [ref=e322]
                        - cell "₱248,519.75" [ref=e323]
                      - row [ref=e324]:
                        - cell "QUEZON" [ref=e325]
                        - cell "2026-06" [ref=e326]
                        - cell "observed" [ref=e327]
                        - cell "Yes" [ref=e328]
                        - cell "224" [ref=e329]
                        - cell "₱1,930,021.72" [ref=e330]
                        - cell "₱854,356.46" [ref=e331]
                        - cell "₱1,323,025.00" [ref=e332]
                      - row [ref=e333]:
                        - cell "QUEZON" [ref=e334]
                        - cell "2026-07" [ref=e335]
                        - cell "observed" [ref=e336]
                        - cell "Yes" [ref=e337]
                        - cell "42" [ref=e338]
                        - cell "₱305,399.70" [ref=e339]
                        - cell "₱163,778.38" [ref=e340]
                        - cell "₱305,399.70" [ref=e341]
                      - row [ref=e342]:
                        - cell "QUEZON" [ref=e343]
                        - cell "2026-08" [ref=e344]
                        - cell "observed" [ref=e345]
                        - cell "Yes" [ref=e346]
                        - cell "50" [ref=e347]
                        - cell "₱278,629.80" [ref=e348]
                        - cell "₱124,925.92" [ref=e349]
                        - cell "₱278,629.80" [ref=e350]
                      - row [ref=e351]:
                        - cell "QUEZON" [ref=e352]
                        - cell "2026-09" [ref=e353]
                        - cell "observed" [ref=e354]
                        - cell "Yes" [ref=e355]
                        - cell "48" [ref=e356]
                        - cell "₱212,303.09" [ref=e357]
                        - cell "₱126,902.47" [ref=e358]
                        - cell "₱212,303.09" [ref=e359]
                      - row [ref=e360]:
                        - cell "BATANGAS" [ref=e361]
                        - cell "2026-01" [ref=e362]
                        - cell "observed" [ref=e363]
                        - cell "Yes" [ref=e364]
                        - cell "43" [ref=e365]
                        - cell "₱300,294.00" [ref=e366]
                        - cell "₱202,618.74" [ref=e367]
                        - cell "₱300,294.00" [ref=e368]
                      - row [ref=e369]:
                        - cell "BATANGAS" [ref=e370]
                        - cell "2026-02" [ref=e371]
                        - cell "observed" [ref=e372]
                        - cell "Yes" [ref=e373]
                        - cell "43" [ref=e374]
                        - cell "₱215,729.00" [ref=e375]
                        - cell "₱149,201.08" [ref=e376]
                        - cell "₱215,729.00" [ref=e377]
                      - row [ref=e378]:
                        - cell "BATANGAS" [ref=e379]
                        - cell "2026-03" [ref=e380]
                        - cell "observed" [ref=e381]
                        - cell "Yes" [ref=e382]
                        - cell "22" [ref=e383]
                        - cell "₱164,026.00" [ref=e384]
                        - cell "₱118,919.00" [ref=e385]
                        - cell "₱164,026.00" [ref=e386]
                      - row [ref=e387]:
                        - cell "BATANGAS" [ref=e388]
                        - cell "2026-04" [ref=e389]
                        - cell "observed" [ref=e390]
                        - cell "Yes" [ref=e391]
                        - cell "25" [ref=e392]
                        - cell "₱167,168.50" [ref=e393]
                        - cell "₱114,534.66" [ref=e394]
                        - cell "₱167,168.50" [ref=e395]
                      - row [ref=e396]:
                        - cell "BATANGAS" [ref=e397]
                        - cell "2026-05" [ref=e398]
                        - cell "observed" [ref=e399]
                        - cell "Yes" [ref=e400]
                        - cell "32" [ref=e401]
                        - cell "₱214,566.00" [ref=e402]
                        - cell "₱151,083.00" [ref=e403]
                        - cell "₱214,566.00" [ref=e404]
                      - row [ref=e405]:
                        - cell "BATANGAS" [ref=e406]
                        - cell "2026-06" [ref=e407]
                        - cell "observed" [ref=e408]
                        - cell "Yes" [ref=e409]
                        - cell "16" [ref=e410]
                        - cell "₱89,488.00" [ref=e411]
                        - cell "₱62,406.38" [ref=e412]
                        - cell "₱89,488.00" [ref=e413]
                      - row [ref=e414]:
                        - cell "BATANGAS" [ref=e415]
                        - cell "2026-07" [ref=e416]
                        - cell "observed" [ref=e417]
                        - cell "Yes" [ref=e418]
                        - cell "31" [ref=e419]
                        - cell "₱164,905.00" [ref=e420]
                        - cell "₱110,814.30" [ref=e421]
                        - cell "₱164,905.00" [ref=e422]
                      - row [ref=e423]:
                        - cell "BATANGAS" [ref=e424]
                        - cell "2026-08" [ref=e425]
                        - cell "observed" [ref=e426]
                        - cell "Yes" [ref=e427]
                        - cell "22" [ref=e428]
                        - cell "₱139,251.00" [ref=e429]
                        - cell "₱94,354.80" [ref=e430]
                        - cell "₱139,251.00" [ref=e431]
                      - row [ref=e432]:
                        - cell "BATANGAS" [ref=e433]
                        - cell "2026-09" [ref=e434]
                        - cell "observed" [ref=e435]
                        - cell "Yes" [ref=e436]
                        - cell "25" [ref=e437]
                        - cell "₱146,837.80" [ref=e438]
                        - cell "₱103,251.80" [ref=e439]
                        - cell "₱146,837.80" [ref=e440]
                - group [ref=e441]:
                  - generic "Historical area STL · retrospective research" [ref=e442]
                  - paragraph [ref=e443]: Full-segment PHP decomposition uses later observations. It is not a forecast-time feature, medicine-unit demand or evidence of disease causation. Minimum 36 continuous observed months; no gap filling. Strengths use the full fitted window, independent of display year.
                  - button "Load area STL" [active] [ref=e444]
                  - button "Export selected area STL" [ref=e445]
                  - status [ref=e446]: 18 fitted components in selected display period. No components are substituted for unfitted areas/years. Warehouse candidate workspace.medshield_original_gold_20261026.area_stl_b048eddb4de40a23_candidate @ 0; artifact b048eddb4de40a23596b8b1392f33dc86ca8b89ce9171b5c7b72fdc04f1dba1f. Forecast/publication approval remains false.
                  - table "Full-window area STL strengths" [ref=e448]:
                    - rowgroup [ref=e449]:
                      - row [ref=e450]:
                        - columnheader "Area" [ref=e451]
                        - columnheader "Full fitted window" [ref=e452]
                        - columnheader "Months" [ref=e453]
                        - columnheader "Trend strength" [ref=e454]
                        - columnheader "Seasonal strength" [ref=e455]
                    - rowgroup [ref=e456]:
                      - row [ref=e457]:
                        - cell "QUEZON" [ref=e458]
                        - cell "2020-06 – 2026-09" [ref=e459]
                        - cell "76" [ref=e460]
                        - cell "0.0431" [ref=e461]
                        - cell "0.0000" [ref=e462]
                      - row [ref=e463]:
                        - cell "BATANGAS" [ref=e464]
                        - cell "2020-01 – 2026-09" [ref=e465]
                        - cell "81" [ref=e466]
                        - cell "0.6367" [ref=e467]
                        - cell "0.0737" [ref=e468]
                  - table "Selected area STL components" [ref=e470]:
                    - rowgroup [ref=e471]:
                      - row [ref=e472]:
                        - columnheader "Area" [ref=e473]
                        - columnheader "Month" [ref=e474]
                        - columnheader "Recorded net" [ref=e475]
                        - columnheader "Trend" [ref=e476]
                        - columnheader "Seasonal" [ref=e477]
                        - columnheader "Residual" [ref=e478]
                        - columnheader "Full fitted window" [ref=e479]
                    - rowgroup [ref=e480]:
                      - row [ref=e481]:
                        - cell "QUEZON" [ref=e482]
                        - cell "2026-01" [ref=e483]
                        - cell "₱442,097.75" [ref=e484]
                        - cell "₱294,528.71" [ref=e485]
                        - cell "₱161,437.70" [ref=e486]
                        - cell "₱-13,868.66" [ref=e487]
                        - cell "2020-06 – 2026-09" [ref=e488]
                      - row [ref=e489]:
                        - cell "QUEZON" [ref=e490]
                        - cell "2026-02" [ref=e491]
                        - cell "₱288,172.40" [ref=e492]
                        - cell "₱292,543.46" [ref=e493]
                        - cell "₱-47,864.10" [ref=e494]
                        - cell "₱43,493.05" [ref=e495]
                        - cell "2020-06 – 2026-09" [ref=e496]
                      - row [ref=e497]:
                        - cell "QUEZON" [ref=e498]
                        - cell "2026-03" [ref=e499]
                        - cell "₱291,139.30" [ref=e500]
                        - cell "₱290,595.24" [ref=e501]
                        - cell "₱-46,749.83" [ref=e502]
                        - cell "₱47,293.89" [ref=e503]
                        - cell "2020-06 – 2026-09" [ref=e504]
                      - row [ref=e505]:
                        - cell "QUEZON" [ref=e506]
                        - cell "2026-04" [ref=e507]
                        - cell "₱180,590.70" [ref=e508]
                        - cell "₱288,696.86" [ref=e509]
                        - cell "₱-100,678.97" [ref=e510]
                        - cell "₱-7,427.20" [ref=e511]
                        - cell "2020-06 – 2026-09" [ref=e512]
                      - row [ref=e513]:
                        - cell "QUEZON" [ref=e514]
                        - cell "2026-05" [ref=e515]
                        - cell "₱248,519.75" [ref=e516]
                        - cell "₱286,806.89" [ref=e517]
                        - cell "₱-12,007.41" [ref=e518]
                        - cell "₱-26,279.73" [ref=e519]
                        - cell "2020-06 – 2026-09" [ref=e520]
                      - row [ref=e521]:
                        - cell "QUEZON" [ref=e522]
                        - cell "2026-06" [ref=e523]
                        - cell "₱1,930,021.72" [ref=e524]
                        - cell "₱284,893.45" [ref=e525]
                        - cell "₱-169,501.17" [ref=e526]
                        - cell "₱1,814,629.44" [ref=e527]
                        - cell "2020-06 – 2026-09" [ref=e528]
                      - row [ref=e529]:
                        - cell "QUEZON" [ref=e530]
                        - cell "2026-07" [ref=e531]
                        - cell "₱305,399.70" [ref=e532]
                        - cell "₱282,945.41" [ref=e533]
                        - cell "₱-19,301.61" [ref=e534]
                        - cell "₱41,755.90" [ref=e535]
                        - cell "2020-06 – 2026-09" [ref=e536]
                      - row [ref=e537]:
                        - cell "QUEZON" [ref=e538]
                        - cell "2026-08" [ref=e539]
                        - cell "₱278,629.80" [ref=e540]
                        - cell "₱280,947.75" [ref=e541]
                        - cell "₱2,108.21" [ref=e542]
                        - cell "₱-4,426.16" [ref=e543]
                        - cell "2020-06 – 2026-09" [ref=e544]
                      - row [ref=e545]:
                        - cell "QUEZON" [ref=e546]
                        - cell "2026-09" [ref=e547]
                        - cell "₱212,303.09" [ref=e548]
                        - cell "₱278,860.42" [ref=e549]
                        - cell "₱-32,736.18" [ref=e550]
                        - cell "₱-33,821.16" [ref=e551]
                        - cell "2020-06 – 2026-09" [ref=e552]
                      - row [ref=e553]:
                        - cell "BATANGAS" [ref=e554]
                        - cell "2026-01" [ref=e555]
                        - cell "₱300,294.00" [ref=e556]
                        - cell "₱217,844.59" [ref=e557]
                        - cell "₱75,665.60" [ref=e558]
                        - cell "₱6,783.81" [ref=e559]
                        - cell "2020-01 – 2026-09" [ref=e560]
                      - row [ref=e561]:
                        - cell "BATANGAS" [ref=e562]
                        - cell "2026-02" [ref=e563]
                        - cell "₱215,729.00" [ref=e564]
                        - cell "₱208,364.71" [ref=e565]
                        - cell "₱21,349.90" [ref=e566]
                        - cell "₱-13,985.60" [ref=e567]
                        - cell "2020-01 – 2026-09" [ref=e568]
                      - row [ref=e569]:
                        - cell "BATANGAS" [ref=e570]
                        - cell "2026-03" [ref=e571]
                        - cell "₱164,026.00" [ref=e572]
                        - cell "₱198,686.57" [ref=e573]
                        - cell "₱-17,270.74" [ref=e574]
                        - cell "₱-17,389.83" [ref=e575]
                        - cell "2020-01 – 2026-09" [ref=e576]
                      - row [ref=e577]:
                        - cell "BATANGAS" [ref=e578]
                        - cell "2026-04" [ref=e579]
                        - cell "₱167,168.50" [ref=e580]
                        - cell "₱188,865.21" [ref=e581]
                        - cell "₱19,173.41" [ref=e582]
                        - cell "₱-40,870.12" [ref=e583]
                        - cell "2020-01 – 2026-09" [ref=e584]
                      - row [ref=e585]:
                        - cell "BATANGAS" [ref=e586]
                        - cell "2026-05" [ref=e587]
                        - cell "₱214,566.00" [ref=e588]
                        - cell "₱178,959.38" [ref=e589]
                        - cell "₱10,282.46" [ref=e590]
                        - cell "₱25,324.16" [ref=e591]
                        - cell "2020-01 – 2026-09" [ref=e592]
                      - row [ref=e593]:
                        - cell "BATANGAS" [ref=e594]
                        - cell "2026-06" [ref=e595]
                        - cell "₱89,488.00" [ref=e596]
                        - cell "₱169,027.38" [ref=e597]
                        - cell "₱-97,636.32" [ref=e598]
                        - cell "₱18,096.94" [ref=e599]
                        - cell "2020-01 – 2026-09" [ref=e600]
                      - row [ref=e601]:
                        - cell "BATANGAS" [ref=e602]
                        - cell "2026-07" [ref=e603]
                        - cell "₱164,905.00" [ref=e604]
                        - cell "₱159,097.57" [ref=e605]
                        - cell "₱-19,250.71" [ref=e606]
                        - cell "₱25,058.14" [ref=e607]
                        - cell "2020-01 – 2026-09" [ref=e608]
                      - row [ref=e609]:
                        - cell "BATANGAS" [ref=e610]
                        - cell "2026-08" [ref=e611]
                        - cell "₱139,251.00" [ref=e612]
                        - cell "₱149,171.30" [ref=e613]
                        - cell "₱21,138.80" [ref=e614]
                        - cell "₱-31,059.10" [ref=e615]
                        - cell "2020-01 – 2026-09" [ref=e616]
                      - row [ref=e617]:
                        - cell "BATANGAS" [ref=e618]
                        - cell "2026-09" [ref=e619]
                        - cell "₱146,837.80" [ref=e620]
                        - cell "₱139,233.95" [ref=e621]
                        - cell "₱5,057.23" [ref=e622]
                        - cell "₱2,546.63" [ref=e623]
                        - cell "2020-01 – 2026-09" [ref=e624]
                - group [ref=e625]:
                  - generic "Source and excluded labels" [ref=e626]
                  - paragraph [ref=e627]: "{\"dataset_id\":\"e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10\",\"fact_table\":\"workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates\",\"fact_version\":0,\"policy_version\":\"original_source_layers_v1_candidate_only\",\"receipt_sha256\":\"d69414d3bb72c706bba30f24489074e4677f403277e18c64bb8d2e643b0012dd\",\"mapping_sha256\":\"4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4\",\"mapping_table\":\"workspace.medshield_original_gold_20261026.regional_4c5f44013464395e_candidate\",\"current_monthly_sha256\":\"3c3732944ea115a3e12465bd48ee1d0322a503beb7c44e60a64e85b54cff586c\",\"calendar_start\":\"2017-01\",\"calendar_end\":\"2026-09\",\"source_months\":107} · Paired margin = supported gross profit / its paired eligible revenue; gross profit is before operating expenses. Candidate only; source completeness unknown."
                  - paragraph [ref=e628]: "Separate unallocated source categories (not delivery areas): ADMIN, BICOL, EAST, EASTERN, EQUIPMENT, GOVERNMENT, HOSPITAL, LOSSES, MINDORO, PERSONAL, PHARMA, SUPPLIES, SUPPLIES AND EQUIPMENT. No inferred Bicol/Mindoro/East territory assignment. Cavite province is a replacement rollup, never added to constituent totals."
              - group [ref=e629]:
                - generic "Optional regional summary and historical regional experiments" [ref=e630]
                - option "CALABARZON" [selected]
                - option "MIMAROPA"
                - option "Bicol"
                - option "Unallocated labels"
                - option "All recorded itemized sales"
                - option "Full observed history"
                - option "2017"
                - option "2018"
                - option "2019"
                - option "2020"
                - option "2021"
                - option "2022"
                - option "2023"
                - option "2024"
                - option "2025"
                - option "2026" [selected]
              - group [ref=e632]:
                - generic "Company and recorded-area detail" [ref=e633] [cursor=pointer]
                - option "Company · all recorded areas" [selected]
                - option "ADMIN"
                - option "ALBAY"
                - option "BATANGAS"
                - option "BICOL"
                - option "CAM NORTE"
                - option "CAM SUR"
                - option "CAVITE"
                - option "EAST"
                - option "EASTERN"
                - option "EQUIPMENT"
                - option "GOVERNMENT"
                - option "HOSPITAL"
                - option "LAGUNA"
                - option "LOSSES"
                - option "LOWER CAVITE"
                - option "MARINDUQUE"
                - option "MINDORO"
                - option "PERSONAL"
                - option "PHARMA"
                - option "QUEZON"
                - option "SUPPLIES"
                - option "SUPPLIES AND EQUIPMENT"
                - option "All available history" [selected]
                - option "2017"
                - option "2018"
                - option "2019"
                - option "2020"
                - option "2021"
                - option "2022"
                - option "2023"
                - option "2024"
                - option "2025"
                - option "2026"
                - option "2020-01-01–2026-09-30" [selected]
              - region "Regional decision board" [ref=e634]:
                - heading "Regional decision board" [level=2] [ref=e635]
                - paragraph [ref=e636]: Three confirmed delivery regions · Recorded itemized sales · Contracts excluded · All buyers. Analysis filters do not apply here.
                - paragraph [ref=e637]: Product sales priorities rank positive signed net sales over matched regional months. Names remain separate source labels; this is not clinical urgency or stock need. Missing product periods remain unavailable, not zero demand.
                - paragraph [ref=e638]:
                  - strong [ref=e639]: Official live bulletin unavailable.
                  - text: No verified official alert feed is connected. Historical observations and provider proxies do not supply an official warning.
                - generic [ref=e640]:
                  - button "Load regional decision board" [ref=e641] [cursor=pointer]
                  - button "Export decision board" [ref=e642] [cursor=pointer]
                - status [ref=e643]: 18 region/domain reviews loaded. Unavailable means the required input or eligible comparison is absent, or validation failed; no substitute values were used.
                - paragraph [ref=e644]: Dataset e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10 · policy original_source_layers_v1_candidate_only · Gold Delta 0.
                - generic "Regional decision review table; scroll for source columns" [ref=e645]:
                  - table "Regional domain status, findings and source" [ref=e646]:
                    - rowgroup [ref=e647]:
                      - row [ref=e648]:
                        - columnheader "Region" [ref=e649]
                        - columnheader "Review domain" [ref=e650]
                        - columnheader "Status" [ref=e651]
                        - columnheader "Period" [ref=e652]
                        - columnheader "Findings" [ref=e653]
                        - columnheader "Evidence" [ref=e654]
                        - columnheader "Reason" [ref=e655]
                        - columnheader "Next check" [ref=e656]
                        - columnheader "Population" [ref=e657]
                        - columnheader "Dataset" [ref=e658]
                        - columnheader "Policy" [ref=e659]
                        - columnheader "Mapping SHA-256" [ref=e660]
                        - columnheader "Official bulletin" [ref=e661]
                        - columnheader "Board contract" [ref=e662]
                        - columnheader "Product priority policy" [ref=e663]
                        - columnheader "Product priority query SHA-256" [ref=e664]
                        - columnheader "Product priority aggregate SHA-256" [ref=e665]
                    - rowgroup [ref=e666]:
                      - row [ref=e667]:
                        - cell "CALABARZON" [ref=e668]
                        - cell "Matched sales and historical seasonality" [ref=e669]
                        - cell "available" [ref=e670]
                        - cell "2025 vs 2026; common months 01, 02, 03, 04, 05, 06, 07, 08, 09" [ref=e671]
                        - 'cell "2025 matched net PHP 5654431.220000; 2026 matched net PHP 5779139.510000; YoY 2.205497%; paired target margin 63.538999%. STL 2020-01–2026-09 (81 months): trend strength 0.033754, seasonal strength 0.083410." [ref=e672]'
                        - cell "Derived" [ref=e673]
                        - cell "Full-segment STL is retrospective, not an origin-safe forecast feature." [ref=e674]
                        - cell "Review Territory baseline and retained monthly coverage; source completeness remains unknown." [ref=e675]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e676]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e677]
                        - cell "original_source_layers_v1_candidate_only" [ref=e678]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e679]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e680]
                        - cell "regional_decision_board_v2" [ref=e681]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e682]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e683]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e684]
                      - row [ref=e685]:
                        - cell "CALABARZON" [ref=e686]
                        - cell "Recorded product sales priorities" [ref=e687]
                        - cell "available" [ref=e688]
                        - cell "2025 vs 2026; common months 01, 02, 03, 04, 05, 06, 07, 08, 09" [ref=e689]
                        - 'cell "1. KZIDINE 35MG: target PHP 220310.000000; prior 350790.000000; change -130480.000000; eligible records 19/22; observed target/prior months 5/9. 2. SPEEDA: target PHP 205000.000000; prior unavailable; change unavailable; eligible records 1/0; observed target/prior months 1/0. 3. KZIDINE: target PHP 186145.000000; prior unavailable; change unavailable; eligible records 15/0; observed target/prior months 5/0. 4. ENHAMOX 500MG/125MG: target PHP 181320.000000; prior 299280.000000; change -117960.000000; eligible records 17/29; observed target/prior months 3/8. 5. RETA: target PHP 180030.000000; prior unavailable; change unavailable; eligible records 8/0; observed target/prior months 1/0." [ref=e690]'
                        - cell "Derived" [ref=e691]
                        - 'cell "Signed current product totals reconcile to regional net. Positive product net PHP 5779139.510000; nonpositive product net PHP 0.000000. Unreviewed-export records in matched target/prior windows: 842/0. Source labels are not verified medicine identities, units, clinical urgency or inventory needs. Missing product periods are not zero demand." [ref=e692]'
                        - 'cell "Sales/source owner: inspect recorded labels, cost support and comparable history; verify unit, stock and supplier facts before considering purchase." [ref=e693]'
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e694]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e695]
                        - cell "original_source_layers_v1_candidate_only" [ref=e696]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e697]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e698]
                        - cell "regional_decision_board_v2" [ref=e699]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e700]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e701]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e702]
                      - row [ref=e703]:
                        - cell "CALABARZON" [ref=e704]
                        - cell "Regional unit forecast" [ref=e705]
                        - cell "unavailable" [ref=e706]
                        - cell "No accepted input for 2026 review" [ref=e707]
                        - cell "Unavailable" [ref=e708]
                        - cell "Derived" [ref=e709]
                        - cell "No accepted regional presentation-scoped unit forecast is connected; company PHP and channel pilots cannot supply it." [ref=e710]
                        - cell "Model owner binds reviewed region, presentation, origin and lead-specific release." [ref=e711]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e712]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e713]
                        - cell "original_source_layers_v1_candidate_only" [ref=e714]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e715]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e716]
                        - cell "regional_decision_board_v2" [ref=e717]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e718]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e719]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e720]
                      - row [ref=e721]:
                        - cell "CALABARZON" [ref=e722]
                        - cell "Historical external signal" [ref=e723]
                        - cell "unavailable" [ref=e724]
                        - cell "No accepted input for 2026 review" [ref=e725]
                        - cell "Unavailable" [ref=e726]
                        - cell "Derived" [ref=e727]
                        - cell "No reviewed regional therapeutic/provider signal contract is connected. Weather proxies are not official alerts." [ref=e728]
                        - cell "Analyst verifies D3/provider/as-of joins and historical event evidence." [ref=e729]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e730]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e731]
                        - cell "original_source_layers_v1_candidate_only" [ref=e732]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e733]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e734]
                        - cell "regional_decision_board_v2" [ref=e735]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e736]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e737]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e738]
                      - row [ref=e739]:
                        - cell "CALABARZON" [ref=e740]
                        - cell "Entered planning scenario" [ref=e741]
                        - cell "unavailable" [ref=e742]
                        - cell "No accepted input for 2026 review" [ref=e743]
                        - cell "Unavailable" [ref=e744]
                        - cell "Derived" [ref=e745]
                        - cell "No complete user-entered scenario is supplied to this review. Sales or research outputs never populate blank operating inputs." [ref=e746]
                        - cell "Open Prescriptive Planning and explicitly enter demand, stock, costs, lead time and expiry assumptions." [ref=e747]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e748]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e749]
                        - cell "original_source_layers_v1_candidate_only" [ref=e750]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e751]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e752]
                        - cell "regional_decision_board_v2" [ref=e753]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e754]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e755]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e756]
                      - row [ref=e757]:
                        - cell "CALABARZON" [ref=e758]
                        - cell "Account recommendations" [ref=e759]
                        - cell "unavailable" [ref=e760]
                        - cell "No accepted input for 2026 review" [ref=e761]
                        - cell "Unavailable" [ref=e762]
                        - cell "Derived" [ref=e763]
                        - cell "No reviewed D2 account linkage and source-compatible recommendation contract is connected." [ref=e764]
                        - cell "Source owner verifies account linkage; analyst evaluates recommendations before any integration." [ref=e765]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e766]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e767]
                        - cell "original_source_layers_v1_candidate_only" [ref=e768]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e769]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e770]
                        - cell "regional_decision_board_v2" [ref=e771]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e772]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e773]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e774]
                      - row [ref=e775]:
                        - cell "MIMAROPA" [ref=e776]
                        - cell "Matched sales and historical seasonality" [ref=e777]
                        - cell "unavailable" [ref=e778]
                        - cell "2025 vs 2026; common months none" [ref=e779]
                        - 'cell "Matched-year finances unavailable: no common eligible regional months. STL unavailable: no qualifying retained contiguous fitted segment." [ref=e780]'
                        - cell "Derived" [ref=e781]
                        - cell "Missing regional observations remain unavailable, never zero. Insufficient qualifying contiguous history for retained STL. Full-segment STL is retrospective, not an origin-safe forecast feature." [ref=e782]
                        - cell "Review Territory baseline and retained monthly coverage; source completeness remains unknown." [ref=e783]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e784]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e785]
                        - cell "original_source_layers_v1_candidate_only" [ref=e786]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e787]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e788]
                        - cell "regional_decision_board_v2" [ref=e789]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e790]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e791]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e792]
                      - row [ref=e793]:
                        - cell "MIMAROPA" [ref=e794]
                        - cell "Recorded product sales priorities" [ref=e795]
                        - cell "unavailable" [ref=e796]
                        - cell "2025 vs 2026; common months none" [ref=e797]
                        - 'cell "Unavailable: no matched regional months with positive product net sales." [ref=e798]'
                        - cell "Derived" [ref=e799]
                        - 'cell "Signed current product totals reconcile to regional net. Positive product net PHP unavailable; nonpositive product net PHP unavailable. Unreviewed-export records in matched target/prior windows: unavailable/unavailable. Source labels are not verified medicine identities, units, clinical urgency or inventory needs. Missing product periods are not zero demand." [ref=e800]'
                        - 'cell "Sales/source owner: inspect recorded labels, cost support and comparable history; verify unit, stock and supplier facts before considering purchase." [ref=e801]'
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e802]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e803]
                        - cell "original_source_layers_v1_candidate_only" [ref=e804]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e805]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e806]
                        - cell "regional_decision_board_v2" [ref=e807]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e808]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e809]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e810]
                      - row [ref=e811]:
                        - cell "MIMAROPA" [ref=e812]
                        - cell "Regional unit forecast" [ref=e813]
                        - cell "unavailable" [ref=e814]
                        - cell "No accepted input for 2026 review" [ref=e815]
                        - cell "Unavailable" [ref=e816]
                        - cell "Derived" [ref=e817]
                        - cell "No accepted regional presentation-scoped unit forecast is connected; company PHP and channel pilots cannot supply it." [ref=e818]
                        - cell "Model owner binds reviewed region, presentation, origin and lead-specific release." [ref=e819]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e820]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e821]
                        - cell "original_source_layers_v1_candidate_only" [ref=e822]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e823]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e824]
                        - cell "regional_decision_board_v2" [ref=e825]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e826]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e827]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e828]
                      - row [ref=e829]:
                        - cell "MIMAROPA" [ref=e830]
                        - cell "Historical external signal" [ref=e831]
                        - cell "unavailable" [ref=e832]
                        - cell "No accepted input for 2026 review" [ref=e833]
                        - cell "Unavailable" [ref=e834]
                        - cell "Derived" [ref=e835]
                        - cell "No reviewed regional therapeutic/provider signal contract is connected. Weather proxies are not official alerts." [ref=e836]
                        - cell "Analyst verifies D3/provider/as-of joins and historical event evidence." [ref=e837]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e838]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e839]
                        - cell "original_source_layers_v1_candidate_only" [ref=e840]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e841]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e842]
                        - cell "regional_decision_board_v2" [ref=e843]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e844]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e845]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e846]
                      - row [ref=e847]:
                        - cell "MIMAROPA" [ref=e848]
                        - cell "Entered planning scenario" [ref=e849]
                        - cell "unavailable" [ref=e850]
                        - cell "No accepted input for 2026 review" [ref=e851]
                        - cell "Unavailable" [ref=e852]
                        - cell "Derived" [ref=e853]
                        - cell "No complete user-entered scenario is supplied to this review. Sales or research outputs never populate blank operating inputs." [ref=e854]
                        - cell "Open Prescriptive Planning and explicitly enter demand, stock, costs, lead time and expiry assumptions." [ref=e855]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e856]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e857]
                        - cell "original_source_layers_v1_candidate_only" [ref=e858]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e859]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e860]
                        - cell "regional_decision_board_v2" [ref=e861]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e862]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e863]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e864]
                      - row [ref=e865]:
                        - cell "MIMAROPA" [ref=e866]
                        - cell "Account recommendations" [ref=e867]
                        - cell "unavailable" [ref=e868]
                        - cell "No accepted input for 2026 review" [ref=e869]
                        - cell "Unavailable" [ref=e870]
                        - cell "Derived" [ref=e871]
                        - cell "No reviewed D2 account linkage and source-compatible recommendation contract is connected." [ref=e872]
                        - cell "Source owner verifies account linkage; analyst evaluates recommendations before any integration." [ref=e873]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e874]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e875]
                        - cell "original_source_layers_v1_candidate_only" [ref=e876]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e877]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e878]
                        - cell "regional_decision_board_v2" [ref=e879]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e880]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e881]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e882]
                      - row [ref=e883]:
                        - cell "BICOL" [ref=e884]
                        - cell "Matched sales and historical seasonality" [ref=e885]
                        - cell "unavailable" [ref=e886]
                        - cell "2025 vs 2026; common months none" [ref=e887]
                        - 'cell "Matched-year finances unavailable: no common eligible regional months. STL unavailable: no qualifying retained contiguous fitted segment." [ref=e888]'
                        - cell "Derived" [ref=e889]
                        - cell "Missing regional observations remain unavailable, never zero. Insufficient qualifying contiguous history for retained STL. Full-segment STL is retrospective, not an origin-safe forecast feature." [ref=e890]
                        - cell "Review Territory baseline and retained monthly coverage; source completeness remains unknown." [ref=e891]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e892]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e893]
                        - cell "original_source_layers_v1_candidate_only" [ref=e894]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e895]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e896]
                        - cell "regional_decision_board_v2" [ref=e897]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e898]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e899]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e900]
                      - row [ref=e901]:
                        - cell "BICOL" [ref=e902]
                        - cell "Recorded product sales priorities" [ref=e903]
                        - cell "unavailable" [ref=e904]
                        - cell "2025 vs 2026; common months none" [ref=e905]
                        - 'cell "Unavailable: no matched regional months with positive product net sales." [ref=e906]'
                        - cell "Derived" [ref=e907]
                        - 'cell "Signed current product totals reconcile to regional net. Positive product net PHP unavailable; nonpositive product net PHP unavailable. Unreviewed-export records in matched target/prior windows: unavailable/unavailable. Source labels are not verified medicine identities, units, clinical urgency or inventory needs. Missing product periods are not zero demand." [ref=e908]'
                        - 'cell "Sales/source owner: inspect recorded labels, cost support and comparable history; verify unit, stock and supplier facts before considering purchase." [ref=e909]'
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e910]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e911]
                        - cell "original_source_layers_v1_candidate_only" [ref=e912]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e913]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e914]
                        - cell "regional_decision_board_v2" [ref=e915]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e916]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e917]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e918]
                      - row [ref=e919]:
                        - cell "BICOL" [ref=e920]
                        - cell "Regional unit forecast" [ref=e921]
                        - cell "unavailable" [ref=e922]
                        - cell "No accepted input for 2026 review" [ref=e923]
                        - cell "Unavailable" [ref=e924]
                        - cell "Derived" [ref=e925]
                        - cell "No accepted regional presentation-scoped unit forecast is connected; company PHP and channel pilots cannot supply it." [ref=e926]
                        - cell "Model owner binds reviewed region, presentation, origin and lead-specific release." [ref=e927]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e928]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e929]
                        - cell "original_source_layers_v1_candidate_only" [ref=e930]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e931]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e932]
                        - cell "regional_decision_board_v2" [ref=e933]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e934]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e935]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e936]
                      - row [ref=e937]:
                        - cell "BICOL" [ref=e938]
                        - cell "Historical external signal" [ref=e939]
                        - cell "unavailable" [ref=e940]
                        - cell "No accepted input for 2026 review" [ref=e941]
                        - cell "Unavailable" [ref=e942]
                        - cell "Derived" [ref=e943]
                        - cell "No reviewed regional therapeutic/provider signal contract is connected. Weather proxies are not official alerts." [ref=e944]
                        - cell "Analyst verifies D3/provider/as-of joins and historical event evidence." [ref=e945]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e946]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e947]
                        - cell "original_source_layers_v1_candidate_only" [ref=e948]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e949]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e950]
                        - cell "regional_decision_board_v2" [ref=e951]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e952]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e953]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e954]
                      - row [ref=e955]:
                        - cell "BICOL" [ref=e956]
                        - cell "Entered planning scenario" [ref=e957]
                        - cell "unavailable" [ref=e958]
                        - cell "No accepted input for 2026 review" [ref=e959]
                        - cell "Unavailable" [ref=e960]
                        - cell "Derived" [ref=e961]
                        - cell "No complete user-entered scenario is supplied to this review. Sales or research outputs never populate blank operating inputs." [ref=e962]
                        - cell "Open Prescriptive Planning and explicitly enter demand, stock, costs, lead time and expiry assumptions." [ref=e963]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e964]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e965]
                        - cell "original_source_layers_v1_candidate_only" [ref=e966]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e967]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e968]
                        - cell "regional_decision_board_v2" [ref=e969]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e970]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e971]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e972]
                      - row [ref=e973]:
                        - cell "BICOL" [ref=e974]
                        - cell "Account recommendations" [ref=e975]
                        - cell "unavailable" [ref=e976]
                        - cell "No accepted input for 2026 review" [ref=e977]
                        - cell "Unavailable" [ref=e978]
                        - cell "Derived" [ref=e979]
                        - cell "No reviewed D2 account linkage and source-compatible recommendation contract is connected." [ref=e980]
                        - cell "Source owner verifies account linkage; analyst evaluates recommendations before any integration." [ref=e981]
                        - cell "Recorded itemized deliveries; contracts excluded; all buyers; confirmed delivery labels only" [ref=e982]
                        - cell "e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10" [ref=e983]
                        - cell "original_source_layers_v1_candidate_only" [ref=e984]
                        - cell "4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4" [ref=e985]
                        - cell "OFFICIAL_LIVE_BULLETIN_UNAVAILABLE" [ref=e986]
                        - cell "regional_decision_board_v2" [ref=e987]
                        - cell "matched_regional_recorded_product_net_sales_v1" [ref=e988]
                        - cell "81174645e7887f968bf43bf3615f0450984c8d29180d417b0a39fcbff05f43c1" [ref=e989]
                        - cell "1c4fd7990e5a063a2536915f52f0c9d555faf9d9142f83e00fe6f81ec8d14942" [ref=e990]
                - paragraph [ref=e991]: Source-validated Gold financial/STL and reconciled recorded-product sales priorities are supported; optional detail failure remains unavailable. Region-specific matched months can differ; do not sum comparisons into a company result. Missing domain inputs remain unavailable; no company PHP, proxy, offline result or planning default is substituted. Research review is not publication, procurement execution or proof of operational benefit.
```

# Test source

```ts
  1  | import {test,expect} from '@playwright/test'
  2  | import {writeFile} from 'node:fs/promises'
  3  | import path from 'node:path'
  4  | import {signInToReadyDashboard} from './helpers/dashboard'
  5  | 
  6  | test.use({trace:'off',video:'off',screenshot:'off'})
  7  | for(const width of [1440,390])test(`current area STL API/table accessibility and independent outage ${width}`,async({page},info)=>{
  8  |   test.setTimeout(180000)
  9  |   await page.setViewportSize({width,height:1000})
  10 |   let stl:any
  11 |   page.on('response',async r=>{if(new URL(r.url()).pathname==='/api/sales/delivery-area-stl'&&r.status()===200)stl=await r.json()})
  12 |   await signInToReadyDashboard(page)
  13 |   if(width<=1024)await page.locator('.nav-toggle').click()
  14 |   await page.locator('[data-dashboard-page="revenue"]').click()
  15 |   await page.locator('[data-sales-output-tab="so1"]').click()
  16 |   await expect(page.locator('#deliveryAreaStatus')).toContainText('9 common observed months',{timeout:90000})
  17 |   const panel=page.locator('.delivery-area-review')
  18 |   await panel.locator('details').evaluateAll(nodes=>nodes.forEach(node=>(node as HTMLDetailsElement).open=true))
  19 |   await page.locator('#deliveryAreaStlLoad').click()
  20 |   await expect(page.locator('#deliveryAreaStl')).toContainText('18 fitted components',{timeout:90000})
  21 |   expect(stl.source.fact_version).toBe(0);expect(stl.candidate_version).toBe(0)
  22 |   const expected=stl.series.filter((s:any)=>['QUEZON','BATANGAS'].includes(s.area)).flatMap((s:any)=>s.components
  23 |     .filter((p:any)=>p.period>='2026-01'&&p.period<='2026-09').map((p:any)=>({...p,area:s.area})))
  24 |   const rows=await page.locator('#deliveryAreaStlPoints tbody tr').evaluateAll(nodes=>nodes.map(node=>Array.from(node.querySelectorAll('td'),cell=>cell.textContent||'')))
  25 |   expect(rows).toHaveLength(18)
  26 |   const money=(s:string)=>Number(s.replace(/[^\d.−-]/g,'').replace('−','-'))
  27 |   for(let i=0;i<rows.length;i++){
  28 |     const p=expected[i];expect(rows[i][0]).toBe(p.area);expect(rows[i][1]).toBe(p.period)
  29 |     for(const [cell,key] of [[2,'observed_net_sales_php'],[3,'trend_php'],[4,'seasonal_php'],[5,'residual_php']] as const)expect(money(rows[i][cell])).toBeCloseTo(Number(p[key]),2)
  30 |   }
  31 |   await panel.evaluate(element=>Promise.all(element.getAnimations({subtree:true}).filter(a=>a.effect?.getComputedTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>undefined))))
  32 |   await page.addScriptTag({path:path.resolve('node_modules/axe-core/axe.min.js')})
  33 |   const violations=await panel.evaluate(async element=>{
  34 |     const result=await (window as any).axe.run(element,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})
  35 |     return result.violations.map((v:any)=>({id:v.id,nodes:v.nodes.map((n:any)=>({target:n.target,summary:n.failureSummary}))}))
  36 |   })
  37 |   await writeFile(info.outputPath('area-integration.json'),JSON.stringify({width,artifact:stl.artifact_sha256,source:stl.source,component_rows:rows.length,api_table_parity:true,violations},null,2))
> 38 |   expect.soft(violations).toEqual([])
     |                           ^ Error: expect(received).toEqual(expected) // deep equality
  39 |   await page.route('**/api/sales/delivery-area-stl',route=>route.fulfill({status:503,json:{code:'DELIVERY_AREA_STL_UNAVAILABLE'}}))
  40 |   await page.locator('#deliveryAreaStlLoad').click()
  41 |   await expect(page.locator('#deliveryAreaStl')).toContainText('Area STL unavailable')
  42 |   await expect(page.locator('#deliveryAreaStlPoints')).toBeEmpty()
  43 |   await expect(page.locator('#deliveryAreaStlExport')).toBeDisabled()
  44 |   await expect(page.locator('#deliveryAreaExport')).toBeEnabled()
  45 |   await expect(page.locator('#deliveryAreaChartWrap')).toBeVisible()
  46 |   await page.unroute('**/api/sales/delivery-area-stl')
  47 |   const previous=stl.artifact_sha256
  48 |   await page.locator('#deliveryAreaStlLoad').click()
  49 |   await expect(page.locator('#deliveryAreaStl')).toContainText('18 fitted components',{timeout:90000})
  50 |   expect(stl.artifact_sha256).toBe(previous)
  51 |   await page.locator('#deliveryAreaStlExport').scrollIntoViewIfNeeded()
  52 |   await page.screenshot({path:info.outputPath(`stl-recovered-${width}.png`),animations:'disabled'})
  53 | })
  54 | 
```