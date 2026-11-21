# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: step3-visual-acceptance.spec.ts >> Financial scope selector retains a compact single-row height at every viewport
- Location: e2e\step3-visual-acceptance.spec.ts:5:1

# Error details

```
Error: locator.evaluate: Error: strict mode violation: locator('.sales-scope-control') resolved to 2 elements:
    1) <div class="sales-scope-control">…</div> aka locator('div').filter({ hasText: 'Financial scopeExclude' }).nth(4)
    2) <div class="sales-scope-control sales-scope-ledger">…</div> aka locator('.sales-scope-control.sales-scope-ledger')

Call log:
  - waiting for locator('.sales-scope-control')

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
          - generic [ref=e96]: Recorded sales overview
          - generic [ref=e97]: Sales, profit and coverage
      - generic [ref=e98]:
        - generic [ref=e99]: Exclude Contracts · 2017–2026 · Approval pending
        - group [ref=e100]:
          - generic "Source details" [ref=e101]
      - generic [ref=e102]:
        - heading "Recorded sales overview" [level=1] [ref=e103]
        - region [ref=e104]:
          - heading "Analysis filters" [level=2] [ref=e105]
          - generic [ref=e106]:
            - generic [ref=e107]:
              - generic [ref=e108]:
                - text: Financial scope
                - combobox "Financial scope" [ref=e109]:
                  - option "Exclude Contracts" [selected]
                  - option "Contracts Only"
                  - option "Include Contracts — unreconciled"
              - button "Refresh scope" [ref=e110] [cursor=pointer]
              - status [ref=e111]: Applies to financial totals. Product, area, quantity, diagnostic and model analyses remain itemized-only.
            - generic [ref=e112]:
              - generic [ref=e113]: Data range
              - combobox "Data range" [ref=e114]:
                - option "All available years" [selected]
                - option "Study years · 2017–2025"
            - generic [ref=e115]:
              - generic [ref=e116]: Date range
              - combobox "Date range" [ref=e117]:
                - option "Last 3 Months"
                - option "Last 6 Months"
                - option "Last 12 Months"
                - option "All recorded dates" [selected]
                - option "Custom Date Range"
            - generic [ref=e119]:
              - generic [ref=e120]: Chart comparison
              - combobox "Chart comparison" [ref=e121]:
                - option "No prior-year overlay" [selected]
                - option "Same dates last year"
            - generic [ref=e122]:
              - generic [ref=e123]: Chart interval
              - combobox "Chart interval" [ref=e124]:
                - option "Automatic · yearly" [selected]
                - option "Monthly"
                - option "Yearly"
          - status [ref=e125]: "1 Jan 2017 – 30 Sep 2026 · Yearly · Latest recorded month: 2026-09"
        - generic "Selected financial scope" [ref=e126]: "Financial scope: Exclude Contracts"
        - generic [ref=e128]:
          - button "Investigate recorded sales for selected dates" [ref=e129] [cursor=pointer]
          - complementary "Evidence and publication status" [ref=e130]:
            - generic [ref=e131]: Financial scope · Exclude Contracts
            - generic [ref=e132]:
              - strong [ref=e133]: Forecast
              - text: · Unpublished
            - generic [ref=e134]:
              - strong [ref=e135]: Planning
              - text: · Scenarios only
            - group [ref=e136]:
              - generic "Publication limits" [ref=e137] [cursor=pointer]
          - generic [ref=e138]:
            - generic [ref=e139]:
              - generic [ref=e140]: Itemized net sales
              - generic [ref=e147]: ₱638,015,352
            - generic [ref=e148]:
              - generic [ref=e149]: Gross profit
              - generic [ref=e150]: ₱334,666,272
            - generic [ref=e151]:
              - generic [ref=e152]: Latest-year sales growth
              - generic [ref=e153]: +117.4%
            - generic [ref=e154]:
              - generic [ref=e155]: Sales record coverage
              - generic [ref=e156]: 107/117
          - generic [ref=e157]:
            - generic [ref=e158]:
              - generic [ref=e159]:
                - generic [ref=e160]:
                  - text: Sales performance
                  - generic [ref=e161]: DATABRICKS GOLD · CANDIDATE
                - generic [ref=e162]: All Time · 2017–2026 YTD · Yearly
              - generic [ref=e163]: Yearly Detail
              - generic [ref=e164]:
                - text: Show
                - combobox "Show" [ref=e165]:
                  - option "Sales and gross profit" [selected]
                  - option "Net sales"
                  - option "Gross profit"
            - article [ref=e167]:
              - generic [ref=e168]:
                - heading "All sectors" [level=3] [ref=e169]
                - generic [ref=e170]:
                  - text: Buyer sector
                  - combobox "Buyer sector" [ref=e171]:
                    - option "All sectors" [selected]
                    - option "Government"
                    - option "Private"
                    - option "Internal"
              - paragraph [ref=e172]: "All · Recorded periods — Sales: 10/10 · Gross profit: 10/10 · Year coverage varies"
              - 'img "All: Sales and gross profit (₱) over All Time · 2017–2026 YTD · Yearly. Exact values and coverage in the following table." [ref=e174]'
              - button "Export CSV" [ref=e176] [cursor=pointer]
              - group [ref=e177]:
                - generic "Values and coverage" [ref=e178] [cursor=pointer]
            - group [ref=e179]:
              - generic "How to read this graph" [ref=e180] [cursor=pointer]
            - group [ref=e181]:
              - generic "Data coverage and comparison notes" [ref=e182] [cursor=pointer]
          - generic [ref=e183]:
            - heading "Itemized sales · Which sector contributed most to the 2026 change?" [level=2] [ref=e184]
            - status [ref=e185]: "Loading All: 2026-01-01 – 2026-09-30 versus the same dates one year earlier…"
            - paragraph
            - group [ref=e186]:
              - generic "View sales, margins and source details" [ref=e187] [cursor=pointer]
            - button "Export contribution CSV" [disabled] [ref=e189] [cursor=pointer]
          - region "Observed sales patterns and coverage" [ref=e190]:
            - region [ref=e191]:
              - heading "Monthly averages and coverage" [level=2] [ref=e192]
              - generic [ref=e193]:
                - region [ref=e194]:
                  - generic [ref=e196]:
                    - heading "Average sales by calendar month" [level=2] [ref=e197]
                    - paragraph [ref=e198]: 107 observed months · estimates excluded
                  - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e200]
                  - group [ref=e201]:
                    - generic "Method and observed month counts" [ref=e202] [cursor=pointer]
                - region [ref=e203]:
                  - generic [ref=e205]:
                    - heading "Observed months by year" [level=2] [ref=e206]
                    - paragraph [ref=e207]: 107/117 selected elapsed months observed
                  - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e209]
                  - group [ref=e210]:
                    - generic "Coverage denominator and values" [ref=e211] [cursor=pointer]
            - generic [ref=e212]:
              - generic [ref=e214]:
                - heading "Monthly sales calendar" [level=2] [ref=e215]
                - paragraph [ref=e216]: "Highest observed month: 2026-09 · ₱26,054,379"
              - generic [ref=e217]:
                - table "Observed monthly net sales calendar" [ref=e218]:
                  - rowgroup [ref=e219]:
                    - row [ref=e220]:
                      - columnheader "Year" [ref=e221]
                      - columnheader "Jan" [ref=e222]
                      - columnheader "Feb" [ref=e223]
                      - columnheader "Mar" [ref=e224]
                      - columnheader "Apr" [ref=e225]
                      - columnheader "May" [ref=e226]
                      - columnheader "Jun" [ref=e227]
                      - columnheader "Jul" [ref=e228]
                      - columnheader "Aug" [ref=e229]
                      - columnheader "Sep" [ref=e230]
                      - columnheader "Oct" [ref=e231]
                      - columnheader "Nov" [ref=e232]
                      - columnheader "Dec" [ref=e233]
                  - rowgroup [ref=e234]:
                    - row [ref=e235]:
                      - rowheader "2017" [ref=e236]
                      - cell [ref=e237]:
                        - 'button "2017-01: ₱2,288,689 observed net sales" [ref=e238]'
                      - cell [ref=e239]:
                        - 'button "2017-02: ₱2,478,761 observed net sales" [ref=e240]'
                      - cell [ref=e241]:
                        - 'button "2017-03: ₱2,697,198 observed net sales" [ref=e242]'
                      - cell [ref=e243]:
                        - 'button "2017-04: ₱2,655,939 observed net sales" [ref=e244]'
                      - cell [ref=e245]:
                        - 'button "2017-05: No observation in selected scope" [ref=e246]': –
                      - cell [ref=e247]:
                        - 'button "2017-06: No observation in selected scope" [ref=e248]': –
                      - cell [ref=e249]:
                        - 'button "2017-07: No observation in selected scope" [ref=e250]': –
                      - cell [ref=e251]:
                        - 'button "2017-08: No observation in selected scope" [ref=e252]': –
                      - cell [ref=e253]:
                        - 'button "2017-09: ₱480 observed net sales" [ref=e254]'
                      - cell [ref=e255]:
                        - 'button "2017-10: No observation in selected scope" [ref=e256]': –
                      - cell [ref=e257]:
                        - 'button "2017-11: ₱86,200 observed net sales" [ref=e258]'
                      - cell [ref=e259]:
                        - 'button "2017-12: ₱3,900 observed net sales" [ref=e260]'
                    - row [ref=e261]:
                      - rowheader "2018" [ref=e262]
                      - cell [ref=e263]:
                        - 'button "2018-01: No observation in selected scope" [ref=e264]': –
                      - cell [ref=e265]:
                        - 'button "2018-02: No observation in selected scope" [ref=e266]': –
                      - cell [ref=e267]:
                        - 'button "2018-03: ₱3,457,921 observed net sales" [ref=e268]'
                      - cell [ref=e269]:
                        - 'button "2018-04: ₱6,403,396 observed net sales" [ref=e270]'
                      - cell [ref=e271]:
                        - 'button "2018-05: ₱4,591,195 observed net sales" [ref=e272]'
                      - cell [ref=e273]:
                        - 'button "2018-06: ₱4,599,087 observed net sales" [ref=e274]'
                      - cell [ref=e275]:
                        - 'button "2018-07: ₱5,034,975 observed net sales" [ref=e276]'
                      - cell [ref=e277]:
                        - 'button "2018-08: ₱4,085,612 observed net sales" [ref=e278]'
                      - cell [ref=e279]:
                        - 'button "2018-09: ₱4,066,997 observed net sales" [ref=e280]'
                      - cell [ref=e281]:
                        - 'button "2018-10: ₱7,274,327 observed net sales" [ref=e282]'
                      - cell [ref=e283]:
                        - 'button "2018-11: ₱7,571,264 observed net sales" [ref=e284]'
                      - cell [ref=e285]:
                        - 'button "2018-12: ₱4,534,917 observed net sales" [ref=e286]'
                    - row [ref=e287]:
                      - rowheader "2019" [ref=e288]
                      - cell [ref=e289]:
                        - 'button "2019-01: ₱4,459,965 observed net sales" [ref=e290]'
                      - cell [ref=e291]:
                        - 'button "2019-02: ₱5,473,645 observed net sales" [ref=e292]'
                      - cell [ref=e293]:
                        - 'button "2019-03: ₱6,995,759 observed net sales" [ref=e294]'
                      - cell [ref=e295]:
                        - 'button "2019-04: ₱9,438,917 observed net sales" [ref=e296]'
                      - cell [ref=e297]:
                        - 'button "2019-05: ₱9,568,922 observed net sales" [ref=e298]'
                      - cell [ref=e299]:
                        - 'button "2019-06: ₱6,948,030 observed net sales" [ref=e300]'
                      - cell [ref=e301]:
                        - 'button "2019-07: ₱8,694,463 observed net sales" [ref=e302]'
                      - cell [ref=e303]:
                        - 'button "2019-08: ₱5,568,252 observed net sales" [ref=e304]'
                      - cell [ref=e305]:
                        - 'button "2019-09: ₱5,394,351 observed net sales" [ref=e306]'
                      - cell [ref=e307]:
                        - 'button "2019-10: No observation in selected scope" [ref=e308]': –
                      - cell [ref=e309]:
                        - 'button "2019-11: No observation in selected scope" [ref=e310]': –
                      - cell [ref=e311]:
                        - 'button "2019-12: No observation in selected scope" [ref=e312]': –
                    - row [ref=e313]:
                      - rowheader "2020" [ref=e314]
                      - cell [ref=e315]:
                        - 'button "2020-01: ₱7,514,695 observed net sales" [ref=e316]'
                      - cell [ref=e317]:
                        - 'button "2020-02: ₱4,691,903 observed net sales" [ref=e318]'
                      - cell [ref=e319]:
                        - 'button "2020-03: ₱6,637,589 observed net sales" [ref=e320]'
                      - cell [ref=e321]:
                        - 'button "2020-04: ₱1,525,751 observed net sales" [ref=e322]'
                      - cell [ref=e323]:
                        - 'button "2020-05: ₱10,486,809 observed net sales" [ref=e324]'
                      - cell [ref=e325]:
                        - 'button "2020-06: ₱4,471,549 observed net sales" [ref=e326]'
                      - cell [ref=e327]:
                        - 'button "2020-07: ₱1,553,988 observed net sales" [ref=e328]'
                      - cell [ref=e329]:
                        - 'button "2020-08: ₱2,983,111 observed net sales" [ref=e330]'
                      - cell [ref=e331]:
                        - 'button "2020-09: ₱2,102,633 observed net sales" [ref=e332]'
                      - cell [ref=e333]:
                        - 'button "2020-10: ₱2,469,548 observed net sales" [ref=e334]'
                      - cell [ref=e335]:
                        - 'button "2020-11: ₱4,870,933 observed net sales" [ref=e336]'
                      - cell [ref=e337]:
                        - 'button "2020-12: ₱3,771,013 observed net sales" [ref=e338]'
                    - row [ref=e339]:
                      - rowheader "2021" [ref=e340]
                      - cell [ref=e341]:
                        - 'button "2021-01: ₱5,364,380 observed net sales" [ref=e342]'
                      - cell [ref=e343]:
                        - 'button "2021-02: ₱3,682,482 observed net sales" [ref=e344]'
                      - cell [ref=e345]:
                        - 'button "2021-03: ₱2,318,361 observed net sales" [ref=e346]'
                      - cell [ref=e347]:
                        - 'button "2021-04: ₱4,928,900 observed net sales" [ref=e348]'
                      - cell [ref=e349]:
                        - 'button "2021-05: ₱2,012,917 observed net sales" [ref=e350]'
                      - cell [ref=e351]:
                        - 'button "2021-06: ₱5,225,498 observed net sales" [ref=e352]'
                      - cell [ref=e353]:
                        - 'button "2021-07: ₱9,573,660 observed net sales" [ref=e354]'
                      - cell [ref=e355]:
                        - 'button "2021-08: ₱10,533,740 observed net sales" [ref=e356]'
                      - cell [ref=e357]:
                        - 'button "2021-09: ₱8,287,060 observed net sales" [ref=e358]'
                      - cell [ref=e359]:
                        - 'button "2021-10: ₱15,279,604 observed net sales" [ref=e360]'
                      - cell [ref=e361]:
                        - 'button "2021-11: ₱6,713,804 observed net sales" [ref=e362]'
                      - cell [ref=e363]:
                        - 'button "2021-12: ₱3,939,801 observed net sales" [ref=e364]'
                    - row [ref=e365]:
                      - rowheader "2022" [ref=e366]
                      - cell [ref=e367]:
                        - 'button "2022-01: ₱5,270,834 observed net sales" [ref=e368]'
                      - cell [ref=e369]:
                        - 'button "2022-02: ₱10,568,697 observed net sales" [ref=e370]'
                      - cell [ref=e371]:
                        - 'button "2022-03: ₱5,791,538 observed net sales" [ref=e372]'
                      - cell [ref=e373]:
                        - 'button "2022-04: ₱5,638,890 observed net sales" [ref=e374]'
                      - cell [ref=e375]:
                        - 'button "2022-05: ₱3,871,579 observed net sales" [ref=e376]'
                      - cell [ref=e377]:
                        - 'button "2022-06: ₱10,350,221 observed net sales" [ref=e378]'
                      - cell [ref=e379]:
                        - 'button "2022-07: ₱3,049,922 observed net sales" [ref=e380]'
                      - cell [ref=e381]:
                        - 'button "2022-08: ₱2,138,525 observed net sales" [ref=e382]'
                      - cell [ref=e383]:
                        - 'button "2022-09: ₱6,498,971 observed net sales" [ref=e384]'
                      - cell [ref=e385]:
                        - 'button "2022-10: ₱2,788,157 observed net sales" [ref=e386]'
                      - cell [ref=e387]:
                        - 'button "2022-11: ₱3,642,192 observed net sales" [ref=e388]'
                      - cell [ref=e389]:
                        - 'button "2022-12: ₱3,625,465 observed net sales" [ref=e390]'
                    - row [ref=e391]:
                      - rowheader "2023" [ref=e392]
                      - cell [ref=e393]:
                        - 'button "2023-01: ₱7,844,551 observed net sales" [ref=e394]'
                      - cell [ref=e395]:
                        - 'button "2023-02: ₱13,794,078 observed net sales" [ref=e396]'
                      - cell [ref=e397]:
                        - 'button "2023-03: ₱2,344,746 observed net sales" [ref=e398]'
                      - cell [ref=e399]:
                        - 'button "2023-04: ₱1,559,603 observed net sales" [ref=e400]'
                      - cell [ref=e401]:
                        - 'button "2023-05: ₱14,537,368 observed net sales" [ref=e402]'
                      - cell [ref=e403]:
                        - 'button "2023-06: ₱6,910,935 observed net sales" [ref=e404]'
                      - cell [ref=e405]:
                        - 'button "2023-07: ₱2,337,079 observed net sales" [ref=e406]'
                      - cell [ref=e407]:
                        - 'button "2023-08: ₱2,588,027 observed net sales" [ref=e408]'
                      - cell [ref=e409]:
                        - 'button "2023-09: ₱5,029,661 observed net sales" [ref=e410]'
                      - cell [ref=e411]:
                        - 'button "2023-10: ₱2,411,760 observed net sales" [ref=e412]'
                      - cell [ref=e413]:
                        - 'button "2023-11: ₱1,975,408 observed net sales" [ref=e414]'
                      - cell [ref=e415]:
                        - 'button "2023-12: ₱895,751 observed net sales" [ref=e416]'
                    - row [ref=e417]:
                      - rowheader "2024" [ref=e418]
                      - cell [ref=e419]:
                        - 'button "2024-01: ₱2,124,202 observed net sales" [ref=e420]'
                      - cell [ref=e421]:
                        - 'button "2024-02: ₱1,079,764 observed net sales" [ref=e422]'
                      - cell [ref=e423]:
                        - 'button "2024-03: ₱2,060,010 observed net sales" [ref=e424]'
                      - cell [ref=e425]:
                        - 'button "2024-04: ₱1,929,517 observed net sales" [ref=e426]'
                      - cell [ref=e427]:
                        - 'button "2024-05: ₱1,848,212 observed net sales" [ref=e428]'
                      - cell [ref=e429]:
                        - 'button "2024-06: ₱6,172,208 observed net sales" [ref=e430]'
                      - cell [ref=e431]:
                        - 'button "2024-07: ₱2,519,509 observed net sales" [ref=e432]'
                      - cell [ref=e433]:
                        - 'button "2024-08: ₱2,735,618 observed net sales" [ref=e434]'
                      - cell [ref=e435]:
                        - 'button "2024-09: ₱1,935,312 observed net sales" [ref=e436]'
                      - cell [ref=e437]:
                        - 'button "2024-10: ₱1,405,131 observed net sales" [ref=e438]'
                      - cell [ref=e439]:
                        - 'button "2024-11: ₱1,088,480 observed net sales" [ref=e440]'
                      - cell [ref=e441]:
                        - 'button "2024-12: ₱3,570,738 observed net sales" [ref=e442]'
                    - row [ref=e443]:
                      - rowheader "2025" [ref=e444]
                      - cell [ref=e445]:
                        - 'button "2025-01: ₱2,737,512 observed net sales" [ref=e446]'
                      - cell [ref=e447]:
                        - 'button "2025-02: ₱8,895,702 observed net sales" [ref=e448]'
                      - cell [ref=e449]:
                        - 'button "2025-03: ₱1,982,969 observed net sales" [ref=e450]'
                      - cell [ref=e451]:
                        - 'button "2025-04: ₱4,439,484 observed net sales" [ref=e452]'
                      - cell [ref=e453]:
                        - 'button "2025-05: ₱7,999,319 observed net sales" [ref=e454]'
                      - cell [ref=e455]:
                        - 'button "2025-06: ₱12,502,958 observed net sales" [ref=e456]'
                      - cell [ref=e457]:
                        - 'button "2025-07: ₱3,400,387 observed net sales" [ref=e458]'
                      - cell [ref=e459]:
                        - 'button "2025-08: ₱6,359,263 observed net sales" [ref=e460]'
                      - cell [ref=e461]:
                        - 'button "2025-09: ₱16,182,280 observed net sales" [ref=e462]'
                      - cell [ref=e463]:
                        - 'button "2025-10: ₱7,489,004 observed net sales" [ref=e464]'
                      - cell [ref=e465]:
                        - 'button "2025-11: ₱6,207,648 observed net sales" [ref=e466]'
                      - cell [ref=e467]:
                        - 'button "2025-12: ₱10,373,873 observed net sales" [ref=e468]'
                    - row [ref=e469]:
                      - rowheader "2026" [ref=e470]
                      - cell [ref=e471]:
                        - 'button "2026-01: ₱2,580,953 observed net sales" [ref=e472]'
                      - cell [ref=e473]:
                        - 'button "2026-02: ₱17,872,095 observed net sales" [ref=e474]'
                      - cell [ref=e475]:
                        - 'button "2026-03: ₱8,597,855 observed net sales" [ref=e476]'
                      - cell [ref=e477]:
                        - 'button "2026-04: ₱19,158,821 observed net sales" [ref=e478]'
                      - cell [ref=e479]:
                        - 'button "2026-05: ₱9,815,790 observed net sales" [ref=e480]'
                      - cell [ref=e481]:
                        - 'button "2026-06: ₱15,028,454 observed net sales" [ref=e482]'
                      - cell [ref=e483]:
                        - 'button "2026-07: ₱24,686,329 observed net sales" [ref=e484]'
                      - cell [ref=e485]:
                        - 'button "2026-08: ₱16,404,727 observed net sales" [ref=e486]'
                      - cell [ref=e487]:
                        - 'button "2026-09: ₱26,054,379 observed net sales" [ref=e488]'
                      - cell [ref=e489]:
                        - 'button "2026-10: No observation in selected scope" [ref=e490]': –
                      - cell [ref=e491]:
                        - 'button "2026-11: No observation in selected scope" [ref=e492]': –
                      - cell [ref=e493]:
                        - 'button "2026-12: No observation in selected scope" [ref=e494]': –
                - paragraph [ref=e495]: Select a month to inspect its observed net sales.
              - paragraph [ref=e496]:
                - generic [ref=e497]: "Blue: sales"
                - generic [ref=e498]: "Red: negative sales"
                - generic [ref=e499]: "White: zero"
                - generic [ref=e500]: "Gray: unavailable"
              - group [ref=e501]:
                - generic "How to read this calendar" [ref=e502] [cursor=pointer]
            - generic [ref=e503]:
              - generic [ref=e505]:
                - heading "How did gross margin change over time?" [level=2] [ref=e506]
                - paragraph [ref=e507]: All · All Time · 2017–2026 YTD · Yearly · 10/10 periods have an interpretable margin
              - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=e509]
              - group [ref=e510]:
                - generic "Margin calculation, values and coverage" [ref=e511] [cursor=pointer]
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
> 11 |     const geometry = await page.locator('.sales-scope-control').evaluate(control => {
     |                                                                 ^ Error: locator.evaluate: Error: strict mode violation: locator('.sales-scope-control') resolved to 2 elements:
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
```