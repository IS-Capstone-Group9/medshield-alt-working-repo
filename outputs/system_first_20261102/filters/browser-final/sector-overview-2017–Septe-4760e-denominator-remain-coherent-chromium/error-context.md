# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sector-overview.spec.ts >> 2017–September 2026 study label, sector totals and matching margin denominator remain coherent
- Location: e2e\sector-overview.spec.ts:61:1

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 9
Received: 10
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
          - generic [ref=e100]: Financial scope · Itemized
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
            - generic [ref=e109]: Itemized net sales
            - generic [ref=e116]: ₱530
          - generic [ref=e117]:
            - generic [ref=e118]: Gross profit
            - generic [ref=e119]: ₱58
          - generic [ref=e120]:
            - generic [ref=e121]: Latest-year sales growth
            - generic [ref=e122]: +45.0%
          - generic [ref=e123]:
            - generic [ref=e124]: Sales record coverage
            - generic [ref=e125]: 5/119
        - generic [ref=e126]:
          - region [ref=e127]:
            - generic [ref=e128]:
              - paragraph [ref=e129]: What happened?
              - heading "Descriptive" [level=2] [ref=e130]
            - paragraph [ref=e131]: ₱530 recorded net sales · 5/119 months observed.
            - paragraph [ref=e132]: Monthly net sales
            - img "Observed monthly net sales in pesos; missing months remain gaps." [ref=e134]
            - group [ref=e135]:
              - generic "Scope and interpretation" [ref=e136] [cursor=pointer]
            - button "Explore current metrics and trends" [ref=e138] [cursor=pointer]
          - region [ref=e139]:
            - generic [ref=e140]:
              - paragraph [ref=e141]: What changed, and what needs investigation?
              - heading "Diagnostic" [level=2] [ref=e142]
            - paragraph [ref=e143]: "Largest adjacent-month sales change: 2025-01 → 2025-02 · -₱110."
            - paragraph [ref=e144]: Change from the preceding observed month
            - img "Adjacent closed-month net-sales changes in pesos. Missing months excluded; not verified causes." [ref=e146]
            - group [ref=e147]:
              - generic "Scope and interpretation" [ref=e148] [cursor=pointer]
            - button "Investigate recorded change" [ref=e150] [cursor=pointer]
          - region [ref=e151]:
            - generic [ref=e152]:
              - paragraph [ref=e153]: What could happen next?
              - heading "Predictive" [level=2] [ref=e154]
            - paragraph [ref=e155]: Forecast evidence unavailable here. Load the forecast summary or open Forecast Modeling to review source-backed evidence.
            - paragraph [ref=e156]: Observed history and available forecast evidence
            - status [ref=e157]: Source evidence unavailable for this chart.
            - group [ref=e158]:
              - generic "Scope and interpretation" [ref=e159] [cursor=pointer]
            - generic [ref=e160]:
              - button "Review forecasts" [ref=e161] [cursor=pointer]
              - button "Refresh forecast chart" [ref=e162] [cursor=pointer]
          - region [ref=e163]:
            - generic [ref=e164]:
              - paragraph [ref=e165]: What should we review or do next?
              - heading "Prescriptive" [level=2] [ref=e166]
            - paragraph [ref=e167]: Review 114 months without sales records before interpreting trends or setting a planning scenario.
            - paragraph [ref=e168]: Sales-record coverage · planning readiness
            - img "Observed and unavailable selected months; review coverage before planning." [ref=e170]
            - group [ref=e171]:
              - generic "Scope and interpretation" [ref=e172] [cursor=pointer]
            - button "Review planning assumptions" [ref=e174] [cursor=pointer]
        - generic [ref=e178]:
          - strong [ref=e179]: "Scenario-Only Mode Warning:"
          - text: External DOH surveillance synchronization is currently pending. Analytics are operating in fallback local data mode.
        - generic [ref=e180]:
          - generic [ref=e181]:
            - generic [ref=e182]:
              - generic [ref=e183]:
                - text: Sales performance
                - generic [ref=e184]: VALIDATED (Local ERP)
              - generic [ref=e185]: All Time · 2017–2026 YTD · Yearly
            - generic [ref=e186]: Yearly Detail
            - generic [ref=e187]:
              - text: Show
              - combobox "Show" [ref=e188]:
                - option "Sales and gross profit" [selected]
                - option "Net sales"
                - option "Gross profit"
          - article [ref=e190]:
            - generic [ref=e191]:
              - heading "All sectors" [level=3] [ref=e192]
              - generic [ref=e193]:
                - text: Buyer sector
                - combobox "Buyer sector" [ref=e194]:
                  - option "All sectors" [selected]
                  - option "Government"
                  - option "Private"
                  - option "Internal"
            - paragraph [ref=e195]: "All · Recorded periods — Sales: 3/10 · Gross profit: 4/10 · Year coverage varies"
            - 'img "All: Sales and gross profit (₱) over All Time · 2017–2026 YTD · Yearly. Exact values and coverage in the following table." [ref=e197]'
            - button "Export CSV" [ref=e199] [cursor=pointer]
            - group [ref=e200]:
              - generic "Values and coverage" [ref=e201] [cursor=pointer]
          - group [ref=e202]:
            - generic "How to read this graph" [ref=e203] [cursor=pointer]
          - group [ref=e204]:
            - generic "Data coverage and comparison notes" [ref=e205] [cursor=pointer]
        - region "Observed sales patterns and coverage" [ref=e206]:
          - region [ref=e207]:
            - heading "Monthly averages and coverage" [level=2] [ref=e208]
            - generic [ref=e209]:
              - region [ref=e210]:
                - generic [ref=e212]:
                  - heading "Average sales by calendar month" [level=2] [ref=e213]
                  - paragraph [ref=e214]: 5 observed months · estimates excluded
                - img "Average observed net sales by calendar month; values and sample counts in the table below" [ref=e216]
                - group [ref=e217]:
                  - generic "Method and observed month counts" [ref=e218] [cursor=pointer]
              - region [ref=e219]:
                - generic [ref=e221]:
                  - heading "Observed months by year" [level=2] [ref=e222]
                  - paragraph [ref=e223]: 5/119 selected elapsed months observed
                - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below" [ref=e225]
                - group [ref=e226]:
                  - generic "Coverage denominator and values" [ref=e227] [cursor=pointer]
          - generic [ref=e228]:
            - generic [ref=e230]:
              - heading "Monthly sales calendar" [level=2] [ref=e231]
              - paragraph [ref=e232]: "Highest observed month: 2025-01 · ₱200"
            - generic [ref=e233]:
              - table "Observed monthly net sales calendar" [ref=e234]:
                - rowgroup [ref=e235]:
                  - row [ref=e236]:
                    - columnheader "Year" [ref=e237]
                    - columnheader "Jan" [ref=e238]
                    - columnheader "Feb" [ref=e239]
                    - columnheader "Mar" [ref=e240]
                    - columnheader "Apr" [ref=e241]
                    - columnheader "May" [ref=e242]
                    - columnheader "Jun" [ref=e243]
                    - columnheader "Jul" [ref=e244]
                    - columnheader "Aug" [ref=e245]
                    - columnheader "Sep" [ref=e246]
                    - columnheader "Oct" [ref=e247]
                    - columnheader "Nov" [ref=e248]
                    - columnheader "Dec" [ref=e249]
                - rowgroup [ref=e250]:
                  - row [ref=e251]:
                    - rowheader "2017" [ref=e252]
                    - cell [ref=e253]:
                      - 'button "2017-01: No observation in selected scope" [ref=e254]': –
                    - cell [ref=e255]:
                      - 'button "2017-02: No observation in selected scope" [ref=e256]': –
                    - cell [ref=e257]:
                      - 'button "2017-03: No observation in selected scope" [ref=e258]': –
                    - cell [ref=e259]:
                      - 'button "2017-04: No observation in selected scope" [ref=e260]': –
                    - cell [ref=e261]:
                      - 'button "2017-05: No observation in selected scope" [ref=e262]': –
                    - cell [ref=e263]:
                      - 'button "2017-06: No observation in selected scope" [ref=e264]': –
                    - cell [ref=e265]:
                      - 'button "2017-07: No observation in selected scope" [ref=e266]': –
                    - cell [ref=e267]:
                      - 'button "2017-08: No observation in selected scope" [ref=e268]': –
                    - cell [ref=e269]:
                      - 'button "2017-09: No observation in selected scope" [ref=e270]': –
                    - cell [ref=e271]:
                      - 'button "2017-10: No observation in selected scope" [ref=e272]': –
                    - cell [ref=e273]:
                      - 'button "2017-11: No observation in selected scope" [ref=e274]': –
                    - cell [ref=e275]:
                      - 'button "2017-12: No observation in selected scope" [ref=e276]': –
                  - row [ref=e277]:
                    - rowheader "2018" [ref=e278]
                    - cell [ref=e279]:
                      - 'button "2018-01: ₱40 observed net sales" [ref=e280]'
                    - cell [ref=e281]:
                      - 'button "2018-02: No observation in selected scope" [ref=e282]': –
                    - cell [ref=e283]:
                      - 'button "2018-03: No observation in selected scope" [ref=e284]': –
                    - cell [ref=e285]:
                      - 'button "2018-04: No observation in selected scope" [ref=e286]': –
                    - cell [ref=e287]:
                      - 'button "2018-05: No observation in selected scope" [ref=e288]': –
                    - cell [ref=e289]:
                      - 'button "2018-06: No observation in selected scope" [ref=e290]': –
                    - cell [ref=e291]:
                      - 'button "2018-07: No observation in selected scope" [ref=e292]': –
                    - cell [ref=e293]:
                      - 'button "2018-08: No observation in selected scope" [ref=e294]': –
                    - cell [ref=e295]:
                      - 'button "2018-09: No observation in selected scope" [ref=e296]': –
                    - cell [ref=e297]:
                      - 'button "2018-10: No observation in selected scope" [ref=e298]': –
                    - cell [ref=e299]:
                      - 'button "2018-11: No observation in selected scope" [ref=e300]': –
                    - cell [ref=e301]:
                      - 'button "2018-12: No observation in selected scope" [ref=e302]': –
                  - row [ref=e303]:
                    - rowheader "2019" [ref=e304]
                    - cell [ref=e305]:
                      - 'button "2019-01: No observation in selected scope" [ref=e306]': –
                    - cell [ref=e307]:
                      - 'button "2019-02: No observation in selected scope" [ref=e308]': –
                    - cell [ref=e309]:
                      - 'button "2019-03: No observation in selected scope" [ref=e310]': –
                    - cell [ref=e311]:
                      - 'button "2019-04: No observation in selected scope" [ref=e312]': –
                    - cell [ref=e313]:
                      - 'button "2019-05: No observation in selected scope" [ref=e314]': –
                    - cell [ref=e315]:
                      - 'button "2019-06: No observation in selected scope" [ref=e316]': –
                    - cell [ref=e317]:
                      - 'button "2019-07: No observation in selected scope" [ref=e318]': –
                    - cell [ref=e319]:
                      - 'button "2019-08: No observation in selected scope" [ref=e320]': –
                    - cell [ref=e321]:
                      - 'button "2019-09: No observation in selected scope" [ref=e322]': –
                    - cell [ref=e323]:
                      - 'button "2019-10: No observation in selected scope" [ref=e324]': –
                    - cell [ref=e325]:
                      - 'button "2019-11: No observation in selected scope" [ref=e326]': –
                    - cell [ref=e327]:
                      - 'button "2019-12: No observation in selected scope" [ref=e328]': –
                  - row [ref=e329]:
                    - rowheader "2020" [ref=e330]
                    - cell [ref=e331]:
                      - 'button "2020-01: No observation in selected scope" [ref=e332]': –
                    - cell [ref=e333]:
                      - 'button "2020-02: No observation in selected scope" [ref=e334]': –
                    - cell [ref=e335]:
                      - 'button "2020-03: No observation in selected scope" [ref=e336]': –
                    - cell [ref=e337]:
                      - 'button "2020-04: No observation in selected scope" [ref=e338]': –
                    - cell [ref=e339]:
                      - 'button "2020-05: No observation in selected scope" [ref=e340]': –
                    - cell [ref=e341]:
                      - 'button "2020-06: No observation in selected scope" [ref=e342]': –
                    - cell [ref=e343]:
                      - 'button "2020-07: No observation in selected scope" [ref=e344]': –
                    - cell [ref=e345]:
                      - 'button "2020-08: No observation in selected scope" [ref=e346]': –
                    - cell [ref=e347]:
                      - 'button "2020-09: No observation in selected scope" [ref=e348]': –
                    - cell [ref=e349]:
                      - 'button "2020-10: No observation in selected scope" [ref=e350]': –
                    - cell [ref=e351]:
                      - 'button "2020-11: No observation in selected scope" [ref=e352]': –
                    - cell [ref=e353]:
                      - 'button "2020-12: No observation in selected scope" [ref=e354]': –
                  - row [ref=e355]:
                    - rowheader "2021" [ref=e356]
                    - cell [ref=e357]:
                      - 'button "2021-01: No observation in selected scope" [ref=e358]': –
                    - cell [ref=e359]:
                      - 'button "2021-02: No observation in selected scope" [ref=e360]': –
                    - cell [ref=e361]:
                      - 'button "2021-03: No observation in selected scope" [ref=e362]': –
                    - cell [ref=e363]:
                      - 'button "2021-04: No observation in selected scope" [ref=e364]': –
                    - cell [ref=e365]:
                      - 'button "2021-05: No observation in selected scope" [ref=e366]': –
                    - cell [ref=e367]:
                      - 'button "2021-06: No observation in selected scope" [ref=e368]': –
                    - cell [ref=e369]:
                      - 'button "2021-07: No observation in selected scope" [ref=e370]': –
                    - cell [ref=e371]:
                      - 'button "2021-08: No observation in selected scope" [ref=e372]': –
                    - cell [ref=e373]:
                      - 'button "2021-09: No observation in selected scope" [ref=e374]': –
                    - cell [ref=e375]:
                      - 'button "2021-10: No observation in selected scope" [ref=e376]': –
                    - cell [ref=e377]:
                      - 'button "2021-11: No observation in selected scope" [ref=e378]': –
                    - cell [ref=e379]:
                      - 'button "2021-12: No observation in selected scope" [ref=e380]': –
                  - row [ref=e381]:
                    - rowheader "2022" [ref=e382]
                    - cell [ref=e383]:
                      - 'button "2022-01: No observation in selected scope" [ref=e384]': –
                    - cell [ref=e385]:
                      - 'button "2022-02: No observation in selected scope" [ref=e386]': –
                    - cell [ref=e387]:
                      - 'button "2022-03: No observation in selected scope" [ref=e388]': –
                    - cell [ref=e389]:
                      - 'button "2022-04: No observation in selected scope" [ref=e390]': –
                    - cell [ref=e391]:
                      - 'button "2022-05: No observation in selected scope" [ref=e392]': –
                    - cell [ref=e393]:
                      - 'button "2022-06: No observation in selected scope" [ref=e394]': –
                    - cell [ref=e395]:
                      - 'button "2022-07: No observation in selected scope" [ref=e396]': –
                    - cell [ref=e397]:
                      - 'button "2022-08: No observation in selected scope" [ref=e398]': –
                    - cell [ref=e399]:
                      - 'button "2022-09: No observation in selected scope" [ref=e400]': –
                    - cell [ref=e401]:
                      - 'button "2022-10: No observation in selected scope" [ref=e402]': –
                    - cell [ref=e403]:
                      - 'button "2022-11: No observation in selected scope" [ref=e404]': –
                    - cell [ref=e405]:
                      - 'button "2022-12: No observation in selected scope" [ref=e406]': –
                  - row [ref=e407]:
                    - rowheader "2023" [ref=e408]
                    - cell [ref=e409]:
                      - 'button "2023-01: No observation in selected scope" [ref=e410]': –
                    - cell [ref=e411]:
                      - 'button "2023-02: No observation in selected scope" [ref=e412]': –
                    - cell [ref=e413]:
                      - 'button "2023-03: No observation in selected scope" [ref=e414]': –
                    - cell [ref=e415]:
                      - 'button "2023-04: No observation in selected scope" [ref=e416]': –
                    - cell [ref=e417]:
                      - 'button "2023-05: No observation in selected scope" [ref=e418]': –
                    - cell [ref=e419]:
                      - 'button "2023-06: No observation in selected scope" [ref=e420]': –
                    - cell [ref=e421]:
                      - 'button "2023-07: No observation in selected scope" [ref=e422]': –
                    - cell [ref=e423]:
                      - 'button "2023-08: No observation in selected scope" [ref=e424]': –
                    - cell [ref=e425]:
                      - 'button "2023-09: No observation in selected scope" [ref=e426]': –
                    - cell [ref=e427]:
                      - 'button "2023-10: No observation in selected scope" [ref=e428]': –
                    - cell [ref=e429]:
                      - 'button "2023-11: No observation in selected scope" [ref=e430]': –
                    - cell [ref=e431]:
                      - 'button "2023-12: No observation in selected scope" [ref=e432]': –
                  - row [ref=e433]:
                    - rowheader "2024" [ref=e434]
                    - cell [ref=e435]:
                      - 'button "2024-01: ₱50 observed net sales" [ref=e436]'
                    - cell [ref=e437]:
                      - 'button "2024-02: ₱150 observed net sales" [ref=e438]'
                    - cell [ref=e439]:
                      - 'button "2024-03: No observation in selected scope" [ref=e440]': –
                    - cell [ref=e441]:
                      - 'button "2024-04: No observation in selected scope" [ref=e442]': –
                    - cell [ref=e443]:
                      - 'button "2024-05: No observation in selected scope" [ref=e444]': –
                    - cell [ref=e445]:
                      - 'button "2024-06: No observation in selected scope" [ref=e446]': –
                    - cell [ref=e447]:
                      - 'button "2024-07: No observation in selected scope" [ref=e448]': –
                    - cell [ref=e449]:
                      - 'button "2024-08: No observation in selected scope" [ref=e450]': –
                    - cell [ref=e451]:
                      - 'button "2024-09: No observation in selected scope" [ref=e452]': –
                    - cell [ref=e453]:
                      - 'button "2024-10: No observation in selected scope" [ref=e454]': –
                    - cell [ref=e455]:
                      - 'button "2024-11: No observation in selected scope" [ref=e456]': –
                    - cell [ref=e457]:
                      - 'button "2024-12: No observation in selected scope" [ref=e458]': –
                  - row [ref=e459]:
                    - rowheader "2025" [ref=e460]
                    - cell [ref=e461]:
                      - 'button "2025-01: ₱200 observed net sales" [ref=e462]'
                    - cell [ref=e463]:
                      - 'button "2025-02: ₱90 observed net sales" [ref=e464]'
                    - cell [ref=e465]:
                      - 'button "2025-03: No observation in selected scope" [ref=e466]': –
                    - cell [ref=e467]:
                      - 'button "2025-04: No observation in selected scope" [ref=e468]': –
                    - cell [ref=e469]:
                      - 'button "2025-05: No observation in selected scope" [ref=e470]': –
                    - cell [ref=e471]:
                      - 'button "2025-06: No observation in selected scope" [ref=e472]': –
                    - cell [ref=e473]:
                      - 'button "2025-07: No observation in selected scope" [ref=e474]': –
                    - cell [ref=e475]:
                      - 'button "2025-08: No observation in selected scope" [ref=e476]': –
                    - cell [ref=e477]:
                      - 'button "2025-09: No observation in selected scope" [ref=e478]': –
                    - cell [ref=e479]:
                      - 'button "2025-10: No observation in selected scope" [ref=e480]': –
                    - cell [ref=e481]:
                      - 'button "2025-11: No observation in selected scope" [ref=e482]': –
                    - cell [ref=e483]:
                      - 'button "2025-12: No observation in selected scope" [ref=e484]': –
                  - row [ref=e485]:
                    - rowheader "2026" [ref=e486]
                    - cell [ref=e487]:
                      - 'button "2026-01: No observation in selected scope" [ref=e488]': –
                    - cell [ref=e489]:
                      - 'button "2026-02: No observation in selected scope" [ref=e490]': –
                    - cell [ref=e491]:
                      - 'button "2026-03: No observation in selected scope" [ref=e492]': –
                    - cell [ref=e493]:
                      - 'button "2026-04: No observation in selected scope" [ref=e494]': –
                    - cell [ref=e495]:
                      - 'button "2026-05: No observation in selected scope" [ref=e496]': –
                    - cell [ref=e497]:
                      - 'button "2026-06: No observation in selected scope" [ref=e498]': –
                    - cell [ref=e499]:
                      - 'button "2026-07: No observation in selected scope" [ref=e500]': –
                    - cell [ref=e501]:
                      - 'button "2026-08: No observation in selected scope" [ref=e502]': –
                    - cell [ref=e503]:
                      - 'button "2026-09: No observation in selected scope" [ref=e504]': –
                    - cell [ref=e505]:
                      - 'button "2026-10: No observation in selected scope" [ref=e506]': –
                    - cell [ref=e507]:
                      - 'button "2026-11: No observation in selected scope" [ref=e508]': –
                    - cell [ref=e509]:
                      - 'button "2026-12: No observation in selected scope" [ref=e510]': –
              - paragraph [ref=e511]: Select a month to inspect its observed net sales.
            - paragraph [ref=e512]:
              - generic [ref=e513]: "Blue: sales"
              - generic [ref=e514]: "Red: negative sales"
              - generic [ref=e515]: "White: zero"
              - generic [ref=e516]: "Gray: unavailable"
            - group [ref=e517]:
              - generic "How to read this calendar" [ref=e518] [cursor=pointer]
          - generic [ref=e519]:
            - generic [ref=e521]:
              - heading "How did gross margin change over time?" [level=2] [ref=e522]
              - paragraph [ref=e523]: All · All Time · 2017–2026 YTD · Yearly · 4/10 periods have an interpretable margin
            - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below" [ref=e525]
            - group [ref=e526]:
              - generic "Margin calculation, values and coverage" [ref=e527] [cursor=pointer]
      - generic [ref=e529]:
        - generic [ref=e530]: DSS Executive Takeaway
        - generic [ref=e531]: Baseline Stability & Epidemic Surge Readiness
        - generic [ref=e532]: Historical sales measure fulfilled orders. Compare net sales revenue and gross profit using the selected data period; operating expenses and unfulfilled demand are unavailable.
```

# Test source

```ts
  1   | import {test,expect} from '@playwright/test'
  2   | import path from 'node:path'
  3   | import {readFile} from 'node:fs/promises'
  4   | import ts from 'typescript'
  5   | import {MEDSHIELD_MARKUP,MEDSHIELD_STYLE} from '../lib/medshieldReference'
  6   | import {getExecutableDashboardScript} from '../services/api/dashboard-engine'
  7   | 
  8   | test.beforeEach(async({page})=>{
  9   |   await page.route('http://medshield.test/**',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}))
  10  |   await page.goto('http://medshield.test/')
  11  |   const overrides=await readFile(path.resolve('app/overrides.css'),'utf8')
  12  |   await page.setContent(`<style>${MEDSHIELD_STYLE}</style><style>${overrides}</style><div class="medshield-root">${MEDSHIELD_MARKUP}</div>`)
  13  |   await page.addScriptTag({path:path.resolve('node_modules/chart.js/dist/chart.umd.js')})
  14  |   await page.evaluate(script=>new Function(script)(),getExecutableDashboardScript())
  15  |   await page.evaluate(()=>{
  16  |     const app=window as any
  17  |     const entries=[['2017-01-15','Government',null,5,10],['2018-01-15','Private',40,10,40],['2024-01-15','Private',50,10,50],['2024-02-15','Government',100,20,80],['2024-02-15','Private',50,5,50],['2025-01-15','Government',200,20,100],['2025-01-15','Private',0,null,null],['2025-02-15','Government',100,-10,100],['2025-02-15','Internal',-10,-2,-10]]
  18  |     const daily:any[]=[], all=new Map<string,any>()
  19  |     for(const [date,sector,revenue,income,basis] of entries){
  20  |       const row={date,period:String(date).slice(0,7),sector,revenue,income,margin_revenue_basis:basis,evidence:'actual'};daily.push(row)
  21  |       const total=all.get(String(date))||{...row,sector:'All',revenue:null,income:null,margin_revenue_basis:null}
  22  |       for(const field of ['revenue','income','margin_revenue_basis'])if((row as any)[field]!=null)total[field]=(total[field]??0)+Number((row as any)[field])
  23  |       all.set(String(date),total)
  24  |     }
  25  |     daily.push(...all.values())
  26  |     const release={dataset_id:'isolated-sector-fixture',fact_delta_version:1,policy_version:'fixture',financial_scope:{id:'itemized',label:'Itemized'}}
  27  |     app.setOverviewSectorData({daily,source:{release}})
  28  |     app.applyDatasetPatch({release,monthly:[...all.values()].map(r=>({...r,period:r.period})),year_summary:[]})
  29  |     app.showPage('overview');app.setDescriptivePeriod('all')
  30  |   })
  31  | })
  32  | 
  33  | test('dense monthly comparison hides repetitive markers and retains isolated observations',async({page})=>{
  34  |   await page.setViewportSize({width:1440,height:1000})
  35  |   await page.evaluate(()=>(window as any).setDescriptiveGranularity('monthly'))
  36  |   const result=await page.evaluate(()=>{
  37  |     const app=window as any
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
  61  | test('2017–September 2026 study label, sector totals and matching margin denominator remain coherent',async({page})=>{
  62  |   await expect(page.locator('#overviewHistoryView')).toHaveCount(0)
  63  |   await expect(page.locator('#overviewStudyPeriod')).toHaveText('Study · Jan 2017–Sep 2026 (partial 2026)')
> 64  |   expect(await page.locator('#overviewTrendValues tbody tr').count()).toBe(9)
      |                                                                       ^ Error: expect(received).toBe(expected) // Object.is equality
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
  126 |     const release={dataset_id:'isolated-sector-fixture',fact_delta_version:1,policy_version:'fixture',financial_scope:{id:'itemized',label:'Itemized'}}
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
  138 |   await page.selectOption('#overviewBuyerSector','Government')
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
```