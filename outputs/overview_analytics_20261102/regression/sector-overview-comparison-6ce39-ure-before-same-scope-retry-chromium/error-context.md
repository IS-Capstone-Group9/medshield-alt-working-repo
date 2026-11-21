# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sector-overview.spec.ts >> comparison retains sector in inspection and clears stale results on failure before same-scope retry
- Location: e2e\sector-overview.spec.ts:121:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.selectOption: Test timeout of 30000ms exceeded.
Call log:
  - waiting for locator('#overviewBuyerSector')
    - locator resolved to <select disabled id="overviewBuyerSector">…</select>
  - attempting select option action
    2 × waiting for element to be visible and enabled
      - element is not enabled
    - retrying select option action
    - waiting 20ms
    2 × waiting for element to be visible and enabled
      - element is not enabled
    - retrying select option action
      - waiting 100ms
    57 × waiting for element to be visible and enabled
       - element is not enabled
     - retrying select option action
       - waiting 500ms

```

# Page snapshot

```yaml
- generic [ref=e2]:
  - complementary [ref=e3]:
    - generic [ref=e5]:
      - img "MedShield logo" [ref=e7]
      - generic [ref=e8]:
        - generic [ref=e9]: MedShield
        - generic [ref=e10]: Pharma Corp.
    - navigation [ref=e11]:
      - generic [ref=e12]: Analytics
      - button "Overview" [ref=e13] [cursor=pointer]
      - button "Sales Diagnostics" [ref=e20] [cursor=pointer]
      - button "Product Prioritization" [ref=e24] [cursor=pointer]
      - button "Area Prioritization" [ref=e28] [cursor=pointer]
      - generic [ref=e33]: DSS
      - button "Forecast Modeling" [ref=e34] [cursor=pointer]
      - button "Prescriptive Planning" [ref=e37] [cursor=pointer]
      - button "Data Upload" [ref=e41] [cursor=pointer]
    - generic [ref=e46]:
      - group "Signed-in MedShield account" [ref=e48]:
        - generic [ref=e49]: MS
        - generic [ref=e50]:
          - generic [ref=e51]: Workspace access
          - generic [ref=e52]: MedShield Account
          - generic [ref=e53]: Secure session
      - generic [ref=e56]:
        - button "Open help" [ref=e57] [cursor=pointer]
        - button "Log Out" [ref=e61] [cursor=pointer]
      - generic [ref=e65]: v2.5 Enterprise Decision Support
  - main [ref=e66]:
    - generic [ref=e67]:
      - generic [ref=e68]:
        - button "Collapse navigation" [expanded] [ref=e69] [cursor=pointer]
        - generic [ref=e71]:
          - generic [ref=e72]: Recorded sales overview
          - generic [ref=e73]: Sales, profit and coverage
      - generic [ref=e76]:
        - generic [ref=e77]: Historical period
        - combobox "Historical period" [ref=e78]:
          - option "Last 3 Months"
          - option "Last 6 Months"
          - option "Last 12 Months"
          - option "All Time · Yearly" [selected]
          - option "Custom Date Range"
        - generic [ref=e79]:
          - generic [ref=e80]: Comparison view
          - combobox "Comparison view" [ref=e81]:
            - option "Period View" [selected]
            - option "Y/Y Compare"
    - generic [ref=e82]:
      - generic [ref=e83]:
        - generic [ref=e87]:
          - text: "Data source:"
          - strong [ref=e88]: Pending verification
        - generic [ref=e89]: "|"
        - generic [ref=e90]:
          - text: "Refresh schedule:"
          - strong [ref=e91]: Not configured
        - generic [ref=e92]: "|"
        - generic [ref=e93]:
          - text: "Last loaded:"
          - strong [ref=e94]: Unavailable
      - generic [ref=e95]: EXTERNAL SOURCES NOT VERIFIED
    - generic [ref=e97]:
      - generic [ref=e98]:
        - complementary "Evidence and publication status" [ref=e99]:
          - generic [ref=e100]: Sales · Candidate
          - generic [ref=e101]:
            - strong [ref=e102]: Forecast
            - text: · Unpublished
          - generic [ref=e103]:
            - strong [ref=e104]: Planning
            - text: · Scenarios only
          - group [ref=e105]:
            - generic "Publication limits" [ref=e106] [cursor=pointer]
        - generic [ref=e107]:
          - generic [ref=e108]:
            - generic [ref=e109]: Net sales
            - generic [ref=e116]: ₱530
          - generic [ref=e117]:
            - generic [ref=e118]: Gross profit
            - generic [ref=e119]: ₱58
          - generic [ref=e120]:
            - generic [ref=e121]: Latest-year sales growth
            - generic [ref=e122]: +45.0%
          - generic [ref=e123]:
            - generic [ref=e124]: Sales record coverage
            - generic [ref=e125]: 5/108
        - generic [ref=e126]:
          - region [ref=e127]:
            - generic [ref=e128]:
              - paragraph [ref=e129]: What happened?
              - heading "Descriptive" [level=2] [ref=e130]
            - paragraph [ref=e131]: ₱530 recorded net sales · 5/108 months observed.
            - paragraph [ref=e132]: All · All Time · 2017–2025 · Yearly. Trends, gross margin and coverage below use the selected financial scope; estimates are excluded.
            - button "Explore current metrics and trends" [ref=e133] [cursor=pointer]
          - region [ref=e134]:
            - generic [ref=e135]:
              - paragraph [ref=e136]: What changed, and what needs investigation?
              - heading "Diagnostic" [level=2] [ref=e137]
            - paragraph [ref=e138]: "Largest adjacent-month sales change: 2025-01 → 2025-02 · -₱110."
            - paragraph [ref=e139]: All · All Time · 2017–2025 · Yearly. This localizes a recorded change, not its business cause. Investigate itemized product and area contributions; contract amounts cannot establish itemized drivers. Partial boundary months can affect comparisons.
            - button "Investigate recorded change" [ref=e140] [cursor=pointer]
          - region [ref=e141]:
            - generic [ref=e142]:
              - paragraph [ref=e143]: What could happen next?
              - heading "Predictive" [level=2] [ref=e144]
            - paragraph [ref=e145]: Forecast evidence unavailable here. Open Forecast Modeling to load source-backed forecasts and validation.
            - paragraph [ref=e146]: Independent Forecast Modeling scope; Overview filters do not change it. No approved published forecast is established by this overview. Research and baseline estimates require separate model acceptance.
            - button "Review forecasts" [ref=e147] [cursor=pointer]
          - region [ref=e148]:
            - generic [ref=e149]:
              - paragraph [ref=e150]: What should we review or do next?
              - heading "Prescriptive" [level=2] [ref=e151]
            - paragraph [ref=e152]: Review 103 months without sales records before interpreting trends or setting a planning scenario.
            - paragraph [ref=e153]: Review guidance based on selected coverage, not an optimized order. Prescriptive Planning has its own scope and entered assumptions. Scenarios do not authorize procurement or execute purchases.
            - button "Review planning assumptions" [ref=e154] [cursor=pointer]
        - generic [ref=e158]:
          - strong [ref=e159]: "Scenario-Only Mode Warning:"
          - text: External DOH surveillance synchronization is currently pending. Analytics are operating in fallback local data mode.
        - generic [ref=e160]:
          - generic [ref=e161]:
            - generic [ref=e162]:
              - generic [ref=e163]:
                - text: Sales performance
                - generic [ref=e164]: VALIDATED (Local ERP)
              - generic [ref=e165]: All Time · 2017–2025 · Yearly
            - generic [ref=e166]: Yearly Detail
            - generic [ref=e167]:
              - text: Show
              - combobox "Show" [ref=e168]:
                - option "Sales and gross profit" [selected]
                - option "Net sales"
                - option "Gross profit"
          - article [ref=e170]:
            - generic [ref=e171]:
              - heading "All sectors" [level=3] [ref=e172]
              - generic [ref=e173]:
                - text: Buyer sector
                - combobox "Buyer sector" [disabled] [ref=e174]:
                  - option "All sectors" [selected]
                  - option "Government"
                  - option "Private"
                  - option "Internal"
            - paragraph [ref=e175]: "All · Recorded periods — Sales: 3/9 · Gross profit: 4/9 · Year coverage varies"
            - 'img "All: Sales and gross profit (₱) over All Time · 2017–2025 · Yearly. Exact values and coverage in the following table." [ref=e177]'
            - button "Export CSV" [ref=e179] [cursor=pointer]
            - group [ref=e180]:
              - generic "Values and coverage" [ref=e181] [cursor=pointer]
          - group [ref=e182]:
            - generic "How to read this graph" [ref=e183] [cursor=pointer]
          - group [ref=e184]:
            - generic "Data coverage and comparison notes" [ref=e185] [cursor=pointer]
        - generic [ref=e186]:
          - heading "Itemized sales · Which sector contributed most to the 2025 change?" [level=2] [ref=e187]
          - status [ref=e188]: All · selected detail; table includes All sectors · 2025-01-01 – 2025-12-31 vs 2024-01-01 – 2024-12-31 · 2/12 matched recorded months. Candidate; mapping review pending.
          - paragraph [ref=e189]: "The largest sector change was Government: +₱200. Named-sector increases and decreases are shown below."
          - generic [ref=e190]:
            - generic [ref=e191]:
              - generic [ref=e192]:
                - generic [ref=e193]: NET SALES CHANGE · ALL SECTORS
                - strong [ref=e194]: +₱90
                - generic [ref=e195]: ₱200.00 → ₱290.00
              - generic [ref=e196]:
                - heading "What added to or reduced the change?" [level=3] [ref=e197]
                - paragraph [ref=e198]: "Left of zero: decrease · Right of zero: increase. Select a sector to investigate."
            - group "Sector contributions to net sales change, in Philippine pesos" [ref=e199]:
              - button "Government +₱200 222.22% of net change" [ref=e200] [cursor=pointer]:
                - generic [ref=e201]: Government
                - generic [ref=e204]:
                  - text: +₱200
                  - generic [ref=e205]: 222.22% of net change
              - button "Private −₱100 -111.11% of net change" [ref=e206] [cursor=pointer]:
                - generic [ref=e207]: Private
                - generic [ref=e210]:
                  - text: −₱100
                  - generic [ref=e211]: "-111.11% of net change"
              - button "Internal −₱10 -11.11% of net change" [ref=e212] [cursor=pointer]:
                - generic [ref=e213]: Internal
                - generic [ref=e216]:
                  - text: −₱10
                  - generic [ref=e217]: "-11.11% of net change"
              - generic [ref=e218]: ₱0
            - paragraph [ref=e221]: Shares use the signed net change, so they can exceed 100% or be negative when sectors offset one another. No eligible records means accounting absence, not zero demand.
          - group [ref=e222]:
            - generic "View sales, margins and source details" [ref=e223] [cursor=pointer]
          - button "Export contribution CSV" [ref=e225] [cursor=pointer]
          - group [ref=e226]:
            - generic "How this comparison works" [ref=e227] [cursor=pointer]
        - region "Observed sales patterns and coverage" [ref=e228]:
          - region [ref=e229]:
            - heading "Monthly averages and coverage" [level=2] [ref=e230]
            - generic [ref=e231]:
              - region [ref=e232]:
                - generic [ref=e234]:
                  - heading "Average sales by calendar month" [level=2] [ref=e235]
                  - paragraph [ref=e236]: 5 observed months · estimates excluded
                - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e238]
                - group [ref=e239]:
                  - generic "Method and observed month counts" [ref=e240] [cursor=pointer]
              - region [ref=e241]:
                - generic [ref=e243]:
                  - heading "Observed months by year" [level=2] [ref=e244]
                  - paragraph [ref=e245]: 5/108 selected elapsed months observed
                - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e247]
                - group [ref=e248]:
                  - generic "Coverage denominator and values" [ref=e249] [cursor=pointer]
          - generic [ref=e250]:
            - generic [ref=e252]:
              - heading "Monthly sales calendar" [level=2] [ref=e253]
              - paragraph [ref=e254]: "Highest observed month: 2025-01 · ₱200"
            - generic [ref=e255]:
              - table "Observed monthly net sales calendar" [ref=e256]:
                - rowgroup [ref=e257]:
                  - row [ref=e258]:
                    - columnheader "Year" [ref=e259]
                    - columnheader "Jan" [ref=e260]
                    - columnheader "Feb" [ref=e261]
                    - columnheader "Mar" [ref=e262]
                    - columnheader "Apr" [ref=e263]
                    - columnheader "May" [ref=e264]
                    - columnheader "Jun" [ref=e265]
                    - columnheader "Jul" [ref=e266]
                    - columnheader "Aug" [ref=e267]
                    - columnheader "Sep" [ref=e268]
                    - columnheader "Oct" [ref=e269]
                    - columnheader "Nov" [ref=e270]
                    - columnheader "Dec" [ref=e271]
                - rowgroup [ref=e272]:
                  - row [ref=e273]:
                    - rowheader "2017" [ref=e274]
                    - cell [ref=e275]:
                      - 'button "2017-01: No observation in selected scope" [ref=e276]': –
                    - cell [ref=e277]:
                      - 'button "2017-02: No observation in selected scope" [ref=e278]': –
                    - cell [ref=e279]:
                      - 'button "2017-03: No observation in selected scope" [ref=e280]': –
                    - cell [ref=e281]:
                      - 'button "2017-04: No observation in selected scope" [ref=e282]': –
                    - cell [ref=e283]:
                      - 'button "2017-05: No observation in selected scope" [ref=e284]': –
                    - cell [ref=e285]:
                      - 'button "2017-06: No observation in selected scope" [ref=e286]': –
                    - cell [ref=e287]:
                      - 'button "2017-07: No observation in selected scope" [ref=e288]': –
                    - cell [ref=e289]:
                      - 'button "2017-08: No observation in selected scope" [ref=e290]': –
                    - cell [ref=e291]:
                      - 'button "2017-09: No observation in selected scope" [ref=e292]': –
                    - cell [ref=e293]:
                      - 'button "2017-10: No observation in selected scope" [ref=e294]': –
                    - cell [ref=e295]:
                      - 'button "2017-11: No observation in selected scope" [ref=e296]': –
                    - cell [ref=e297]:
                      - 'button "2017-12: No observation in selected scope" [ref=e298]': –
                  - row [ref=e299]:
                    - rowheader "2018" [ref=e300]
                    - cell [ref=e301]:
                      - 'button "2018-01: ₱40 observed net sales" [ref=e302]'
                    - cell [ref=e303]:
                      - 'button "2018-02: No observation in selected scope" [ref=e304]': –
                    - cell [ref=e305]:
                      - 'button "2018-03: No observation in selected scope" [ref=e306]': –
                    - cell [ref=e307]:
                      - 'button "2018-04: No observation in selected scope" [ref=e308]': –
                    - cell [ref=e309]:
                      - 'button "2018-05: No observation in selected scope" [ref=e310]': –
                    - cell [ref=e311]:
                      - 'button "2018-06: No observation in selected scope" [ref=e312]': –
                    - cell [ref=e313]:
                      - 'button "2018-07: No observation in selected scope" [ref=e314]': –
                    - cell [ref=e315]:
                      - 'button "2018-08: No observation in selected scope" [ref=e316]': –
                    - cell [ref=e317]:
                      - 'button "2018-09: No observation in selected scope" [ref=e318]': –
                    - cell [ref=e319]:
                      - 'button "2018-10: No observation in selected scope" [ref=e320]': –
                    - cell [ref=e321]:
                      - 'button "2018-11: No observation in selected scope" [ref=e322]': –
                    - cell [ref=e323]:
                      - 'button "2018-12: No observation in selected scope" [ref=e324]': –
                  - row [ref=e325]:
                    - rowheader "2019" [ref=e326]
                    - cell [ref=e327]:
                      - 'button "2019-01: No observation in selected scope" [ref=e328]': –
                    - cell [ref=e329]:
                      - 'button "2019-02: No observation in selected scope" [ref=e330]': –
                    - cell [ref=e331]:
                      - 'button "2019-03: No observation in selected scope" [ref=e332]': –
                    - cell [ref=e333]:
                      - 'button "2019-04: No observation in selected scope" [ref=e334]': –
                    - cell [ref=e335]:
                      - 'button "2019-05: No observation in selected scope" [ref=e336]': –
                    - cell [ref=e337]:
                      - 'button "2019-06: No observation in selected scope" [ref=e338]': –
                    - cell [ref=e339]:
                      - 'button "2019-07: No observation in selected scope" [ref=e340]': –
                    - cell [ref=e341]:
                      - 'button "2019-08: No observation in selected scope" [ref=e342]': –
                    - cell [ref=e343]:
                      - 'button "2019-09: No observation in selected scope" [ref=e344]': –
                    - cell [ref=e345]:
                      - 'button "2019-10: No observation in selected scope" [ref=e346]': –
                    - cell [ref=e347]:
                      - 'button "2019-11: No observation in selected scope" [ref=e348]': –
                    - cell [ref=e349]:
                      - 'button "2019-12: No observation in selected scope" [ref=e350]': –
                  - row [ref=e351]:
                    - rowheader "2020" [ref=e352]
                    - cell [ref=e353]:
                      - 'button "2020-01: No observation in selected scope" [ref=e354]': –
                    - cell [ref=e355]:
                      - 'button "2020-02: No observation in selected scope" [ref=e356]': –
                    - cell [ref=e357]:
                      - 'button "2020-03: No observation in selected scope" [ref=e358]': –
                    - cell [ref=e359]:
                      - 'button "2020-04: No observation in selected scope" [ref=e360]': –
                    - cell [ref=e361]:
                      - 'button "2020-05: No observation in selected scope" [ref=e362]': –
                    - cell [ref=e363]:
                      - 'button "2020-06: No observation in selected scope" [ref=e364]': –
                    - cell [ref=e365]:
                      - 'button "2020-07: No observation in selected scope" [ref=e366]': –
                    - cell [ref=e367]:
                      - 'button "2020-08: No observation in selected scope" [ref=e368]': –
                    - cell [ref=e369]:
                      - 'button "2020-09: No observation in selected scope" [ref=e370]': –
                    - cell [ref=e371]:
                      - 'button "2020-10: No observation in selected scope" [ref=e372]': –
                    - cell [ref=e373]:
                      - 'button "2020-11: No observation in selected scope" [ref=e374]': –
                    - cell [ref=e375]:
                      - 'button "2020-12: No observation in selected scope" [ref=e376]': –
                  - row [ref=e377]:
                    - rowheader "2021" [ref=e378]
                    - cell [ref=e379]:
                      - 'button "2021-01: No observation in selected scope" [ref=e380]': –
                    - cell [ref=e381]:
                      - 'button "2021-02: No observation in selected scope" [ref=e382]': –
                    - cell [ref=e383]:
                      - 'button "2021-03: No observation in selected scope" [ref=e384]': –
                    - cell [ref=e385]:
                      - 'button "2021-04: No observation in selected scope" [ref=e386]': –
                    - cell [ref=e387]:
                      - 'button "2021-05: No observation in selected scope" [ref=e388]': –
                    - cell [ref=e389]:
                      - 'button "2021-06: No observation in selected scope" [ref=e390]': –
                    - cell [ref=e391]:
                      - 'button "2021-07: No observation in selected scope" [ref=e392]': –
                    - cell [ref=e393]:
                      - 'button "2021-08: No observation in selected scope" [ref=e394]': –
                    - cell [ref=e395]:
                      - 'button "2021-09: No observation in selected scope" [ref=e396]': –
                    - cell [ref=e397]:
                      - 'button "2021-10: No observation in selected scope" [ref=e398]': –
                    - cell [ref=e399]:
                      - 'button "2021-11: No observation in selected scope" [ref=e400]': –
                    - cell [ref=e401]:
                      - 'button "2021-12: No observation in selected scope" [ref=e402]': –
                  - row [ref=e403]:
                    - rowheader "2022" [ref=e404]
                    - cell [ref=e405]:
                      - 'button "2022-01: No observation in selected scope" [ref=e406]': –
                    - cell [ref=e407]:
                      - 'button "2022-02: No observation in selected scope" [ref=e408]': –
                    - cell [ref=e409]:
                      - 'button "2022-03: No observation in selected scope" [ref=e410]': –
                    - cell [ref=e411]:
                      - 'button "2022-04: No observation in selected scope" [ref=e412]': –
                    - cell [ref=e413]:
                      - 'button "2022-05: No observation in selected scope" [ref=e414]': –
                    - cell [ref=e415]:
                      - 'button "2022-06: No observation in selected scope" [ref=e416]': –
                    - cell [ref=e417]:
                      - 'button "2022-07: No observation in selected scope" [ref=e418]': –
                    - cell [ref=e419]:
                      - 'button "2022-08: No observation in selected scope" [ref=e420]': –
                    - cell [ref=e421]:
                      - 'button "2022-09: No observation in selected scope" [ref=e422]': –
                    - cell [ref=e423]:
                      - 'button "2022-10: No observation in selected scope" [ref=e424]': –
                    - cell [ref=e425]:
                      - 'button "2022-11: No observation in selected scope" [ref=e426]': –
                    - cell [ref=e427]:
                      - 'button "2022-12: No observation in selected scope" [ref=e428]': –
                  - row [ref=e429]:
                    - rowheader "2023" [ref=e430]
                    - cell [ref=e431]:
                      - 'button "2023-01: No observation in selected scope" [ref=e432]': –
                    - cell [ref=e433]:
                      - 'button "2023-02: No observation in selected scope" [ref=e434]': –
                    - cell [ref=e435]:
                      - 'button "2023-03: No observation in selected scope" [ref=e436]': –
                    - cell [ref=e437]:
                      - 'button "2023-04: No observation in selected scope" [ref=e438]': –
                    - cell [ref=e439]:
                      - 'button "2023-05: No observation in selected scope" [ref=e440]': –
                    - cell [ref=e441]:
                      - 'button "2023-06: No observation in selected scope" [ref=e442]': –
                    - cell [ref=e443]:
                      - 'button "2023-07: No observation in selected scope" [ref=e444]': –
                    - cell [ref=e445]:
                      - 'button "2023-08: No observation in selected scope" [ref=e446]': –
                    - cell [ref=e447]:
                      - 'button "2023-09: No observation in selected scope" [ref=e448]': –
                    - cell [ref=e449]:
                      - 'button "2023-10: No observation in selected scope" [ref=e450]': –
                    - cell [ref=e451]:
                      - 'button "2023-11: No observation in selected scope" [ref=e452]': –
                    - cell [ref=e453]:
                      - 'button "2023-12: No observation in selected scope" [ref=e454]': –
                  - row [ref=e455]:
                    - rowheader "2024" [ref=e456]
                    - cell [ref=e457]:
                      - 'button "2024-01: ₱50 observed net sales" [ref=e458]'
                    - cell [ref=e459]:
                      - 'button "2024-02: ₱150 observed net sales" [ref=e460]'
                    - cell [ref=e461]:
                      - 'button "2024-03: No observation in selected scope" [ref=e462]': –
                    - cell [ref=e463]:
                      - 'button "2024-04: No observation in selected scope" [ref=e464]': –
                    - cell [ref=e465]:
                      - 'button "2024-05: No observation in selected scope" [ref=e466]': –
                    - cell [ref=e467]:
                      - 'button "2024-06: No observation in selected scope" [ref=e468]': –
                    - cell [ref=e469]:
                      - 'button "2024-07: No observation in selected scope" [ref=e470]': –
                    - cell [ref=e471]:
                      - 'button "2024-08: No observation in selected scope" [ref=e472]': –
                    - cell [ref=e473]:
                      - 'button "2024-09: No observation in selected scope" [ref=e474]': –
                    - cell [ref=e475]:
                      - 'button "2024-10: No observation in selected scope" [ref=e476]': –
                    - cell [ref=e477]:
                      - 'button "2024-11: No observation in selected scope" [ref=e478]': –
                    - cell [ref=e479]:
                      - 'button "2024-12: No observation in selected scope" [ref=e480]': –
                  - row [ref=e481]:
                    - rowheader "2025" [ref=e482]
                    - cell [ref=e483]:
                      - 'button "2025-01: ₱200 observed net sales" [ref=e484]'
                    - cell [ref=e485]:
                      - 'button "2025-02: ₱90 observed net sales" [ref=e486]'
                    - cell [ref=e487]:
                      - 'button "2025-03: No observation in selected scope" [ref=e488]': –
                    - cell [ref=e489]:
                      - 'button "2025-04: No observation in selected scope" [ref=e490]': –
                    - cell [ref=e491]:
                      - 'button "2025-05: No observation in selected scope" [ref=e492]': –
                    - cell [ref=e493]:
                      - 'button "2025-06: No observation in selected scope" [ref=e494]': –
                    - cell [ref=e495]:
                      - 'button "2025-07: No observation in selected scope" [ref=e496]': –
                    - cell [ref=e497]:
                      - 'button "2025-08: No observation in selected scope" [ref=e498]': –
                    - cell [ref=e499]:
                      - 'button "2025-09: No observation in selected scope" [ref=e500]': –
                    - cell [ref=e501]:
                      - 'button "2025-10: No observation in selected scope" [ref=e502]': –
                    - cell [ref=e503]:
                      - 'button "2025-11: No observation in selected scope" [ref=e504]': –
                    - cell [ref=e505]:
                      - 'button "2025-12: No observation in selected scope" [ref=e506]': –
              - paragraph [ref=e507]: Select a month to inspect its observed net sales.
            - paragraph [ref=e508]:
              - generic [ref=e509]: "Blue: sales"
              - generic [ref=e510]: "Red: negative sales"
              - generic [ref=e511]: "White: zero"
              - generic [ref=e512]: "Gray: unavailable"
            - group [ref=e513]:
              - generic "How to read this calendar" [ref=e514] [cursor=pointer]
          - generic [ref=e515]:
            - generic [ref=e517]:
              - heading "How did gross margin change over time?" [level=2] [ref=e518]
              - paragraph [ref=e519]: All · All Time · 2017–2025 · Yearly · 4/9 periods have an interpretable margin
            - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=e521]
            - group [ref=e522]:
              - generic "Margin calculation, values and coverage" [ref=e523] [cursor=pointer]
      - generic [ref=e525]:
        - generic [ref=e526]: DSS Executive Takeaway
        - generic [ref=e527]: Baseline Stability & Epidemic Surge Readiness
        - generic [ref=e528]: Historical sales measure fulfilled orders. Compare net sales revenue and gross profit using the selected data period; operating expenses and unfulfilled demand are unavailable.
```

# Test source

```ts
  38  |     return ['overviewBaselineChart'].map(id=>{
  39  |       const chart=app.Chart.getChart(document.getElementById(id))
  40  |       return {ticks:chart.options.scales.x.ticks.maxTicksLimit,
  41  |         legend:chart.options.plugins.legend.labels.pointStyle,
  42  |         points:chart.getDatasetMeta(0).data.map((point:any)=>point.options.radius),
  43  |         values:chart.data.datasets[0].data,
  44  |         min:chart.options.scales.y.min,max:chart.options.scales.y.max}
  45  |     })
  46  |   })
  47  |   for(const chart of result){
  48  |     expect(chart.ticks).toBe(5);expect(chart.legend).toBe('line')
  49  |     expect(chart.points).toContain(0);expect(chart.points).toContain(2.5)
  50  |   }
  51  |   expect(result[0].values).toContain(null);expect(result[0].values).toContain(200)
  52  |   await expect(page.locator('#overviewTrendComparison > .chart-header .chart-subtitle')).not.toContainText('Shared peso scale')
  53  |   await expect(page.locator('#overviewSelectedCoverage')).not.toContainText('All Time')
  54  |   expect(await page.locator('#overviewSelectedPanel .chart-wrap').evaluate(node=>getComputedStyle(node).borderTopWidth)).toBe('0px')
  55  |   await page.locator('#overviewTrendComparison').screenshot({path:'test-results-chart-cleanup/desktop.png'})
  56  |   await page.setViewportSize({width:390,height:844})
  57  |   await page.locator('#overviewTrendComparison').screenshot({path:'test-results-chart-cleanup/mobile.png'})
  58  |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true)
  59  | })
  60  | 
  61  | test('2017–2025 study default, sector totals and matching margin denominator remain coherent',async({page})=>{
  62  |   await expect(page.locator('#overviewHistoryView')).toHaveCount(0)
  63  |   await expect(page.locator('#overviewStudyPeriod')).toHaveText('Study period · 2017–2025')
  64  |   expect(await page.locator('#overviewTrendValues tbody tr').count()).toBe(9)
  65  |   await expect(page.locator('#overviewTrendValues')).toContainText('2018')
  66  |   await expect(page.locator('#overviewSectorControls')).toContainText('Quezon and Batangas currently map to Private')
  67  |   await expect(page.locator('#overviewSectorControls')).toContainText('Totals use the client-provided sales records')
  68  |   await expect(page.locator('#overviewSectorControls')).not.toContainText('Partial')
  69  |   await page.selectOption('#overviewBuyerSector','Government')
  70  |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱400')
  71  |   await expect(page.locator('#kpiOverviewGrossProfit')).toHaveText('₱35')
  72  |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('0.0%')
  73  |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('₱100 → ₱100')
  74  |   await expect(page.locator('#overviewObservationCoverageNote')).toContainText('105 months without sales records')
  75  |   const charts=await page.evaluate(()=>{
  76  |     const app=window as any,trend=app.Chart.getChart(document.getElementById('overviewBaselineChart')),margin=app.Chart.getChart(document.getElementById('overviewMarginChart'))
  77  |     return{trend:trend.data.datasets.map((d:any)=>d.data),margin:margin.data.datasets[0].data,labels:margin.data.labels}
  78  |   })
  79  |   expect(charts.trend[0]).toEqual([null,null,null,null,null,null,null,100,300]);expect(charts.trend[1]).toEqual([5,null,null,null,null,null,null,20,10])
  80  |   expect(charts.margin).toEqual([50,null,null,null,null,null,null,25,5])
  81  |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('5.00%')
  82  |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('₱5')
  83  |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('Unavailable')
  84  |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('1/12 profit months')
  85  |   await expect(page.locator('#overviewSelectedTrendValues')).not.toContainText('Partial')
  86  |   await expect(page.locator('#overviewSelectedTrendValues tbody tr').last().locator('td').first()).toHaveText('2025')
  87  |   await expect(page.locator('#overviewSelectedTrendValues tbody tr').last()).toContainText('2/12 observed sales months')
  88  |   await expect(page.locator('#overviewTrendReading')).toContainText('Totals use client-provided records')
  89  |   await expect(page.locator('#overviewProfitScatter')).toHaveCount(0)
  90  |   const download=page.waitForEvent('download');await page.locator('#overviewTrendExport').click()
  91  |   const stream=await(await download).createReadStream();let csv='';for await(const chunk of stream!)csv+=chunk
  92  |   expect(csv).toContain('"2025","Government","300","10","200","5"')
  93  |   await expect(page.locator('#overviewTrendValues')).toContainText('2018')
  94  |   expect(csv).toContain('All available years')
  95  |   expect(csv).not.toContain('additional context')
  96  | })
  97  | 
  98  | test('missing buyer scope stays unavailable while observed zero and negative sales remain values',async({page})=>{
  99  |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2018-01-01','2018-12-31');app.setDescriptiveGranularity('yearly')})
  100 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('No observations')
  101 |   await expect(page.locator('#overviewObservationCoverageNote')).toContainText('12 months without sales records')
  102 |   expect(await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('overviewBaselineChart')).data.datasets[0].data)).toEqual([null])
  103 |   await page.evaluate(()=>(window as any).setDescriptivePeriod('all'))
  104 |   await page.selectOption('#overviewBuyerSector','Private')
  105 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('₱0')
  106 |   await page.selectOption('#overviewBuyerSector','Internal')
  107 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('-₱10')
  108 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('Unavailable')
  109 | })
  110 | 
  111 | test('exact-date and matched annual overlays keep sector and matching margin basis',async({page})=>{
  112 |   await page.selectOption('#overviewBuyerSector','Government')
  113 |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31');app.setDescriptiveGranularity('auto')})
  114 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱200')
  115 |   expect(await page.evaluate(()=>(window as any).getDiagnosticScope().sector)).toBe('Government')
  116 |   await page.evaluate(()=>{const app=window as any;app.setCustomDateRange('2025-01-01','2025-12-31');app.setDescriptiveGranularity('yearly');app.setDescriptiveComparisonMode('yoy')})
  117 |   expect(await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('overviewMarginChart')).data.datasets[0].data)).toEqual([-10])
  118 |   await expect(page.locator('#overviewTrendValues')).toContainText('1/12 observed months')
  119 | })
  120 | 
  121 | test('comparison retains sector in inspection and clears stale results on failure before same-scope retry',async({page})=>{
  122 |   const compiled=ts.transpileModule(await readFile(path.resolve('services/api/overview-sector-comparison.ts'),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
  123 |   await page.evaluate(compiled=>{
  124 |     const app=window as any;app.__comparisonFail=false;app.__inspections=[]
  125 |     window.addEventListener('medshield:diagnostic-open',(event:Event)=>app.__inspections.push((event as CustomEvent).detail))
  126 |     const release={dataset_id:'isolated-sector-fixture',fact_delta_version:1,policy_version:'fixture'}
  127 |     const financial=(revenue:number)=>({revenue,income:10,margin_revenue_basis:50,margin_pct:20,rows:1,net_sales_eligible_rows:1,gross_margin_eligible_rows:1,original_source_rows:0,adjusted_estimated_rows:1,unresolved_product_rows:1,negative_sales:0})
  128 |     const sectors=[['Government',100,300],['Private',100,0],['Internal',0,-10]].map(([key,prior,current])=>({key,label:key,prior,current,delta:Number(current)-Number(prior),contribution_pct:(Number(current)-Number(prior))/90*100,prior_financial:financial(Number(prior)),current_financial:financial(Number(current))}))
  129 |     const compiledModule={exports:{} as any}
  130 |     new Function('require','module','exports',compiled)((name:string)=>{
  131 |       if(name!=='./diagnostics.service')throw new Error('Unexpected dependency')
  132 |       return{getSalesDiagnostics:async(scope:any)=>{if(app.__comparisonFail)throw new Error('Isolated comparison source unavailable');return{release,scope:{...scope,prior_start_date:scope.start_date.replace('2025','2024'),prior_end_date:scope.end_date.replace('2025','2024')},totals:{prior:200,current:290,delta:90,matched_months:2,expected_months:12,prior_financial:financial(200),current_financial:financial(290)},contributions:{sector:sectors}}}}
  133 |     },compiledModule,compiledModule.exports)
  134 |     compiledModule.exports.installOverviewSectorComparison(document.querySelector('.medshield-root'));app.buildCharts()
  135 |   },compiled)
  136 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  137 |   await expect(page.locator('#overviewSectorContributionTable tbody tr').last()).toContainText('Internal')
> 138 |   await page.selectOption('#overviewBuyerSector','Government')
      |              ^ Error: page.selectOption: Test timeout of 30000ms exceeded.
  139 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  140 |   await expect(page.locator('#overviewContributionVisual')).toBeVisible()
  141 |   await expect(page.locator('.contribution-row[data-sector=Government]')).toHaveAttribute('data-direction','increase')
  142 |   await expect(page.locator('.contribution-row[data-sector=Private]')).toHaveAttribute('data-direction','decrease')
  143 |   await expect(page.locator('.contribution-row[data-sector=Unknown], #overviewSectorContributionTable [data-sector=Unknown]')).toHaveCount(0)
  144 |   await expect(page.locator('#overviewContributionVisual')).toContainText('+₱90')
  145 |   await expect(page.locator('#overviewContributionVisual')).toContainText('222.22%')
  146 |   await page.locator('.contribution-row[data-sector=Government]').click()
  147 |   expect(await page.evaluate(()=>(window as any).__inspections.at(-1).sector)).toBe('Government')
  148 |   await page.evaluate(()=>{const app=window as any;app.__comparisonFail=true;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31')})
  149 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('Isolated comparison source unavailable')
  150 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(0)
  151 |   await expect(page.locator('#overviewContributionExport')).toBeDisabled()
  152 |   await expect(page.locator('#overviewContributionVisual')).toBeHidden()
  153 |   await page.evaluate(()=>(window as any).__comparisonFail=false)
  154 |   await page.locator('#overviewContributionRetry').click()
  155 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  156 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('Government · selected detail; table includes All sectors')
  157 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('2025-01-01 – 2025-01-31')
  158 |   await expect(page.locator('#overviewContributionExport')).toBeEnabled()
  159 |   const contributionDownload=page.waitForEvent('download')
  160 |   await page.locator('#overviewContributionExport').click()
  161 |   const contributionStream=await(await contributionDownload).createReadStream();let contributionCsv=''
  162 |   for await(const chunk of contributionStream!)contributionCsv+=chunk
  163 |   expect(contributionCsv).toContain('"Government","2024-01-01","2024-01-31","2025-01-01","2025-01-31","100","300","200"')
  164 |   const chartScale=await page.locator('.contribution-track').evaluateAll(nodes=>nodes.slice(0,2).map(node=>({zero:(node as HTMLElement).style.getPropertyValue('--zero'),width:(node.firstElementChild as HTMLElement).style.width})))
  165 |   expect(chartScale[0].zero).toBe(chartScale[1].zero)
  166 |   expect(parseFloat(chartScale[0].width)/parseFloat(chartScale[1].width)).toBeCloseTo(2)
  167 |   await page.locator('#overviewContributionDetails > summary').click()
  168 |   await expect(page.getByRole('button',{name:'Inspect Government',exact:true})).toBeVisible()
  169 |   await page.locator('#overviewContributionDetails > summary').click()
  170 |   await page.setViewportSize({width:1440,height:1100})
  171 |   await page.locator('#overviewSectorComparison').screenshot({path:'../outputs/sector_contribution_visual_20261025/desktop.png'})
  172 |   await page.setViewportSize({width:390,height:844})
  173 |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true)
  174 |   await expect(page.locator('.contribution-row[data-sector=Government]')).toBeVisible()
  175 |   await page.locator('#overviewSectorComparison').screenshot({path:'../outputs/sector_contribution_visual_20261025/mobile.png'})
  176 | })
  177 | 
  178 | test('one graph follows all buyer selections and preserves the filter on measure changes',async({page})=>{
  179 |   await expect(page.locator('#overviewBuyerSector')).toHaveValue('Government')
  180 |   await expect(page.locator('#overviewBuyerSector option')).toHaveText(['All sectors','Government','Private','Internal'])
  181 |   await expect(page.locator('#overviewTrendPanels canvas')).toHaveCount(1)
  182 |   await expect(page.locator('#page-overview > #overviewSectorControls')).toHaveCount(0)
  183 |   await expect(page.locator('[data-overview-trend-notes] #overviewSectorControls')).not.toBeVisible()
  184 |   await expect(page.locator('#overviewOutputSummary, #overviewPeriodCaption')).toHaveCount(0)
  185 |   await expect(page.locator('#overviewOverallPanel')).toHaveCount(0)
  186 |   await expect(page.locator('#overviewSelectedPanel #overviewBuyerSector')).toHaveCount(1)
  187 |   for(const sector of ['All','Government','Private','Internal']){
  188 |     await page.selectOption('#overviewBuyerSector',sector)
  189 |     await expect(page.locator('#overviewSelectedTitle')).toHaveText(sector==='All'?'All sectors':sector)
  190 |     await expect(page.locator('#overviewSelectedCoverage')).toContainText(sector+' ·')
  191 |     await expect(page.locator('#overviewSelectedTrendValues')).toContainText(sector)
  192 |     const pending=page.waitForEvent('download');await page.locator('#overviewTrendExport').click();const download=await pending
  193 |     expect(download.suggestedFilename()).toBe('medshield-trend-'+sector+'.csv')
  194 |     const stream=await download.createReadStream();let csv='';for await(const chunk of stream!)csv+=chunk
  195 |     expect(csv).toContain('"2025","'+sector+'",')
  196 |     if(sector==='All')expect(csv).toContain('"2025","All","290","8"')
  197 |   }
  198 |   await page.selectOption('#overviewBuyerSector','Internal')
  199 |   await page.selectOption('#overviewTrendMeasureSelect','profit')
  200 |   await expect(page.locator('#overviewBuyerSector')).toHaveValue('Internal')
  201 |   const profit=await page.evaluate(()=>{const c=(window as any).Chart.getChart('overviewBaselineChart');return{visible:c.data.datasets.map((_:unknown,i:number)=>c.isDatasetVisible(i)),min:c.scales.y.min}})
  202 |   expect(profit.visible).toEqual([false,true]);expect(profit.min).toBeLessThan(0)
  203 | })
  204 | 
  205 | test('single graph retains date overlays, full history and responsive filter placement',async({page})=>{
  206 |   const read=()=>page.evaluate(()=>{const c=(window as any).Chart.getChart('overviewBaselineChart');return c.data.datasets.map((d:any)=>d.data)})
  207 |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31')})
  208 |   expect((await read())[0].filter((v:unknown)=>v!=null)).toEqual([200])
  209 |   await expect(page.locator('#overviewTrendMeasureSelect')).toBeDisabled()
  210 |   await page.evaluate(()=>{const app=window as any;app.setCustomDateRange('2025-01-01','2025-12-31');app.setDescriptiveGranularity('monthly');app.setDescriptiveComparisonMode('yoy')})
  211 |   expect((await read()).map((values:unknown[])=>values.slice(0,2))).toEqual([[200,100],[null,100],[20,-10],[null,20]])
  212 |   await page.evaluate(()=>(window as any).setDescriptiveGranularity('yearly'))
  213 |   expect(await read()).toEqual([[100],[100],[-10],[20]])
  214 |   await expect(page.locator('#overviewSelectedTrendValues')).toContainText('Prior sales')
  215 |   await page.evaluate(()=>{const app=window as any;app.setDescriptiveComparisonMode('single');app.setDescriptivePeriod('all')})
  216 |   await expect(page.locator('#overviewSelectedTrendValues')).toContainText('2018')
  217 |   for(const width of [1440,390]){
  218 |     await page.setViewportSize({width,height:1000})
  219 |     await expect(page.locator('#overviewTrendPanels > article')).toHaveCount(1)
  220 |     await expect(page.locator('#overviewBuyerSector')).toBeVisible()
  221 |     await expect(page.locator('#overviewBuyerSector')).toHaveValue('Government')
  222 |     await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy()
  223 |   }
  224 |   await expect(page.locator('#overviewTrendMeasureSelect')).toHaveCount(1)
  225 |   await expect(page.locator('#overviewBuyerSector')).toHaveCount(1)
  226 | })
  227 | 
```