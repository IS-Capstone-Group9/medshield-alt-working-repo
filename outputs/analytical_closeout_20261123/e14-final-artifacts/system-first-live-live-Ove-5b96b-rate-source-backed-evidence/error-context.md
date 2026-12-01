# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: system-first-live.spec.ts >> live Overview forecast refresh loads separate source-backed evidence
- Location: e2e\system-first-live.spec.ts:282:1

# Error details

```
Test timeout of 150000ms exceeded.
```

```
Error: locator.click: Test timeout of 150000ms exceeded.
Call log:
  - waiting for locator('#overviewAnalyticsDetails > summary')
    - locator resolved to <summary tabindex="-1">Explore sales, forecasts and planning</summary>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not visible
    - retrying click action
      - waiting 100ms
    278 × waiting for element to be visible, enabled and stable
        - element is not visible
      - retrying click action
        - waiting 500ms
    - waiting for element to be visible, enabled and stable

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - alert [ref=e2]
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
            - generic [ref=e79]: Ads
            - generic [ref=e80]: adrianbenedicto.11@gmail.com
        - generic [ref=e83]:
          - button "Open help" [ref=e84] [cursor=pointer]:
            - generic [ref=e88]: Help
          - button "Sign out" [ref=e89] [cursor=pointer]
    - main [ref=e94]:
      - generic [ref=e96]:
        - button "Collapse navigation" [expanded] [ref=e97] [cursor=pointer]
        - heading "Overview" [level=1] [ref=e100]
      - group [ref=e102]:
        - generic "Source details" [ref=e103]
      - generic [ref=e104]:
        - generic [ref=e105]:
          - generic [ref=e106]:
            - heading "Sales overview" [level=1] [ref=e107]
            - generic [ref=e108]: Sales approved
          - generic [ref=e110]:
            - paragraph [ref=e111]: Jan 2017–Sep 2026 · Yearly · All sectors
            - group "Filters" [ref=e112]:
              - generic [ref=e113]:
                - generic [ref=e114]: Interval
                - group "Interval" [ref=e115]:
                  - button "Yearly" [pressed] [ref=e116] [cursor=pointer]
                  - button "Monthly" [ref=e117] [cursor=pointer]
            - button "Export CSV" [ref=e118] [cursor=pointer]
            - button "Filters" [ref=e119] [cursor=pointer]
        - generic [ref=e123]:
          - region "Monthly overview" [ref=e124]:
            - group "Headline metrics" [ref=e125]:
              - generic "₱638,015,351.53" [ref=e126]:
                - generic [ref=e127]: Net sales
                - generic [ref=e128]: ₱638.0M
                - generic [ref=e129]: Jan 2017–Sep 2026
              - generic "Jan–Sep 2026 vs Jan–Sep 2025" [ref=e130]:
                - generic [ref=e131]: Sales growth
                - generic [ref=e132]: ▲ +117.4%
                - generic [ref=e133]: vs Jan–Sep 2025 · 9 matched months
              - generic "47.1%" [ref=e134]:
                - generic [ref=e135]: Latest gross margin
                - generic [ref=e136]: ≈47%
                - generic [ref=e137]: September 2026
              - generic [ref=e138]:
                - generic [ref=e139]: Sales records
                - generic [ref=e140]: 107 of 117
                - generic [ref=e141]: months recorded · Jan 2017–Sep 2026
            - region [ref=e144]:
              - generic [ref=e145]:
                - generic [ref=e146]:
                  - heading "Yearly performance" [level=2] [ref=e147]
                  - paragraph [ref=e148]: Net sales · recorded months only · partial years are labelled; missing records are not zero
                - group "Measure" [ref=e149]:
                  - button "Net sales" [pressed] [ref=e150] [cursor=pointer]
                  - button "Gross profit" [ref=e151] [cursor=pointer]
                  - button "Gross margin" [ref=e152] [cursor=pointer]
              - paragraph [ref=e153]:
                - generic [ref=e154]: Net sales, selected months (recorded)
              - generic [ref=e157]:
                - img "Yearly line performance chart; exact values in the table below" [ref=e158]
                - group "Exact values by month. Use the arrow keys to move between months.":
                  - 'button "2017 · 7/12 months: ₱10.21M" [ref=e159]'
                  - 'button "2018 · 10/12 months: ₱51.62M" [ref=e160]'
                  - 'button "2019 · 9/12 months: ₱62.54M" [ref=e161]'
                  - 'button "2020: ₱53.08M" [ref=e162]'
                  - 'button "2021: ₱77.86M" [ref=e163]'
                  - 'button "2022: ₱63.23M" [ref=e164]'
                  - 'button "2023: ₱62.23M" [ref=e165]'
                  - 'button "2024: ₱28.47M" [ref=e166]'
                  - 'button "2025: ₱88.57M" [ref=e167]'
                  - 'button "2026 YTD: ₱140.20M" [ref=e168]'
              - generic [ref=e169]:
                - group [ref=e170]:
                  - generic "▸ View yearly values" [ref=e171] [cursor=pointer]
                - generic [ref=e172]: Hover, or focus a year and use the arrow keys, for its exact value. Missing records stay blank; real zeros sit on the zero line.
            - generic [ref=e173]:
              - generic [ref=e174]:
                - generic [ref=e175]:
                  - heading "Sales change by buyer sector" [level=2] [ref=e176]
                  - paragraph [ref=e178]: All sectors · Jan–Sep 2026 vs Jan–Sep 2025 · 9 of 9 matched recorded months
                  - paragraph [ref=e179]: Candidate · Buyer mapping under review
                  - generic [ref=e180]: +₱75.7M
                - status [ref=e181]: All · selected detail; table includes All sectors · 2026-01-01 – 2026-09-30 vs 2025-01-01 – 2025-09-30 · 9/9 matched recorded months. Candidate; mapping review pending.
                - paragraph [ref=e182]: "The largest sector change was Government: +₱48.09M. Named-sector increases and decreases are shown below."
                - generic [ref=e183]:
                  - heading "Government contributed the most to the increase." [level=3] [ref=e186]
                  - group "Sector contributions to net sales change, in Philippine pesos" [ref=e187]:
                    - button "Government +₱48.09M" [ref=e188] [cursor=pointer]:
                      - generic [ref=e189]: Government
                      - generic [ref=e192]: +₱48.09M
                    - button "Private +₱28.09M" [ref=e193] [cursor=pointer]:
                      - generic [ref=e194]: Private
                      - generic [ref=e197]: +₱28.09M
                    - button "Internal −₱482.92K" [ref=e198] [cursor=pointer]:
                      - generic [ref=e199]: Internal
                      - generic [ref=e202]: −₱482.92K
                    - generic [ref=e203]: ₱0
                - group [ref=e206]:
                  - generic "▸ View sector details" [ref=e207] [cursor=pointer]
                  - text: ▸ ▸
              - button "Sales outlook Estimates unavailable Forecast evidence · open for details" [ref=e209] [cursor=pointer]:
                - generic [ref=e210]:
                  - strong [ref=e211]: Sales outlook
                  - generic [ref=e212]: Estimates unavailable
                  - emphasis [ref=e213]: Forecast evidence · open for details
                - generic [ref=e214]: ›
            - region [ref=e215]:
              - heading "Sales history" [level=2] [ref=e216]
              - region "Observed sales patterns and coverage" [ref=e218]:
                - region [ref=e219]:
                  - heading "Monthly averages and coverage" [level=2] [ref=e220]
                  - generic [ref=e221]:
                    - region [ref=e222]:
                      - generic [ref=e224]:
                        - heading "Average net sales by month" [level=2] [ref=e225]
                        - paragraph [ref=e226]: 107 recorded months · Estimates excluded
                      - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e228]
                      - group [ref=e229]:
                        - generic "▸ Method and observed month counts" [ref=e230] [cursor=pointer]
                    - region [ref=e231]:
                      - generic [ref=e233]:
                        - heading "Sales record coverage by year" [level=2] [ref=e234]
                        - paragraph [ref=e235]: 107 of 117 elapsed months recorded
                      - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e237]
                      - group [ref=e238]:
                        - generic "▸ Coverage denominator and values" [ref=e239] [cursor=pointer]
                - generic [ref=e240]:
                  - generic [ref=e242]:
                    - heading "Monthly sales calendar" [level=2] [ref=e243]
                    - paragraph [ref=e244]: "Highest observed month: 2026-09 · ₱26,054,379"
                  - generic [ref=e245]:
                    - table "Monthly net sales calendar. Colour bands show sales amounts, not performance targets." [ref=e246]:
                      - rowgroup [ref=e247]:
                        - row [ref=e248]:
                          - columnheader "Year" [ref=e249]
                          - columnheader "Jan" [ref=e250]
                          - columnheader "Feb" [ref=e251]
                          - columnheader "Mar" [ref=e252]
                          - columnheader "Apr" [ref=e253]
                          - columnheader "May" [ref=e254]
                          - columnheader "Jun" [ref=e255]
                          - columnheader "Jul" [ref=e256]
                          - columnheader "Aug" [ref=e257]
                          - columnheader "Sep" [ref=e258]
                          - columnheader "Oct" [ref=e259]
                          - columnheader "Nov" [ref=e260]
                          - columnheader "Dec" [ref=e261]
                      - rowgroup [ref=e262]:
                        - row [ref=e263]:
                          - rowheader "2017" [ref=e264]
                          - cell [ref=e265]:
                            - 'button "2017-01: ₱2,288,689 observed net sales" [ref=e266] [cursor=pointer]'
                          - cell [ref=e267]:
                            - 'button "2017-02: ₱2,478,761 observed net sales" [ref=e268] [cursor=pointer]'
                          - cell [ref=e269]:
                            - 'button "2017-03: ₱2,697,198 observed net sales" [ref=e270] [cursor=pointer]'
                          - cell [ref=e271]:
                            - 'button "2017-04: ₱2,655,939 observed net sales" [ref=e272] [cursor=pointer]'
                          - cell [ref=e273]:
                            - 'button "2017-05: No observation in selected scope" [ref=e274] [cursor=pointer]': –
                          - cell [ref=e275]:
                            - 'button "2017-06: No observation in selected scope" [ref=e276] [cursor=pointer]': –
                          - cell [ref=e277]:
                            - 'button "2017-07: No observation in selected scope" [ref=e278] [cursor=pointer]': –
                          - cell [ref=e279]:
                            - 'button "2017-08: No observation in selected scope" [ref=e280] [cursor=pointer]': –
                          - cell [ref=e281]:
                            - 'button "2017-09: ₱480 observed net sales" [ref=e282] [cursor=pointer]'
                          - cell [ref=e283]:
                            - 'button "2017-10: No observation in selected scope" [ref=e284] [cursor=pointer]': –
                          - cell [ref=e285]:
                            - 'button "2017-11: ₱86,200 observed net sales" [ref=e286] [cursor=pointer]'
                          - cell [ref=e287]:
                            - 'button "2017-12: ₱3,900 observed net sales" [ref=e288] [cursor=pointer]'
                        - row [ref=e289]:
                          - rowheader "2018" [ref=e290]
                          - cell [ref=e291]:
                            - 'button "2018-01: No observation in selected scope" [ref=e292] [cursor=pointer]': –
                          - cell [ref=e293]:
                            - 'button "2018-02: No observation in selected scope" [ref=e294] [cursor=pointer]': –
                          - cell [ref=e295]:
                            - 'button "2018-03: ₱3,457,921 observed net sales" [ref=e296] [cursor=pointer]'
                          - cell [ref=e297]:
                            - 'button "2018-04: ₱6,403,396 observed net sales" [ref=e298] [cursor=pointer]'
                          - cell [ref=e299]:
                            - 'button "2018-05: ₱4,591,195 observed net sales" [ref=e300] [cursor=pointer]'
                          - cell [ref=e301]:
                            - 'button "2018-06: ₱4,599,087 observed net sales" [ref=e302] [cursor=pointer]'
                          - cell [ref=e303]:
                            - 'button "2018-07: ₱5,034,975 observed net sales" [ref=e304] [cursor=pointer]'
                          - cell [ref=e305]:
                            - 'button "2018-08: ₱4,085,612 observed net sales" [ref=e306] [cursor=pointer]'
                          - cell [ref=e307]:
                            - 'button "2018-09: ₱4,066,997 observed net sales" [ref=e308] [cursor=pointer]'
                          - cell [ref=e309]:
                            - 'button "2018-10: ₱7,274,327 observed net sales" [ref=e310] [cursor=pointer]'
                          - cell [ref=e311]:
                            - 'button "2018-11: ₱7,571,264 observed net sales" [ref=e312] [cursor=pointer]'
                          - cell [ref=e313]:
                            - 'button "2018-12: ₱4,534,917 observed net sales" [ref=e314] [cursor=pointer]'
                        - row [ref=e315]:
                          - rowheader "2019" [ref=e316]
                          - cell [ref=e317]:
                            - 'button "2019-01: ₱4,459,965 observed net sales" [ref=e318] [cursor=pointer]'
                          - cell [ref=e319]:
                            - 'button "2019-02: ₱5,473,645 observed net sales" [ref=e320] [cursor=pointer]'
                          - cell [ref=e321]:
                            - 'button "2019-03: ₱6,995,759 observed net sales" [ref=e322] [cursor=pointer]'
                          - cell [ref=e323]:
                            - 'button "2019-04: ₱9,438,917 observed net sales" [ref=e324] [cursor=pointer]'
                          - cell [ref=e325]:
                            - 'button "2019-05: ₱9,568,922 observed net sales" [ref=e326] [cursor=pointer]'
                          - cell [ref=e327]:
                            - 'button "2019-06: ₱6,948,030 observed net sales" [ref=e328] [cursor=pointer]'
                          - cell [ref=e329]:
                            - 'button "2019-07: ₱8,694,463 observed net sales" [ref=e330] [cursor=pointer]'
                          - cell [ref=e331]:
                            - 'button "2019-08: ₱5,568,252 observed net sales" [ref=e332] [cursor=pointer]'
                          - cell [ref=e333]:
                            - 'button "2019-09: ₱5,394,351 observed net sales" [ref=e334] [cursor=pointer]'
                          - cell [ref=e335]:
                            - 'button "2019-10: No observation in selected scope" [ref=e336] [cursor=pointer]': –
                          - cell [ref=e337]:
                            - 'button "2019-11: No observation in selected scope" [ref=e338] [cursor=pointer]': –
                          - cell [ref=e339]:
                            - 'button "2019-12: No observation in selected scope" [ref=e340] [cursor=pointer]': –
                        - row [ref=e341]:
                          - rowheader "2020" [ref=e342]
                          - cell [ref=e343]:
                            - 'button "2020-01: ₱7,514,695 observed net sales" [ref=e344] [cursor=pointer]'
                          - cell [ref=e345]:
                            - 'button "2020-02: ₱4,691,903 observed net sales" [ref=e346] [cursor=pointer]'
                          - cell [ref=e347]:
                            - 'button "2020-03: ₱6,637,589 observed net sales" [ref=e348] [cursor=pointer]'
                          - cell [ref=e349]:
                            - 'button "2020-04: ₱1,525,751 observed net sales" [ref=e350] [cursor=pointer]'
                          - cell [ref=e351]:
                            - 'button "2020-05: ₱10,486,809 observed net sales" [ref=e352] [cursor=pointer]'
                          - cell [ref=e353]:
                            - 'button "2020-06: ₱4,471,549 observed net sales" [ref=e354] [cursor=pointer]'
                          - cell [ref=e355]:
                            - 'button "2020-07: ₱1,553,988 observed net sales" [ref=e356] [cursor=pointer]'
                          - cell [ref=e357]:
                            - 'button "2020-08: ₱2,983,111 observed net sales" [ref=e358] [cursor=pointer]'
                          - cell [ref=e359]:
                            - 'button "2020-09: ₱2,102,633 observed net sales" [ref=e360] [cursor=pointer]'
                          - cell [ref=e361]:
                            - 'button "2020-10: ₱2,469,548 observed net sales" [ref=e362] [cursor=pointer]'
                          - cell [ref=e363]:
                            - 'button "2020-11: ₱4,870,933 observed net sales" [ref=e364] [cursor=pointer]'
                          - cell [ref=e365]:
                            - 'button "2020-12: ₱3,771,013 observed net sales" [ref=e366] [cursor=pointer]'
                        - row [ref=e367]:
                          - rowheader "2021" [ref=e368]
                          - cell [ref=e369]:
                            - 'button "2021-01: ₱5,364,380 observed net sales" [ref=e370] [cursor=pointer]'
                          - cell [ref=e371]:
                            - 'button "2021-02: ₱3,682,482 observed net sales" [ref=e372] [cursor=pointer]'
                          - cell [ref=e373]:
                            - 'button "2021-03: ₱2,318,361 observed net sales" [ref=e374] [cursor=pointer]'
                          - cell [ref=e375]:
                            - 'button "2021-04: ₱4,928,900 observed net sales" [ref=e376] [cursor=pointer]'
                          - cell [ref=e377]:
                            - 'button "2021-05: ₱2,012,917 observed net sales" [ref=e378] [cursor=pointer]'
                          - cell [ref=e379]:
                            - 'button "2021-06: ₱5,225,498 observed net sales" [ref=e380] [cursor=pointer]'
                          - cell [ref=e381]:
                            - 'button "2021-07: ₱9,573,660 observed net sales" [ref=e382] [cursor=pointer]'
                          - cell [ref=e383]:
                            - 'button "2021-08: ₱10,533,740 observed net sales" [ref=e384] [cursor=pointer]'
                          - cell [ref=e385]:
                            - 'button "2021-09: ₱8,287,060 observed net sales" [ref=e386] [cursor=pointer]'
                          - cell [ref=e387]:
                            - 'button "2021-10: ₱15,279,604 observed net sales" [ref=e388] [cursor=pointer]'
                          - cell [ref=e389]:
                            - 'button "2021-11: ₱6,713,804 observed net sales" [ref=e390] [cursor=pointer]'
                          - cell [ref=e391]:
                            - 'button "2021-12: ₱3,939,801 observed net sales" [ref=e392] [cursor=pointer]'
                        - row [ref=e393]:
                          - rowheader "2022" [ref=e394]
                          - cell [ref=e395]:
                            - 'button "2022-01: ₱5,270,834 observed net sales" [ref=e396] [cursor=pointer]'
                          - cell [ref=e397]:
                            - 'button "2022-02: ₱10,568,697 observed net sales" [ref=e398] [cursor=pointer]'
                          - cell [ref=e399]:
                            - 'button "2022-03: ₱5,791,538 observed net sales" [ref=e400] [cursor=pointer]'
                          - cell [ref=e401]:
                            - 'button "2022-04: ₱5,638,890 observed net sales" [ref=e402] [cursor=pointer]'
                          - cell [ref=e403]:
                            - 'button "2022-05: ₱3,871,579 observed net sales" [ref=e404] [cursor=pointer]'
                          - cell [ref=e405]:
                            - 'button "2022-06: ₱10,350,221 observed net sales" [ref=e406] [cursor=pointer]'
                          - cell [ref=e407]:
                            - 'button "2022-07: ₱3,049,922 observed net sales" [ref=e408] [cursor=pointer]'
                          - cell [ref=e409]:
                            - 'button "2022-08: ₱2,138,525 observed net sales" [ref=e410] [cursor=pointer]'
                          - cell [ref=e411]:
                            - 'button "2022-09: ₱6,498,971 observed net sales" [ref=e412] [cursor=pointer]'
                          - cell [ref=e413]:
                            - 'button "2022-10: ₱2,788,157 observed net sales" [ref=e414] [cursor=pointer]'
                          - cell [ref=e415]:
                            - 'button "2022-11: ₱3,642,192 observed net sales" [ref=e416] [cursor=pointer]'
                          - cell [ref=e417]:
                            - 'button "2022-12: ₱3,625,465 observed net sales" [ref=e418] [cursor=pointer]'
                        - row [ref=e419]:
                          - rowheader "2023" [ref=e420]
                          - cell [ref=e421]:
                            - 'button "2023-01: ₱7,844,551 observed net sales" [ref=e422] [cursor=pointer]'
                          - cell [ref=e423]:
                            - 'button "2023-02: ₱13,794,078 observed net sales" [ref=e424] [cursor=pointer]'
                          - cell [ref=e425]:
                            - 'button "2023-03: ₱2,344,746 observed net sales" [ref=e426] [cursor=pointer]'
                          - cell [ref=e427]:
                            - 'button "2023-04: ₱1,559,603 observed net sales" [ref=e428] [cursor=pointer]'
                          - cell [ref=e429]:
                            - 'button "2023-05: ₱14,537,368 observed net sales" [ref=e430] [cursor=pointer]'
                          - cell [ref=e431]:
                            - 'button "2023-06: ₱6,910,935 observed net sales" [ref=e432] [cursor=pointer]'
                          - cell [ref=e433]:
                            - 'button "2023-07: ₱2,337,079 observed net sales" [ref=e434] [cursor=pointer]'
                          - cell [ref=e435]:
                            - 'button "2023-08: ₱2,588,027 observed net sales" [ref=e436] [cursor=pointer]'
                          - cell [ref=e437]:
                            - 'button "2023-09: ₱5,029,661 observed net sales" [ref=e438] [cursor=pointer]'
                          - cell [ref=e439]:
                            - 'button "2023-10: ₱2,411,760 observed net sales" [ref=e440] [cursor=pointer]'
                          - cell [ref=e441]:
                            - 'button "2023-11: ₱1,975,408 observed net sales" [ref=e442] [cursor=pointer]'
                          - cell [ref=e443]:
                            - 'button "2023-12: ₱895,751 observed net sales" [ref=e444] [cursor=pointer]'
                        - row [ref=e445]:
                          - rowheader "2024" [ref=e446]
                          - cell [ref=e447]:
                            - 'button "2024-01: ₱2,124,202 observed net sales" [ref=e448] [cursor=pointer]'
                          - cell [ref=e449]:
                            - 'button "2024-02: ₱1,079,764 observed net sales" [ref=e450] [cursor=pointer]'
                          - cell [ref=e451]:
                            - 'button "2024-03: ₱2,060,010 observed net sales" [ref=e452] [cursor=pointer]'
                          - cell [ref=e453]:
                            - 'button "2024-04: ₱1,929,517 observed net sales" [ref=e454] [cursor=pointer]'
                          - cell [ref=e455]:
                            - 'button "2024-05: ₱1,848,212 observed net sales" [ref=e456] [cursor=pointer]'
                          - cell [ref=e457]:
                            - 'button "2024-06: ₱6,172,208 observed net sales" [ref=e458] [cursor=pointer]'
                          - cell [ref=e459]:
                            - 'button "2024-07: ₱2,519,509 observed net sales" [ref=e460] [cursor=pointer]'
                          - cell [ref=e461]:
                            - 'button "2024-08: ₱2,735,618 observed net sales" [ref=e462] [cursor=pointer]'
                          - cell [ref=e463]:
                            - 'button "2024-09: ₱1,935,312 observed net sales" [ref=e464] [cursor=pointer]'
                          - cell [ref=e465]:
                            - 'button "2024-10: ₱1,405,131 observed net sales" [ref=e466] [cursor=pointer]'
                          - cell [ref=e467]:
                            - 'button "2024-11: ₱1,088,480 observed net sales" [ref=e468] [cursor=pointer]'
                          - cell [ref=e469]:
                            - 'button "2024-12: ₱3,570,738 observed net sales" [ref=e470] [cursor=pointer]'
                        - row [ref=e471]:
                          - rowheader "2025" [ref=e472]
                          - cell [ref=e473]:
                            - 'button "2025-01: ₱2,737,512 observed net sales" [ref=e474] [cursor=pointer]'
                          - cell [ref=e475]:
                            - 'button "2025-02: ₱8,895,702 observed net sales" [ref=e476] [cursor=pointer]'
                          - cell [ref=e477]:
                            - 'button "2025-03: ₱1,982,969 observed net sales" [ref=e478] [cursor=pointer]'
                          - cell [ref=e479]:
                            - 'button "2025-04: ₱4,439,484 observed net sales" [ref=e480] [cursor=pointer]'
                          - cell [ref=e481]:
                            - 'button "2025-05: ₱7,999,319 observed net sales" [ref=e482] [cursor=pointer]'
                          - cell [ref=e483]:
                            - 'button "2025-06: ₱12,502,958 observed net sales" [ref=e484] [cursor=pointer]'
                          - cell [ref=e485]:
                            - 'button "2025-07: ₱3,400,387 observed net sales" [ref=e486] [cursor=pointer]'
                          - cell [ref=e487]:
                            - 'button "2025-08: ₱6,359,263 observed net sales" [ref=e488] [cursor=pointer]'
                          - cell [ref=e489]:
                            - 'button "2025-09: ₱16,182,280 observed net sales" [ref=e490] [cursor=pointer]'
                          - cell [ref=e491]:
                            - 'button "2025-10: ₱7,489,004 observed net sales" [ref=e492] [cursor=pointer]'
                          - cell [ref=e493]:
                            - 'button "2025-11: ₱6,207,648 observed net sales" [ref=e494] [cursor=pointer]'
                          - cell [ref=e495]:
                            - 'button "2025-12: ₱10,373,873 observed net sales" [ref=e496] [cursor=pointer]'
                        - row [ref=e497]:
                          - rowheader "2026 YTD" [ref=e498]
                          - cell [ref=e499]:
                            - 'button "2026-01: ₱2,580,953 observed net sales" [ref=e500] [cursor=pointer]'
                          - cell [ref=e501]:
                            - 'button "2026-02: ₱17,872,095 observed net sales" [ref=e502] [cursor=pointer]'
                          - cell [ref=e503]:
                            - 'button "2026-03: ₱8,597,855 observed net sales" [ref=e504] [cursor=pointer]'
                          - cell [ref=e505]:
                            - 'button "2026-04: ₱19,158,821 observed net sales" [ref=e506] [cursor=pointer]'
                          - cell [ref=e507]:
                            - 'button "2026-05: ₱9,815,790 observed net sales" [ref=e508] [cursor=pointer]'
                          - cell [ref=e509]:
                            - 'button "2026-06: ₱15,028,454 observed net sales" [ref=e510] [cursor=pointer]'
                          - cell [ref=e511]:
                            - 'button "2026-07: ₱24,686,329 observed net sales" [ref=e512] [cursor=pointer]'
                          - cell [ref=e513]:
                            - 'button "2026-08: ₱16,404,727 observed net sales" [ref=e514] [cursor=pointer]'
                          - cell [ref=e515]:
                            - 'button "2026-09: ₱26,054,379 observed net sales" [ref=e516] [cursor=pointer]'
                          - cell [ref=e517]:
                            - 'button "2026-10: Outside the selected period" [ref=e518] [cursor=pointer]'
                          - cell [ref=e519]:
                            - 'button "2026-11: Outside the selected period" [ref=e520] [cursor=pointer]'
                          - cell [ref=e521]:
                            - 'button "2026-12: Outside the selected period" [ref=e522] [cursor=pointer]'
                    - paragraph [ref=e523]: Hover or focus a month to see its exact value or status.
                  - paragraph [ref=e524]:
                    - generic [ref=e525]: Low >₱0 and <₱5M
                    - generic [ref=e527]: Mid ₱5M–<₱10M
                    - generic [ref=e529]: High ≥₱10M
                    - generic [ref=e531]:
                      - generic [ref=e532]: "0"
                      - text: Zero
                    - generic [ref=e533]:
                      - generic [ref=e534]: −
                      - text: Negative
                    - generic [ref=e535]:
                      - generic [ref=e536]: –
                      - text: Missing
                    - generic [ref=e537]: Outside period
                  - paragraph [ref=e539]: Colour bands show sales amounts, not performance targets. Missing months have no recorded value.
                  - group [ref=e540]:
                    - generic "▸ How to read this calendar" [ref=e541] [cursor=pointer]
                - text: ▸
          - region [ref=e542]:
            - generic [ref=e543]:
              - generic [ref=e544]:
                - heading "Planning brief" [level=2] [ref=e545]
                - paragraph [ref=e546]: Prepared November 24, 2026
              - button "Print or save as PDF" [ref=e547] [cursor=pointer]
            - generic [ref=e549]:
              - region "Season watch" [ref=e550]:
                - generic [ref=e551]:
                  - heading "November season watch" [level=3] [ref=e552]
                  - generic [ref=e553]: Watch
                - generic [ref=e554]:
                  - paragraph [ref=e555]: Typical seasonal peaks
                  - paragraph [ref=e556]: Leptospirosis and SARI
              - generic [ref=e557]:
                - region "Extra-stock scenario" [ref=e558]:
                  - heading "Extra-stock scenario" [level=3] [ref=e559]
                  - generic [ref=e560]:
                    - strong [ref=e561]: ₱245K
                    - generic [ref=e562]: +40% scenario assumption
                  - generic [ref=e563]:
                    - term [ref=e564]: Antibacterials
                    - definition [ref=e565]
                    - definition [ref=e567]: +₱203,312
                    - term [ref=e568]: Respiratory
                    - definition [ref=e569]
                    - definition [ref=e571]: +₱21,800
                    - term [ref=e572]: Critical care
                    - definition [ref=e573]
                    - definition [ref=e575]: +₱19,986
                    - definition [ref=e576]:
                      - generic [ref=e577]: ₱0
                      - generic [ref=e578]: ₱50K
                      - generic [ref=e579]: ₱100K
                      - generic [ref=e580]: ₱150K
                      - generic [ref=e581]: ₱200K
                      - generic [ref=e582]: ₱250K
                - region "Government tender estimate" [ref=e583]:
                  - heading "Government tender estimate" [level=3] [ref=e584]
                  - strong [ref=e585]: Up to ₱6.63M
                  - generic [ref=e586]: October 2026 estimate
                  - separator [ref=e587]
                  - list [ref=e588]:
                    - listitem [ref=e589]: September 2026 · ₱26.05M recorded
                    - listitem [ref=e590]: Day-20 estimate ₱29.89M
                    - listitem [ref=e591]: 12-month error · 30.3% vs 37.0% for six-month average
                    - listitem [ref=e592]: Large government orders in 17 of 24 months
              - region "Candidate stock estimate" [ref=e593]:
                - generic [ref=e594]:
                  - heading "Candidate stock estimate" [level=3] [ref=e595]
                  - strong [ref=e596]: ₱13.85M
                  - paragraph [ref=e597]: 45 product families · 14-day lead time
                - generic [ref=e598]:
                  - generic [ref=e599]:
                    - generic [ref=e600]:
                      - paragraph [ref=e601]: Expected monthly demand
                      - strong [ref=e602]: ₱5.50M
                    - generic [ref=e603]:
                      - paragraph [ref=e604]: Safety stock
                      - strong [ref=e605]: ₱5.78M
                  - paragraph [ref=e606]: At sales value · September 2026
                - generic [ref=e607]:
                  - paragraph [ref=e608]: Largest family estimates
                  - paragraph [ref=e609]: SPEEDA, ZINACARE, RELAXSAPH
                  - paragraph [ref=e610]: Candidate for planning review, not a purchase order
              - generic [ref=e611]:
                - paragraph [ref=e612]: For planning review only. Sources include MedShield Gold sales, DOH and PAGASA.
                - paragraph [ref=e613]: Disease and weather inform preparation. Forecasts use sales history (six-month average, mean_6).
        - text: Candidate research
```

# Test source

```ts
  185 |   test.setTimeout(180000)
  186 |   await signInToReadyDashboard(page)
  187 |   await page.locator('[data-dashboard-page="inventory"]').click()
  188 |   await page.getByRole('tab', { name: 'Seasonal plan', exact: true }).click()
  189 |   await page.locator('#planningScenarioBuilder > summary').click()
  190 |   await page.selectOption('#planTerritory','all')
  191 |   await expect.poll(()=>page.locator('[data-plan-field="demand"]').count(),{timeout:90000}).toBeGreaterThan(0)
  192 |   const count=await page.locator('[data-plan-field="demand"]').count()
  193 |   for(let i=0;i<count;i++)for(const [key,value] of Object.entries({demand:10,stock:0,reserve:0,pack:2,pack_cost:10,max_packs:5})){
  194 |     const input=page.locator(`[data-plan-index="${i}"][data-plan-field="${key}"]`)
  195 |     await input.evaluate(node=>{for(let p=node.parentElement;p;p=p.parentElement)if(p instanceof HTMLDetailsElement)p.open=true})
  196 |     await input.fill(String(value))
  197 |   }
  198 |   await page.locator('#planBudget').fill('100')
  199 |   await page.locator('#planMinimum').fill('0')
  200 |   await page.locator('#planAcknowledged').check()
  201 |   const response=page.waitForResponse(r=>r.url().includes('/api/sales/planning-solve')&&r.request().method()==='POST')
  202 |   await page.locator('#planSolve').click()
  203 |   const reply=await response;expect(reply.status()).toBe(200);const result=await reply.json()
  204 |   expect(result.status).toBe('scenario_allocation')
  205 |   const decisionUrl = new URL('/api/planning/decisions', reply.url()).href
  206 |   expect((await page.request.post(decisionUrl, { data: { decision: 'deferred' } })).status()).toBe(401)
  207 |   const authorization = (await reply.request().allHeaders()).authorization
  208 |   expect(Boolean(authorization)).toBe(true)
  209 |   const noReceipt = await page.request.post(decisionUrl, { headers: { authorization }, data: { decision: 'deferred' } })
  210 |   if (result.decision_receipt) {
  211 |     expect(result.decision_receipt.scenario_checksum).toMatch(/^[a-f0-9]{64}$/)
  212 |     expect(noReceipt.status()).toBe(400)
  213 |     expect((await noReceipt.json()).code).toBe('INVALID_PLANNING_DECISION')
  214 |     await expect(page.locator('#planDecisionPanel')).toBeVisible()
  215 |   } else {
  216 |     expect([403, 503]).toContain(noReceipt.status())
  217 |     await expect(page.locator('#planDecisionPanel')).toBeHidden()
  218 |   }
  219 |   await expect(page.locator('#planExport')).toBeEnabled()
  220 |   const output=await download(page,page.locator('#planExport'))
  221 |   expect(output.rows).toHaveLength(result.rows.length)
  222 |   let spend=0,units=0
  223 |   for(let i=0;i<result.rows.length;i++){
  224 |     const row=result.rows[i],exported=output.rows[i]
  225 |     expect(Number.isInteger(row.purchase_packs)).toBe(true)
  226 |     expect(row.purchase_units).toBe(row.purchase_packs*2)
  227 |     expect(row.spend).toBe(row.purchase_packs*10)
  228 |     expect(Number(exported.buy_units)).toBe(row.purchase_units)
  229 |     expect(Number(exported.spend_pesos)).toBe(row.spend)
  230 |     expect(exported.status).toContain('Scenario')
  231 |     expect(exported.decision_scenario_checksum ?? '').toBe(result.decision_receipt?.scenario_checksum ?? '')
  232 |     spend+=row.spend;units+=row.purchase_units
  233 |   }
  234 |   expect(spend).toBe(Math.min(100,count*50));expect(units).toBe(spend/5)
  235 |   const chart=await page.locator('#planFulfillmentChart').evaluate(canvas=>(window as any).Chart.getChart(canvas).data.datasets[0].data)
  236 |   expect(chart).toEqual(result.rows.map((r:any)=>r.fulfillment_pct))
  237 |   await page.locator('#planBudget').fill('90')
  238 |   await expect(page.locator('#planExport')).toBeDisabled()
  239 |   await expect(page.locator('#planCalculatedResults')).not.toBeVisible()
  240 |   await writeFile(info.outputPath('planning-parity.json'),JSON.stringify({synthetic_assumptions:true,products:count,spend,purchased_units:units,api_chart_csv:true,input_change_clears_result:true,decision_receipt_returned:Boolean(result.decision_receipt),anonymous_decision_status:401,missing_receipt_status:noReceipt.status(),download:output.receipt,no_procurement_execution:true},null,2))
  241 | })
  242 | 
  243 | test('live partial-year comparison uses January through September in both years',async({page},info)=>{
  244 |   test.setTimeout(150000)
  245 |   let financial:any
  246 |   page.on('response',async r=>{if(r.url().includes('/api/financial/dashboard?financial_scope=itemized')&&r.status()===200)financial=await r.json()})
  247 |   await signInToReadyDashboard(page)
  248 |   await expect.poll(()=>!!financial).toBe(true)
  249 |   await openDashboardFilters(page,'overviewFiltersButton')
  250 |   await selectOverviewFilter(page,'descriptivePeriodSelect','custom')
  251 |   await page.locator('#customDateStart').fill('2026-01-01');await page.locator('#customDateStart').press('Tab')
  252 |   await page.locator('#customDateEnd').fill('2026-09-30');await page.locator('#customDateEnd').press('Tab')
  253 |   await page.locator('#ovmInterval').getByRole('button',{name:'Monthly',exact:true}).click()
  254 |   await selectOverviewFilter(page,'descriptiveComparisonSelect','yoy')
  255 |   await expect(page.locator('#overviewBuyerSector')).toHaveValue('All')
  256 |   const output=await download(page,page.locator('#overviewTrendExport'))
  257 |   expect(output.rows).toHaveLength(9)
  258 |   const totals=new Map<string,number>()
  259 |   for(const row of financial.sectors.daily)if(row.sector==='All'&&row.revenue!=null)totals.set(row.period,(totals.get(row.period)??0)+row.revenue)
  260 |   let current=0,previous=0
  261 |   for(let i=0;i<9;i++){
  262 |     const month=String(i+1).padStart(2,'0'),row=output.rows[i]
  263 |     expect(row.period).toBe('2026-'+month);expect(row.prior_period).toBe('2025-'+month)
  264 |     expect(Number(row.net_sales)).toBeCloseTo(totals.get('2026-'+month)!,5)
  265 |     expect(Number(row.prior_net_sales)).toBeCloseTo(totals.get('2025-'+month)!,5)
  266 |     current+=Number(row.net_sales);previous+=Number(row.prior_net_sales)
  267 |   }
  268 |   expect(current).toBeCloseTo(140199402.67,2)
  269 |   expect(previous).toBeCloseTo(64499873.14,2)
  270 |   const chart=await page.locator('#overviewBaselineChart').evaluate(canvas=>{
  271 |     const c=(window as any).Chart.getChart(canvas)
  272 |     return c.data.datasets.map((series:any)=>series.data)
  273 |   })
  274 |   expect(chart[0]).toEqual(output.rows.map(row=>nullable(row.net_sales)))
  275 |   expect(chart).toContainEqual(output.rows.map(row=>nullable(row.prior_net_sales)))
  276 |   await page.setViewportSize({width:390,height:844})
  277 |   await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  278 |   await page.screenshot({path:info.outputPath('partial-year-mobile.png'),animations:'disabled'})
  279 |   await writeFile(info.outputPath('partial-year-parity.json'),JSON.stringify({scope:'Jan-Sep2026 vs Jan-Sep2025',months:9,current,previous,matched_growth_pct:(current-previous)/previous*100,annualized:false,download:output.receipt},null,2))
  280 | })
  281 | 
  282 | test('live Overview sales outlook opens separate source-backed forecast evidence',async({page},info)=>{
  283 |   test.setTimeout(150000)
  284 |   await signInToReadyDashboard(page)
> 285 |   await openDashboardFilters(page,'overviewFiltersButton')
      |                                                             ^ Error: locator.click: Test timeout of 150000ms exceeded.
  286 |   await selectOverviewFilter(page,'descriptivePeriodSelect','custom')
  287 |   await page.locator('#customDateStart').fill('2025-01-01')
  288 |   await page.locator('#customDateEnd').fill('2025-09-30')
  289 |   await page.locator('#customDateEnd').press('Tab')
  290 |   await page.locator('#ovmInterval').getByRole('button',{name:'Monthly',exact:true}).click()
  291 |   await expect.poll(()=>page.evaluate(()=>(window as any).getDiagnosticScope())).toMatchObject({start_date:'2025-01-01',end_date:'2025-09-30'})
  292 |   await page.locator('#ovmRowOutlook').click()
  293 |   await expect(page.locator('#page-forecast')).toHaveClass(/\bactive\b/)
  294 |   await page.getByRole('button',{name:'Monthly estimates',exact:true}).click()
  295 |   const forecast=page.locator('#forecastMonthlyView')
  296 |   const chart=forecast.locator('#forecastChart')
  297 |   await expect(forecast.locator('#forecastCalendar')).toHaveAttribute('data-last-actual','2026-09',{timeout:90000})
  298 |   await expect.poll(()=>chart.evaluate(canvas=>{
  299 |     const chart=(window as any).Chart.getChart(canvas);return !!chart&&chart.data.datasets.some((d:any)=>d.data.some((v:any)=>v!==null))
  300 |   }),{timeout:90000}).toBe(true)
  301 |   await page.setViewportSize({width:390,height:844})
  302 |   await expect(chart).toBeVisible()
  303 |   await forecast.screenshot({path:info.outputPath('overview-forecast-mobile.png'),animations:'disabled'})
  304 |   await writeFile(info.outputPath('overview-forecast.json'),JSON.stringify({live_forecast_navigation:true,has_chart:true,
  305 |     overview_selected_end:'2025-09-30',forecast_last_actual:'2026-09',independent_scope:true,
  306 |     readout:await forecast.locator('#forecastCalendar').innerText()},null,2))
  307 | })
  308 | 
  309 | test('live diagnostic margin export and complete filtered ledger reconcile',async({page},info)=>{
  310 |   test.setTimeout(180000)
  311 |   let diagnostic:any,summary:any
  312 |   page.on('response',async r=>{
  313 |     const url=new URL(r.url())
  314 |     if(r.status()!==200)return
  315 |     if(url.pathname==='/api/sales/so1')diagnostic=await r.json()
  316 |     if(url.pathname==='/api/sales/summary'&&url.searchParams.get('year')==='2026')summary=await r.json()
  317 |   })
  318 |   await signInToReadyDashboard(page)
  319 |   await page.locator('[data-dashboard-page="revenue"]').click()
  320 |   await page.locator('[data-sales-output-tab="so1"]').click()
  321 |   const profit=await download(page,page.locator('#so1FinancialExport'))
  322 |   expect(diagnostic).toBeDefined();expect(profit.rows).toHaveLength(diagnostic.financial_yoy.length)
  323 |   for(let i=0;i<profit.rows.length;i++){
  324 |     const row=profit.rows[i],api=diagnostic.financial_yoy[i]
  325 |     expect(Number(row.base_supported_gross_profit_php)).toBe(Number(api.base.gross_profit_php))
  326 |     expect(Number(row.target_matching_margin_revenue_php)).toBe(Number(api.target.margin_revenue_basis_php))
  327 |     expect(Number(row.supported_profit_change_php)).toBeCloseTo(Number(row.target_supported_gross_profit_php)-Number(row.base_supported_gross_profit_php),5)
  328 |     if(Number(row.target_matching_margin_revenue_php)>0)expect(Number(row.target_margin_pct)).toBeCloseTo(100*Number(row.target_supported_gross_profit_php)/Number(row.target_matching_margin_revenue_php),5)
  329 |   }
  330 |   await page.locator('[data-dashboard-page="sales-data"]').click()
  331 |   await page.selectOption('#salesDataYear','2026')
  332 |   await expect.poll(()=>!!summary,{timeout:90000}).toBe(true)
  333 |   const ledger=await download(page,page.locator('#salesFinancialExport'))
  334 |   expect(ledger.rows).toHaveLength(summary.counts.rows)
  335 |   expect(ledger.rows.length).toBeGreaterThan(25)
  336 |   let net=0,gross=0
  337 |   for(const row of ledger.rows){
  338 |     expect(row['Dataset ID']).toBe(dataset);expect(row['Delta version']).toBe('0')
  339 |     expect(row.date_delivered.slice(0,4)).toBe('2026')
  340 |     if(row.eligible_revenue!=='')net+=Number(row.eligible_revenue)
  341 |     if(row.eligible_income!=='')gross+=Number(row.eligible_income)
  342 |   }
  343 |   expect(net).toBeCloseTo(summary.sums.net_cost,2);expect(gross).toBeCloseTo(summary.sums.net_income,2)
  344 |   const shown=await page.locator('#salesComputationGrid .sales-status-value').allTextContents()
  345 |   expect(numberText(shown[0])!).toBeCloseTo(net,2);expect(numberText(shown[1])!).toBeCloseTo(gross,2)
  346 |   await writeFile(info.outputPath('diagnostic-ledger-parity.json'),JSON.stringify({diagnostic_comparisons:profit.rows.length,matched_margin_formula:true,diagnostic_download:profit.receipt,ledger_year:2026,ledger_rows:ledger.rows.length,net,gross,complete_matching_rows:true,api_ui_csv:true,ledger_download:ledger.receipt,no_raw_rows_retained:true},null,2))
  347 | })
  348 | 
```