# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sector-overview.spec.ts >> recorded source period within the study, sector totals and matching margin denominator remain coherent
- Location: e2e\sector-overview.spec.ts:62:1

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: locator('#overviewSectorControls')
Expected substring: "Totals use recorded delivery dates"
Received string:    "Recorded data · 2017–2025Itemized · Government · All Time · 2017–2025 · Yearly · Financial KPIs, margin and calendar share this scope. Contract buyer allocation is unavailable.Buyer mapping · Review pendingData and buyer mapping notesTotals use the client-provided sales records. Recorded sales and profit month counts are shown in the values tables. The study includes January–September 2026 only; missing observations remain unavailable, not zero. Recorded coverage does not establish complete company sales.Buyer assignments are proposed and review pending. Geographic labels such as Quezon and Batangas currently map to Private; this does not verify individual buyer ownership. Original and adjusted-source records retain their provenance."
Timeout: 5000ms

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for locator('#overviewSectorControls')
    13 × locator resolved to <section class="" id="overviewSectorControls" aria-label="Overview buyer sector and study scope">…</section>
       - unexpected value "Recorded data · 2017–2025Itemized · Government · All Time · 2017–2025 · Yearly · Financial KPIs, margin and calendar share this scope. Contract buyer allocation is unavailable.Buyer mapping · Review pendingData and buyer mapping notesTotals use the client-provided sales records. Recorded sales and profit month counts are shown in the values tables. The study includes January–September 2026 only; missing observations remain unavailable, not zero. Recorded coverage does not establish complete company sales.Buyer assignments are proposed and review pending. Geographic labels such as Quezon and Batangas currently map to Private; this does not verify individual buyer ownership. Original and adjusted-source records retain their provenance."

```

```yaml
- complementary:
  - img "MedShield logo"
  - text: MedShield Pharma Corp.
  - navigation:
    - text: Analytics
    - button "Overview":
      - img
      - text: Overview
    - button "Sales Diagnostics":
      - img
      - text: Sales Diagnostics
    - button "Product Prioritization":
      - img
      - text: Product Prioritization
    - button "Area Prioritization":
      - img
      - text: Area Prioritization
    - text: DSS
    - button "Forecast Modeling":
      - img
      - text: Forecast Modeling
    - button "Prescriptive Planning":
      - img
      - text: Prescriptive Planning
    - button "Data Upload":
      - img
      - text: Data Upload
  - group "Signed-in MedShield account": Workspace access MedShield Account Secure session
  - button "Open help":
    - img
  - button "Log Out":
    - img
  - text: v2.5 Enterprise Decision Support
- main:
  - button "Collapse navigation" [expanded]:
    - img
  - text: Recorded sales overview Sales, profit and coverage Historical period
  - combobox "Historical period":
    - option "Last 3 Months"
    - option "Last 6 Months"
    - option "Last 12 Months"
    - option "All Time · Yearly" [selected]
    - option "Custom Date Range"
  - text: Comparison view
  - combobox "Comparison view":
    - option "Period View" [selected]
    - option "Y/Y Compare"
  - img
  - text: "Data source:"
  - strong: Pending verification
  - text: "| Refresh schedule:"
  - strong: Not configured
  - text: "| Last loaded:"
  - strong: Unavailable
  - text: EXTERNAL SOURCES NOT VERIFIED
  - complementary "Evidence and publication status":
    - text: Financial scope · Itemized
    - strong: Forecast
    - text: · Unpublished
    - strong: Planning
    - text: · Scenarios only
    - group: Publication limits
  - text: Itemized net sales ₱400 Gross profit ₱35 Latest-year sales growth 0.0% Sales record coverage 3/98
  - region "Descriptive":
    - paragraph: What happened?
    - heading "Descriptive" [level=2]
    - paragraph: ₱400 recorded net sales · 3/98 months observed.
    - paragraph: Monthly net sales
    - img "Observed monthly net sales in pesos; missing months remain gaps."
    - group: Scope and interpretation
    - button "Explore current metrics and trends"
  - region "Diagnostic":
    - paragraph: What changed, and what needs investigation?
    - heading "Diagnostic" [level=2]
    - paragraph: "Largest adjacent-month sales change: 2025-01 → 2025-02 · -₱100."
    - paragraph: Change from the preceding observed month
    - img "Adjacent closed-month net-sales changes in pesos. Missing months excluded; not verified causes."
    - group: Scope and interpretation
    - button "Investigate recorded change"
  - region "Predictive":
    - paragraph: What could happen next?
    - heading "Predictive" [level=2]
    - paragraph: Forecast evidence unavailable here. Load the forecast summary or open Forecast Modeling to review source-backed evidence.
    - paragraph: Observed history and available forecast evidence
    - status: Source evidence unavailable for this chart.
    - group: Scope and interpretation
    - button "Review forecasts"
    - button "Refresh forecast chart"
  - region "Prescriptive":
    - paragraph: What should we review or do next?
    - heading "Prescriptive" [level=2]
    - paragraph: Review 95 months without sales records before interpreting trends or setting a planning scenario.
    - paragraph: Sales-record coverage · planning readiness
    - img "Observed and unavailable selected months; review coverage before planning."
    - group: Scope and interpretation
    - button "Review planning assumptions"
  - img
  - strong: "Scenario-Only Mode Warning:"
  - text: External DOH surveillance synchronization is currently pending. Analytics are operating in fallback local data mode. Sales performance VALIDATED (Local ERP) All Time · 2017–2025 · Yearly Yearly Detail Show
  - combobox "Show":
    - option "Sales and gross profit" [selected]
    - option "Net sales"
    - option "Gross profit"
  - article "Government":
    - heading "Government" [level=3]
    - text: Buyer sector
    - combobox "Buyer sector":
      - option "All sectors"
      - option "Government" [selected]
      - option "Private"
      - option "Internal"
    - paragraph: "Government · Recorded periods — Sales: 2/9 · Gross profit: 3/9 · Year coverage varies"
    - 'img "Government: Sales and gross profit (₱) over All Time · 2017–2025 · Yearly. Exact values and coverage in the following table."'
    - button "Export CSV"
    - group: Values and coverage
  - group: How to read this graph
  - group: Data coverage and comparison notes
  - region "Observed sales patterns and coverage":
    - region "Monthly averages and coverage":
      - heading "Monthly averages and coverage" [level=2]
      - region "Average sales by calendar month":
        - heading "Average sales by calendar month" [level=2]
        - paragraph: 3 observed months · estimates excluded
        - img "Average observed net sales by calendar month; values and sample counts in the table below"
        - group: Method and observed month counts
      - region "Observed months by year":
        - heading "Observed months by year" [level=2]
        - paragraph: 3/98 selected elapsed months observed
        - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below"
        - group: Coverage denominator and values
    - heading "Monthly sales calendar" [level=2]
    - paragraph: "Highest observed month: 2025-01 · ₱200"
    - table "Observed monthly net sales calendar":
      - rowgroup:
        - row "Year Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec":
          - columnheader "Year"
          - columnheader "Jan"
          - columnheader "Feb"
          - columnheader "Mar"
          - columnheader "Apr"
          - columnheader "May"
          - columnheader "Jun"
          - columnheader "Jul"
          - columnheader "Aug"
          - columnheader "Sep"
          - columnheader "Oct"
          - columnheader "Nov"
          - columnheader "Dec"
      - rowgroup:
        - 'row "2017 2017-01: No observation in selected scope 2017-02: No observation in selected scope 2017-03: No observation in selected scope 2017-04: No observation in selected scope 2017-05: No observation in selected scope 2017-06: No observation in selected scope 2017-07: No observation in selected scope 2017-08: No observation in selected scope 2017-09: No observation in selected scope 2017-10: No observation in selected scope 2017-11: No observation in selected scope 2017-12: No observation in selected scope"':
          - rowheader "2017"
          - 'cell "2017-01: No observation in selected scope"':
            - 'button "2017-01: No observation in selected scope"': –
          - 'cell "2017-02: No observation in selected scope"':
            - 'button "2017-02: No observation in selected scope"': –
          - 'cell "2017-03: No observation in selected scope"':
            - 'button "2017-03: No observation in selected scope"': –
          - 'cell "2017-04: No observation in selected scope"':
            - 'button "2017-04: No observation in selected scope"': –
          - 'cell "2017-05: No observation in selected scope"':
            - 'button "2017-05: No observation in selected scope"': –
          - 'cell "2017-06: No observation in selected scope"':
            - 'button "2017-06: No observation in selected scope"': –
          - 'cell "2017-07: No observation in selected scope"':
            - 'button "2017-07: No observation in selected scope"': –
          - 'cell "2017-08: No observation in selected scope"':
            - 'button "2017-08: No observation in selected scope"': –
          - 'cell "2017-09: No observation in selected scope"':
            - 'button "2017-09: No observation in selected scope"': –
          - 'cell "2017-10: No observation in selected scope"':
            - 'button "2017-10: No observation in selected scope"': –
          - 'cell "2017-11: No observation in selected scope"':
            - 'button "2017-11: No observation in selected scope"': –
          - 'cell "2017-12: No observation in selected scope"':
            - 'button "2017-12: No observation in selected scope"': –
        - 'row "2018 2018-01: No observation in selected scope 2018-02: No observation in selected scope 2018-03: No observation in selected scope 2018-04: No observation in selected scope 2018-05: No observation in selected scope 2018-06: No observation in selected scope 2018-07: No observation in selected scope 2018-08: No observation in selected scope 2018-09: No observation in selected scope 2018-10: No observation in selected scope 2018-11: No observation in selected scope 2018-12: No observation in selected scope"':
          - rowheader "2018"
          - 'cell "2018-01: No observation in selected scope"':
            - 'button "2018-01: No observation in selected scope"': –
          - 'cell "2018-02: No observation in selected scope"':
            - 'button "2018-02: No observation in selected scope"': –
          - 'cell "2018-03: No observation in selected scope"':
            - 'button "2018-03: No observation in selected scope"': –
          - 'cell "2018-04: No observation in selected scope"':
            - 'button "2018-04: No observation in selected scope"': –
          - 'cell "2018-05: No observation in selected scope"':
            - 'button "2018-05: No observation in selected scope"': –
          - 'cell "2018-06: No observation in selected scope"':
            - 'button "2018-06: No observation in selected scope"': –
          - 'cell "2018-07: No observation in selected scope"':
            - 'button "2018-07: No observation in selected scope"': –
          - 'cell "2018-08: No observation in selected scope"':
            - 'button "2018-08: No observation in selected scope"': –
          - 'cell "2018-09: No observation in selected scope"':
            - 'button "2018-09: No observation in selected scope"': –
          - 'cell "2018-10: No observation in selected scope"':
            - 'button "2018-10: No observation in selected scope"': –
          - 'cell "2018-11: No observation in selected scope"':
            - 'button "2018-11: No observation in selected scope"': –
          - 'cell "2018-12: No observation in selected scope"':
            - 'button "2018-12: No observation in selected scope"': –
        - 'row "2019 2019-01: No observation in selected scope 2019-02: No observation in selected scope 2019-03: No observation in selected scope 2019-04: No observation in selected scope 2019-05: No observation in selected scope 2019-06: No observation in selected scope 2019-07: No observation in selected scope 2019-08: No observation in selected scope 2019-09: No observation in selected scope 2019-10: No observation in selected scope 2019-11: No observation in selected scope 2019-12: No observation in selected scope"':
          - rowheader "2019"
          - 'cell "2019-01: No observation in selected scope"':
            - 'button "2019-01: No observation in selected scope"': –
          - 'cell "2019-02: No observation in selected scope"':
            - 'button "2019-02: No observation in selected scope"': –
          - 'cell "2019-03: No observation in selected scope"':
            - 'button "2019-03: No observation in selected scope"': –
          - 'cell "2019-04: No observation in selected scope"':
            - 'button "2019-04: No observation in selected scope"': –
          - 'cell "2019-05: No observation in selected scope"':
            - 'button "2019-05: No observation in selected scope"': –
          - 'cell "2019-06: No observation in selected scope"':
            - 'button "2019-06: No observation in selected scope"': –
          - 'cell "2019-07: No observation in selected scope"':
            - 'button "2019-07: No observation in selected scope"': –
          - 'cell "2019-08: No observation in selected scope"':
            - 'button "2019-08: No observation in selected scope"': –
          - 'cell "2019-09: No observation in selected scope"':
            - 'button "2019-09: No observation in selected scope"': –
          - 'cell "2019-10: No observation in selected scope"':
            - 'button "2019-10: No observation in selected scope"': –
          - 'cell "2019-11: No observation in selected scope"':
            - 'button "2019-11: No observation in selected scope"': –
          - 'cell "2019-12: No observation in selected scope"':
            - 'button "2019-12: No observation in selected scope"': –
        - 'row "2020 2020-01: No observation in selected scope 2020-02: No observation in selected scope 2020-03: No observation in selected scope 2020-04: No observation in selected scope 2020-05: No observation in selected scope 2020-06: No observation in selected scope 2020-07: No observation in selected scope 2020-08: No observation in selected scope 2020-09: No observation in selected scope 2020-10: No observation in selected scope 2020-11: No observation in selected scope 2020-12: No observation in selected scope"':
          - rowheader "2020"
          - 'cell "2020-01: No observation in selected scope"':
            - 'button "2020-01: No observation in selected scope"': –
          - 'cell "2020-02: No observation in selected scope"':
            - 'button "2020-02: No observation in selected scope"': –
          - 'cell "2020-03: No observation in selected scope"':
            - 'button "2020-03: No observation in selected scope"': –
          - 'cell "2020-04: No observation in selected scope"':
            - 'button "2020-04: No observation in selected scope"': –
          - 'cell "2020-05: No observation in selected scope"':
            - 'button "2020-05: No observation in selected scope"': –
          - 'cell "2020-06: No observation in selected scope"':
            - 'button "2020-06: No observation in selected scope"': –
          - 'cell "2020-07: No observation in selected scope"':
            - 'button "2020-07: No observation in selected scope"': –
          - 'cell "2020-08: No observation in selected scope"':
            - 'button "2020-08: No observation in selected scope"': –
          - 'cell "2020-09: No observation in selected scope"':
            - 'button "2020-09: No observation in selected scope"': –
          - 'cell "2020-10: No observation in selected scope"':
            - 'button "2020-10: No observation in selected scope"': –
          - 'cell "2020-11: No observation in selected scope"':
            - 'button "2020-11: No observation in selected scope"': –
          - 'cell "2020-12: No observation in selected scope"':
            - 'button "2020-12: No observation in selected scope"': –
        - 'row "2021 2021-01: No observation in selected scope 2021-02: No observation in selected scope 2021-03: No observation in selected scope 2021-04: No observation in selected scope 2021-05: No observation in selected scope 2021-06: No observation in selected scope 2021-07: No observation in selected scope 2021-08: No observation in selected scope 2021-09: No observation in selected scope 2021-10: No observation in selected scope 2021-11: No observation in selected scope 2021-12: No observation in selected scope"':
          - rowheader "2021"
          - 'cell "2021-01: No observation in selected scope"':
            - 'button "2021-01: No observation in selected scope"': –
          - 'cell "2021-02: No observation in selected scope"':
            - 'button "2021-02: No observation in selected scope"': –
          - 'cell "2021-03: No observation in selected scope"':
            - 'button "2021-03: No observation in selected scope"': –
          - 'cell "2021-04: No observation in selected scope"':
            - 'button "2021-04: No observation in selected scope"': –
          - 'cell "2021-05: No observation in selected scope"':
            - 'button "2021-05: No observation in selected scope"': –
          - 'cell "2021-06: No observation in selected scope"':
            - 'button "2021-06: No observation in selected scope"': –
          - 'cell "2021-07: No observation in selected scope"':
            - 'button "2021-07: No observation in selected scope"': –
          - 'cell "2021-08: No observation in selected scope"':
            - 'button "2021-08: No observation in selected scope"': –
          - 'cell "2021-09: No observation in selected scope"':
            - 'button "2021-09: No observation in selected scope"': –
          - 'cell "2021-10: No observation in selected scope"':
            - 'button "2021-10: No observation in selected scope"': –
          - 'cell "2021-11: No observation in selected scope"':
            - 'button "2021-11: No observation in selected scope"': –
          - 'cell "2021-12: No observation in selected scope"':
            - 'button "2021-12: No observation in selected scope"': –
        - 'row "2022 2022-01: No observation in selected scope 2022-02: No observation in selected scope 2022-03: No observation in selected scope 2022-04: No observation in selected scope 2022-05: No observation in selected scope 2022-06: No observation in selected scope 2022-07: No observation in selected scope 2022-08: No observation in selected scope 2022-09: No observation in selected scope 2022-10: No observation in selected scope 2022-11: No observation in selected scope 2022-12: No observation in selected scope"':
          - rowheader "2022"
          - 'cell "2022-01: No observation in selected scope"':
            - 'button "2022-01: No observation in selected scope"': –
          - 'cell "2022-02: No observation in selected scope"':
            - 'button "2022-02: No observation in selected scope"': –
          - 'cell "2022-03: No observation in selected scope"':
            - 'button "2022-03: No observation in selected scope"': –
          - 'cell "2022-04: No observation in selected scope"':
            - 'button "2022-04: No observation in selected scope"': –
          - 'cell "2022-05: No observation in selected scope"':
            - 'button "2022-05: No observation in selected scope"': –
          - 'cell "2022-06: No observation in selected scope"':
            - 'button "2022-06: No observation in selected scope"': –
          - 'cell "2022-07: No observation in selected scope"':
            - 'button "2022-07: No observation in selected scope"': –
          - 'cell "2022-08: No observation in selected scope"':
            - 'button "2022-08: No observation in selected scope"': –
          - 'cell "2022-09: No observation in selected scope"':
            - 'button "2022-09: No observation in selected scope"': –
          - 'cell "2022-10: No observation in selected scope"':
            - 'button "2022-10: No observation in selected scope"': –
          - 'cell "2022-11: No observation in selected scope"':
            - 'button "2022-11: No observation in selected scope"': –
          - 'cell "2022-12: No observation in selected scope"':
            - 'button "2022-12: No observation in selected scope"': –
        - 'row "2023 2023-01: No observation in selected scope 2023-02: No observation in selected scope 2023-03: No observation in selected scope 2023-04: No observation in selected scope 2023-05: No observation in selected scope 2023-06: No observation in selected scope 2023-07: No observation in selected scope 2023-08: No observation in selected scope 2023-09: No observation in selected scope 2023-10: No observation in selected scope 2023-11: No observation in selected scope 2023-12: No observation in selected scope"':
          - rowheader "2023"
          - 'cell "2023-01: No observation in selected scope"':
            - 'button "2023-01: No observation in selected scope"': –
          - 'cell "2023-02: No observation in selected scope"':
            - 'button "2023-02: No observation in selected scope"': –
          - 'cell "2023-03: No observation in selected scope"':
            - 'button "2023-03: No observation in selected scope"': –
          - 'cell "2023-04: No observation in selected scope"':
            - 'button "2023-04: No observation in selected scope"': –
          - 'cell "2023-05: No observation in selected scope"':
            - 'button "2023-05: No observation in selected scope"': –
          - 'cell "2023-06: No observation in selected scope"':
            - 'button "2023-06: No observation in selected scope"': –
          - 'cell "2023-07: No observation in selected scope"':
            - 'button "2023-07: No observation in selected scope"': –
          - 'cell "2023-08: No observation in selected scope"':
            - 'button "2023-08: No observation in selected scope"': –
          - 'cell "2023-09: No observation in selected scope"':
            - 'button "2023-09: No observation in selected scope"': –
          - 'cell "2023-10: No observation in selected scope"':
            - 'button "2023-10: No observation in selected scope"': –
          - 'cell "2023-11: No observation in selected scope"':
            - 'button "2023-11: No observation in selected scope"': –
          - 'cell "2023-12: No observation in selected scope"':
            - 'button "2023-12: No observation in selected scope"': –
        - 'row "2024 2024-01: No observation in selected scope 2024-02: ₱100 observed net sales 2024-03: No observation in selected scope 2024-04: No observation in selected scope 2024-05: No observation in selected scope 2024-06: No observation in selected scope 2024-07: No observation in selected scope 2024-08: No observation in selected scope 2024-09: No observation in selected scope 2024-10: No observation in selected scope 2024-11: No observation in selected scope 2024-12: No observation in selected scope"':
          - rowheader "2024"
          - 'cell "2024-01: No observation in selected scope"':
            - 'button "2024-01: No observation in selected scope"': –
          - 'cell "2024-02: ₱100 observed net sales"':
            - 'button "2024-02: ₱100 observed net sales"'
          - 'cell "2024-03: No observation in selected scope"':
            - 'button "2024-03: No observation in selected scope"': –
          - 'cell "2024-04: No observation in selected scope"':
            - 'button "2024-04: No observation in selected scope"': –
          - 'cell "2024-05: No observation in selected scope"':
            - 'button "2024-05: No observation in selected scope"': –
          - 'cell "2024-06: No observation in selected scope"':
            - 'button "2024-06: No observation in selected scope"': –
          - 'cell "2024-07: No observation in selected scope"':
            - 'button "2024-07: No observation in selected scope"': –
          - 'cell "2024-08: No observation in selected scope"':
            - 'button "2024-08: No observation in selected scope"': –
          - 'cell "2024-09: No observation in selected scope"':
            - 'button "2024-09: No observation in selected scope"': –
          - 'cell "2024-10: No observation in selected scope"':
            - 'button "2024-10: No observation in selected scope"': –
          - 'cell "2024-11: No observation in selected scope"':
            - 'button "2024-11: No observation in selected scope"': –
          - 'cell "2024-12: No observation in selected scope"':
            - 'button "2024-12: No observation in selected scope"': –
        - 'row "2025 2025-01: ₱200 observed net sales 2025-02: ₱100 observed net sales 2025-03: No observation in selected scope 2025-04: No observation in selected scope 2025-05: No observation in selected scope 2025-06: No observation in selected scope 2025-07: No observation in selected scope 2025-08: No observation in selected scope 2025-09: No observation in selected scope 2025-10: No observation in selected scope 2025-11: No observation in selected scope 2025-12: No observation in selected scope"':
          - rowheader "2025"
          - 'cell "2025-01: ₱200 observed net sales"':
            - 'button "2025-01: ₱200 observed net sales"'
          - 'cell "2025-02: ₱100 observed net sales"':
            - 'button "2025-02: ₱100 observed net sales"'
          - 'cell "2025-03: No observation in selected scope"':
            - 'button "2025-03: No observation in selected scope"': –
          - 'cell "2025-04: No observation in selected scope"':
            - 'button "2025-04: No observation in selected scope"': –
          - 'cell "2025-05: No observation in selected scope"':
            - 'button "2025-05: No observation in selected scope"': –
          - 'cell "2025-06: No observation in selected scope"':
            - 'button "2025-06: No observation in selected scope"': –
          - 'cell "2025-07: No observation in selected scope"':
            - 'button "2025-07: No observation in selected scope"': –
          - 'cell "2025-08: No observation in selected scope"':
            - 'button "2025-08: No observation in selected scope"': –
          - 'cell "2025-09: No observation in selected scope"':
            - 'button "2025-09: No observation in selected scope"': –
          - 'cell "2025-10: No observation in selected scope"':
            - 'button "2025-10: No observation in selected scope"': –
          - 'cell "2025-11: No observation in selected scope"':
            - 'button "2025-11: No observation in selected scope"': –
          - 'cell "2025-12: No observation in selected scope"':
            - 'button "2025-12: No observation in selected scope"': –
    - paragraph: Select a month to inspect its observed net sales.
    - paragraph: "Blue: sales Red: negative sales White: zero Gray: unavailable"
    - group: How to read this calendar
    - heading "How did gross margin change over time?" [level=2]
    - paragraph: Government · All Time · 2017–2025 · Yearly · 3/9 periods have an interpretable margin
    - img "Chronological gross-margin percentage; exact sector, period, financial basis and coverage in the table below"
    - group: Margin calculation, values and coverage
  - text: DSS Executive Takeaway Baseline Stability & Epidemic Surge Readiness Historical sales measure fulfilled orders. Compare net sales revenue and gross profit using the selected data period; operating expenses and unfulfilled demand are unavailable.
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
  27  |     app.setOverviewSectorData({daily,source:{release},observations:{start:'2017-01-15',end:'2025-02-28'}})
  28  |     app.applyDatasetPatch({release,monthly:[...all.values()].map(r=>({...r,period:r.period})),year_summary:[]})
  29  |     app.showPage('overview');app.setDescriptivePeriod('all')
  30  |   })
  31  |   await page.selectOption('#overviewBuyerSector','Government')
  32  | })
  33  | 
  34  | test('dense monthly comparison hides repetitive markers and retains isolated observations',async({page})=>{
  35  |   await page.setViewportSize({width:1440,height:1000})
  36  |   await page.evaluate(()=>(window as any).setDescriptiveGranularity('monthly'))
  37  |   const result=await page.evaluate(()=>{
  38  |     const app=window as any
  39  |     return ['overviewBaselineChart'].map(id=>{
  40  |       const chart=app.Chart.getChart(document.getElementById(id))
  41  |       return {ticks:chart.options.scales.x.ticks.maxTicksLimit,
  42  |         legend:chart.options.plugins.legend.labels.pointStyle,
  43  |         points:chart.getDatasetMeta(0).data.map((point:any)=>point.options.radius),
  44  |         values:chart.data.datasets[0].data,
  45  |         min:chart.options.scales.y.min,max:chart.options.scales.y.max}
  46  |     })
  47  |   })
  48  |   for(const chart of result){
  49  |     expect(chart.ticks).toBe(5);expect(chart.legend).toBe('line')
  50  |     expect(chart.points).toContain(0);expect(chart.points).toContain(2.5)
  51  |   }
  52  |   expect(result[0].values).toContain(null);expect(result[0].values).toContain(200)
  53  |   await expect(page.locator('#overviewTrendComparison > .chart-header .chart-subtitle')).not.toContainText('Shared peso scale')
  54  |   await expect(page.locator('#overviewSelectedCoverage')).not.toContainText('All Time')
  55  |   expect(await page.locator('#overviewSelectedPanel .chart-wrap').evaluate(node=>getComputedStyle(node).borderTopWidth)).toBe('0px')
  56  |   await page.locator('#overviewTrendComparison').screenshot({path:'test-results-chart-cleanup/desktop.png'})
  57  |   await page.setViewportSize({width:390,height:844})
  58  |   await page.locator('#overviewTrendComparison').screenshot({path:'test-results-chart-cleanup/mobile.png'})
  59  |   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true)
  60  | })
  61  | 
  62  | test('recorded source period within the study, sector totals and matching margin denominator remain coherent',async({page})=>{
  63  |   await expect(page.locator('#overviewHistoryView')).toHaveCount(0)
  64  |   await expect(page.locator('#overviewStudyPeriod')).toHaveText('Recorded data · 2017–2025')
  65  |   expect(await page.locator('#overviewTrendValues tbody tr').count()).toBe(9)
  66  |   await expect(page.locator('#overviewTrendValues')).toContainText('2018')
  67  |   await expect(page.locator('#overviewSectorControls')).toContainText('Quezon and Batangas currently map to Private')
> 68  |   await expect(page.locator('#overviewSectorControls')).toContainText('Totals use recorded delivery dates')
      |                                                         ^ Error: expect(locator).toContainText(expected) failed
  69  |   await expect(page.locator('#overviewSectorControls')).not.toContainText('Partial')
  70  |   await page.selectOption('#overviewBuyerSector','Government')
  71  |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱400')
  72  |   await expect(page.locator('#kpiOverviewGrossProfit')).toHaveText('₱35')
  73  |   await expect(page.locator('#kpiOverviewMatchedGrowth')).toHaveText('0.0%')
  74  |   await expect(page.locator('#overviewMatchedGrowthNote')).toContainText('₱100 → ₱100')
  75  |   await expect(page.locator('#overviewObservationCoverageNote')).toContainText('105 months without sales records')
  76  |   const charts=await page.evaluate(()=>{
  77  |     const app=window as any,trend=app.Chart.getChart(document.getElementById('overviewBaselineChart')),margin=app.Chart.getChart(document.getElementById('overviewMarginChart'))
  78  |     return{trend:trend.data.datasets.map((d:any)=>d.data),margin:margin.data.datasets[0].data,labels:margin.data.labels}
  79  |   })
  80  |   expect(charts.trend[0]).toEqual([null,null,null,null,null,null,null,100,300]);expect(charts.trend[1]).toEqual([5,null,null,null,null,null,null,20,10])
  81  |   expect(charts.margin).toEqual([50,null,null,null,null,null,null,25,5])
  82  |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('5.00%')
  83  |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('₱5')
  84  |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('Unavailable')
  85  |   await expect(page.locator('#overviewTrendValues tbody tr').first()).toContainText('1/12 profit months')
  86  |   await expect(page.locator('#overviewSelectedTrendValues')).not.toContainText('Partial')
  87  |   await expect(page.locator('#overviewSelectedTrendValues tbody tr').last().locator('td').first()).toHaveText('2025')
  88  |   await expect(page.locator('#overviewSelectedTrendValues tbody tr').last()).toContainText('2/12 observed sales months')
  89  |   await expect(page.locator('#overviewTrendReading')).toContainText('Totals use client-provided records')
  90  |   await expect(page.locator('#overviewProfitScatter')).toHaveCount(0)
  91  |   const download=page.waitForEvent('download');await page.locator('#overviewTrendExport').click()
  92  |   const stream=await(await download).createReadStream();let csv='';for await(const chunk of stream!)csv+=chunk
  93  |   expect(csv).toContain('"2025","Government","300","10","200","5"')
  94  |   await expect(page.locator('#overviewTrendValues')).toContainText('2018')
  95  |   expect(csv).toContain('All available years')
  96  |   expect(csv).not.toContain('additional context')
  97  | })
  98  | 
  99  | test('missing buyer scope stays unavailable while observed zero and negative sales remain values',async({page})=>{
  100 |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2018-01-01','2018-12-31');app.setDescriptiveGranularity('yearly')})
  101 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('No observations')
  102 |   await expect(page.locator('#overviewObservationCoverageNote')).toContainText('12 months without sales records')
  103 |   expect(await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('overviewBaselineChart')).data.datasets[0].data)).toEqual([null])
  104 |   await page.evaluate(()=>(window as any).setDescriptivePeriod('all'))
  105 |   await page.selectOption('#overviewBuyerSector','Private')
  106 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('₱0')
  107 |   await page.selectOption('#overviewBuyerSector','Internal')
  108 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('-₱10')
  109 |   await expect(page.locator('#overviewTrendValues tbody tr').last()).toContainText('Unavailable')
  110 | })
  111 | 
  112 | test('exact-date and matched annual overlays keep sector and matching margin basis',async({page})=>{
  113 |   await page.selectOption('#overviewBuyerSector','Government')
  114 |   await page.evaluate(()=>{const app=window as any;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31');app.setDescriptiveGranularity('auto')})
  115 |   await expect(page.locator('#kpiOverviewTotalRevenue')).toHaveText('₱200')
  116 |   expect(await page.evaluate(()=>(window as any).getDiagnosticScope().sector)).toBe('Government')
  117 |   await page.evaluate(()=>{const app=window as any;app.setCustomDateRange('2025-01-01','2025-12-31');app.setDescriptiveGranularity('yearly');app.setDescriptiveComparisonMode('yoy')})
  118 |   expect(await page.evaluate(()=>(window as any).Chart.getChart(document.getElementById('overviewMarginChart')).data.datasets[0].data)).toEqual([-10])
  119 |   await expect(page.locator('#overviewTrendValues')).toContainText('1/12 observed months')
  120 | })
  121 | 
  122 | test('comparison retains sector in inspection and clears stale results on failure before same-scope retry',async({page})=>{
  123 |   const compiled=ts.transpileModule(await readFile(path.resolve('services/api/overview-sector-comparison.ts'),'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
  124 |   await page.evaluate(compiled=>{
  125 |     const app=window as any;app.__comparisonFail=false;app.__inspections=[]
  126 |     window.addEventListener('medshield:diagnostic-open',(event:Event)=>app.__inspections.push((event as CustomEvent).detail))
  127 |     const release={dataset_id:'isolated-sector-fixture',fact_delta_version:1,policy_version:'fixture',financial_scope:{id:'itemized',label:'Itemized'}}
  128 |     const financial=(revenue:number)=>({revenue,income:10,margin_revenue_basis:50,margin_pct:20,rows:1,net_sales_eligible_rows:1,gross_margin_eligible_rows:1,original_source_rows:0,adjusted_estimated_rows:1,unresolved_product_rows:1,negative_sales:0})
  129 |     const sectors=[['Government',100,300],['Private',100,0],['Internal',0,-10]].map(([key,prior,current])=>({key,label:key,prior,current,delta:Number(current)-Number(prior),contribution_pct:(Number(current)-Number(prior))/90*100,prior_financial:financial(Number(prior)),current_financial:financial(Number(current))}))
  130 |     const compiledModule={exports:{} as any}
  131 |     new Function('require','module','exports',compiled)((name:string)=>{
  132 |       if(name!=='./diagnostics.service')throw new Error('Unexpected dependency')
  133 |       return{getSalesDiagnostics:async(scope:any)=>{if(app.__comparisonFail)throw new Error('Isolated comparison source unavailable');return{release,scope:{...scope,prior_start_date:scope.start_date.replace('2025','2024'),prior_end_date:scope.end_date.replace('2025','2024')},totals:{prior:200,current:290,delta:90,matched_months:2,expected_months:12,prior_financial:financial(200),current_financial:financial(290)},contributions:{sector:sectors}}}}
  134 |     },compiledModule,compiledModule.exports)
  135 |     compiledModule.exports.installOverviewSectorComparison(document.querySelector('.medshield-root'));app.buildCharts()
  136 |   },compiled)
  137 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  138 |   await expect(page.locator('#overviewSectorContributionTable tbody tr').last()).toContainText('Internal')
  139 |   await page.selectOption('#overviewBuyerSector','Government')
  140 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  141 |   await expect(page.locator('#overviewContributionVisual')).toBeVisible()
  142 |   await expect(page.locator('.contribution-row[data-sector=Government]')).toHaveAttribute('data-direction','increase')
  143 |   await expect(page.locator('.contribution-row[data-sector=Private]')).toHaveAttribute('data-direction','decrease')
  144 |   await expect(page.locator('.contribution-row[data-sector=Unknown], #overviewSectorContributionTable [data-sector=Unknown]')).toHaveCount(0)
  145 |   await expect(page.locator('#overviewContributionVisual')).toContainText('+₱90')
  146 |   await expect(page.locator('#overviewContributionVisual')).toContainText('222.22%')
  147 |   await page.locator('.contribution-row[data-sector=Government]').click()
  148 |   expect(await page.evaluate(()=>(window as any).__inspections.at(-1).sector)).toBe('Government')
  149 |   await page.evaluate(()=>{const app=window as any;app.__comparisonFail=true;app.setDescriptivePeriod('custom');app.setCustomDateRange('2025-01-01','2025-01-31')})
  150 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('Isolated comparison source unavailable')
  151 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(0)
  152 |   await expect(page.locator('#overviewContributionExport')).toBeDisabled()
  153 |   await expect(page.locator('#overviewContributionVisual')).toBeHidden()
  154 |   await page.evaluate(()=>(window as any).__comparisonFail=false)
  155 |   await page.locator('#overviewContributionRetry').click()
  156 |   await expect(page.locator('#overviewSectorContributionTable tbody tr')).toHaveCount(3)
  157 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('Government · selected detail; table includes All sectors')
  158 |   await expect(page.locator('#overviewComparisonStatus')).toContainText('2025-01-01 – 2025-01-31')
  159 |   await expect(page.locator('#overviewContributionExport')).toBeEnabled()
  160 |   const contributionDownload=page.waitForEvent('download')
  161 |   await page.locator('#overviewContributionExport').click()
  162 |   const contributionStream=await(await contributionDownload).createReadStream();let contributionCsv=''
  163 |   for await(const chunk of contributionStream!)contributionCsv+=chunk
  164 |   expect(contributionCsv).toContain('"Government","2024-01-01","2024-01-31","2025-01-01","2025-01-31","100","300","200"')
  165 |   const chartScale=await page.locator('.contribution-track').evaluateAll(nodes=>nodes.slice(0,2).map(node=>({zero:(node as HTMLElement).style.getPropertyValue('--zero'),width:(node.firstElementChild as HTMLElement).style.width})))
  166 |   expect(chartScale[0].zero).toBe(chartScale[1].zero)
  167 |   expect(parseFloat(chartScale[0].width)/parseFloat(chartScale[1].width)).toBeCloseTo(2)
  168 |   await page.locator('#overviewContributionDetails > summary').click()
```