# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: step3-visual-acceptance.spec.ts >> Financial scope selector retains a compact single-row height at every viewport
- Location: e2e\step3-visual-acceptance.spec.ts:5:1

# Error details

```
Error: single-line selector at 390px

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 48
Received:    130
```

```
Error: single-line selector at 320px

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 48
Received:    130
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
        - button "Open navigation" [ref=e93] [cursor=pointer]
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
            - status [ref=e185]: All · selected detail; table includes All sectors · 2026-01-01 – 2026-09-30 vs 2025-01-01 – 2025-09-30 · 9/9 matched recorded months. Candidate; mapping review pending.
            - paragraph [ref=e186]: "The largest sector change was Government: +₱48.09M. Named-sector increases and decreases are shown below."
            - generic [ref=e187]:
              - generic [ref=e188]:
                - generic [ref=e189]:
                  - generic [ref=e190]: NET SALES CHANGE · ALL SECTORS
                  - strong [ref=e191]: +₱75.7M
                  - generic [ref=e192]: ₱64,499,873.14 → ₱140,199,402.67
                - generic [ref=e193]:
                  - heading "What added to or reduced the change?" [level=3] [ref=e194]
                  - paragraph [ref=e195]: "Left of zero: decrease · Right of zero: increase. Select a sector to investigate."
              - group "Sector contributions to net sales change, in Philippine pesos" [ref=e196]:
                - button "Government +₱48.09M 63.53% of net change" [ref=e197] [cursor=pointer]:
                  - generic [ref=e198]: Government
                  - generic [ref=e201]:
                    - text: +₱48.09M
                    - generic [ref=e202]: 63.53% of net change
                - button "Private +₱28.09M 37.11% of net change" [ref=e203] [cursor=pointer]:
                  - generic [ref=e204]: Private
                  - generic [ref=e207]:
                    - text: +₱28.09M
                    - generic [ref=e208]: 37.11% of net change
                - button "Internal −₱482.92K -0.64% of net change" [ref=e209] [cursor=pointer]:
                  - generic [ref=e210]: Internal
                  - generic [ref=e213]:
                    - text: −₱482.92K
                    - generic [ref=e214]: "-0.64% of net change"
                - generic [ref=e215]: ₱0
              - paragraph [ref=e218]: Shares use the signed net change, so they can exceed 100% or be negative when sectors offset one another. No eligible records means accounting absence, not zero demand.
            - group [ref=e219]:
              - generic "View sales, margins and source details" [ref=e220] [cursor=pointer]
            - button "Export contribution CSV" [ref=e222] [cursor=pointer]
            - group [ref=e223]:
              - generic "How this comparison works" [ref=e224] [cursor=pointer]
          - region "Observed sales patterns and coverage" [ref=e225]:
            - region [ref=e226]:
              - heading "Monthly averages and coverage" [level=2] [ref=e227]
              - generic [ref=e228]:
                - region [ref=e229]:
                  - generic [ref=e231]:
                    - heading "Average sales by calendar month" [level=2] [ref=e232]
                    - paragraph [ref=e233]: 107 observed months · estimates excluded
                  - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e235]
                  - group [ref=e236]:
                    - generic "Method and observed month counts" [ref=e237] [cursor=pointer]
                - region [ref=e238]:
                  - generic [ref=e240]:
                    - heading "Observed months by year" [level=2] [ref=e241]
                    - paragraph [ref=e242]: 107/117 selected elapsed months observed
                  - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e244]
                  - group [ref=e245]:
                    - generic "Coverage denominator and values" [ref=e246] [cursor=pointer]
            - generic [ref=e247]:
              - generic [ref=e249]:
                - heading "Monthly sales calendar" [level=2] [ref=e250]
                - paragraph [ref=e251]: "Highest observed month: 2026-09 · ₱26,054,379"
              - generic [ref=e252]:
                - table "Observed monthly net sales calendar" [ref=e253]:
                  - rowgroup [ref=e254]:
                    - row [ref=e255]:
                      - columnheader "Year" [ref=e256]
                      - columnheader "Jan" [ref=e257]
                      - columnheader "Feb" [ref=e258]
                      - columnheader "Mar" [ref=e259]
                      - columnheader "Apr" [ref=e260]
                      - columnheader "May" [ref=e261]
                      - columnheader "Jun" [ref=e262]
                      - columnheader "Jul" [ref=e263]
                      - columnheader "Aug" [ref=e264]
                      - columnheader "Sep" [ref=e265]
                      - columnheader "Oct" [ref=e266]
                      - columnheader "Nov" [ref=e267]
                      - columnheader "Dec" [ref=e268]
                  - rowgroup [ref=e269]:
                    - row [ref=e270]:
                      - rowheader "2017" [ref=e271]
                      - cell [ref=e272]:
                        - 'button "2017-01: ₱2,288,689 observed net sales" [ref=e273]'
                      - cell [ref=e274]:
                        - 'button "2017-02: ₱2,478,761 observed net sales" [ref=e275]'
                      - cell [ref=e276]:
                        - 'button "2017-03: ₱2,697,198 observed net sales" [ref=e277]'
                      - cell [ref=e278]:
                        - 'button "2017-04: ₱2,655,939 observed net sales" [ref=e279]'
                      - cell [ref=e280]:
                        - 'button "2017-05: No observation in selected scope" [ref=e281]': –
                      - cell [ref=e282]:
                        - 'button "2017-06: No observation in selected scope" [ref=e283]': –
                      - cell [ref=e284]:
                        - 'button "2017-07: No observation in selected scope" [ref=e285]': –
                      - cell [ref=e286]:
                        - 'button "2017-08: No observation in selected scope" [ref=e287]': –
                      - cell [ref=e288]:
                        - 'button "2017-09: ₱480 observed net sales" [ref=e289]'
                      - cell [ref=e290]:
                        - 'button "2017-10: No observation in selected scope" [ref=e291]': –
                      - cell [ref=e292]:
                        - 'button "2017-11: ₱86,200 observed net sales" [ref=e293]'
                      - cell [ref=e294]:
                        - 'button "2017-12: ₱3,900 observed net sales" [ref=e295]'
                    - row [ref=e296]:
                      - rowheader "2018" [ref=e297]
                      - cell [ref=e298]:
                        - 'button "2018-01: No observation in selected scope" [ref=e299]': –
                      - cell [ref=e300]:
                        - 'button "2018-02: No observation in selected scope" [ref=e301]': –
                      - cell [ref=e302]:
                        - 'button "2018-03: ₱3,457,921 observed net sales" [ref=e303]'
                      - cell [ref=e304]:
                        - 'button "2018-04: ₱6,403,396 observed net sales" [ref=e305]'
                      - cell [ref=e306]:
                        - 'button "2018-05: ₱4,591,195 observed net sales" [ref=e307]'
                      - cell [ref=e308]:
                        - 'button "2018-06: ₱4,599,087 observed net sales" [ref=e309]'
                      - cell [ref=e310]:
                        - 'button "2018-07: ₱5,034,975 observed net sales" [ref=e311]'
                      - cell [ref=e312]:
                        - 'button "2018-08: ₱4,085,612 observed net sales" [ref=e313]'
                      - cell [ref=e314]:
                        - 'button "2018-09: ₱4,066,997 observed net sales" [ref=e315]'
                      - cell [ref=e316]:
                        - 'button "2018-10: ₱7,274,327 observed net sales" [ref=e317]'
                      - cell [ref=e318]:
                        - 'button "2018-11: ₱7,571,264 observed net sales" [ref=e319]'
                      - cell [ref=e320]:
                        - 'button "2018-12: ₱4,534,917 observed net sales" [ref=e321]'
                    - row [ref=e322]:
                      - rowheader "2019" [ref=e323]
                      - cell [ref=e324]:
                        - 'button "2019-01: ₱4,459,965 observed net sales" [ref=e325]'
                      - cell [ref=e326]:
                        - 'button "2019-02: ₱5,473,645 observed net sales" [ref=e327]'
                      - cell [ref=e328]:
                        - 'button "2019-03: ₱6,995,759 observed net sales" [ref=e329]'
                      - cell [ref=e330]:
                        - 'button "2019-04: ₱9,438,917 observed net sales" [ref=e331]'
                      - cell [ref=e332]:
                        - 'button "2019-05: ₱9,568,922 observed net sales" [ref=e333]'
                      - cell [ref=e334]:
                        - 'button "2019-06: ₱6,948,030 observed net sales" [ref=e335]'
                      - cell [ref=e336]:
                        - 'button "2019-07: ₱8,694,463 observed net sales" [ref=e337]'
                      - cell [ref=e338]:
                        - 'button "2019-08: ₱5,568,252 observed net sales" [ref=e339]'
                      - cell [ref=e340]:
                        - 'button "2019-09: ₱5,394,351 observed net sales" [ref=e341]'
                      - cell [ref=e342]:
                        - 'button "2019-10: No observation in selected scope" [ref=e343]': –
                      - cell [ref=e344]:
                        - 'button "2019-11: No observation in selected scope" [ref=e345]': –
                      - cell [ref=e346]:
                        - 'button "2019-12: No observation in selected scope" [ref=e347]': –
                    - row [ref=e348]:
                      - rowheader "2020" [ref=e349]
                      - cell [ref=e350]:
                        - 'button "2020-01: ₱7,514,695 observed net sales" [ref=e351]'
                      - cell [ref=e352]:
                        - 'button "2020-02: ₱4,691,903 observed net sales" [ref=e353]'
                      - cell [ref=e354]:
                        - 'button "2020-03: ₱6,637,589 observed net sales" [ref=e355]'
                      - cell [ref=e356]:
                        - 'button "2020-04: ₱1,525,751 observed net sales" [ref=e357]'
                      - cell [ref=e358]:
                        - 'button "2020-05: ₱10,486,809 observed net sales" [ref=e359]'
                      - cell [ref=e360]:
                        - 'button "2020-06: ₱4,471,549 observed net sales" [ref=e361]'
                      - cell [ref=e362]:
                        - 'button "2020-07: ₱1,553,988 observed net sales" [ref=e363]'
                      - cell [ref=e364]:
                        - 'button "2020-08: ₱2,983,111 observed net sales" [ref=e365]'
                      - cell [ref=e366]:
                        - 'button "2020-09: ₱2,102,633 observed net sales" [ref=e367]'
                      - cell [ref=e368]:
                        - 'button "2020-10: ₱2,469,548 observed net sales" [ref=e369]'
                      - cell [ref=e370]:
                        - 'button "2020-11: ₱4,870,933 observed net sales" [ref=e371]'
                      - cell [ref=e372]:
                        - 'button "2020-12: ₱3,771,013 observed net sales" [ref=e373]'
                    - row [ref=e374]:
                      - rowheader "2021" [ref=e375]
                      - cell [ref=e376]:
                        - 'button "2021-01: ₱5,364,380 observed net sales" [ref=e377]'
                      - cell [ref=e378]:
                        - 'button "2021-02: ₱3,682,482 observed net sales" [ref=e379]'
                      - cell [ref=e380]:
                        - 'button "2021-03: ₱2,318,361 observed net sales" [ref=e381]'
                      - cell [ref=e382]:
                        - 'button "2021-04: ₱4,928,900 observed net sales" [ref=e383]'
                      - cell [ref=e384]:
                        - 'button "2021-05: ₱2,012,917 observed net sales" [ref=e385]'
                      - cell [ref=e386]:
                        - 'button "2021-06: ₱5,225,498 observed net sales" [ref=e387]'
                      - cell [ref=e388]:
                        - 'button "2021-07: ₱9,573,660 observed net sales" [ref=e389]'
                      - cell [ref=e390]:
                        - 'button "2021-08: ₱10,533,740 observed net sales" [ref=e391]'
                      - cell [ref=e392]:
                        - 'button "2021-09: ₱8,287,060 observed net sales" [ref=e393]'
                      - cell [ref=e394]:
                        - 'button "2021-10: ₱15,279,604 observed net sales" [ref=e395]'
                      - cell [ref=e396]:
                        - 'button "2021-11: ₱6,713,804 observed net sales" [ref=e397]'
                      - cell [ref=e398]:
                        - 'button "2021-12: ₱3,939,801 observed net sales" [ref=e399]'
                    - row [ref=e400]:
                      - rowheader "2022" [ref=e401]
                      - cell [ref=e402]:
                        - 'button "2022-01: ₱5,270,834 observed net sales" [ref=e403]'
                      - cell [ref=e404]:
                        - 'button "2022-02: ₱10,568,697 observed net sales" [ref=e405]'
                      - cell [ref=e406]:
                        - 'button "2022-03: ₱5,791,538 observed net sales" [ref=e407]'
                      - cell [ref=e408]:
                        - 'button "2022-04: ₱5,638,890 observed net sales" [ref=e409]'
                      - cell [ref=e410]:
                        - 'button "2022-05: ₱3,871,579 observed net sales" [ref=e411]'
                      - cell [ref=e412]:
                        - 'button "2022-06: ₱10,350,221 observed net sales" [ref=e413]'
                      - cell [ref=e414]:
                        - 'button "2022-07: ₱3,049,922 observed net sales" [ref=e415]'
                      - cell [ref=e416]:
                        - 'button "2022-08: ₱2,138,525 observed net sales" [ref=e417]'
                      - cell [ref=e418]:
                        - 'button "2022-09: ₱6,498,971 observed net sales" [ref=e419]'
                      - cell [ref=e420]:
                        - 'button "2022-10: ₱2,788,157 observed net sales" [ref=e421]'
                      - cell [ref=e422]:
                        - 'button "2022-11: ₱3,642,192 observed net sales" [ref=e423]'
                      - cell [ref=e424]:
                        - 'button "2022-12: ₱3,625,465 observed net sales" [ref=e425]'
                    - row [ref=e426]:
                      - rowheader "2023" [ref=e427]
                      - cell [ref=e428]:
                        - 'button "2023-01: ₱7,844,551 observed net sales" [ref=e429]'
                      - cell [ref=e430]:
                        - 'button "2023-02: ₱13,794,078 observed net sales" [ref=e431]'
                      - cell [ref=e432]:
                        - 'button "2023-03: ₱2,344,746 observed net sales" [ref=e433]'
                      - cell [ref=e434]:
                        - 'button "2023-04: ₱1,559,603 observed net sales" [ref=e435]'
                      - cell [ref=e436]:
                        - 'button "2023-05: ₱14,537,368 observed net sales" [ref=e437]'
                      - cell [ref=e438]:
                        - 'button "2023-06: ₱6,910,935 observed net sales" [ref=e439]'
                      - cell [ref=e440]:
                        - 'button "2023-07: ₱2,337,079 observed net sales" [ref=e441]'
                      - cell [ref=e442]:
                        - 'button "2023-08: ₱2,588,027 observed net sales" [ref=e443]'
                      - cell [ref=e444]:
                        - 'button "2023-09: ₱5,029,661 observed net sales" [ref=e445]'
                      - cell [ref=e446]:
                        - 'button "2023-10: ₱2,411,760 observed net sales" [ref=e447]'
                      - cell [ref=e448]:
                        - 'button "2023-11: ₱1,975,408 observed net sales" [ref=e449]'
                      - cell [ref=e450]:
                        - 'button "2023-12: ₱895,751 observed net sales" [ref=e451]'
                    - row [ref=e452]:
                      - rowheader "2024" [ref=e453]
                      - cell [ref=e454]:
                        - 'button "2024-01: ₱2,124,202 observed net sales" [ref=e455]'
                      - cell [ref=e456]:
                        - 'button "2024-02: ₱1,079,764 observed net sales" [ref=e457]'
                      - cell [ref=e458]:
                        - 'button "2024-03: ₱2,060,010 observed net sales" [ref=e459]'
                      - cell [ref=e460]:
                        - 'button "2024-04: ₱1,929,517 observed net sales" [ref=e461]'
                      - cell [ref=e462]:
                        - 'button "2024-05: ₱1,848,212 observed net sales" [ref=e463]'
                      - cell [ref=e464]:
                        - 'button "2024-06: ₱6,172,208 observed net sales" [ref=e465]'
                      - cell [ref=e466]:
                        - 'button "2024-07: ₱2,519,509 observed net sales" [ref=e467]'
                      - cell [ref=e468]:
                        - 'button "2024-08: ₱2,735,618 observed net sales" [ref=e469]'
                      - cell [ref=e470]:
                        - 'button "2024-09: ₱1,935,312 observed net sales" [ref=e471]'
                      - cell [ref=e472]:
                        - 'button "2024-10: ₱1,405,131 observed net sales" [ref=e473]'
                      - cell [ref=e474]:
                        - 'button "2024-11: ₱1,088,480 observed net sales" [ref=e475]'
                      - cell [ref=e476]:
                        - 'button "2024-12: ₱3,570,738 observed net sales" [ref=e477]'
                    - row [ref=e478]:
                      - rowheader "2025" [ref=e479]
                      - cell [ref=e480]:
                        - 'button "2025-01: ₱2,737,512 observed net sales" [ref=e481]'
                      - cell [ref=e482]:
                        - 'button "2025-02: ₱8,895,702 observed net sales" [ref=e483]'
                      - cell [ref=e484]:
                        - 'button "2025-03: ₱1,982,969 observed net sales" [ref=e485]'
                      - cell [ref=e486]:
                        - 'button "2025-04: ₱4,439,484 observed net sales" [ref=e487]'
                      - cell [ref=e488]:
                        - 'button "2025-05: ₱7,999,319 observed net sales" [ref=e489]'
                      - cell [ref=e490]:
                        - 'button "2025-06: ₱12,502,958 observed net sales" [ref=e491]'
                      - cell [ref=e492]:
                        - 'button "2025-07: ₱3,400,387 observed net sales" [ref=e493]'
                      - cell [ref=e494]:
                        - 'button "2025-08: ₱6,359,263 observed net sales" [ref=e495]'
                      - cell [ref=e496]:
                        - 'button "2025-09: ₱16,182,280 observed net sales" [ref=e497]'
                      - cell [ref=e498]:
                        - 'button "2025-10: ₱7,489,004 observed net sales" [ref=e499]'
                      - cell [ref=e500]:
                        - 'button "2025-11: ₱6,207,648 observed net sales" [ref=e501]'
                      - cell [ref=e502]:
                        - 'button "2025-12: ₱10,373,873 observed net sales" [ref=e503]'
                    - row [ref=e504]:
                      - rowheader "2026" [ref=e505]
                      - cell [ref=e506]:
                        - 'button "2026-01: ₱2,580,953 observed net sales" [ref=e507]'
                      - cell [ref=e508]:
                        - 'button "2026-02: ₱17,872,095 observed net sales" [ref=e509]'
                      - cell [ref=e510]:
                        - 'button "2026-03: ₱8,597,855 observed net sales" [ref=e511]'
                      - cell [ref=e512]:
                        - 'button "2026-04: ₱19,158,821 observed net sales" [ref=e513]'
                      - cell [ref=e514]:
                        - 'button "2026-05: ₱9,815,790 observed net sales" [ref=e515]'
                      - cell [ref=e516]:
                        - 'button "2026-06: ₱15,028,454 observed net sales" [ref=e517]'
                      - cell [ref=e518]:
                        - 'button "2026-07: ₱24,686,329 observed net sales" [ref=e519]'
                      - cell [ref=e520]:
                        - 'button "2026-08: ₱16,404,727 observed net sales" [ref=e521]'
                      - cell [ref=e522]:
                        - 'button "2026-09: ₱26,054,379 observed net sales" [ref=e523]'
                      - cell [ref=e524]:
                        - 'button "2026-10: No observation in selected scope" [ref=e525]': –
                      - cell [ref=e526]:
                        - 'button "2026-11: No observation in selected scope" [ref=e527]': –
                      - cell [ref=e528]:
                        - 'button "2026-12: No observation in selected scope" [ref=e529]': –
                - paragraph [ref=e530]: Select a month to inspect its observed net sales.
              - paragraph [ref=e531]:
                - generic [ref=e532]: "Blue: sales"
                - generic [ref=e533]: "Red: negative sales"
                - generic [ref=e534]: "White: zero"
                - generic [ref=e535]: "Gray: unavailable"
              - group [ref=e536]:
                - generic "How to read this calendar" [ref=e537] [cursor=pointer]
            - generic [ref=e538]:
              - generic [ref=e540]:
                - heading "How did gross margin change over time?" [level=2] [ref=e541]
                - paragraph [ref=e542]: All · All Time · 2017–2026 YTD · Yearly · 10/10 periods have an interpretable margin
              - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=e544]
              - group [ref=e545]:
                - generic "Margin calculation, values and coverage" [ref=e546] [cursor=pointer]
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
> 21 |     expect.soft(geometry.select.height, `single-line selector at ${width}px`).toBeLessThanOrEqual(48)
     |                                                                               ^ Error: single-line selector at 320px
  22 |     expect.soft(geometry.select.height).toBeGreaterThanOrEqual(36)
  23 |     expect.soft(geometry.documentWidth).toBeLessThanOrEqual(width + 1)
  24 |   }
  25 | })
  26 | 
```