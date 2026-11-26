# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: dashboard-shell-alignment.spec.ts >> shell color and header alignment at 320px
- Location: e2e\dashboard-shell-alignment.spec.ts:8:3

# Error details

```
Error: expect(received).toBeLessThanOrEqual(expected)

Expected: <= 1
Received:    5.75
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
      - button "Close navigation" [ref=e12]
    - navigation "Main navigation" [ref=e15]:
      - group "Overview" [ref=e16]:
        - button "Overview" [ref=e17] [cursor=pointer]
      - group "Sales" [ref=e24]:
        - button "Sales Analysis" [ref=e26] [cursor=pointer]
        - button "Product Sales" [ref=e31] [cursor=pointer]
        - button "Sales by Area" [ref=e36] [cursor=pointer]
      - group "Planning" [ref=e41]:
        - button "Sales Forecasts" [ref=e43] [cursor=pointer]
        - button "Inventory Planning" [ref=e48] [cursor=pointer]
      - group "Data & checks" [ref=e54]:
        - button "Data Sources" [ref=e56] [cursor=pointer]
        - button "Sales Records" [ref=e62] [cursor=pointer]
        - link "Itemized Sales Preview" [ref=e67] [cursor=pointer]:
          - /url: /itemized-preview
        - button "Weather Data Checks" [ref=e72] [cursor=pointer]
    - generic [ref=e76]:
      - group "Signed-in MedShield account" [ref=e78]:
        - generic [ref=e79]: MS
        - generic [ref=e80]:
          - generic [ref=e81]: Workspace access
          - generic [ref=e82]: Fixture
          - generic [ref=e83]: fixture@example.test
      - generic [ref=e86]:
        - button "Open help" [ref=e87] [cursor=pointer]:
          - generic [ref=e91]: Help
        - button "Sign out" [ref=e92] [cursor=pointer]
  - main [ref=e97]:
    - generic [ref=e99]:
      - button "Open navigation" [ref=e100] [cursor=pointer]
      - heading "Recorded sales overview" [level=1] [ref=e103]
    - group [ref=e105]:
      - generic "Source details" [ref=e106]
    - generic [ref=e107]:
      - generic [ref=e108]:
        - generic [ref=e109]:
          - heading "Sales overview" [level=1] [ref=e110]
          - generic [ref=e111]: Candidate data · Approval pending
        - generic [ref=e113]:
          - paragraph [ref=e114]: Jan 2017–Sep 2026 · Yearly · All sectors
          - group "Filters" [ref=e115]:
            - generic [ref=e116]:
              - generic [ref=e117]: Interval
              - group "Interval" [ref=e118]:
                - button "Yearly" [pressed] [ref=e119] [cursor=pointer]
                - button "Monthly" [ref=e120] [cursor=pointer]
          - button "Export CSV" [ref=e121] [cursor=pointer]
          - button "Filters" [ref=e122] [cursor=pointer]
      - generic "Sales scope"
      - generic [ref=e126]:
        - region "Monthly overview" [ref=e127]:
          - group "Headline metrics" [ref=e128]:
            - generic "₱818,007,009" [ref=e129]:
              - generic [ref=e130]: Net sales
              - generic [ref=e131]: ₱818.0M
              - generic [ref=e132]: Jan 2017–Sep 2026
            - generic "Jan–Sep 2026 vs Jan–Sep 2025" [ref=e133]:
              - generic [ref=e134]: Sales growth
              - generic [ref=e135]: ▲ +8.8%
              - generic [ref=e136]: vs Jan–Sep 2025 · 9 matched months
            - generic "52.0%" [ref=e137]:
              - generic [ref=e138]: Latest gross margin
              - generic [ref=e139]: ≈52%
              - generic [ref=e140]: September 2026
            - generic [ref=e141]:
              - generic [ref=e142]: Sales records
              - generic [ref=e143]: 117 of 117
              - generic [ref=e144]: months recorded · Jan 2017–Sep 2026
          - region [ref=e147]:
            - generic [ref=e148]:
              - generic [ref=e149]:
                - heading "Yearly performance" [level=2] [ref=e150]
                - paragraph [ref=e151]: Net sales · recorded months only · partial years are labelled; missing records are not zero
              - group "Measure" [ref=e152]:
                - button "Net sales" [pressed] [ref=e153] [cursor=pointer]
                - button "Gross profit" [ref=e154] [cursor=pointer]
                - button "Gross margin" [ref=e155] [cursor=pointer]
            - paragraph [ref=e156]:
              - generic [ref=e157]: Net sales, selected months (recorded)
            - generic [ref=e160]:
              - img "Yearly line performance chart; exact values in the table below" [ref=e161]
              - group "Exact values by month. Use the arrow keys to move between months.":
                - 'button "2017: ₱36.00M" [ref=e162]'
                - 'button "2018: ₱46.80M" [ref=e163]'
                - 'button "2019: ₱57.60M" [ref=e164]'
                - 'button "2020: ₱68.40M" [ref=e165]'
                - 'button "2021: ₱79.20M" [ref=e166]'
                - 'button "2022: ₱90.00M" [ref=e167]'
                - 'button "2023: ₱100.80M" [ref=e168]'
                - 'button "2024: ₱111.60M" [ref=e169]'
                - 'button "2025: ₱122.40M" [ref=e170]'
                - 'button "2026 YTD: ₱105.21M" [ref=e171]'
            - generic [ref=e172]:
              - group [ref=e173]:
                - generic "▸ View yearly values" [ref=e174] [cursor=pointer]
              - generic [ref=e175]: Hover, or focus a year and use the arrow keys, for its exact value. Missing records stay blank; real zeros sit on the zero line.
          - generic [ref=e176]:
            - generic [ref=e177]:
              - generic [ref=e178]:
                - heading "Sales change by buyer sector" [level=2] [ref=e179]
                - generic [ref=e180]:
                  - paragraph
                - paragraph [ref=e181]: Candidate · Buyer mapping under review
              - status [ref=e182]: Fixture source unavailable (503; /api/sales/diagnostics)
              - paragraph [ref=e183]
              - group [ref=e184]:
                - generic "▸ View sector details" [ref=e185] [cursor=pointer]
                - text: ▸ ▸
            - button "Sales outlook Estimates unavailable Forecast evidence · open for details" [ref=e187] [cursor=pointer]:
              - generic [ref=e188]:
                - strong [ref=e189]: Sales outlook
                - generic [ref=e190]: Estimates unavailable
                - emphasis [ref=e191]: Forecast evidence · open for details
              - generic [ref=e192]: ›
          - region [ref=e193]:
            - heading "Sales history" [level=2] [ref=e194]
            - region "Observed sales patterns and coverage" [ref=e196]:
              - region [ref=e197]:
                - heading "Monthly averages and coverage" [level=2] [ref=e198]
                - generic [ref=e199]:
                  - region [ref=e200]:
                    - generic [ref=e202]:
                      - heading "Average net sales by month" [level=2] [ref=e203]
                      - paragraph [ref=e204]: 117 recorded months · Estimates excluded
                    - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e206]
                    - group [ref=e207]:
                      - generic "▸ Method and observed month counts" [ref=e208] [cursor=pointer]
                  - region [ref=e209]:
                    - generic [ref=e211]:
                      - heading "Sales record coverage by year" [level=2] [ref=e212]
                      - paragraph [ref=e213]: 117 of 117 elapsed months recorded
                    - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e215]
                    - group [ref=e216]:
                      - generic "▸ Coverage denominator and values" [ref=e217] [cursor=pointer]
              - generic [ref=e218]:
                - generic [ref=e220]:
                  - heading "Monthly sales calendar" [level=2] [ref=e221]
                  - paragraph [ref=e222]: "Highest observed month: 2026-03 · ₱14,985,000"
                - generic [ref=e223]:
                  - table "Monthly net sales calendar. Colour bands show sales amounts, not performance targets." [ref=e224]:
                    - rowgroup [ref=e225]:
                      - row [ref=e226]:
                        - columnheader "Year" [ref=e227]
                        - columnheader "Jan" [ref=e228]
                        - columnheader "Feb" [ref=e229]
                        - columnheader "Mar" [ref=e230]
                        - columnheader "Apr" [ref=e231]
                        - columnheader "May" [ref=e232]
                        - columnheader "Jun" [ref=e233]
                        - columnheader "Jul" [ref=e234]
                        - columnheader "Aug" [ref=e235]
                        - columnheader "Sep" [ref=e236]
                        - columnheader "Oct" [ref=e237]
                        - columnheader "Nov" [ref=e238]
                        - columnheader "Dec" [ref=e239]
                    - rowgroup [ref=e240]:
                      - row [ref=e241]:
                        - rowheader "2017" [ref=e242]
                        - cell [ref=e243]:
                          - 'button "2017-01: ₱3,525,000 observed net sales" [ref=e244] [cursor=pointer]'
                        - cell [ref=e245]:
                          - 'button "2017-02: ₱3,909,327 observed net sales" [ref=e246] [cursor=pointer]'
                        - cell [ref=e247]:
                          - 'button "2017-03: ₱4,050,000 observed net sales" [ref=e248] [cursor=pointer]'
                        - cell [ref=e249]:
                          - 'button "2017-04: ₱3,909,327 observed net sales" [ref=e250] [cursor=pointer]'
                        - cell [ref=e251]:
                          - 'button "2017-05: ₱3,525,000 observed net sales" [ref=e252] [cursor=pointer]'
                        - cell [ref=e253]:
                          - 'button "2017-06: ₱3,000,000 observed net sales" [ref=e254] [cursor=pointer]'
                        - cell [ref=e255]:
                          - 'button "2017-07: ₱2,475,000 observed net sales" [ref=e256] [cursor=pointer]'
                        - cell [ref=e257]:
                          - 'button "2017-08: ₱2,090,673 observed net sales" [ref=e258] [cursor=pointer]'
                        - cell [ref=e259]:
                          - 'button "2017-09: ₱1,950,000 observed net sales" [ref=e260] [cursor=pointer]'
                        - cell [ref=e261]:
                          - 'button "2017-10: ₱2,090,673 observed net sales" [ref=e262] [cursor=pointer]'
                        - cell [ref=e263]:
                          - 'button "2017-11: ₱2,475,000 observed net sales" [ref=e264] [cursor=pointer]'
                        - cell [ref=e265]:
                          - 'button "2017-12: ₱3,000,000 observed net sales" [ref=e266] [cursor=pointer]'
                      - row [ref=e267]:
                        - rowheader "2018" [ref=e268]
                        - cell [ref=e269]:
                          - 'button "2018-01: ₱4,582,500 observed net sales" [ref=e270] [cursor=pointer]'
                        - cell [ref=e271]:
                          - 'button "2018-02: ₱5,082,125 observed net sales" [ref=e272] [cursor=pointer]'
                        - cell [ref=e273]:
                          - 'button "2018-03: ₱5,265,000 observed net sales" [ref=e274] [cursor=pointer]'
                        - cell [ref=e275]:
                          - 'button "2018-04: ₱5,082,125 observed net sales" [ref=e276] [cursor=pointer]'
                        - cell [ref=e277]:
                          - 'button "2018-05: ₱4,582,500 observed net sales" [ref=e278] [cursor=pointer]'
                        - cell [ref=e279]:
                          - 'button "2018-06: ₱3,900,000 observed net sales" [ref=e280] [cursor=pointer]'
                        - cell [ref=e281]:
                          - 'button "2018-07: ₱3,217,500 observed net sales" [ref=e282] [cursor=pointer]'
                        - cell [ref=e283]:
                          - 'button "2018-08: ₱2,717,875 observed net sales" [ref=e284] [cursor=pointer]'
                        - cell [ref=e285]:
                          - 'button "2018-09: ₱2,535,000 observed net sales" [ref=e286] [cursor=pointer]'
                        - cell [ref=e287]:
                          - 'button "2018-10: ₱2,717,875 observed net sales" [ref=e288] [cursor=pointer]'
                        - cell [ref=e289]:
                          - 'button "2018-11: ₱3,217,500 observed net sales" [ref=e290] [cursor=pointer]'
                        - cell [ref=e291]:
                          - 'button "2018-12: ₱3,900,000 observed net sales" [ref=e292] [cursor=pointer]'
                      - row [ref=e293]:
                        - rowheader "2019" [ref=e294]
                        - cell [ref=e295]:
                          - 'button "2019-01: ₱5,640,000 observed net sales" [ref=e296] [cursor=pointer]'
                        - cell [ref=e297]:
                          - 'button "2019-02: ₱6,254,923 observed net sales" [ref=e298] [cursor=pointer]'
                        - cell [ref=e299]:
                          - 'button "2019-03: ₱6,480,000 observed net sales" [ref=e300] [cursor=pointer]'
                        - cell [ref=e301]:
                          - 'button "2019-04: ₱6,254,923 observed net sales" [ref=e302] [cursor=pointer]'
                        - cell [ref=e303]:
                          - 'button "2019-05: ₱5,640,000 observed net sales" [ref=e304] [cursor=pointer]'
                        - cell [ref=e305]:
                          - 'button "2019-06: ₱4,800,000 observed net sales" [ref=e306] [cursor=pointer]'
                        - cell [ref=e307]:
                          - 'button "2019-07: ₱3,960,000 observed net sales" [ref=e308] [cursor=pointer]'
                        - cell [ref=e309]:
                          - 'button "2019-08: ₱3,345,077 observed net sales" [ref=e310] [cursor=pointer]'
                        - cell [ref=e311]:
                          - 'button "2019-09: ₱3,120,000 observed net sales" [ref=e312] [cursor=pointer]'
                        - cell [ref=e313]:
                          - 'button "2019-10: ₱3,345,077 observed net sales" [ref=e314] [cursor=pointer]'
                        - cell [ref=e315]:
                          - 'button "2019-11: ₱3,960,000 observed net sales" [ref=e316] [cursor=pointer]'
                        - cell [ref=e317]:
                          - 'button "2019-12: ₱4,800,000 observed net sales" [ref=e318] [cursor=pointer]'
                      - row [ref=e319]:
                        - rowheader "2020" [ref=e320]
                        - cell [ref=e321]:
                          - 'button "2020-01: ₱6,697,500 observed net sales" [ref=e322] [cursor=pointer]'
                        - cell [ref=e323]:
                          - 'button "2020-02: ₱7,427,721 observed net sales" [ref=e324] [cursor=pointer]'
                        - cell [ref=e325]:
                          - 'button "2020-03: ₱7,695,000 observed net sales" [ref=e326] [cursor=pointer]'
                        - cell [ref=e327]:
                          - 'button "2020-04: ₱7,427,721 observed net sales" [ref=e328] [cursor=pointer]'
                        - cell [ref=e329]:
                          - 'button "2020-05: ₱6,697,500 observed net sales" [ref=e330] [cursor=pointer]'
                        - cell [ref=e331]:
                          - 'button "2020-06: ₱5,700,000 observed net sales" [ref=e332] [cursor=pointer]'
                        - cell [ref=e333]:
                          - 'button "2020-07: ₱4,702,500 observed net sales" [ref=e334] [cursor=pointer]'
                        - cell [ref=e335]:
                          - 'button "2020-08: ₱3,972,279 observed net sales" [ref=e336] [cursor=pointer]'
                        - cell [ref=e337]:
                          - 'button "2020-09: ₱3,705,000 observed net sales" [ref=e338] [cursor=pointer]'
                        - cell [ref=e339]:
                          - 'button "2020-10: ₱3,972,279 observed net sales" [ref=e340] [cursor=pointer]'
                        - cell [ref=e341]:
                          - 'button "2020-11: ₱4,702,500 observed net sales" [ref=e342] [cursor=pointer]'
                        - cell [ref=e343]:
                          - 'button "2020-12: ₱5,700,000 observed net sales" [ref=e344] [cursor=pointer]'
                      - row [ref=e345]:
                        - rowheader "2021" [ref=e346]
                        - cell [ref=e347]:
                          - 'button "2021-01: ₱7,755,000 observed net sales" [ref=e348] [cursor=pointer]'
                        - cell [ref=e349]:
                          - 'button "2021-02: ₱8,600,519 observed net sales" [ref=e350] [cursor=pointer]'
                        - cell [ref=e351]:
                          - 'button "2021-03: ₱8,910,000 observed net sales" [ref=e352] [cursor=pointer]'
                        - cell [ref=e353]:
                          - 'button "2021-04: ₱8,600,519 observed net sales" [ref=e354] [cursor=pointer]'
                        - cell [ref=e355]:
                          - 'button "2021-05: ₱7,755,000 observed net sales" [ref=e356] [cursor=pointer]'
                        - cell [ref=e357]:
                          - 'button "2021-06: ₱6,600,000 observed net sales" [ref=e358] [cursor=pointer]'
                        - cell [ref=e359]:
                          - 'button "2021-07: ₱5,445,000 observed net sales" [ref=e360] [cursor=pointer]'
                        - cell [ref=e361]:
                          - 'button "2021-08: ₱4,599,481 observed net sales" [ref=e362] [cursor=pointer]'
                        - cell [ref=e363]:
                          - 'button "2021-09: ₱4,290,000 observed net sales" [ref=e364] [cursor=pointer]'
                        - cell [ref=e365]:
                          - 'button "2021-10: ₱4,599,481 observed net sales" [ref=e366] [cursor=pointer]'
                        - cell [ref=e367]:
                          - 'button "2021-11: ₱5,445,000 observed net sales" [ref=e368] [cursor=pointer]'
                        - cell [ref=e369]:
                          - 'button "2021-12: ₱6,600,000 observed net sales" [ref=e370] [cursor=pointer]'
                      - row [ref=e371]:
                        - rowheader "2022" [ref=e372]
                        - cell [ref=e373]:
                          - 'button "2022-01: ₱8,812,500 observed net sales" [ref=e374] [cursor=pointer]'
                        - cell [ref=e375]:
                          - 'button "2022-02: ₱9,773,317 observed net sales" [ref=e376] [cursor=pointer]'
                        - cell [ref=e377]:
                          - 'button "2022-03: ₱10,125,000 observed net sales" [ref=e378] [cursor=pointer]'
                        - cell [ref=e379]:
                          - 'button "2022-04: ₱9,773,317 observed net sales" [ref=e380] [cursor=pointer]'
                        - cell [ref=e381]:
                          - 'button "2022-05: ₱8,812,500 observed net sales" [ref=e382] [cursor=pointer]'
                        - cell [ref=e383]:
                          - 'button "2022-06: ₱7,500,000 observed net sales" [ref=e384] [cursor=pointer]'
                        - cell [ref=e385]:
                          - 'button "2022-07: ₱6,187,500 observed net sales" [ref=e386] [cursor=pointer]'
                        - cell [ref=e387]:
                          - 'button "2022-08: ₱5,226,683 observed net sales" [ref=e388] [cursor=pointer]'
                        - cell [ref=e389]:
                          - 'button "2022-09: ₱4,875,000 observed net sales" [ref=e390] [cursor=pointer]'
                        - cell [ref=e391]:
                          - 'button "2022-10: ₱5,226,683 observed net sales" [ref=e392] [cursor=pointer]'
                        - cell [ref=e393]:
                          - 'button "2022-11: ₱6,187,500 observed net sales" [ref=e394] [cursor=pointer]'
                        - cell [ref=e395]:
                          - 'button "2022-12: ₱7,500,000 observed net sales" [ref=e396] [cursor=pointer]'
                      - row [ref=e397]:
                        - rowheader "2023" [ref=e398]
                        - cell [ref=e399]:
                          - 'button "2023-01: ₱9,870,000 observed net sales" [ref=e400] [cursor=pointer]'
                        - cell [ref=e401]:
                          - 'button "2023-02: ₱10,946,115 observed net sales" [ref=e402] [cursor=pointer]'
                        - cell [ref=e403]:
                          - 'button "2023-03: ₱11,340,000 observed net sales" [ref=e404] [cursor=pointer]'
                        - cell [ref=e405]:
                          - 'button "2023-04: ₱10,946,115 observed net sales" [ref=e406] [cursor=pointer]'
                        - cell [ref=e407]:
                          - 'button "2023-05: ₱9,870,000 observed net sales" [ref=e408] [cursor=pointer]'
                        - cell [ref=e409]:
                          - 'button "2023-06: ₱8,400,000 observed net sales" [ref=e410] [cursor=pointer]'
                        - cell [ref=e411]:
                          - 'button "2023-07: ₱6,930,000 observed net sales" [ref=e412] [cursor=pointer]'
                        - cell [ref=e413]:
                          - 'button "2023-08: ₱5,853,885 observed net sales" [ref=e414] [cursor=pointer]'
                        - cell [ref=e415]:
                          - 'button "2023-09: ₱5,460,000 observed net sales" [ref=e416] [cursor=pointer]'
                        - cell [ref=e417]:
                          - 'button "2023-10: ₱5,853,885 observed net sales" [ref=e418] [cursor=pointer]'
                        - cell [ref=e419]:
                          - 'button "2023-11: ₱6,930,000 observed net sales" [ref=e420] [cursor=pointer]'
                        - cell [ref=e421]:
                          - 'button "2023-12: ₱8,400,000 observed net sales" [ref=e422] [cursor=pointer]'
                      - row [ref=e423]:
                        - rowheader "2024" [ref=e424]
                        - cell [ref=e425]:
                          - 'button "2024-01: ₱10,927,500 observed net sales" [ref=e426] [cursor=pointer]'
                        - cell [ref=e427]:
                          - 'button "2024-02: ₱12,118,913 observed net sales" [ref=e428] [cursor=pointer]'
                        - cell [ref=e429]:
                          - 'button "2024-03: ₱12,555,000 observed net sales" [ref=e430] [cursor=pointer]'
                        - cell [ref=e431]:
                          - 'button "2024-04: ₱12,118,913 observed net sales" [ref=e432] [cursor=pointer]'
                        - cell [ref=e433]:
                          - 'button "2024-05: ₱10,927,500 observed net sales" [ref=e434] [cursor=pointer]'
                        - cell [ref=e435]:
                          - 'button "2024-06: ₱9,300,000 observed net sales" [ref=e436] [cursor=pointer]'
                        - cell [ref=e437]:
                          - 'button "2024-07: ₱7,672,500 observed net sales" [ref=e438] [cursor=pointer]'
                        - cell [ref=e439]:
                          - 'button "2024-08: ₱6,481,087 observed net sales" [ref=e440] [cursor=pointer]'
                        - cell [ref=e441]:
                          - 'button "2024-09: ₱6,045,000 observed net sales" [ref=e442] [cursor=pointer]'
                        - cell [ref=e443]:
                          - 'button "2024-10: ₱6,481,087 observed net sales" [ref=e444] [cursor=pointer]'
                        - cell [ref=e445]:
                          - 'button "2024-11: ₱7,672,500 observed net sales" [ref=e446] [cursor=pointer]'
                        - cell [ref=e447]:
                          - 'button "2024-12: ₱9,300,000 observed net sales" [ref=e448] [cursor=pointer]'
                      - row [ref=e449]:
                        - rowheader "2025" [ref=e450]
                        - cell [ref=e451]:
                          - 'button "2025-01: ₱11,985,000 observed net sales" [ref=e452] [cursor=pointer]'
                        - cell [ref=e453]:
                          - 'button "2025-02: ₱13,291,711 observed net sales" [ref=e454] [cursor=pointer]'
                        - cell [ref=e455]:
                          - 'button "2025-03: ₱13,770,000 observed net sales" [ref=e456] [cursor=pointer]'
                        - cell [ref=e457]:
                          - 'button "2025-04: ₱13,291,711 observed net sales" [ref=e458] [cursor=pointer]'
                        - cell [ref=e459]:
                          - 'button "2025-05: ₱11,985,000 observed net sales" [ref=e460] [cursor=pointer]'
                        - cell [ref=e461]:
                          - 'button "2025-06: ₱10,200,000 observed net sales" [ref=e462] [cursor=pointer]'
                        - cell [ref=e463]:
                          - 'button "2025-07: ₱8,415,000 observed net sales" [ref=e464] [cursor=pointer]'
                        - cell [ref=e465]:
                          - 'button "2025-08: ₱7,108,289 observed net sales" [ref=e466] [cursor=pointer]'
                        - cell [ref=e467]:
                          - 'button "2025-09: ₱6,630,000 observed net sales" [ref=e468] [cursor=pointer]'
                        - cell [ref=e469]:
                          - 'button "2025-10: ₱7,108,289 observed net sales" [ref=e470] [cursor=pointer]'
                        - cell [ref=e471]:
                          - 'button "2025-11: ₱8,415,000 observed net sales" [ref=e472] [cursor=pointer]'
                        - cell [ref=e473]:
                          - 'button "2025-12: ₱10,200,000 observed net sales" [ref=e474] [cursor=pointer]'
                      - row [ref=e475]:
                        - rowheader "2026 YTD" [ref=e476]
                        - cell [ref=e477]:
                          - 'button "2026-01: ₱13,042,500 observed net sales" [ref=e478] [cursor=pointer]'
                        - cell [ref=e479]:
                          - 'button "2026-02: ₱14,464,509 observed net sales" [ref=e480] [cursor=pointer]'
                        - cell [ref=e481]:
                          - 'button "2026-03: ₱14,985,000 observed net sales" [ref=e482] [cursor=pointer]'
                        - cell [ref=e483]:
                          - 'button "2026-04: ₱14,464,509 observed net sales" [ref=e484] [cursor=pointer]'
                        - cell [ref=e485]:
                          - 'button "2026-05: ₱13,042,500 observed net sales" [ref=e486] [cursor=pointer]'
                        - cell [ref=e487]:
                          - 'button "2026-06: ₱11,100,000 observed net sales" [ref=e488] [cursor=pointer]'
                        - cell [ref=e489]:
                          - 'button "2026-07: ₱9,157,500 observed net sales" [ref=e490] [cursor=pointer]'
                        - cell [ref=e491]:
                          - 'button "2026-08: ₱7,735,491 observed net sales" [ref=e492] [cursor=pointer]'
                        - cell [ref=e493]:
                          - 'button "2026-09: ₱7,215,000 observed net sales" [ref=e494] [cursor=pointer]'
                        - cell [ref=e495]:
                          - 'button "2026-10: Outside the selected period" [ref=e496] [cursor=pointer]'
                        - cell [ref=e497]:
                          - 'button "2026-11: Outside the selected period" [ref=e498] [cursor=pointer]'
                        - cell [ref=e499]:
                          - 'button "2026-12: Outside the selected period" [ref=e500] [cursor=pointer]'
                  - paragraph [ref=e501]: Hover or focus a month to see its exact value or status.
                - paragraph [ref=e502]:
                  - generic [ref=e503]: Low >₱0 and <₱5M
                  - generic [ref=e505]: Mid ₱5M–<₱10M
                  - generic [ref=e507]: High ≥₱10M
                  - generic [ref=e509]:
                    - generic [ref=e510]: "0"
                    - text: Zero
                  - generic [ref=e511]:
                    - generic [ref=e512]: −
                    - text: Negative
                  - generic [ref=e513]:
                    - generic [ref=e514]: –
                    - text: Missing
                  - generic [ref=e515]: Outside period
                - paragraph [ref=e517]: Colour bands show sales amounts, not performance targets. Missing months have no recorded value.
                - group [ref=e518]:
                  - generic "▸ How to read this calendar" [ref=e519] [cursor=pointer]
              - text: ▸
        - region [ref=e520]:
          - generic [ref=e521]:
            - generic [ref=e522]:
              - heading "Planning brief" [level=2] [ref=e523]
              - paragraph [ref=e524]: A quick review of seasonal patterns, possible extra stock and cash readiness. Use it to decide what to check before ordering.
              - paragraph [ref=e525]: Prepared November 24, 2026 · Independent of Overview filters
            - button "Print or save as PDF" [ref=e526] [cursor=pointer]
          - generic [ref=e528]:
            - region "Season watch" [ref=e529]:
              - generic [ref=e530]:
                - heading "Season watch" [level=3] [ref=e531]
                - paragraph [ref=e532]: Unavailable right now; no substitute values shown.
            - generic [ref=e533]:
              - region "Extra-stock scenario" [ref=e534]:
                - generic [ref=e535]:
                  - heading "Extra-stock scenario" [level=3] [ref=e536]
                  - paragraph [ref=e537]: Unavailable right now; no substitute values shown.
              - region "Government order range" [ref=e538]:
                - generic [ref=e539]:
                  - heading "Government order range" [level=3] [ref=e540]
                  - paragraph [ref=e541]: Unavailable right now; no substitute values shown.
            - region "Candidate stock target" [ref=e542]:
              - generic [ref=e543]:
                - heading "Candidate stock target" [level=3] [ref=e544]
                - paragraph [ref=e545]: Unavailable right now; no substitute values shown.
            - group [ref=e546]:
              - generic "Details and simple example" [ref=e547] [cursor=pointer]
            - paragraph [ref=e549]: For planning review only · Amounts show sales value, not a purchase budget.
```

# Test source

```ts
  1  | import { expect, test, type Page } from '@playwright/test'
  2  | import { mountDashboardHarness } from './helpers/dashboard-harness'
  3  | 
  4  | const bounds = (page: Page, selector: string) => page.locator(selector).boundingBox()
  5  | const fits = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  6  | 
  7  | for (const width of [320, 390, 768, 1024, 1440]) {
  8  |   test(`shell color and header alignment at ${width}px`, async ({ page }, info) => {
  9  |     await page.setViewportSize({ width, height: 900 })
  10 |     await mountDashboardHarness(page)
  11 |     await page.locator('#topbar-title').evaluate(el => { el.textContent = 'Recorded sales overview' })
  12 |     const bar = page.locator('.topbar')
  13 |     const sidebar = page.locator('.sidebar')
  14 |     const color = await sidebar.evaluate(el => getComputedStyle(el).backgroundColor)
  15 |     await expect(bar).toHaveCSS('background-color', color)
  16 |     await expect(bar).toHaveCSS('background-image', 'none')
  17 |     const header = (await bounds(page, '.topbar'))!
  18 |     const brand = (await bounds(page, '.sidebar-brand'))!
  19 |     await info.attach('shell-geometry.json', {
  20 |       contentType: 'application/json',
  21 |       body: JSON.stringify(await bar.evaluate(el => [el, ...el.querySelectorAll('.topbar-left,.topbar-right,.nav-toggle')].map(node => {
  22 |         const style = getComputedStyle(node)
  23 |         return { className: node.className, rect: node.getBoundingClientRect().toJSON(), display: style.display, direction: style.flexDirection, wrap: style.flexWrap, align: style.alignItems, alignSelf: style.alignSelf, alignContent: style.alignContent, justify: style.justifyContent, flex: style.flex, padding: style.padding, width: style.width }
  24 |       })), null, 2),
  25 |     })
  26 |     expect(Math.abs(header.y - brand.y)).toBeLessThanOrEqual(1)
  27 |     expect(Math.abs(header.height - brand.height)).toBeLessThanOrEqual(1)
  28 |     const toggle = (await bounds(page, '.topbar .nav-toggle'))!
  29 |     expect(toggle.width).toBeGreaterThanOrEqual(44)
  30 |     expect(toggle.height).toBeGreaterThanOrEqual(44)
> 31 |     expect(Math.abs(toggle.y + toggle.height / 2 - header.y - header.height / 2)).toBeLessThanOrEqual(1)
     |                                                                                   ^ Error: expect(received).toBeLessThanOrEqual(expected)
  32 |     const inset = width <= 600 ? 16 : 24
  33 |     expect(Math.abs(toggle.x - header.x - inset)).toBeLessThanOrEqual(1)
  34 |     if (width > 1024) {
  35 |       const rail = (await bounds(page, '.sidebar'))!
  36 |       expect(Math.abs(rail.x + rail.width - header.x)).toBeLessThanOrEqual(1)
  37 |       await page.locator('.nav-toggle').click()
  38 |       await expect(page.locator('body')).toHaveClass(/nav-collapsed/)
  39 |       await expect(sidebar).toHaveCSS('width', '72px')
  40 |       await expect.poll(async () => Math.abs((await bounds(page, '.sidebar'))!.width - (await bounds(page, '.topbar'))!.x)).toBeLessThanOrEqual(1)
  41 |       await page.locator('.nav-toggle').click()
  42 |       await expect(sidebar).toHaveCSS('width', '250px')
  43 |     } else {
  44 |       await page.locator('.nav-toggle').click()
  45 |       await expect(page.locator('body')).toHaveClass(/nav-open/)
  46 |       await expect(sidebar).toBeInViewport()
  47 |       await expect.poll(async () => Math.abs((await bounds(page, '.sidebar'))!.x)).toBeLessThanOrEqual(1)
  48 |       await page.keyboard.press('Escape')
  49 |       await expect(page.locator('body')).not.toHaveClass(/nav-open/)
  50 |     }
  51 |     await fits(page)
  52 |     await page.screenshot({ path: info.outputPath(`shell-overview-${width}.png`) })
  53 |     if (width <= 1024) await page.locator('.nav-toggle').click()
  54 |     await page.locator('[data-dashboard-page="products"]').click()
  55 |     await expect(page.locator('#page-products')).toHaveClass(/active/)
  56 |     await expect(page.locator('#page-products [role="tab"]')).toHaveText(['Sales overview', 'Product explorer', 'Planning studies'])
  57 |     await expect(bar).toHaveCSS('background-color', color)
  58 |     await fits(page)
  59 |     await page.screenshot({ path: info.outputPath(`shell-products-${width}.png`) })
  60 |     if (width === 1440) {
  61 |       for (const id of ['revenue', 'territory', 'forecast', 'inventory', 'data', 'sales-data', 'weather-validation']) {
  62 |         await page.locator(`[data-dashboard-page="${id}"]`).click()
  63 |         await expect(page.locator(`#page-${id}`)).toHaveClass(/active/)
  64 |         await expect(bar).toHaveCSS('background-color', color)
  65 |         const current = (await bounds(page, '.topbar'))!
  66 |         expect(Math.abs(current.y + current.height - brand.y - brand.height)).toBeLessThanOrEqual(1)
  67 |         await fits(page)
  68 |       }
  69 |     }
  70 |   })
  71 | }
  72 | 
```