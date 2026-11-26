# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: capstone-panels.spec.ts >> recorded sales summary sits below the brief with help and no drop-downs
- Location: e2e\capstone-panels.spec.ts:222:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.analytics-output-hub--overview').getByRole('heading', { name: 'Recorded sales summary' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('.analytics-output-hub--overview').getByRole('heading', { name: 'Recorded sales summary' })

```

```yaml
- complementary:
  - img "MedShield logo"
  - text: MedShield Pharma Corp.
  - navigation "Main navigation":
    - group "Overview":
      - button "Overview"
    - group "Sales":
      - text: Sales
      - button "Sales Analysis"
      - button "Product Sales"
      - button "Sales by Area"
    - group "Planning":
      - text: Planning
      - button "Sales Forecasts"
      - button "Inventory Planning"
    - group "Data & checks":
      - text: Data & checks
      - button "Data Sources"
      - button "Sales Records"
      - link "Itemized Sales Preview":
        - /url: /itemized-preview
      - button "Weather Data Checks"
  - group "Signed-in MedShield account": Workspace access Fixture fixture@example.test
  - button "Open help": Help
  - button "Sign out"
- main:
  - button "Collapse navigation" [expanded]:
    - img
  - heading "Overview" [level=1]
  - group: Source details
  - heading "Sales overview" [level=1]
  - text: Candidate data · Approval pending
  - paragraph: Jan 2017–Sep 2026 · Yearly · All sectors
  - group "Filters":
    - text: Interval
    - group "Interval":
      - button "Yearly" [pressed]
      - button "Monthly"
  - button "Export CSV"
  - button "Filters"
  - region "Monthly overview":
    - group "Headline metrics": Net sales ₱818.0M Jan 2017–Sep 2026 Sales growth ▲ +8.8% vs Jan–Sep 2025 · 9 matched months Latest gross margin ≈52% September 2026 Sales records 117 of 117 months recorded · Jan 2017–Sep 2026
    - region "Yearly performance":
      - heading "Yearly performance" [level=2]
      - paragraph: Net sales · recorded months only · partial years are labelled; missing records are not zero
      - group "Measure":
        - button "Net sales" [pressed]
        - button "Gross profit"
        - button "Gross margin"
      - paragraph: Net sales, selected months (recorded)
      - img "Yearly line performance chart; exact values in the table below"
      - group "Exact values by month. Use the arrow keys to move between months.":
        - 'button "2017: ₱36.00M"'
        - 'button "2018: ₱46.80M"'
        - 'button "2019: ₱57.60M"'
        - 'button "2020: ₱68.40M"'
        - 'button "2021: ₱79.20M"'
        - 'button "2022: ₱90.00M"'
        - 'button "2023: ₱100.80M"'
        - 'button "2024: ₱111.60M"'
        - 'button "2025: ₱122.40M"'
        - 'button "2026 YTD: ₱105.21M"'
      - group: ▸ View yearly values
      - text: Hover, or focus a year and use the arrow keys, for its exact value. Missing records stay blank; real zeros sit on the zero line.
    - heading "Sales change by buyer sector" [level=2]
    - paragraph
    - paragraph: Candidate · Buyer mapping under review
    - status: Fixture source unavailable (503; /api/sales/diagnostics)
    - paragraph
    - group: ▸ View sector details
    - button "Sales outlook Estimates unavailable Forecast evidence · open for details":
      - strong: Sales outlook
      - text: Estimates unavailable
      - emphasis: Forecast evidence · open for details
    - region "Sales history":
      - heading "Sales history" [level=2]
      - region "Observed sales patterns and coverage":
        - region "Monthly averages and coverage":
          - heading "Monthly averages and coverage" [level=2]
          - region "Average net sales by month":
            - heading "Average net sales by month" [level=2]
            - paragraph: 117 recorded months · Estimates excluded
            - img "Average observed net sales by calendar month; values and sample counts in the table below"
            - group: ▸ Method and observed month counts
          - region "Sales record coverage by year":
            - heading "Sales record coverage by year" [level=2]
            - paragraph: 117 of 117 elapsed months recorded
            - img "Observed and unavailable months by year within the selected elapsed period; exact counts in the table below"
            - group: ▸ Coverage denominator and values
        - heading "Monthly sales calendar" [level=2]
        - paragraph: "Highest observed month: 2026-03 · ₱14,985,000"
        - table "Monthly net sales calendar. Colour bands show sales amounts, not performance targets.":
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
            - 'row "2017 2017-01: ₱3,525,000 observed net sales 2017-02: ₱3,909,327 observed net sales 2017-03: ₱4,050,000 observed net sales 2017-04: ₱3,909,327 observed net sales 2017-05: ₱3,525,000 observed net sales 2017-06: ₱3,000,000 observed net sales 2017-07: ₱2,475,000 observed net sales 2017-08: ₱2,090,673 observed net sales 2017-09: ₱1,950,000 observed net sales 2017-10: ₱2,090,673 observed net sales 2017-11: ₱2,475,000 observed net sales 2017-12: ₱3,000,000 observed net sales"':
              - rowheader "2017"
              - 'cell "2017-01: ₱3,525,000 observed net sales"':
                - 'button "2017-01: ₱3,525,000 observed net sales"'
              - 'cell "2017-02: ₱3,909,327 observed net sales"':
                - 'button "2017-02: ₱3,909,327 observed net sales"'
              - 'cell "2017-03: ₱4,050,000 observed net sales"':
                - 'button "2017-03: ₱4,050,000 observed net sales"'
              - 'cell "2017-04: ₱3,909,327 observed net sales"':
                - 'button "2017-04: ₱3,909,327 observed net sales"'
              - 'cell "2017-05: ₱3,525,000 observed net sales"':
                - 'button "2017-05: ₱3,525,000 observed net sales"'
              - 'cell "2017-06: ₱3,000,000 observed net sales"':
                - 'button "2017-06: ₱3,000,000 observed net sales"'
              - 'cell "2017-07: ₱2,475,000 observed net sales"':
                - 'button "2017-07: ₱2,475,000 observed net sales"'
              - 'cell "2017-08: ₱2,090,673 observed net sales"':
                - 'button "2017-08: ₱2,090,673 observed net sales"'
              - 'cell "2017-09: ₱1,950,000 observed net sales"':
                - 'button "2017-09: ₱1,950,000 observed net sales"'
              - 'cell "2017-10: ₱2,090,673 observed net sales"':
                - 'button "2017-10: ₱2,090,673 observed net sales"'
              - 'cell "2017-11: ₱2,475,000 observed net sales"':
                - 'button "2017-11: ₱2,475,000 observed net sales"'
              - 'cell "2017-12: ₱3,000,000 observed net sales"':
                - 'button "2017-12: ₱3,000,000 observed net sales"'
            - 'row "2018 2018-01: ₱4,582,500 observed net sales 2018-02: ₱5,082,125 observed net sales 2018-03: ₱5,265,000 observed net sales 2018-04: ₱5,082,125 observed net sales 2018-05: ₱4,582,500 observed net sales 2018-06: ₱3,900,000 observed net sales 2018-07: ₱3,217,500 observed net sales 2018-08: ₱2,717,875 observed net sales 2018-09: ₱2,535,000 observed net sales 2018-10: ₱2,717,875 observed net sales 2018-11: ₱3,217,500 observed net sales 2018-12: ₱3,900,000 observed net sales"':
              - rowheader "2018"
              - 'cell "2018-01: ₱4,582,500 observed net sales"':
                - 'button "2018-01: ₱4,582,500 observed net sales"'
              - 'cell "2018-02: ₱5,082,125 observed net sales"':
                - 'button "2018-02: ₱5,082,125 observed net sales"'
              - 'cell "2018-03: ₱5,265,000 observed net sales"':
                - 'button "2018-03: ₱5,265,000 observed net sales"'
              - 'cell "2018-04: ₱5,082,125 observed net sales"':
                - 'button "2018-04: ₱5,082,125 observed net sales"'
              - 'cell "2018-05: ₱4,582,500 observed net sales"':
                - 'button "2018-05: ₱4,582,500 observed net sales"'
              - 'cell "2018-06: ₱3,900,000 observed net sales"':
                - 'button "2018-06: ₱3,900,000 observed net sales"'
              - 'cell "2018-07: ₱3,217,500 observed net sales"':
                - 'button "2018-07: ₱3,217,500 observed net sales"'
              - 'cell "2018-08: ₱2,717,875 observed net sales"':
                - 'button "2018-08: ₱2,717,875 observed net sales"'
              - 'cell "2018-09: ₱2,535,000 observed net sales"':
                - 'button "2018-09: ₱2,535,000 observed net sales"'
              - 'cell "2018-10: ₱2,717,875 observed net sales"':
                - 'button "2018-10: ₱2,717,875 observed net sales"'
              - 'cell "2018-11: ₱3,217,500 observed net sales"':
                - 'button "2018-11: ₱3,217,500 observed net sales"'
              - 'cell "2018-12: ₱3,900,000 observed net sales"':
                - 'button "2018-12: ₱3,900,000 observed net sales"'
            - 'row "2019 2019-01: ₱5,640,000 observed net sales 2019-02: ₱6,254,923 observed net sales 2019-03: ₱6,480,000 observed net sales 2019-04: ₱6,254,923 observed net sales 2019-05: ₱5,640,000 observed net sales 2019-06: ₱4,800,000 observed net sales 2019-07: ₱3,960,000 observed net sales 2019-08: ₱3,345,077 observed net sales 2019-09: ₱3,120,000 observed net sales 2019-10: ₱3,345,077 observed net sales 2019-11: ₱3,960,000 observed net sales 2019-12: ₱4,800,000 observed net sales"':
              - rowheader "2019"
              - 'cell "2019-01: ₱5,640,000 observed net sales"':
                - 'button "2019-01: ₱5,640,000 observed net sales"'
              - 'cell "2019-02: ₱6,254,923 observed net sales"':
                - 'button "2019-02: ₱6,254,923 observed net sales"'
              - 'cell "2019-03: ₱6,480,000 observed net sales"':
                - 'button "2019-03: ₱6,480,000 observed net sales"'
              - 'cell "2019-04: ₱6,254,923 observed net sales"':
                - 'button "2019-04: ₱6,254,923 observed net sales"'
              - 'cell "2019-05: ₱5,640,000 observed net sales"':
                - 'button "2019-05: ₱5,640,000 observed net sales"'
              - 'cell "2019-06: ₱4,800,000 observed net sales"':
                - 'button "2019-06: ₱4,800,000 observed net sales"'
              - 'cell "2019-07: ₱3,960,000 observed net sales"':
                - 'button "2019-07: ₱3,960,000 observed net sales"'
              - 'cell "2019-08: ₱3,345,077 observed net sales"':
                - 'button "2019-08: ₱3,345,077 observed net sales"'
              - 'cell "2019-09: ₱3,120,000 observed net sales"':
                - 'button "2019-09: ₱3,120,000 observed net sales"'
              - 'cell "2019-10: ₱3,345,077 observed net sales"':
                - 'button "2019-10: ₱3,345,077 observed net sales"'
              - 'cell "2019-11: ₱3,960,000 observed net sales"':
                - 'button "2019-11: ₱3,960,000 observed net sales"'
              - 'cell "2019-12: ₱4,800,000 observed net sales"':
                - 'button "2019-12: ₱4,800,000 observed net sales"'
            - 'row "2020 2020-01: ₱6,697,500 observed net sales 2020-02: ₱7,427,721 observed net sales 2020-03: ₱7,695,000 observed net sales 2020-04: ₱7,427,721 observed net sales 2020-05: ₱6,697,500 observed net sales 2020-06: ₱5,700,000 observed net sales 2020-07: ₱4,702,500 observed net sales 2020-08: ₱3,972,279 observed net sales 2020-09: ₱3,705,000 observed net sales 2020-10: ₱3,972,279 observed net sales 2020-11: ₱4,702,500 observed net sales 2020-12: ₱5,700,000 observed net sales"':
              - rowheader "2020"
              - 'cell "2020-01: ₱6,697,500 observed net sales"':
                - 'button "2020-01: ₱6,697,500 observed net sales"'
              - 'cell "2020-02: ₱7,427,721 observed net sales"':
                - 'button "2020-02: ₱7,427,721 observed net sales"'
              - 'cell "2020-03: ₱7,695,000 observed net sales"':
                - 'button "2020-03: ₱7,695,000 observed net sales"'
              - 'cell "2020-04: ₱7,427,721 observed net sales"':
                - 'button "2020-04: ₱7,427,721 observed net sales"'
              - 'cell "2020-05: ₱6,697,500 observed net sales"':
                - 'button "2020-05: ₱6,697,500 observed net sales"'
              - 'cell "2020-06: ₱5,700,000 observed net sales"':
                - 'button "2020-06: ₱5,700,000 observed net sales"'
              - 'cell "2020-07: ₱4,702,500 observed net sales"':
                - 'button "2020-07: ₱4,702,500 observed net sales"'
              - 'cell "2020-08: ₱3,972,279 observed net sales"':
                - 'button "2020-08: ₱3,972,279 observed net sales"'
              - 'cell "2020-09: ₱3,705,000 observed net sales"':
                - 'button "2020-09: ₱3,705,000 observed net sales"'
              - 'cell "2020-10: ₱3,972,279 observed net sales"':
                - 'button "2020-10: ₱3,972,279 observed net sales"'
              - 'cell "2020-11: ₱4,702,500 observed net sales"':
                - 'button "2020-11: ₱4,702,500 observed net sales"'
              - 'cell "2020-12: ₱5,700,000 observed net sales"':
                - 'button "2020-12: ₱5,700,000 observed net sales"'
            - 'row "2021 2021-01: ₱7,755,000 observed net sales 2021-02: ₱8,600,519 observed net sales 2021-03: ₱8,910,000 observed net sales 2021-04: ₱8,600,519 observed net sales 2021-05: ₱7,755,000 observed net sales 2021-06: ₱6,600,000 observed net sales 2021-07: ₱5,445,000 observed net sales 2021-08: ₱4,599,481 observed net sales 2021-09: ₱4,290,000 observed net sales 2021-10: ₱4,599,481 observed net sales 2021-11: ₱5,445,000 observed net sales 2021-12: ₱6,600,000 observed net sales"':
              - rowheader "2021"
              - 'cell "2021-01: ₱7,755,000 observed net sales"':
                - 'button "2021-01: ₱7,755,000 observed net sales"'
              - 'cell "2021-02: ₱8,600,519 observed net sales"':
                - 'button "2021-02: ₱8,600,519 observed net sales"'
              - 'cell "2021-03: ₱8,910,000 observed net sales"':
                - 'button "2021-03: ₱8,910,000 observed net sales"'
              - 'cell "2021-04: ₱8,600,519 observed net sales"':
                - 'button "2021-04: ₱8,600,519 observed net sales"'
              - 'cell "2021-05: ₱7,755,000 observed net sales"':
                - 'button "2021-05: ₱7,755,000 observed net sales"'
              - 'cell "2021-06: ₱6,600,000 observed net sales"':
                - 'button "2021-06: ₱6,600,000 observed net sales"'
              - 'cell "2021-07: ₱5,445,000 observed net sales"':
                - 'button "2021-07: ₱5,445,000 observed net sales"'
              - 'cell "2021-08: ₱4,599,481 observed net sales"':
                - 'button "2021-08: ₱4,599,481 observed net sales"'
              - 'cell "2021-09: ₱4,290,000 observed net sales"':
                - 'button "2021-09: ₱4,290,000 observed net sales"'
              - 'cell "2021-10: ₱4,599,481 observed net sales"':
                - 'button "2021-10: ₱4,599,481 observed net sales"'
              - 'cell "2021-11: ₱5,445,000 observed net sales"':
                - 'button "2021-11: ₱5,445,000 observed net sales"'
              - 'cell "2021-12: ₱6,600,000 observed net sales"':
                - 'button "2021-12: ₱6,600,000 observed net sales"'
            - 'row "2022 2022-01: ₱8,812,500 observed net sales 2022-02: ₱9,773,317 observed net sales 2022-03: ₱10,125,000 observed net sales 2022-04: ₱9,773,317 observed net sales 2022-05: ₱8,812,500 observed net sales 2022-06: ₱7,500,000 observed net sales 2022-07: ₱6,187,500 observed net sales 2022-08: ₱5,226,683 observed net sales 2022-09: ₱4,875,000 observed net sales 2022-10: ₱5,226,683 observed net sales 2022-11: ₱6,187,500 observed net sales 2022-12: ₱7,500,000 observed net sales"':
              - rowheader "2022"
              - 'cell "2022-01: ₱8,812,500 observed net sales"':
                - 'button "2022-01: ₱8,812,500 observed net sales"'
              - 'cell "2022-02: ₱9,773,317 observed net sales"':
                - 'button "2022-02: ₱9,773,317 observed net sales"'
              - 'cell "2022-03: ₱10,125,000 observed net sales"':
                - 'button "2022-03: ₱10,125,000 observed net sales"'
              - 'cell "2022-04: ₱9,773,317 observed net sales"':
                - 'button "2022-04: ₱9,773,317 observed net sales"'
              - 'cell "2022-05: ₱8,812,500 observed net sales"':
                - 'button "2022-05: ₱8,812,500 observed net sales"'
              - 'cell "2022-06: ₱7,500,000 observed net sales"':
                - 'button "2022-06: ₱7,500,000 observed net sales"'
              - 'cell "2022-07: ₱6,187,500 observed net sales"':
                - 'button "2022-07: ₱6,187,500 observed net sales"'
              - 'cell "2022-08: ₱5,226,683 observed net sales"':
                - 'button "2022-08: ₱5,226,683 observed net sales"'
              - 'cell "2022-09: ₱4,875,000 observed net sales"':
                - 'button "2022-09: ₱4,875,000 observed net sales"'
              - 'cell "2022-10: ₱5,226,683 observed net sales"':
                - 'button "2022-10: ₱5,226,683 observed net sales"'
              - 'cell "2022-11: ₱6,187,500 observed net sales"':
                - 'button "2022-11: ₱6,187,500 observed net sales"'
              - 'cell "2022-12: ₱7,500,000 observed net sales"':
                - 'button "2022-12: ₱7,500,000 observed net sales"'
            - 'row "2023 2023-01: ₱9,870,000 observed net sales 2023-02: ₱10,946,115 observed net sales 2023-03: ₱11,340,000 observed net sales 2023-04: ₱10,946,115 observed net sales 2023-05: ₱9,870,000 observed net sales 2023-06: ₱8,400,000 observed net sales 2023-07: ₱6,930,000 observed net sales 2023-08: ₱5,853,885 observed net sales 2023-09: ₱5,460,000 observed net sales 2023-10: ₱5,853,885 observed net sales 2023-11: ₱6,930,000 observed net sales 2023-12: ₱8,400,000 observed net sales"':
              - rowheader "2023"
              - 'cell "2023-01: ₱9,870,000 observed net sales"':
                - 'button "2023-01: ₱9,870,000 observed net sales"'
              - 'cell "2023-02: ₱10,946,115 observed net sales"':
                - 'button "2023-02: ₱10,946,115 observed net sales"'
              - 'cell "2023-03: ₱11,340,000 observed net sales"':
                - 'button "2023-03: ₱11,340,000 observed net sales"'
              - 'cell "2023-04: ₱10,946,115 observed net sales"':
                - 'button "2023-04: ₱10,946,115 observed net sales"'
              - 'cell "2023-05: ₱9,870,000 observed net sales"':
                - 'button "2023-05: ₱9,870,000 observed net sales"'
              - 'cell "2023-06: ₱8,400,000 observed net sales"':
                - 'button "2023-06: ₱8,400,000 observed net sales"'
              - 'cell "2023-07: ₱6,930,000 observed net sales"':
                - 'button "2023-07: ₱6,930,000 observed net sales"'
              - 'cell "2023-08: ₱5,853,885 observed net sales"':
                - 'button "2023-08: ₱5,853,885 observed net sales"'
              - 'cell "2023-09: ₱5,460,000 observed net sales"':
                - 'button "2023-09: ₱5,460,000 observed net sales"'
              - 'cell "2023-10: ₱5,853,885 observed net sales"':
                - 'button "2023-10: ₱5,853,885 observed net sales"'
              - 'cell "2023-11: ₱6,930,000 observed net sales"':
                - 'button "2023-11: ₱6,930,000 observed net sales"'
              - 'cell "2023-12: ₱8,400,000 observed net sales"':
                - 'button "2023-12: ₱8,400,000 observed net sales"'
            - 'row "2024 2024-01: ₱10,927,500 observed net sales 2024-02: ₱12,118,913 observed net sales 2024-03: ₱12,555,000 observed net sales 2024-04: ₱12,118,913 observed net sales 2024-05: ₱10,927,500 observed net sales 2024-06: ₱9,300,000 observed net sales 2024-07: ₱7,672,500 observed net sales 2024-08: ₱6,481,087 observed net sales 2024-09: ₱6,045,000 observed net sales 2024-10: ₱6,481,087 observed net sales 2024-11: ₱7,672,500 observed net sales 2024-12: ₱9,300,000 observed net sales"':
              - rowheader "2024"
              - 'cell "2024-01: ₱10,927,500 observed net sales"':
                - 'button "2024-01: ₱10,927,500 observed net sales"'
              - 'cell "2024-02: ₱12,118,913 observed net sales"':
                - 'button "2024-02: ₱12,118,913 observed net sales"'
              - 'cell "2024-03: ₱12,555,000 observed net sales"':
                - 'button "2024-03: ₱12,555,000 observed net sales"'
              - 'cell "2024-04: ₱12,118,913 observed net sales"':
                - 'button "2024-04: ₱12,118,913 observed net sales"'
              - 'cell "2024-05: ₱10,927,500 observed net sales"':
                - 'button "2024-05: ₱10,927,500 observed net sales"'
              - 'cell "2024-06: ₱9,300,000 observed net sales"':
                - 'button "2024-06: ₱9,300,000 observed net sales"'
              - 'cell "2024-07: ₱7,672,500 observed net sales"':
                - 'button "2024-07: ₱7,672,500 observed net sales"'
              - 'cell "2024-08: ₱6,481,087 observed net sales"':
                - 'button "2024-08: ₱6,481,087 observed net sales"'
              - 'cell "2024-09: ₱6,045,000 observed net sales"':
                - 'button "2024-09: ₱6,045,000 observed net sales"'
              - 'cell "2024-10: ₱6,481,087 observed net sales"':
                - 'button "2024-10: ₱6,481,087 observed net sales"'
              - 'cell "2024-11: ₱7,672,500 observed net sales"':
                - 'button "2024-11: ₱7,672,500 observed net sales"'
              - 'cell "2024-12: ₱9,300,000 observed net sales"':
                - 'button "2024-12: ₱9,300,000 observed net sales"'
            - 'row "2025 2025-01: ₱11,985,000 observed net sales 2025-02: ₱13,291,711 observed net sales 2025-03: ₱13,770,000 observed net sales 2025-04: ₱13,291,711 observed net sales 2025-05: ₱11,985,000 observed net sales 2025-06: ₱10,200,000 observed net sales 2025-07: ₱8,415,000 observed net sales 2025-08: ₱7,108,289 observed net sales 2025-09: ₱6,630,000 observed net sales 2025-10: ₱7,108,289 observed net sales 2025-11: ₱8,415,000 observed net sales 2025-12: ₱10,200,000 observed net sales"':
              - rowheader "2025"
              - 'cell "2025-01: ₱11,985,000 observed net sales"':
                - 'button "2025-01: ₱11,985,000 observed net sales"'
              - 'cell "2025-02: ₱13,291,711 observed net sales"':
                - 'button "2025-02: ₱13,291,711 observed net sales"'
              - 'cell "2025-03: ₱13,770,000 observed net sales"':
                - 'button "2025-03: ₱13,770,000 observed net sales"'
              - 'cell "2025-04: ₱13,291,711 observed net sales"':
                - 'button "2025-04: ₱13,291,711 observed net sales"'
              - 'cell "2025-05: ₱11,985,000 observed net sales"':
                - 'button "2025-05: ₱11,985,000 observed net sales"'
              - 'cell "2025-06: ₱10,200,000 observed net sales"':
                - 'button "2025-06: ₱10,200,000 observed net sales"'
              - 'cell "2025-07: ₱8,415,000 observed net sales"':
                - 'button "2025-07: ₱8,415,000 observed net sales"'
              - 'cell "2025-08: ₱7,108,289 observed net sales"':
                - 'button "2025-08: ₱7,108,289 observed net sales"'
              - 'cell "2025-09: ₱6,630,000 observed net sales"':
                - 'button "2025-09: ₱6,630,000 observed net sales"'
              - 'cell "2025-10: ₱7,108,289 observed net sales"':
                - 'button "2025-10: ₱7,108,289 observed net sales"'
              - 'cell "2025-11: ₱8,415,000 observed net sales"':
                - 'button "2025-11: ₱8,415,000 observed net sales"'
              - 'cell "2025-12: ₱10,200,000 observed net sales"':
                - 'button "2025-12: ₱10,200,000 observed net sales"'
            - 'row "2026 YTD 2026-01: ₱13,042,500 observed net sales 2026-02: ₱14,464,509 observed net sales 2026-03: ₱14,985,000 observed net sales 2026-04: ₱14,464,509 observed net sales 2026-05: ₱13,042,500 observed net sales 2026-06: ₱11,100,000 observed net sales 2026-07: ₱9,157,500 observed net sales 2026-08: ₱7,735,491 observed net sales 2026-09: ₱7,215,000 observed net sales 2026-10: Outside the selected period 2026-11: Outside the selected period 2026-12: Outside the selected period"':
              - rowheader "2026 YTD"
              - 'cell "2026-01: ₱13,042,500 observed net sales"':
                - 'button "2026-01: ₱13,042,500 observed net sales"'
              - 'cell "2026-02: ₱14,464,509 observed net sales"':
                - 'button "2026-02: ₱14,464,509 observed net sales"'
              - 'cell "2026-03: ₱14,985,000 observed net sales"':
                - 'button "2026-03: ₱14,985,000 observed net sales"'
              - 'cell "2026-04: ₱14,464,509 observed net sales"':
                - 'button "2026-04: ₱14,464,509 observed net sales"'
              - 'cell "2026-05: ₱13,042,500 observed net sales"':
                - 'button "2026-05: ₱13,042,500 observed net sales"'
              - 'cell "2026-06: ₱11,100,000 observed net sales"':
                - 'button "2026-06: ₱11,100,000 observed net sales"'
              - 'cell "2026-07: ₱9,157,500 observed net sales"':
                - 'button "2026-07: ₱9,157,500 observed net sales"'
              - 'cell "2026-08: ₱7,735,491 observed net sales"':
                - 'button "2026-08: ₱7,735,491 observed net sales"'
              - 'cell "2026-09: ₱7,215,000 observed net sales"':
                - 'button "2026-09: ₱7,215,000 observed net sales"'
              - 'cell "2026-10: Outside the selected period"':
                - 'button "2026-10: Outside the selected period"'
              - 'cell "2026-11: Outside the selected period"':
                - 'button "2026-11: Outside the selected period"'
              - 'cell "2026-12: Outside the selected period"':
                - 'button "2026-12: Outside the selected period"'
        - paragraph: Hover or focus a month to see its exact value or status.
        - paragraph: Low >₱0 and <₱5M Mid ₱5M–<₱10M High ≥₱10M 0 Zero − Negative – Missing Outside period
        - paragraph: Colour bands show sales amounts, not performance targets. Missing months have no recorded value.
        - group: ▸ How to read this calendar
  - region "Planning brief":
    - heading "Planning brief" [level=2]
    - paragraph: A quick review of seasonal patterns, possible extra stock and cash readiness. Use it to decide what to check before ordering.
    - paragraph: Prepared November 24, 2026 · Independent of Overview filters
    - button "Print or save as PDF"
    - region "Season watch":
      - heading "Season watch" [level=3]
      - paragraph: Unavailable right now; no substitute values shown.
    - region "Extra-stock scenario":
      - heading "Extra-stock scenario" [level=3]
      - paragraph: Unavailable right now; no substitute values shown.
    - region "Government order range":
      - heading "Government order range" [level=3]
      - paragraph: Unavailable right now; no substitute values shown.
    - region "Candidate stock target":
      - heading "Candidate stock target" [level=3]
      - paragraph: Unavailable right now; no substitute values shown.
    - group: Details and simple example
    - paragraph: For planning review only · Amounts show sales value, not a purchase budget.
```

# Test source

```ts
  125 |   await expect.poll(() => [...briefRequests].sort()).toEqual([
  126 |     '/api/sales/prescriptive-policy?lead_days=14', '/api/sales/readiness', '/api/sales/surge-preparedness',
  127 |   ])
  128 |   await expect(page.locator('body')).not.toHaveAttribute('data-print-requested')
  129 |   await page.evaluate(() => {
  130 |     window.print = () => { document.body.setAttribute('data-print-requested', '') }
  131 |   })
  132 |   const printButton = m.getByRole('button', { name: 'Print or save as PDF' })
  133 |   await expect(printButton).toBeEnabled()
  134 |   await printButton.click()
  135 |   await expect(page.locator('body')).toHaveAttribute('data-print-requested', '')
  136 |   await page.emulateMedia({ media: 'print' })
  137 |   await expect(kpis).toHaveCSS('visibility', 'hidden')
  138 |   await expect(m).toBeVisible()
  139 |   await expect(m.locator('#mgmtSummaryPrint')).toBeHidden()
  140 |   await expect(m.locator('.ms-print-source')).toBeVisible()
  141 |   await expect(m.locator('.ms-print-source')).toContainText('Disease and weather inform preparation')
  142 |   await expect(page.locator('.sidebar, nav').first()).toHaveCSS('visibility', 'hidden')
  143 |   await expect(page.locator('.analytics-output-hub--overview')).toHaveCSS('visibility', 'hidden')
  144 |   await page.emulateMedia({ media: 'screen' })
  145 |   await details.locator('> summary').press('Enter')
  146 |   await expect(m.locator('#mgmtSummaryReadinessDetails')).toContainText('December 2025 · ₱5.00M recorded')
  147 |   await expect(m.locator('#mgmtSummaryReadinessDetails')).toContainText('12-month error · 9.1% vs 31.2% for six-month average')
  148 |   await expect(m.getByRole('heading', {name:'Example only',exact:true})).toBeVisible()
  149 |   await expect(m.locator('.ms-example')).toContainText('₱100,000 historical monthly sales base')
  150 |   await expect(m.locator('.ms-example')).toContainText('₱40,000 extra at sales value')
  151 |   await expect(m.getByRole('region', {name:'Exact extra-stock scenario values'})).toBeVisible()
  152 |   await expect(m.locator('#mgmtSummaryScenarioDetails tbody tr').first()).toHaveText('Antibacterials₱500,000.00₱200,000.00')
  153 |   await details.locator('> summary').press('Space')
  154 |   expect(briefRequests).toHaveLength(3)
  155 |   await page.setViewportSize({ width: 390, height: 844 })
  156 |   await fits(page)
  157 |   const [extraM, govM] = [await box('#mgmtSummaryMonth'), await box('#mgmtSummaryTender')]
  158 |   expect(govM.y).toBeGreaterThan(extraM.y + extraM.height - 1)
  159 |   await m.screenshot({ path: info.outputPath('planning-brief-mobile.png') })
  160 | })
  161 | 
  162 | test('planning brief retains stock levels when other sources are unavailable', async ({ page }) => {
  163 |   await mountDashboardHarness(page, { '/api/sales/prescriptive-policy': policy })
  164 |   const stock = page.locator('#mgmtSummaryStock')
  165 |   await expect(stock).toContainText('₱5.00M')
  166 |   await expect(stock).toContainText('3 product families · Assumed 14-day lead time')
  167 |   await expect(stock).toContainText('At sales value · December 2025')
  168 |   await page.locator('#mgmtSummaryDetails > summary').press('Enter')
  169 |   await expect(page.locator('#mgmtSummaryStockDetails')).toContainText('FAMILY A, FAMILY B, FAMILY C')
  170 |   await expect(page.locator('#mgmtSummaryStockDetails')).toContainText('Candidate for planning review')
  171 |   await expect(page.locator('#mgmtSummarySeason')).toContainText('Unavailable')
  172 |   await expect(page.locator('#mgmtSummaryMonth')).toContainText('Unavailable')
  173 |   await expect(page.locator('#mgmtSummaryTender')).toContainText('Unavailable')
  174 | })
  175 | 
  176 | for (const width of [320, 390, 580, 1024, 1440]) test(`planning brief matches the Overview rhythm and fits at ${width}px`, async ({page}, info) => {
  177 |   await page.setViewportSize({width,height:1000})
  178 |   await page.clock.setFixedTime(new Date('2026-09-10T12:00:00+08:00'))
  179 |   await mountDashboardHarness(page, {'/api/sales/surge-preparedness':surge,'/api/sales/readiness':readiness,'/api/sales/prescriptive-policy':policy})
  180 |   const brief=page.locator('#mgmtSummary')
  181 |   await expect(brief.locator('#mgmtSummaryGrid')).toBeVisible()
  182 |   await expect(brief.locator('#mgmtSummaryMonth .ms-big')).toHaveText('₱200K')
  183 |   await expect(brief.locator('#mgmtSummaryStock .ms-big')).toHaveText('₱5.00M')
  184 |   await expect(brief.locator('.ms-banner')).toHaveCSS('background-color','rgb(255, 255, 255)')
  185 |   await expect(brief.locator('#mgmtSummaryTitle')).toHaveCSS('font-size','17px')
  186 |   await expect(brief).toHaveCSS('padding',width<=600?'16px':'20px')
  187 |   await expect(brief.locator('#mgmtSummaryDetails')).not.toHaveAttribute('open','')
  188 |   const a=await brief.boundingBox(),b=await page.locator('#overviewCalendarCard').boundingBox()
  189 |   expect(Math.abs(a!.x-b!.x)).toBeLessThanOrEqual(1)
  190 |   expect(Math.abs(a!.width-b!.width)).toBeLessThanOrEqual(1)
  191 |   await fits(page)
  192 |   // Keep the fixed global navigation out of this isolated component preview.
  193 |   await brief.screenshot({path:info.outputPath(`planning-brief-${width}.png`),style:'.topbar{visibility:hidden!important}'})
  194 | })
  195 | 
  196 | test('planning brief keeps a missing scenario value unavailable and real zero visible', async ({page}) => {
  197 |   await page.clock.setFixedTime(new Date('2026-09-10T12:00:00+08:00'))
  198 |   const partial={...surge,scenarios:[{...surge.scenarios[0],extra_stock_php:{'40':null}},
  199 |     {...surge.scenarios[0],category:'RESPIRATORY',mean_routine_php:100000,extra_stock_php:{'40':40000}}]}
  200 |   await mountDashboardHarness(page,{'/api/sales/surge-preparedness':partial})
  201 |   await expect(page.locator('#mgmtSummaryMonth .ms-big')).toHaveText('Unavailable')
  202 |   await expect(page.locator('#mgmtSummaryMonth .ms-amt')).toHaveText(['+₱40,000','Unavailable'])
  203 |   await expect(page.locator('#mgmtSummaryMonth')).toContainText('Some category values are missing')
  204 |   await page.locator('#mgmtSummaryDetails > summary').press('Enter')
  205 |   await expect(page.locator('#mgmtSummaryScenarioDetails tbody')).toContainText('Unavailable')
  206 | 
  207 |   await mountDashboardHarness(page,{'/api/sales/surge-preparedness':{...surge,scenarios:[{...surge.scenarios[0],extra_stock_php:{'40':0}}]}})
  208 |   await expect(page.locator('#mgmtSummaryMonth .ms-big')).toHaveText('₱0')
  209 |   await expect(page.locator('#mgmtSummaryMonth .ms-amt')).toHaveText('+₱0')
  210 | })
  211 | 
  212 | test('planning brief explains its purpose when all analytical sections are unavailable', async ({page}) => {
  213 |   await mountDashboardHarness(page)
  214 |   for(const id of ['Season','Month','Tender','Stock'])await expect(page.locator('#mgmtSummary'+id)).toContainText('Unavailable')
  215 |   await expect(page.locator('#mgmtSummary .ms-big,#mgmtSummary .ms-mid')).toHaveCount(0)
  216 |   await expect(page.locator('#mgmtSummaryPurpose')).toContainText('what to check before ordering')
  217 |   await page.locator('#mgmtSummaryDetails > summary').press('Enter')
  218 |   await expect(page.getByRole('heading',{name:'Example only',exact:true})).toBeVisible()
  219 |   await expect(page.locator('#mgmtSummary .ms-example')).toContainText('not your stock recommendation or purchase budget')
  220 | })
  221 | 
  222 | test('recorded sales summary sits below the brief with help and no drop-downs', async ({ page }, info) => {
  223 |   await mountDashboardHarness(page)
  224 |   const hub = page.locator('.analytics-output-hub--overview')
> 225 |   await expect(hub.getByRole('heading', { name: 'Recorded sales summary' })).toBeVisible()
      |                                                                              ^ Error: expect(locator).toBeVisible() failed
  226 |   const brief = await page.locator('#mgmtSummary').boundingBox()
  227 |   expect((await hub.boundingBox())!.y).toBeGreaterThan(brief!.y)
  228 |   const sales = hub.locator('[data-analytics-readout="Sales so far"]')
  229 |   await expect(sales.locator('.analytics-output-hub__headline')).toHaveText(/^₱[\d,]+/)
  230 |   await expect(sales.locator('.analytics-output-hub__note')).toHaveText(/^\d+ of \d+ months recorded$/)
  231 |   const change = hub.locator('[data-analytics-readout="Largest month-to-month change"]')
  232 |   await expect(change.locator('.analytics-output-hub__headline')).toHaveText(/^[+-]?₱[\d,]+/)
  233 |   await expect(change.locator('.analytics-output-hub__note')).toHaveText(/^[A-Z][a-z]{2} .*to [A-Z][a-z]{2} \d{4}$/)
  234 |   await expect(hub.locator('.analytics-output-hub__footnote')).toHaveText('Months without records are unknown. Peso figures show sales value.')
  235 |   await expect(hub.locator('.analytics-output-hub__menu')).toBeHidden()
  236 |   const overview = page.locator('#page-overview')
  237 |   await expect(overview.locator('#overviewTrendMeasureSelect')).toBeHidden()
  238 |   await expect(overview.locator('.overview-analytics-toggle:visible')).toHaveCount(0)
  239 |   // The long KPI, chart and publication notes are hidden.
  240 |   for (const sel of ['#overviewComparisonMonths', '#overviewPublicationStrip details', '#overviewTrendComparison details', '[data-overview-trend-notes]']) {
  241 |     await expect(overview.locator(sel + ':visible')).toHaveCount(0)
  242 |   }
  243 |   await expect(overview.locator('#overviewSelectedTrendValues')).toBeHidden()
  244 |   const help = hub.locator('.analytics-output-hub__help')
  245 |   await help.locator('summary').click()
  246 |   await expect(help.getByRole('heading', { name: 'Key terms' })).toBeVisible()
  247 |   await hub.screenshot({ path: info.outputPath('recorded-sales-desktop.png') })
  248 |   await page.setViewportSize({ width: 390, height: 844 }); await fits(page)
  249 |   await hub.screenshot({ path: info.outputPath('recorded-sales-mobile.png') })
  250 | })
  251 | 
```