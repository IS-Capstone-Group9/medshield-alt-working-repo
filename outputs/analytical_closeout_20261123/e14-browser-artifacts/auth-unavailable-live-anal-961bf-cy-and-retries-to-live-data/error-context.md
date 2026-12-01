# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth-unavailable-live.spec.ts >> analytical source outage hides analytics, identifies the dependency and retries to live data
- Location: e2e\auth-unavailable-live.spec.ts:12:4

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('.medshield-root [role="alert"]')
Expected: 0
Received: 2
Timeout:  8000ms

Call log:
  - Expect "toHaveCount" with timeout 8000ms
  - waiting for locator('.medshield-root [role="alert"]')
    19 × locator resolved to 2 elements
       - unexpected value "2"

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
      - navigation "Main navigation" [ref=f2e11]:
        - group "Overview" [ref=f2e12]:
          - button "Overview" [ref=f2e13] [cursor=pointer]
        - group "Sales" [ref=f2e20]:
          - button "Sales Analysis" [ref=f2e22] [cursor=pointer]
          - button "Product Sales" [ref=f2e27] [cursor=pointer]
          - button "Sales by Area" [ref=f2e32] [cursor=pointer]
        - group "Planning" [ref=f2e37]:
          - button "Sales Forecasts" [ref=f2e39] [cursor=pointer]
          - button "Inventory Planning" [ref=f2e44] [cursor=pointer]
        - group "Data & checks" [ref=f2e50]:
          - button "Data Sources" [ref=f2e52] [cursor=pointer]
          - button "Sales Records" [ref=f2e58] [cursor=pointer]
          - link "Itemized Sales Preview" [ref=f2e63] [cursor=pointer]:
            - /url: /itemized-preview
          - button "Weather Data Checks" [ref=f2e68] [cursor=pointer]
      - generic [ref=f2e72]:
        - group "Signed-in MedShield account" [ref=f2e74]:
          - generic [ref=f2e75]: MS
          - generic [ref=f2e76]:
            - generic [ref=f2e77]: Workspace access
            - generic [ref=f2e78]: Ads
            - generic [ref=f2e79]: adrianbenedicto.11@gmail.com
        - generic [ref=f2e82]:
          - button "Open help" [ref=f2e83] [cursor=pointer]:
            - generic [ref=f2e87]: Help
          - button "Sign out" [ref=f2e88] [cursor=pointer]
    - main [ref=f2e93]:
      - generic [ref=f2e95]:
        - button "Collapse navigation" [expanded] [ref=f2e96] [cursor=pointer]
        - heading "Overview" [level=1] [ref=f2e99]
      - group [ref=f2e101]:
        - generic "Source details" [ref=f2e102]
      - generic [ref=f2e103]:
        - generic [ref=f2e104]:
          - generic [ref=f2e105]:
            - heading "Sales overview" [level=1] [ref=f2e106]
            - generic [ref=f2e107]: Sales approved
          - generic [ref=f2e109]:
            - paragraph [ref=f2e110]: Jan 2017–Sep 2026 · Yearly · All sectors
            - group "Filters" [ref=f2e111]:
              - generic [ref=f2e112]:
                - generic [ref=f2e113]: Interval
                - group "Interval" [ref=f2e114]:
                  - button "Yearly" [pressed] [ref=f2e115] [cursor=pointer]
                  - button "Monthly" [ref=f2e116] [cursor=pointer]
            - button "Export CSV" [ref=f2e117] [cursor=pointer]
            - button "Filters" [ref=f2e118] [cursor=pointer]
        - generic [ref=f2e122]:
          - region "Monthly overview" [ref=f2e123]:
            - group "Headline metrics" [ref=f2e124]:
              - generic "₱638,015,351.53" [ref=f2e125]:
                - generic [ref=f2e126]: Net sales
                - generic [ref=f2e127]: ₱638.0M
                - generic [ref=f2e128]: Jan 2017–Sep 2026
              - generic "Jan–Sep 2026 vs Jan–Sep 2025" [ref=f2e129]:
                - generic [ref=f2e130]: Sales growth
                - generic [ref=f2e131]: ▲ +117.4%
                - generic [ref=f2e132]: vs Jan–Sep 2025 · 9 matched months
              - generic "47.1%" [ref=f2e133]:
                - generic [ref=f2e134]: Latest gross margin
                - generic [ref=f2e135]: ≈47%
                - generic [ref=f2e136]: September 2026
              - generic [ref=f2e137]:
                - generic [ref=f2e138]: Sales records
                - generic [ref=f2e139]: 107 of 117
                - generic [ref=f2e140]: months recorded · Jan 2017–Sep 2026
            - region [ref=f2e143]:
              - generic [ref=f2e144]:
                - generic [ref=f2e145]:
                  - heading "Yearly performance" [level=2] [ref=f2e146]
                  - paragraph [ref=f2e147]: Net sales · recorded months only · partial years are labelled; missing records are not zero
                - group "Measure" [ref=f2e148]:
                  - button "Net sales" [pressed] [ref=f2e149] [cursor=pointer]
                  - button "Gross profit" [ref=f2e150] [cursor=pointer]
                  - button "Gross margin" [ref=f2e151] [cursor=pointer]
              - paragraph [ref=f2e152]:
                - generic [ref=f2e153]: Net sales, selected months (recorded)
              - generic [ref=f2e156]:
                - img "Yearly line performance chart; exact values in the table below" [ref=f2e157]
                - group "Exact values by month. Use the arrow keys to move between months.":
                  - 'button "2017 · 7/12 months: ₱10.21M" [ref=f2e158]'
                  - 'button "2018 · 10/12 months: ₱51.62M" [ref=f2e159]'
                  - 'button "2019 · 9/12 months: ₱62.54M" [ref=f2e160]'
                  - 'button "2020: ₱53.08M" [ref=f2e161]'
                  - 'button "2021: ₱77.86M" [ref=f2e162]'
                  - 'button "2022: ₱63.23M" [ref=f2e163]'
                  - 'button "2023: ₱62.23M" [ref=f2e164]'
                  - 'button "2024: ₱28.47M" [ref=f2e165]'
                  - 'button "2025: ₱88.57M" [ref=f2e166]'
                  - 'button "2026 YTD: ₱140.20M" [ref=f2e167]'
              - generic [ref=f2e168]:
                - group [ref=f2e169]:
                  - generic "▸ View yearly values" [ref=f2e170] [cursor=pointer]
                - generic [ref=f2e171]: Hover, or focus a year and use the arrow keys, for its exact value. Missing records stay blank; real zeros sit on the zero line.
            - generic [ref=f2e172]:
              - generic [ref=f2e173]:
                - generic [ref=f2e174]:
                  - heading "Sales change by buyer sector" [level=2] [ref=f2e175]
                  - paragraph [ref=f2e177]: All sectors · Jan–Sep 2026 vs Jan–Sep 2025 · 9 of 9 matched recorded months
                  - paragraph [ref=f2e178]: Candidate · Buyer mapping under review
                  - generic [ref=f2e179]: +₱75.7M
                - status [ref=f2e180]: All · selected detail; table includes All sectors · 2026-01-01 – 2026-09-30 vs 2025-01-01 – 2025-09-30 · 9/9 matched recorded months. Candidate; mapping review pending.
                - paragraph [ref=f2e181]: "The largest sector change was Government: +₱48.09M. Named-sector increases and decreases are shown below."
                - generic [ref=f2e182]:
                  - heading "Government contributed the most to the increase." [level=3] [ref=f2e185]
                  - group "Sector contributions to net sales change, in Philippine pesos" [ref=f2e186]:
                    - button "Government +₱48.09M" [ref=f2e187] [cursor=pointer]:
                      - generic [ref=f2e188]: Government
                      - generic [ref=f2e191]: +₱48.09M
                    - button "Private +₱28.09M" [ref=f2e192] [cursor=pointer]:
                      - generic [ref=f2e193]: Private
                      - generic [ref=f2e196]: +₱28.09M
                    - button "Internal −₱482.92K" [ref=f2e197] [cursor=pointer]:
                      - generic [ref=f2e198]: Internal
                      - generic [ref=f2e201]: −₱482.92K
                    - generic [ref=f2e202]: ₱0
                - group [ref=f2e205]:
                  - generic "▸ View sector details" [ref=f2e206] [cursor=pointer]
                  - text: ▸ ▸
              - button "Sales outlook Estimates unavailable Forecast evidence · open for details" [ref=f2e208] [cursor=pointer]:
                - generic [ref=f2e209]:
                  - strong [ref=f2e210]: Sales outlook
                  - generic [ref=f2e211]: Estimates unavailable
                  - emphasis [ref=f2e212]: Forecast evidence · open for details
                - generic [ref=f2e213]: ›
            - region [ref=f2e214]:
              - heading "Sales history" [level=2] [ref=f2e215]
              - region "Observed sales patterns and coverage" [ref=f2e217]:
                - region [ref=f2e218]:
                  - heading "Monthly averages and coverage" [level=2] [ref=f2e219]
                  - generic [ref=f2e220]:
                    - region [ref=f2e221]:
                      - generic [ref=f2e223]:
                        - heading "Average net sales by month" [level=2] [ref=f2e224]
                        - paragraph [ref=f2e225]: 107 recorded months · Estimates excluded
                      - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=f2e227]
                      - group [ref=f2e228]:
                        - generic "▸ Method and observed month counts" [ref=f2e229] [cursor=pointer]
                    - region [ref=f2e230]:
                      - generic [ref=f2e232]:
                        - heading "Sales record coverage by year" [level=2] [ref=f2e233]
                        - paragraph [ref=f2e234]: 107 of 117 elapsed months recorded
                      - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=f2e236]
                      - group [ref=f2e237]:
                        - generic "▸ Coverage denominator and values" [ref=f2e238] [cursor=pointer]
                - generic [ref=f2e239]:
                  - generic [ref=f2e241]:
                    - heading "Monthly sales calendar" [level=2] [ref=f2e242]
                    - paragraph [ref=f2e243]: "Highest observed month: 2026-09 · ₱26,054,379"
                  - generic [ref=f2e244]:
                    - table "Monthly net sales calendar. Colour bands show sales amounts, not performance targets." [ref=f2e245]:
                      - rowgroup [ref=f2e246]:
                        - row [ref=f2e247]:
                          - columnheader "Year" [ref=f2e248]
                          - columnheader "Jan" [ref=f2e249]
                          - columnheader "Feb" [ref=f2e250]
                          - columnheader "Mar" [ref=f2e251]
                          - columnheader "Apr" [ref=f2e252]
                          - columnheader "May" [ref=f2e253]
                          - columnheader "Jun" [ref=f2e254]
                          - columnheader "Jul" [ref=f2e255]
                          - columnheader "Aug" [ref=f2e256]
                          - columnheader "Sep" [ref=f2e257]
                          - columnheader "Oct" [ref=f2e258]
                          - columnheader "Nov" [ref=f2e259]
                          - columnheader "Dec" [ref=f2e260]
                      - rowgroup [ref=f2e261]:
                        - row [ref=f2e262]:
                          - rowheader "2017" [ref=f2e263]
                          - cell [ref=f2e264]:
                            - 'button "2017-01: ₱2,288,689 observed net sales" [ref=f2e265] [cursor=pointer]'
                          - cell [ref=f2e266]:
                            - 'button "2017-02: ₱2,478,761 observed net sales" [ref=f2e267] [cursor=pointer]'
                          - cell [ref=f2e268]:
                            - 'button "2017-03: ₱2,697,198 observed net sales" [ref=f2e269] [cursor=pointer]'
                          - cell [ref=f2e270]:
                            - 'button "2017-04: ₱2,655,939 observed net sales" [ref=f2e271] [cursor=pointer]'
                          - cell [ref=f2e272]:
                            - 'button "2017-05: No observation in selected scope" [ref=f2e273] [cursor=pointer]': –
                          - cell [ref=f2e274]:
                            - 'button "2017-06: No observation in selected scope" [ref=f2e275] [cursor=pointer]': –
                          - cell [ref=f2e276]:
                            - 'button "2017-07: No observation in selected scope" [ref=f2e277] [cursor=pointer]': –
                          - cell [ref=f2e278]:
                            - 'button "2017-08: No observation in selected scope" [ref=f2e279] [cursor=pointer]': –
                          - cell [ref=f2e280]:
                            - 'button "2017-09: ₱480 observed net sales" [ref=f2e281] [cursor=pointer]'
                          - cell [ref=f2e282]:
                            - 'button "2017-10: No observation in selected scope" [ref=f2e283] [cursor=pointer]': –
                          - cell [ref=f2e284]:
                            - 'button "2017-11: ₱86,200 observed net sales" [ref=f2e285] [cursor=pointer]'
                          - cell [ref=f2e286]:
                            - 'button "2017-12: ₱3,900 observed net sales" [ref=f2e287] [cursor=pointer]'
                        - row [ref=f2e288]:
                          - rowheader "2018" [ref=f2e289]
                          - cell [ref=f2e290]:
                            - 'button "2018-01: No observation in selected scope" [ref=f2e291] [cursor=pointer]': –
                          - cell [ref=f2e292]:
                            - 'button "2018-02: No observation in selected scope" [ref=f2e293] [cursor=pointer]': –
                          - cell [ref=f2e294]:
                            - 'button "2018-03: ₱3,457,921 observed net sales" [ref=f2e295] [cursor=pointer]'
                          - cell [ref=f2e296]:
                            - 'button "2018-04: ₱6,403,396 observed net sales" [ref=f2e297] [cursor=pointer]'
                          - cell [ref=f2e298]:
                            - 'button "2018-05: ₱4,591,195 observed net sales" [ref=f2e299] [cursor=pointer]'
                          - cell [ref=f2e300]:
                            - 'button "2018-06: ₱4,599,087 observed net sales" [ref=f2e301] [cursor=pointer]'
                          - cell [ref=f2e302]:
                            - 'button "2018-07: ₱5,034,975 observed net sales" [ref=f2e303] [cursor=pointer]'
                          - cell [ref=f2e304]:
                            - 'button "2018-08: ₱4,085,612 observed net sales" [ref=f2e305] [cursor=pointer]'
                          - cell [ref=f2e306]:
                            - 'button "2018-09: ₱4,066,997 observed net sales" [ref=f2e307] [cursor=pointer]'
                          - cell [ref=f2e308]:
                            - 'button "2018-10: ₱7,274,327 observed net sales" [ref=f2e309] [cursor=pointer]'
                          - cell [ref=f2e310]:
                            - 'button "2018-11: ₱7,571,264 observed net sales" [ref=f2e311] [cursor=pointer]'
                          - cell [ref=f2e312]:
                            - 'button "2018-12: ₱4,534,917 observed net sales" [ref=f2e313] [cursor=pointer]'
                        - row [ref=f2e314]:
                          - rowheader "2019" [ref=f2e315]
                          - cell [ref=f2e316]:
                            - 'button "2019-01: ₱4,459,965 observed net sales" [ref=f2e317] [cursor=pointer]'
                          - cell [ref=f2e318]:
                            - 'button "2019-02: ₱5,473,645 observed net sales" [ref=f2e319] [cursor=pointer]'
                          - cell [ref=f2e320]:
                            - 'button "2019-03: ₱6,995,759 observed net sales" [ref=f2e321] [cursor=pointer]'
                          - cell [ref=f2e322]:
                            - 'button "2019-04: ₱9,438,917 observed net sales" [ref=f2e323] [cursor=pointer]'
                          - cell [ref=f2e324]:
                            - 'button "2019-05: ₱9,568,922 observed net sales" [ref=f2e325] [cursor=pointer]'
                          - cell [ref=f2e326]:
                            - 'button "2019-06: ₱6,948,030 observed net sales" [ref=f2e327] [cursor=pointer]'
                          - cell [ref=f2e328]:
                            - 'button "2019-07: ₱8,694,463 observed net sales" [ref=f2e329] [cursor=pointer]'
                          - cell [ref=f2e330]:
                            - 'button "2019-08: ₱5,568,252 observed net sales" [ref=f2e331] [cursor=pointer]'
                          - cell [ref=f2e332]:
                            - 'button "2019-09: ₱5,394,351 observed net sales" [ref=f2e333] [cursor=pointer]'
                          - cell [ref=f2e334]:
                            - 'button "2019-10: No observation in selected scope" [ref=f2e335] [cursor=pointer]': –
                          - cell [ref=f2e336]:
                            - 'button "2019-11: No observation in selected scope" [ref=f2e337] [cursor=pointer]': –
                          - cell [ref=f2e338]:
                            - 'button "2019-12: No observation in selected scope" [ref=f2e339] [cursor=pointer]': –
                        - row [ref=f2e340]:
                          - rowheader "2020" [ref=f2e341]
                          - cell [ref=f2e342]:
                            - 'button "2020-01: ₱7,514,695 observed net sales" [ref=f2e343] [cursor=pointer]'
                          - cell [ref=f2e344]:
                            - 'button "2020-02: ₱4,691,903 observed net sales" [ref=f2e345] [cursor=pointer]'
                          - cell [ref=f2e346]:
                            - 'button "2020-03: ₱6,637,589 observed net sales" [ref=f2e347] [cursor=pointer]'
                          - cell [ref=f2e348]:
                            - 'button "2020-04: ₱1,525,751 observed net sales" [ref=f2e349] [cursor=pointer]'
                          - cell [ref=f2e350]:
                            - 'button "2020-05: ₱10,486,809 observed net sales" [ref=f2e351] [cursor=pointer]'
                          - cell [ref=f2e352]:
                            - 'button "2020-06: ₱4,471,549 observed net sales" [ref=f2e353] [cursor=pointer]'
                          - cell [ref=f2e354]:
                            - 'button "2020-07: ₱1,553,988 observed net sales" [ref=f2e355] [cursor=pointer]'
                          - cell [ref=f2e356]:
                            - 'button "2020-08: ₱2,983,111 observed net sales" [ref=f2e357] [cursor=pointer]'
                          - cell [ref=f2e358]:
                            - 'button "2020-09: ₱2,102,633 observed net sales" [ref=f2e359] [cursor=pointer]'
                          - cell [ref=f2e360]:
                            - 'button "2020-10: ₱2,469,548 observed net sales" [ref=f2e361] [cursor=pointer]'
                          - cell [ref=f2e362]:
                            - 'button "2020-11: ₱4,870,933 observed net sales" [ref=f2e363] [cursor=pointer]'
                          - cell [ref=f2e364]:
                            - 'button "2020-12: ₱3,771,013 observed net sales" [ref=f2e365] [cursor=pointer]'
                        - row [ref=f2e366]:
                          - rowheader "2021" [ref=f2e367]
                          - cell [ref=f2e368]:
                            - 'button "2021-01: ₱5,364,380 observed net sales" [ref=f2e369] [cursor=pointer]'
                          - cell [ref=f2e370]:
                            - 'button "2021-02: ₱3,682,482 observed net sales" [ref=f2e371] [cursor=pointer]'
                          - cell [ref=f2e372]:
                            - 'button "2021-03: ₱2,318,361 observed net sales" [ref=f2e373] [cursor=pointer]'
                          - cell [ref=f2e374]:
                            - 'button "2021-04: ₱4,928,900 observed net sales" [ref=f2e375] [cursor=pointer]'
                          - cell [ref=f2e376]:
                            - 'button "2021-05: ₱2,012,917 observed net sales" [ref=f2e377] [cursor=pointer]'
                          - cell [ref=f2e378]:
                            - 'button "2021-06: ₱5,225,498 observed net sales" [ref=f2e379] [cursor=pointer]'
                          - cell [ref=f2e380]:
                            - 'button "2021-07: ₱9,573,660 observed net sales" [ref=f2e381] [cursor=pointer]'
                          - cell [ref=f2e382]:
                            - 'button "2021-08: ₱10,533,740 observed net sales" [ref=f2e383] [cursor=pointer]'
                          - cell [ref=f2e384]:
                            - 'button "2021-09: ₱8,287,060 observed net sales" [ref=f2e385] [cursor=pointer]'
                          - cell [ref=f2e386]:
                            - 'button "2021-10: ₱15,279,604 observed net sales" [ref=f2e387] [cursor=pointer]'
                          - cell [ref=f2e388]:
                            - 'button "2021-11: ₱6,713,804 observed net sales" [ref=f2e389] [cursor=pointer]'
                          - cell [ref=f2e390]:
                            - 'button "2021-12: ₱3,939,801 observed net sales" [ref=f2e391] [cursor=pointer]'
                        - row [ref=f2e392]:
                          - rowheader "2022" [ref=f2e393]
                          - cell [ref=f2e394]:
                            - 'button "2022-01: ₱5,270,834 observed net sales" [ref=f2e395] [cursor=pointer]'
                          - cell [ref=f2e396]:
                            - 'button "2022-02: ₱10,568,697 observed net sales" [ref=f2e397] [cursor=pointer]'
                          - cell [ref=f2e398]:
                            - 'button "2022-03: ₱5,791,538 observed net sales" [ref=f2e399] [cursor=pointer]'
                          - cell [ref=f2e400]:
                            - 'button "2022-04: ₱5,638,890 observed net sales" [ref=f2e401] [cursor=pointer]'
                          - cell [ref=f2e402]:
                            - 'button "2022-05: ₱3,871,579 observed net sales" [ref=f2e403] [cursor=pointer]'
                          - cell [ref=f2e404]:
                            - 'button "2022-06: ₱10,350,221 observed net sales" [ref=f2e405] [cursor=pointer]'
                          - cell [ref=f2e406]:
                            - 'button "2022-07: ₱3,049,922 observed net sales" [ref=f2e407] [cursor=pointer]'
                          - cell [ref=f2e408]:
                            - 'button "2022-08: ₱2,138,525 observed net sales" [ref=f2e409] [cursor=pointer]'
                          - cell [ref=f2e410]:
                            - 'button "2022-09: ₱6,498,971 observed net sales" [ref=f2e411] [cursor=pointer]'
                          - cell [ref=f2e412]:
                            - 'button "2022-10: ₱2,788,157 observed net sales" [ref=f2e413] [cursor=pointer]'
                          - cell [ref=f2e414]:
                            - 'button "2022-11: ₱3,642,192 observed net sales" [ref=f2e415] [cursor=pointer]'
                          - cell [ref=f2e416]:
                            - 'button "2022-12: ₱3,625,465 observed net sales" [ref=f2e417] [cursor=pointer]'
                        - row [ref=f2e418]:
                          - rowheader "2023" [ref=f2e419]
                          - cell [ref=f2e420]:
                            - 'button "2023-01: ₱7,844,551 observed net sales" [ref=f2e421] [cursor=pointer]'
                          - cell [ref=f2e422]:
                            - 'button "2023-02: ₱13,794,078 observed net sales" [ref=f2e423] [cursor=pointer]'
                          - cell [ref=f2e424]:
                            - 'button "2023-03: ₱2,344,746 observed net sales" [ref=f2e425] [cursor=pointer]'
                          - cell [ref=f2e426]:
                            - 'button "2023-04: ₱1,559,603 observed net sales" [ref=f2e427] [cursor=pointer]'
                          - cell [ref=f2e428]:
                            - 'button "2023-05: ₱14,537,368 observed net sales" [ref=f2e429] [cursor=pointer]'
                          - cell [ref=f2e430]:
                            - 'button "2023-06: ₱6,910,935 observed net sales" [ref=f2e431] [cursor=pointer]'
                          - cell [ref=f2e432]:
                            - 'button "2023-07: ₱2,337,079 observed net sales" [ref=f2e433] [cursor=pointer]'
                          - cell [ref=f2e434]:
                            - 'button "2023-08: ₱2,588,027 observed net sales" [ref=f2e435] [cursor=pointer]'
                          - cell [ref=f2e436]:
                            - 'button "2023-09: ₱5,029,661 observed net sales" [ref=f2e437] [cursor=pointer]'
                          - cell [ref=f2e438]:
                            - 'button "2023-10: ₱2,411,760 observed net sales" [ref=f2e439] [cursor=pointer]'
                          - cell [ref=f2e440]:
                            - 'button "2023-11: ₱1,975,408 observed net sales" [ref=f2e441] [cursor=pointer]'
                          - cell [ref=f2e442]:
                            - 'button "2023-12: ₱895,751 observed net sales" [ref=f2e443] [cursor=pointer]'
                        - row [ref=f2e444]:
                          - rowheader "2024" [ref=f2e445]
                          - cell [ref=f2e446]:
                            - 'button "2024-01: ₱2,124,202 observed net sales" [ref=f2e447] [cursor=pointer]'
                          - cell [ref=f2e448]:
                            - 'button "2024-02: ₱1,079,764 observed net sales" [ref=f2e449] [cursor=pointer]'
                          - cell [ref=f2e450]:
                            - 'button "2024-03: ₱2,060,010 observed net sales" [ref=f2e451] [cursor=pointer]'
                          - cell [ref=f2e452]:
                            - 'button "2024-04: ₱1,929,517 observed net sales" [ref=f2e453] [cursor=pointer]'
                          - cell [ref=f2e454]:
                            - 'button "2024-05: ₱1,848,212 observed net sales" [ref=f2e455] [cursor=pointer]'
                          - cell [ref=f2e456]:
                            - 'button "2024-06: ₱6,172,208 observed net sales" [ref=f2e457] [cursor=pointer]'
                          - cell [ref=f2e458]:
                            - 'button "2024-07: ₱2,519,509 observed net sales" [ref=f2e459] [cursor=pointer]'
                          - cell [ref=f2e460]:
                            - 'button "2024-08: ₱2,735,618 observed net sales" [ref=f2e461] [cursor=pointer]'
                          - cell [ref=f2e462]:
                            - 'button "2024-09: ₱1,935,312 observed net sales" [ref=f2e463] [cursor=pointer]'
                          - cell [ref=f2e464]:
                            - 'button "2024-10: ₱1,405,131 observed net sales" [ref=f2e465] [cursor=pointer]'
                          - cell [ref=f2e466]:
                            - 'button "2024-11: ₱1,088,480 observed net sales" [ref=f2e467] [cursor=pointer]'
                          - cell [ref=f2e468]:
                            - 'button "2024-12: ₱3,570,738 observed net sales" [ref=f2e469] [cursor=pointer]'
                        - row [ref=f2e470]:
                          - rowheader "2025" [ref=f2e471]
                          - cell [ref=f2e472]:
                            - 'button "2025-01: ₱2,737,512 observed net sales" [ref=f2e473] [cursor=pointer]'
                          - cell [ref=f2e474]:
                            - 'button "2025-02: ₱8,895,702 observed net sales" [ref=f2e475] [cursor=pointer]'
                          - cell [ref=f2e476]:
                            - 'button "2025-03: ₱1,982,969 observed net sales" [ref=f2e477] [cursor=pointer]'
                          - cell [ref=f2e478]:
                            - 'button "2025-04: ₱4,439,484 observed net sales" [ref=f2e479] [cursor=pointer]'
                          - cell [ref=f2e480]:
                            - 'button "2025-05: ₱7,999,319 observed net sales" [ref=f2e481] [cursor=pointer]'
                          - cell [ref=f2e482]:
                            - 'button "2025-06: ₱12,502,958 observed net sales" [ref=f2e483] [cursor=pointer]'
                          - cell [ref=f2e484]:
                            - 'button "2025-07: ₱3,400,387 observed net sales" [ref=f2e485] [cursor=pointer]'
                          - cell [ref=f2e486]:
                            - 'button "2025-08: ₱6,359,263 observed net sales" [ref=f2e487] [cursor=pointer]'
                          - cell [ref=f2e488]:
                            - 'button "2025-09: ₱16,182,280 observed net sales" [ref=f2e489] [cursor=pointer]'
                          - cell [ref=f2e490]:
                            - 'button "2025-10: ₱7,489,004 observed net sales" [ref=f2e491] [cursor=pointer]'
                          - cell [ref=f2e492]:
                            - 'button "2025-11: ₱6,207,648 observed net sales" [ref=f2e493] [cursor=pointer]'
                          - cell [ref=f2e494]:
                            - 'button "2025-12: ₱10,373,873 observed net sales" [ref=f2e495] [cursor=pointer]'
                        - row [ref=f2e496]:
                          - rowheader "2026 YTD" [ref=f2e497]
                          - cell [ref=f2e498]:
                            - 'button "2026-01: ₱2,580,953 observed net sales" [ref=f2e499] [cursor=pointer]'
                          - cell [ref=f2e500]:
                            - 'button "2026-02: ₱17,872,095 observed net sales" [ref=f2e501] [cursor=pointer]'
                          - cell [ref=f2e502]:
                            - 'button "2026-03: ₱8,597,855 observed net sales" [ref=f2e503] [cursor=pointer]'
                          - cell [ref=f2e504]:
                            - 'button "2026-04: ₱19,158,821 observed net sales" [ref=f2e505] [cursor=pointer]'
                          - cell [ref=f2e506]:
                            - 'button "2026-05: ₱9,815,790 observed net sales" [ref=f2e507] [cursor=pointer]'
                          - cell [ref=f2e508]:
                            - 'button "2026-06: ₱15,028,454 observed net sales" [ref=f2e509] [cursor=pointer]'
                          - cell [ref=f2e510]:
                            - 'button "2026-07: ₱24,686,329 observed net sales" [ref=f2e511] [cursor=pointer]'
                          - cell [ref=f2e512]:
                            - 'button "2026-08: ₱16,404,727 observed net sales" [ref=f2e513] [cursor=pointer]'
                          - cell [ref=f2e514]:
                            - 'button "2026-09: ₱26,054,379 observed net sales" [ref=f2e515] [cursor=pointer]'
                          - cell [ref=f2e516]:
                            - 'button "2026-10: Outside the selected period" [ref=f2e517] [cursor=pointer]'
                          - cell [ref=f2e518]:
                            - 'button "2026-11: Outside the selected period" [ref=f2e519] [cursor=pointer]'
                          - cell [ref=f2e520]:
                            - 'button "2026-12: Outside the selected period" [ref=f2e521] [cursor=pointer]'
                    - paragraph [ref=f2e522]: Hover or focus a month to see its exact value or status.
                  - paragraph [ref=f2e523]:
                    - generic [ref=f2e524]: Low >₱0 and <₱5M
                    - generic [ref=f2e526]: Mid ₱5M–<₱10M
                    - generic [ref=f2e528]: High ≥₱10M
                    - generic [ref=f2e530]:
                      - generic [ref=f2e531]: "0"
                      - text: Zero
                    - generic [ref=f2e532]:
                      - generic [ref=f2e533]: −
                      - text: Negative
                    - generic [ref=f2e534]:
                      - generic [ref=f2e535]: –
                      - text: Missing
                    - generic [ref=f2e536]: Outside period
                  - paragraph [ref=f2e538]: Colour bands show sales amounts, not performance targets. Missing months have no recorded value.
                  - group [ref=f2e539]:
                    - generic "▸ How to read this calendar" [ref=f2e540] [cursor=pointer]
                - text: ▸
          - region [ref=f2e541]:
            - generic [ref=f2e542]:
              - generic [ref=f2e543]:
                - heading "Planning brief" [level=2] [ref=f2e544]
                - paragraph [ref=f2e545]: Prepared November 24, 2026
              - button "Print or save as PDF" [ref=f2e546] [cursor=pointer]
            - generic [ref=f2e548]:
              - region "Season watch" [ref=f2e549]:
                - generic [ref=f2e550]:
                  - heading "November season watch" [level=3] [ref=f2e551]
                  - generic [ref=f2e552]: Watch
                - generic [ref=f2e553]:
                  - paragraph [ref=f2e554]: Typical seasonal peaks
                  - paragraph [ref=f2e555]: Leptospirosis and SARI
              - generic [ref=f2e556]:
                - region "Extra-stock scenario" [ref=f2e557]:
                  - heading "Extra-stock scenario" [level=3] [ref=f2e558]
                  - generic [ref=f2e559]:
                    - strong [ref=f2e560]: ₱245K
                    - generic [ref=f2e561]: +40% scenario assumption
                  - generic [ref=f2e562]:
                    - term [ref=f2e563]: Antibacterials
                    - definition [ref=f2e564]
                    - definition [ref=f2e566]: +₱203,312
                    - term [ref=f2e567]: Respiratory
                    - definition [ref=f2e568]
                    - definition [ref=f2e570]: +₱21,800
                    - term [ref=f2e571]: Critical care
                    - definition [ref=f2e572]
                    - definition [ref=f2e574]: +₱19,986
                    - definition [ref=f2e575]:
                      - generic [ref=f2e576]: ₱0
                      - generic [ref=f2e577]: ₱50K
                      - generic [ref=f2e578]: ₱100K
                      - generic [ref=f2e579]: ₱150K
                      - generic [ref=f2e580]: ₱200K
                      - generic [ref=f2e581]: ₱250K
                - region "Government tender estimate" [ref=f2e582]:
                  - heading "Government tender estimate" [level=3] [ref=f2e583]
                  - strong [ref=f2e584]: Up to ₱6.63M
                  - generic [ref=f2e585]: October 2026 estimate
                  - separator [ref=f2e586]
                  - list [ref=f2e587]:
                    - listitem [ref=f2e588]: September 2026 · ₱26.05M recorded
                    - listitem [ref=f2e589]: Day-20 estimate ₱29.89M
                    - listitem [ref=f2e590]: 12-month error · 30.3% vs 37.0% for six-month average
                    - listitem [ref=f2e591]: Large government orders in 17 of 24 months
              - region "Candidate stock estimate" [ref=f2e592]:
                - generic [ref=f2e593]:
                  - heading "Candidate stock estimate" [level=3] [ref=f2e594]
                  - strong [ref=f2e595]: ₱13.85M
                  - paragraph [ref=f2e596]: 45 product families · 14-day lead time
                - generic [ref=f2e597]:
                  - generic [ref=f2e598]:
                    - generic [ref=f2e599]:
                      - paragraph [ref=f2e600]: Expected monthly demand
                      - strong [ref=f2e601]: ₱5.50M
                    - generic [ref=f2e602]:
                      - paragraph [ref=f2e603]: Safety stock
                      - strong [ref=f2e604]: ₱5.78M
                  - paragraph [ref=f2e605]: At sales value · September 2026
                - generic [ref=f2e606]:
                  - paragraph [ref=f2e607]: Largest family estimates
                  - paragraph [ref=f2e608]: SPEEDA, ZINACARE, RELAXSAPH
                  - paragraph [ref=f2e609]: Candidate for planning review, not a purchase order
              - generic [ref=f2e610]:
                - paragraph [ref=f2e611]: For planning review only. Sources include MedShield Gold sales, DOH and PAGASA.
                - paragraph [ref=f2e612]: Disease and weather inform preparation. Forecasts use sales history (six-month average, mean_6).
        - text: Candidate research
  - alert [ref=f2e613]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test'
  2  | import { writeFile } from 'node:fs/promises'
  3  | import { signInToReadyDashboard, waitForReadyDashboard } from './helpers/dashboard'
  4  | 
  5  | test.use({ trace: 'off', video: 'off', screenshot: 'off' })
  6  | 
  7  | for (const fault of [
  8  |   {name:'authentication', code:'AUTHENTICATION_UNAVAILABLE', error:'Authentication service is unavailable',
  9  |     heading:'Authentication service is unavailable', copy:'Your session could not be verified'},
  10 |   {name:'analytical source', code:'MONTHLY_UNAVAILABLE', error:'Warehouse unavailable for this browser check',
  11 |     heading:'Databricks data is unavailable', copy:'Source data could not be loaded'},
  12 | ]) test(`${fault.name} outage hides analytics, identifies the dependency and retries to live data`, async ({ page }, testInfo) => {
  13 |   test.setTimeout(180000)
  14 |   const errors: string[] = [], warnings: string[] = []
  15 |   page.on('pageerror', error => errors.push(error.message))
  16 |   page.on('console', message => {
  17 |     if (message.type() === 'warning' && message.text().startsWith('Dashboard request unavailable:')) warnings.push(message.text())
  18 |   })
  19 |   await signInToReadyDashboard(page)
  20 |   let intercepted = 0
  21 |   const coreSource = (url: URL) => url.pathname === '/api/financial/dashboard'
  22 |   await page.route(coreSource, route => {
  23 |     intercepted++
  24 |     return route.fulfill({ status: 503, json: {error:fault.error,code:fault.code} })
  25 |   })
  26 |   await page.reload()
  27 |   await expect(page.locator('.medshield-root')).toHaveAttribute('data-source-state', 'unavailable', { timeout: 90000 })
  28 |   const alert = page.locator('.medshield-root [role="alert"]')
  29 |   await expect(alert).toContainText(fault.heading)
  30 |   await expect(alert).toContainText(fault.copy)
  31 |   await expect(alert).toContainText('Charts and values are unavailable')
  32 |   await expect(page.locator('canvas, #researchExport, #areaRankingExport, #planExport')).toHaveCount(0)
  33 |   expect(intercepted).toBeGreaterThan(0)
  34 |   await expect.poll(() => warnings.length).toBeGreaterThan(0)
  35 |   expect(warnings).toContainEqual(expect.stringContaining(`503 ${fault.code}; /api/financial/dashboard`))
  36 |   await alert.screenshot({ path: testInfo.outputPath('authentication-unavailable.png') })
  37 |   await page.unroute(coreSource)
  38 |   await alert.getByRole('button', { name: 'Retry loading dashboard' }).click()
  39 |   await waitForReadyDashboard(page)
  40 |   await expect(page.locator('canvas').first()).toBeAttached()
> 41 |   await expect(page.locator('.medshield-root [role="alert"]')).toHaveCount(0)
     |                                                                ^ Error: expect(locator).toHaveCount(expected) failed
  42 |   await expect(page.locator('#overviewFiltersButton')).toBeVisible()
  43 |   expect(errors).toEqual([])
  44 |   await writeFile(testInfo.outputPath('outage-recovery.json'), JSON.stringify({ live_login_and_core_data:true,
  45 |     outage:'Browser-only 503 simulation; provider was not interrupted', code:fault.code, intercepted,
  46 |     analytics_hidden:true, retry_returned_to_live_data:true, uncaught_errors:errors,
  47 |     safe_gateway_warning:warnings.find(warning=>warning.includes(fault.code)) },null,2))
  48 | })
  49 | 
```