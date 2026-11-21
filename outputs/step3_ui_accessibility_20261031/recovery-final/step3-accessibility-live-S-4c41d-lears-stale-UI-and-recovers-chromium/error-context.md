# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: step3-accessibility-live.spec.ts >> Step 3 source network clears stale UI and recovers
- Location: e2e\step3-accessibility-live.spec.ts:55:3

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.medshield-root [role="alert"]')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" with timeout 5000ms
  - waiting for locator('.medshield-root [role="alert"]')
    14 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [active] [ref=f2e1]:
  - generic [ref=f2e2]:
    - complementary [ref=f2e3]:
      - generic [ref=f2e5]:
        - img "MedShield logo" [ref=f2e7]
        - generic [ref=f2e8]:
          - generic [ref=f2e9]: MedShield
          - generic [ref=f2e10]: Pharma Corp.
      - navigation [ref=f2e11]:
        - generic [ref=f2e12]: Analytics
        - button "Overview" [ref=f2e13] [cursor=pointer]
        - button "Sales Diagnostics" [ref=f2e20] [cursor=pointer]
        - button "Product Prioritization" [ref=f2e24] [cursor=pointer]
        - button "Area Prioritization" [ref=f2e28] [cursor=pointer]
        - generic [ref=f2e33]: DSS
        - button "Forecast Modeling" [ref=f2e34] [cursor=pointer]
        - button "Prescriptive Planning" [ref=f2e37] [cursor=pointer]
        - button "Data Source" [ref=f2e41] [cursor=pointer]
        - button "View Sales Data" [ref=f2e46] [cursor=pointer]
        - button "Weather API Validation" [ref=f2e51] [cursor=pointer]
        - link "Itemized sales preview" [ref=f2e55] [cursor=pointer]:
          - /url: /itemized-preview
      - generic [ref=f2e60]:
        - group "Signed-in MedShield account" [ref=f2e62]:
          - generic [ref=f2e63]: MS
          - generic [ref=f2e64]:
            - generic [ref=f2e65]: Workspace access
            - generic [ref=f2e66]: Admin
            - generic [ref=f2e67]: admin@medshield.com
        - generic [ref=f2e70]:
          - button "Open help" [ref=f2e71] [cursor=pointer]
          - button "Log Out" [ref=f2e75] [cursor=pointer]
        - generic [ref=f2e79]: v2.5 Enterprise Decision Support
    - main [ref=f2e80]:
      - generic [ref=f2e82]:
        - button "Collapse navigation" [expanded] [ref=f2e83] [cursor=pointer]
        - generic [ref=f2e85]:
          - generic [ref=f2e86]: Recorded sales overview
          - generic [ref=f2e87]: Sales, profit and coverage
      - generic [ref=f2e88]:
        - generic [ref=f2e89]: Exclude Contracts · 2017–2026 · Approval pending
        - group [ref=f2e90]:
          - generic "Source details" [ref=f2e91]
      - generic [ref=f2e92]:
        - heading "Recorded sales overview" [level=1] [ref=f2e93]
        - region [ref=f2e94]:
          - heading "Analysis filters" [level=2] [ref=f2e95]
          - generic [ref=f2e96]:
            - generic [ref=f2e97]:
              - generic [ref=f2e98]:
                - text: Financial scope
                - combobox "Financial scope" [ref=f2e99]:
                  - option "Exclude Contracts" [selected]
                  - option "Contracts Only"
                  - option "Include Contracts — unreconciled"
              - button "Refresh scope" [ref=f2e100] [cursor=pointer]
              - status [ref=f2e101]: Applies to financial totals. Product, area, quantity, diagnostic and model analyses remain itemized-only.
            - generic [ref=f2e102]:
              - generic [ref=f2e103]: Data range
              - combobox "Data range" [ref=f2e104]:
                - option "All available years" [selected]
                - option "Study years · 2017–2025"
            - generic [ref=f2e105]:
              - generic [ref=f2e106]: Date range
              - combobox "Date range" [ref=f2e107]:
                - option "Last 3 Months"
                - option "Last 6 Months"
                - option "Last 12 Months"
                - option "All recorded dates" [selected]
                - option "Custom Date Range"
            - generic [ref=f2e109]:
              - generic [ref=f2e110]: Chart comparison
              - combobox "Chart comparison" [ref=f2e111]:
                - option "No prior-year overlay" [selected]
                - option "Same dates last year"
            - generic [ref=f2e112]:
              - generic [ref=f2e113]: Chart interval
              - combobox "Chart interval" [ref=f2e114]:
                - option "Automatic · yearly" [selected]
                - option "Monthly"
                - option "Yearly"
          - status [ref=f2e115]: "1 Jan 2017 – 30 Sep 2026 · Yearly · Latest recorded month: 2026-09"
        - generic "Selected financial scope" [ref=f2e116]: "Financial scope: Exclude Contracts"
        - generic [ref=f2e118]:
          - button "Investigate recorded sales for selected dates" [ref=f2e119] [cursor=pointer]
          - complementary "Evidence and publication status" [ref=f2e120]:
            - generic [ref=f2e121]: Financial scope · Exclude Contracts
            - generic [ref=f2e122]:
              - strong [ref=f2e123]: Forecast
              - text: · Unpublished
            - generic [ref=f2e124]:
              - strong [ref=f2e125]: Planning
              - text: · Scenarios only
            - group [ref=f2e126]:
              - generic "Publication limits" [ref=f2e127] [cursor=pointer]
          - generic [ref=f2e128]:
            - generic [ref=f2e129]:
              - generic [ref=f2e130]: Itemized net sales
              - generic [ref=f2e137]: ₱638,015,352
            - generic [ref=f2e138]:
              - generic [ref=f2e139]: Gross profit
              - generic [ref=f2e140]: ₱334,666,272
            - generic [ref=f2e141]:
              - generic [ref=f2e142]: Latest-year sales growth
              - generic [ref=f2e143]: +117.4%
            - generic [ref=f2e144]:
              - generic [ref=f2e145]: Sales record coverage
              - generic [ref=f2e146]: 107/117
          - generic [ref=f2e147]:
            - generic [ref=f2e148]:
              - generic [ref=f2e149]:
                - generic [ref=f2e150]:
                  - text: Sales performance
                  - generic [ref=f2e151]: DATABRICKS GOLD · CANDIDATE
                - generic [ref=f2e152]: All Time · 2017–2026 YTD · Yearly
              - generic [ref=f2e153]: Yearly Detail
              - generic [ref=f2e154]:
                - text: Show
                - combobox "Show" [ref=f2e155]:
                  - option "Sales and gross profit" [selected]
                  - option "Net sales"
                  - option "Gross profit"
            - article [ref=f2e157]:
              - generic [ref=f2e158]:
                - heading "All sectors" [level=3] [ref=f2e159]
                - generic [ref=f2e160]:
                  - text: Buyer sector
                  - combobox "Buyer sector" [ref=f2e161]:
                    - option "All sectors" [selected]
                    - option "Government"
                    - option "Private"
                    - option "Internal"
              - paragraph [ref=f2e162]: "All · Recorded periods — Sales: 10/10 · Gross profit: 10/10 · Year coverage varies"
              - 'img "All: Sales and gross profit (₱) over All Time · 2017–2026 YTD · Yearly. Exact values and coverage in the following table." [ref=f2e164]'
              - button "Export CSV" [ref=f2e166] [cursor=pointer]
              - group [ref=f2e167]:
                - generic "Values and coverage" [ref=f2e168] [cursor=pointer]
            - group [ref=f2e169]:
              - generic "How to read this graph" [ref=f2e170] [cursor=pointer]
            - group [ref=f2e171]:
              - generic "Data coverage and comparison notes" [ref=f2e172] [cursor=pointer]
          - generic [ref=f2e173]:
            - heading "Itemized sales · Which sector contributed most to the 2026 change?" [level=2] [ref=f2e174]
            - status [ref=f2e175]: All · selected detail; table includes All sectors · 2026-01-01 – 2026-09-30 vs 2025-01-01 – 2025-09-30 · 9/9 matched recorded months. Candidate; mapping review pending.
            - paragraph [ref=f2e176]: "The largest sector change was Government: +₱48.09M. Named-sector increases and decreases are shown below."
            - generic [ref=f2e177]:
              - generic [ref=f2e178]:
                - generic [ref=f2e179]:
                  - generic [ref=f2e180]: NET SALES CHANGE · ALL SECTORS
                  - strong [ref=f2e181]: +₱75.7M
                  - generic [ref=f2e182]: ₱64,499,873.14 → ₱140,199,402.67
                - generic [ref=f2e183]:
                  - heading "What added to or reduced the change?" [level=3] [ref=f2e184]
                  - paragraph [ref=f2e185]: "Left of zero: decrease · Right of zero: increase. Select a sector to investigate."
              - group "Sector contributions to net sales change, in Philippine pesos" [ref=f2e186]:
                - button "Government +₱48.09M 63.53% of net change" [ref=f2e187] [cursor=pointer]:
                  - generic [ref=f2e188]: Government
                  - generic [ref=f2e191]:
                    - text: +₱48.09M
                    - generic [ref=f2e192]: 63.53% of net change
                - button "Private +₱28.09M 37.11% of net change" [ref=f2e193] [cursor=pointer]:
                  - generic [ref=f2e194]: Private
                  - generic [ref=f2e197]:
                    - text: +₱28.09M
                    - generic [ref=f2e198]: 37.11% of net change
                - button "Internal −₱482.92K -0.64% of net change" [ref=f2e199] [cursor=pointer]:
                  - generic [ref=f2e200]: Internal
                  - generic [ref=f2e203]:
                    - text: −₱482.92K
                    - generic [ref=f2e204]: "-0.64% of net change"
                - generic [ref=f2e205]: ₱0
              - paragraph [ref=f2e208]: Shares use the signed net change, so they can exceed 100% or be negative when sectors offset one another. No eligible records means accounting absence, not zero demand.
            - group [ref=f2e209]:
              - generic "View sales, margins and source details" [ref=f2e210] [cursor=pointer]
            - button "Export contribution CSV" [ref=f2e212] [cursor=pointer]
            - group [ref=f2e213]:
              - generic "How this comparison works" [ref=f2e214] [cursor=pointer]
          - region "Observed sales patterns and coverage" [ref=f2e215]:
            - region [ref=f2e216]:
              - heading "Monthly averages and coverage" [level=2] [ref=f2e217]
              - generic [ref=f2e218]:
                - region [ref=f2e219]:
                  - generic [ref=f2e221]:
                    - heading "Average sales by calendar month" [level=2] [ref=f2e222]
                    - paragraph [ref=f2e223]: 107 observed months · estimates excluded
                  - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=f2e225]
                  - group [ref=f2e226]:
                    - generic "Method and observed month counts" [ref=f2e227] [cursor=pointer]
                - region [ref=f2e228]:
                  - generic [ref=f2e230]:
                    - heading "Observed months by year" [level=2] [ref=f2e231]
                    - paragraph [ref=f2e232]: 107/117 selected elapsed months observed
                  - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=f2e234]
                  - group [ref=f2e235]:
                    - generic "Coverage denominator and values" [ref=f2e236] [cursor=pointer]
            - generic [ref=f2e237]:
              - generic [ref=f2e239]:
                - heading "Monthly sales calendar" [level=2] [ref=f2e240]
                - paragraph [ref=f2e241]: "Highest observed month: 2026-09 · ₱26,054,379"
              - generic [ref=f2e242]:
                - table "Observed monthly net sales calendar" [ref=f2e243]:
                  - rowgroup [ref=f2e244]:
                    - row [ref=f2e245]:
                      - columnheader "Year" [ref=f2e246]
                      - columnheader "Jan" [ref=f2e247]
                      - columnheader "Feb" [ref=f2e248]
                      - columnheader "Mar" [ref=f2e249]
                      - columnheader "Apr" [ref=f2e250]
                      - columnheader "May" [ref=f2e251]
                      - columnheader "Jun" [ref=f2e252]
                      - columnheader "Jul" [ref=f2e253]
                      - columnheader "Aug" [ref=f2e254]
                      - columnheader "Sep" [ref=f2e255]
                      - columnheader "Oct" [ref=f2e256]
                      - columnheader "Nov" [ref=f2e257]
                      - columnheader "Dec" [ref=f2e258]
                  - rowgroup [ref=f2e259]:
                    - row [ref=f2e260]:
                      - rowheader "2017" [ref=f2e261]
                      - cell [ref=f2e262]:
                        - 'button "2017-01: ₱2,288,689 observed net sales" [ref=f2e263]'
                      - cell [ref=f2e264]:
                        - 'button "2017-02: ₱2,478,761 observed net sales" [ref=f2e265]'
                      - cell [ref=f2e266]:
                        - 'button "2017-03: ₱2,697,198 observed net sales" [ref=f2e267]'
                      - cell [ref=f2e268]:
                        - 'button "2017-04: ₱2,655,939 observed net sales" [ref=f2e269]'
                      - cell [ref=f2e270]:
                        - 'button "2017-05: No observation in selected scope" [ref=f2e271]': –
                      - cell [ref=f2e272]:
                        - 'button "2017-06: No observation in selected scope" [ref=f2e273]': –
                      - cell [ref=f2e274]:
                        - 'button "2017-07: No observation in selected scope" [ref=f2e275]': –
                      - cell [ref=f2e276]:
                        - 'button "2017-08: No observation in selected scope" [ref=f2e277]': –
                      - cell [ref=f2e278]:
                        - 'button "2017-09: ₱480 observed net sales" [ref=f2e279]'
                      - cell [ref=f2e280]:
                        - 'button "2017-10: No observation in selected scope" [ref=f2e281]': –
                      - cell [ref=f2e282]:
                        - 'button "2017-11: ₱86,200 observed net sales" [ref=f2e283]'
                      - cell [ref=f2e284]:
                        - 'button "2017-12: ₱3,900 observed net sales" [ref=f2e285]'
                    - row [ref=f2e286]:
                      - rowheader "2018" [ref=f2e287]
                      - cell [ref=f2e288]:
                        - 'button "2018-01: No observation in selected scope" [ref=f2e289]': –
                      - cell [ref=f2e290]:
                        - 'button "2018-02: No observation in selected scope" [ref=f2e291]': –
                      - cell [ref=f2e292]:
                        - 'button "2018-03: ₱3,457,921 observed net sales" [ref=f2e293]'
                      - cell [ref=f2e294]:
                        - 'button "2018-04: ₱6,403,396 observed net sales" [ref=f2e295]'
                      - cell [ref=f2e296]:
                        - 'button "2018-05: ₱4,591,195 observed net sales" [ref=f2e297]'
                      - cell [ref=f2e298]:
                        - 'button "2018-06: ₱4,599,087 observed net sales" [ref=f2e299]'
                      - cell [ref=f2e300]:
                        - 'button "2018-07: ₱5,034,975 observed net sales" [ref=f2e301]'
                      - cell [ref=f2e302]:
                        - 'button "2018-08: ₱4,085,612 observed net sales" [ref=f2e303]'
                      - cell [ref=f2e304]:
                        - 'button "2018-09: ₱4,066,997 observed net sales" [ref=f2e305]'
                      - cell [ref=f2e306]:
                        - 'button "2018-10: ₱7,274,327 observed net sales" [ref=f2e307]'
                      - cell [ref=f2e308]:
                        - 'button "2018-11: ₱7,571,264 observed net sales" [ref=f2e309]'
                      - cell [ref=f2e310]:
                        - 'button "2018-12: ₱4,534,917 observed net sales" [ref=f2e311]'
                    - row [ref=f2e312]:
                      - rowheader "2019" [ref=f2e313]
                      - cell [ref=f2e314]:
                        - 'button "2019-01: ₱4,459,965 observed net sales" [ref=f2e315]'
                      - cell [ref=f2e316]:
                        - 'button "2019-02: ₱5,473,645 observed net sales" [ref=f2e317]'
                      - cell [ref=f2e318]:
                        - 'button "2019-03: ₱6,995,759 observed net sales" [ref=f2e319]'
                      - cell [ref=f2e320]:
                        - 'button "2019-04: ₱9,438,917 observed net sales" [ref=f2e321]'
                      - cell [ref=f2e322]:
                        - 'button "2019-05: ₱9,568,922 observed net sales" [ref=f2e323]'
                      - cell [ref=f2e324]:
                        - 'button "2019-06: ₱6,948,030 observed net sales" [ref=f2e325]'
                      - cell [ref=f2e326]:
                        - 'button "2019-07: ₱8,694,463 observed net sales" [ref=f2e327]'
                      - cell [ref=f2e328]:
                        - 'button "2019-08: ₱5,568,252 observed net sales" [ref=f2e329]'
                      - cell [ref=f2e330]:
                        - 'button "2019-09: ₱5,394,351 observed net sales" [ref=f2e331]'
                      - cell [ref=f2e332]:
                        - 'button "2019-10: No observation in selected scope" [ref=f2e333]': –
                      - cell [ref=f2e334]:
                        - 'button "2019-11: No observation in selected scope" [ref=f2e335]': –
                      - cell [ref=f2e336]:
                        - 'button "2019-12: No observation in selected scope" [ref=f2e337]': –
                    - row [ref=f2e338]:
                      - rowheader "2020" [ref=f2e339]
                      - cell [ref=f2e340]:
                        - 'button "2020-01: ₱7,514,695 observed net sales" [ref=f2e341]'
                      - cell [ref=f2e342]:
                        - 'button "2020-02: ₱4,691,903 observed net sales" [ref=f2e343]'
                      - cell [ref=f2e344]:
                        - 'button "2020-03: ₱6,637,589 observed net sales" [ref=f2e345]'
                      - cell [ref=f2e346]:
                        - 'button "2020-04: ₱1,525,751 observed net sales" [ref=f2e347]'
                      - cell [ref=f2e348]:
                        - 'button "2020-05: ₱10,486,809 observed net sales" [ref=f2e349]'
                      - cell [ref=f2e350]:
                        - 'button "2020-06: ₱4,471,549 observed net sales" [ref=f2e351]'
                      - cell [ref=f2e352]:
                        - 'button "2020-07: ₱1,553,988 observed net sales" [ref=f2e353]'
                      - cell [ref=f2e354]:
                        - 'button "2020-08: ₱2,983,111 observed net sales" [ref=f2e355]'
                      - cell [ref=f2e356]:
                        - 'button "2020-09: ₱2,102,633 observed net sales" [ref=f2e357]'
                      - cell [ref=f2e358]:
                        - 'button "2020-10: ₱2,469,548 observed net sales" [ref=f2e359]'
                      - cell [ref=f2e360]:
                        - 'button "2020-11: ₱4,870,933 observed net sales" [ref=f2e361]'
                      - cell [ref=f2e362]:
                        - 'button "2020-12: ₱3,771,013 observed net sales" [ref=f2e363]'
                    - row [ref=f2e364]:
                      - rowheader "2021" [ref=f2e365]
                      - cell [ref=f2e366]:
                        - 'button "2021-01: ₱5,364,380 observed net sales" [ref=f2e367]'
                      - cell [ref=f2e368]:
                        - 'button "2021-02: ₱3,682,482 observed net sales" [ref=f2e369]'
                      - cell [ref=f2e370]:
                        - 'button "2021-03: ₱2,318,361 observed net sales" [ref=f2e371]'
                      - cell [ref=f2e372]:
                        - 'button "2021-04: ₱4,928,900 observed net sales" [ref=f2e373]'
                      - cell [ref=f2e374]:
                        - 'button "2021-05: ₱2,012,917 observed net sales" [ref=f2e375]'
                      - cell [ref=f2e376]:
                        - 'button "2021-06: ₱5,225,498 observed net sales" [ref=f2e377]'
                      - cell [ref=f2e378]:
                        - 'button "2021-07: ₱9,573,660 observed net sales" [ref=f2e379]'
                      - cell [ref=f2e380]:
                        - 'button "2021-08: ₱10,533,740 observed net sales" [ref=f2e381]'
                      - cell [ref=f2e382]:
                        - 'button "2021-09: ₱8,287,060 observed net sales" [ref=f2e383]'
                      - cell [ref=f2e384]:
                        - 'button "2021-10: ₱15,279,604 observed net sales" [ref=f2e385]'
                      - cell [ref=f2e386]:
                        - 'button "2021-11: ₱6,713,804 observed net sales" [ref=f2e387]'
                      - cell [ref=f2e388]:
                        - 'button "2021-12: ₱3,939,801 observed net sales" [ref=f2e389]'
                    - row [ref=f2e390]:
                      - rowheader "2022" [ref=f2e391]
                      - cell [ref=f2e392]:
                        - 'button "2022-01: ₱5,270,834 observed net sales" [ref=f2e393]'
                      - cell [ref=f2e394]:
                        - 'button "2022-02: ₱10,568,697 observed net sales" [ref=f2e395]'
                      - cell [ref=f2e396]:
                        - 'button "2022-03: ₱5,791,538 observed net sales" [ref=f2e397]'
                      - cell [ref=f2e398]:
                        - 'button "2022-04: ₱5,638,890 observed net sales" [ref=f2e399]'
                      - cell [ref=f2e400]:
                        - 'button "2022-05: ₱3,871,579 observed net sales" [ref=f2e401]'
                      - cell [ref=f2e402]:
                        - 'button "2022-06: ₱10,350,221 observed net sales" [ref=f2e403]'
                      - cell [ref=f2e404]:
                        - 'button "2022-07: ₱3,049,922 observed net sales" [ref=f2e405]'
                      - cell [ref=f2e406]:
                        - 'button "2022-08: ₱2,138,525 observed net sales" [ref=f2e407]'
                      - cell [ref=f2e408]:
                        - 'button "2022-09: ₱6,498,971 observed net sales" [ref=f2e409]'
                      - cell [ref=f2e410]:
                        - 'button "2022-10: ₱2,788,157 observed net sales" [ref=f2e411]'
                      - cell [ref=f2e412]:
                        - 'button "2022-11: ₱3,642,192 observed net sales" [ref=f2e413]'
                      - cell [ref=f2e414]:
                        - 'button "2022-12: ₱3,625,465 observed net sales" [ref=f2e415]'
                    - row [ref=f2e416]:
                      - rowheader "2023" [ref=f2e417]
                      - cell [ref=f2e418]:
                        - 'button "2023-01: ₱7,844,551 observed net sales" [ref=f2e419]'
                      - cell [ref=f2e420]:
                        - 'button "2023-02: ₱13,794,078 observed net sales" [ref=f2e421]'
                      - cell [ref=f2e422]:
                        - 'button "2023-03: ₱2,344,746 observed net sales" [ref=f2e423]'
                      - cell [ref=f2e424]:
                        - 'button "2023-04: ₱1,559,603 observed net sales" [ref=f2e425]'
                      - cell [ref=f2e426]:
                        - 'button "2023-05: ₱14,537,368 observed net sales" [ref=f2e427]'
                      - cell [ref=f2e428]:
                        - 'button "2023-06: ₱6,910,935 observed net sales" [ref=f2e429]'
                      - cell [ref=f2e430]:
                        - 'button "2023-07: ₱2,337,079 observed net sales" [ref=f2e431]'
                      - cell [ref=f2e432]:
                        - 'button "2023-08: ₱2,588,027 observed net sales" [ref=f2e433]'
                      - cell [ref=f2e434]:
                        - 'button "2023-09: ₱5,029,661 observed net sales" [ref=f2e435]'
                      - cell [ref=f2e436]:
                        - 'button "2023-10: ₱2,411,760 observed net sales" [ref=f2e437]'
                      - cell [ref=f2e438]:
                        - 'button "2023-11: ₱1,975,408 observed net sales" [ref=f2e439]'
                      - cell [ref=f2e440]:
                        - 'button "2023-12: ₱895,751 observed net sales" [ref=f2e441]'
                    - row [ref=f2e442]:
                      - rowheader "2024" [ref=f2e443]
                      - cell [ref=f2e444]:
                        - 'button "2024-01: ₱2,124,202 observed net sales" [ref=f2e445]'
                      - cell [ref=f2e446]:
                        - 'button "2024-02: ₱1,079,764 observed net sales" [ref=f2e447]'
                      - cell [ref=f2e448]:
                        - 'button "2024-03: ₱2,060,010 observed net sales" [ref=f2e449]'
                      - cell [ref=f2e450]:
                        - 'button "2024-04: ₱1,929,517 observed net sales" [ref=f2e451]'
                      - cell [ref=f2e452]:
                        - 'button "2024-05: ₱1,848,212 observed net sales" [ref=f2e453]'
                      - cell [ref=f2e454]:
                        - 'button "2024-06: ₱6,172,208 observed net sales" [ref=f2e455]'
                      - cell [ref=f2e456]:
                        - 'button "2024-07: ₱2,519,509 observed net sales" [ref=f2e457]'
                      - cell [ref=f2e458]:
                        - 'button "2024-08: ₱2,735,618 observed net sales" [ref=f2e459]'
                      - cell [ref=f2e460]:
                        - 'button "2024-09: ₱1,935,312 observed net sales" [ref=f2e461]'
                      - cell [ref=f2e462]:
                        - 'button "2024-10: ₱1,405,131 observed net sales" [ref=f2e463]'
                      - cell [ref=f2e464]:
                        - 'button "2024-11: ₱1,088,480 observed net sales" [ref=f2e465]'
                      - cell [ref=f2e466]:
                        - 'button "2024-12: ₱3,570,738 observed net sales" [ref=f2e467]'
                    - row [ref=f2e468]:
                      - rowheader "2025" [ref=f2e469]
                      - cell [ref=f2e470]:
                        - 'button "2025-01: ₱2,737,512 observed net sales" [ref=f2e471]'
                      - cell [ref=f2e472]:
                        - 'button "2025-02: ₱8,895,702 observed net sales" [ref=f2e473]'
                      - cell [ref=f2e474]:
                        - 'button "2025-03: ₱1,982,969 observed net sales" [ref=f2e475]'
                      - cell [ref=f2e476]:
                        - 'button "2025-04: ₱4,439,484 observed net sales" [ref=f2e477]'
                      - cell [ref=f2e478]:
                        - 'button "2025-05: ₱7,999,319 observed net sales" [ref=f2e479]'
                      - cell [ref=f2e480]:
                        - 'button "2025-06: ₱12,502,958 observed net sales" [ref=f2e481]'
                      - cell [ref=f2e482]:
                        - 'button "2025-07: ₱3,400,387 observed net sales" [ref=f2e483]'
                      - cell [ref=f2e484]:
                        - 'button "2025-08: ₱6,359,263 observed net sales" [ref=f2e485]'
                      - cell [ref=f2e486]:
                        - 'button "2025-09: ₱16,182,280 observed net sales" [ref=f2e487]'
                      - cell [ref=f2e488]:
                        - 'button "2025-10: ₱7,489,004 observed net sales" [ref=f2e489]'
                      - cell [ref=f2e490]:
                        - 'button "2025-11: ₱6,207,648 observed net sales" [ref=f2e491]'
                      - cell [ref=f2e492]:
                        - 'button "2025-12: ₱10,373,873 observed net sales" [ref=f2e493]'
                    - row [ref=f2e494]:
                      - rowheader "2026" [ref=f2e495]
                      - cell [ref=f2e496]:
                        - 'button "2026-01: ₱2,580,953 observed net sales" [ref=f2e497]'
                      - cell [ref=f2e498]:
                        - 'button "2026-02: ₱17,872,095 observed net sales" [ref=f2e499]'
                      - cell [ref=f2e500]:
                        - 'button "2026-03: ₱8,597,855 observed net sales" [ref=f2e501]'
                      - cell [ref=f2e502]:
                        - 'button "2026-04: ₱19,158,821 observed net sales" [ref=f2e503]'
                      - cell [ref=f2e504]:
                        - 'button "2026-05: ₱9,815,790 observed net sales" [ref=f2e505]'
                      - cell [ref=f2e506]:
                        - 'button "2026-06: ₱15,028,454 observed net sales" [ref=f2e507]'
                      - cell [ref=f2e508]:
                        - 'button "2026-07: ₱24,686,329 observed net sales" [ref=f2e509]'
                      - cell [ref=f2e510]:
                        - 'button "2026-08: ₱16,404,727 observed net sales" [ref=f2e511]'
                      - cell [ref=f2e512]:
                        - 'button "2026-09: ₱26,054,379 observed net sales" [ref=f2e513]'
                      - cell [ref=f2e514]:
                        - 'button "2026-10: No observation in selected scope" [ref=f2e515]': –
                      - cell [ref=f2e516]:
                        - 'button "2026-11: No observation in selected scope" [ref=f2e517]': –
                      - cell [ref=f2e518]:
                        - 'button "2026-12: No observation in selected scope" [ref=f2e519]': –
                - paragraph [ref=f2e520]: Select a month to inspect its observed net sales.
              - paragraph [ref=f2e521]:
                - generic [ref=f2e522]: "Blue: sales"
                - generic [ref=f2e523]: "Red: negative sales"
                - generic [ref=f2e524]: "White: zero"
                - generic [ref=f2e525]: "Gray: unavailable"
              - group [ref=f2e526]:
                - generic "How to read this calendar" [ref=f2e527] [cursor=pointer]
            - generic [ref=f2e528]:
              - generic [ref=f2e530]:
                - heading "How did gross margin change over time?" [level=2] [ref=f2e531]
                - paragraph [ref=f2e532]: All · All Time · 2017–2026 YTD · Yearly · 10/10 periods have an interpretable margin
              - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=f2e534]
              - group [ref=f2e535]:
                - generic "Margin calculation, values and coverage" [ref=f2e536] [cursor=pointer]
  - button "Open Next.js Dev Tools" [ref=f2e542] [cursor=pointer]
  - alert [ref=f2e546]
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
> 77  |     await expect(page.locator('.medshield-root [role="alert"]')).toHaveCount(0)
      |                                                                  ^ Error: expect(locator).toHaveCount(expected) failed
  78  |     await writeFile(info.outputPath('recovery.json'), JSON.stringify({ failure, intercepted,
  79  |       stale_analytics_removed: true, ready_after_override_removed: true,
  80  |       real_warehouse_outage: false, hosted_or_disaster_recovery_verified: false }, null, 2))
  81  |   })
  82  | }
  83  | 
  84  | test('Step 3 blank Planning expanded fields retain names and keyboard access', async ({ page }, info) => {
  85  |   test.setTimeout(180000)
  86  |   page.setDefaultTimeout(15000)
  87  |   await signInToReadyDashboard(page)
  88  |   await page.locator('[data-dashboard-page="inventory"]').click()
  89  |   await page.selectOption('#planTerritory', 'all')
  90  |   await expect.poll(() => page.locator('#planInputs input').count(), { timeout: 90000 }).toBeGreaterThan(0)
  91  |   const records: unknown[] = []
  92  |   for (const width of [1440, 824, 390]) {
  93  |     await page.setViewportSize({ width, height: 900 })
  94  |     const active = page.locator('#page-inventory')
  95  |     let opened = 0
  96  |     while (await active.locator('details:not([open]) > summary:visible').count()) {
  97  |       expect(opened).toBeLessThan(100)
  98  |       await active.locator('details:not([open]) > summary:visible').first().press('Enter')
  99  |       opened++
  100 |     }
  101 |     const inputs = page.locator('#planInputs input')
  102 |     expect(await inputs.evaluateAll(nodes => nodes.every(n => (n as HTMLInputElement).value === ''))).toBe(true)
  103 |     await expect(page.locator('#planAcknowledged')).not.toBeChecked()
  104 |     await expect(page.locator('#planExport')).toBeDisabled()
  105 |     await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  106 |     const violations = await active.evaluate(async element => {
  107 |       const result = await (window as any).axe.run(element, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } })
  108 |       return result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, html: n.html })) }))
  109 |     })
  110 |     await inputs.first().focus()
  111 |     for (let step = 0; step < 20; step++) {
  112 |       expect(await page.evaluate(() => !!document.activeElement?.closest('#page-inventory') && !document.activeElement?.closest('[inert]'))).toBe(true)
  113 |       await page.keyboard.press('Tab')
  114 |     }
  115 |     records.push({ width, opened, blank_inputs: await inputs.count(), focus_steps: 20, violations })
  116 |     await writeFile(info.outputPath('planning.json'), JSON.stringify(records, null, 2))
  117 |     await page.screenshot({ path: info.outputPath(`planning-expanded-${width}.png`), animations: 'disabled' })
  118 |     expect.soft(violations, `Planning expanded at ${width}`).toEqual([])
  119 |   }
  120 | })
  121 | 
  122 | test('Step 3 expanded research regions and help keyboard behavior', async ({ page }, info) => {
  123 |   test.setTimeout(240000)
  124 |   page.setDefaultTimeout(15000)
  125 |   await signInToReadyDashboard(page)
  126 |   await page.emulateMedia({ reducedMotion: 'reduce' })
  127 |   const records: unknown[] = []
  128 |   for (const width of [1440, 824, 390]) {
  129 |     await page.setViewportSize({ width, height: 900 })
  130 |     await expect(page.locator('body')).toHaveAttribute('data-nav-state', width <= 1024 ? 'hidden' : 'expanded')
  131 |     for (const id of ['products', 'forecast']) {
  132 |       if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  133 |       await page.locator(`[data-dashboard-page="${id}"]`).click()
  134 |       const active = page.locator(`#page-${id}`)
  135 |       let expanded = 0
  136 |       // Responsive rendering can replace evidence rows; rediscover each summary.
  137 |       while (await active.locator('details:not([open]) > summary:visible').count()) {
  138 |         expect(expanded, 'bounded expansion must finish').toBeLessThan(100)
  139 |         await active.locator('details:not([open]) > summary:visible').first().press('Enter')
  140 |         expanded++
  141 |       }
  142 |       await page.addScriptTag({ path: path.resolve('node_modules/axe-core/axe.min.js') })
  143 |       const violations = await active.evaluate(async element => {
  144 |         const result = await (window as any).axe.run(element, {
  145 |           runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] },
  146 |         })
  147 |         return result.violations.map((v: any) => ({ id: v.id, nodes: v.nodes.map((n: any) => ({ target: n.target, html: n.html, summary: n.failureSummary })) }))
  148 |       })
  149 |       const wrappers = active.locator('.abc-scroll,.tournament-scroll,.regional-php-scroll')
  150 |       for (const wrapper of await wrappers.all()) {
  151 |         await expect(wrapper).toHaveAttribute('role', 'region')
  152 |         await expect(wrapper).toHaveAttribute('aria-label', /.+/)
  153 |         await wrapper.focus()
  154 |         await expect(wrapper).toBeFocused()
  155 |         const before = await wrapper.evaluate(e => e.scrollLeft)
  156 |         await wrapper.press('ArrowRight')
  157 |         const state = await wrapper.evaluate(e => ({ left: e.scrollLeft, width: e.clientWidth, scrollWidth: e.scrollWidth,
  158 |           outline: getComputedStyle(e).outlineStyle }))
  159 |         expect(state.outline).not.toBe('none')
  160 |         if (state.scrollWidth > state.width + 1) await expect.poll(() => wrapper.evaluate(e => e.scrollLeft)).toBeGreaterThan(before)
  161 |       }
  162 |       records.push({ width, id, expanded, regions: await wrappers.count(), violations })
  163 |       await writeFile(info.outputPath('expanded.json'), JSON.stringify(records, null, 2))
  164 |       await page.screenshot({ path: info.outputPath(`${id}-expanded-${width}.png`), fullPage: true, animations: 'disabled' })
  165 |       expect.soft(violations, `${id} expanded at ${width}`).toEqual([])
  166 |     }
  167 |     if (width <= 1024 && await page.locator('.nav-toggle').getAttribute('aria-expanded') !== 'true') await page.locator('.nav-toggle').click()
  168 |     const opener = page.getByRole('button', { name: 'Open help', exact: true })
  169 |     await opener.focus(); await opener.press('Enter')
  170 |     const dialog = page.getByRole('dialog')
  171 |     await expect(dialog).toBeVisible()
  172 |     await expect(dialog).toHaveAccessibleName(/.+/)
  173 |     for (let i = 0; i < 8; i++) {
  174 |       await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab')
  175 |       expect(await dialog.evaluate(d => d.contains(document.activeElement))).toBe(true)
  176 |     }
  177 |     await page.keyboard.press('Escape')
```