# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: sales-monthly-trend.spec.ts >> period changes, yearly return, tab resizing and empty-source recovery retain the correct chart
- Location: e2e\sales-monthly-trend.spec.ts:92:1

# Error details

```
Error: page.evaluate: TypeError: Cannot read properties of undefined (reading 'title')
    at eval (eval at evaluate (:311:30), <anonymous>:14:27)
    at UtilityScript.evaluate (<anonymous>:313:16)
    at UtilityScript.<anonymous> (<anonymous>:1:44)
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
          - generic [ref=e79]: Fixture
          - generic [ref=e80]: fixture@example.test
      - generic [ref=e83]:
        - button "Open help" [ref=e84] [cursor=pointer]:
          - generic [ref=e88]: Help
        - button "Sign out" [ref=e89] [cursor=pointer]
  - main [ref=e94]:
    - generic [ref=e96]:
      - button "Collapse navigation" [expanded] [ref=e97] [cursor=pointer]
      - generic [ref=e99]:
        - heading "Sales Diagnostics" [level=1] [ref=e100]
        - generic [ref=e101]: Revenue, growth, and margin trends
    - generic [ref=e102]:
      - 'generic "Approval pending: the required reviewer has not recorded acceptance; technical checks do not grant approval." [ref=e103]': Candidate data · 2017–2026 · Approval pending
      - group [ref=e104]:
        - generic "Source details" [ref=e105]
    - generic [ref=e106]:
      - generic [ref=e107]:
        - generic [ref=e108]:
          - heading "Sales performance" [level=2] [ref=e109]
          - paragraph [ref=e110]: 1 Apr 2026 – 30 Sep 2026
        - generic [ref=e111]:
          - paragraph [ref=e112]: Approval pending
          - button "Filters" [ref=e113] [cursor=pointer]
          - region [ref=e118]:
            - generic [ref=e119]:
              - generic [ref=e120]:
                - paragraph [ref=e121]: Sales and profit
                - heading "When did sales go up or down?" [level=2] [ref=e122]
              - group [ref=e124]:
                - generic "Exports" [ref=e125] [cursor=pointer]
      - text: ▸ ▸ ▸ ▸ ▸ ▸ ▸ ▸
      - generic [ref=e126]:
        - generic [ref=e127]:
          - generic [ref=e128]:
            - generic [ref=e129]: Net Sales Revenue
            - generic [ref=e130]: ₱40,000,000
            - generic [ref=e131]: "Selected period: Last 6 Months · 2026–2026 · selected dates · Yearly"
          - generic [ref=e132]:
            - generic [ref=e133]: Gross Profit
            - generic [ref=e134]: ₱20,000,000
            - generic [ref=e135]: Before operating expenses
            - paragraph [ref=e136]: ₱40,000,000 margin-eligible net sales · 100.00% of recorded net sales
          - generic [ref=e137]:
            - generic [ref=e138]: Gross Margin %
            - generic [ref=e139]: 50.00%
            - generic [ref=e140]: Gross profit ÷ revenue from the same margin-eligible records
        - generic [ref=e141]:
          - tablist "Sales analytical outputs" [ref=e142]:
            - tab "Sales trend" [active] [selected] [ref=e143] [cursor=pointer]
            - tab "Growth & margin" [ref=e144] [cursor=pointer]
            - tab "Seasonality" [ref=e145] [cursor=pointer]
            - tab "Disease & weather" [ref=e146] [cursor=pointer]
            - tab "Investigate changes" [ref=e147] [cursor=pointer]
            - tab "Territory baseline" [ref=e148] [cursor=pointer]
          - tabpanel "Sales trend" [ref=e149]:
            - generic [ref=e150]:
              - generic [ref=e151]:
                - generic [ref=e152]:
                  - generic [ref=e153]:
                    - generic [ref=e154]: Yearly Net Sales
                    - generic [ref=e155]: Last 6 Months · 2026–2026 · selected dates · Yearly · Values in pesos; blank periods are unavailable.
                  - generic [ref=e156]:
                    - text: Show
                    - combobox "Show" [ref=e157] [cursor=pointer]:
                      - option "Net sales" [selected]
                      - option "Gross profit"
                      - option "Sales + profit"
                - paragraph [ref=e158]: At least two recorded points are needed to describe the direction of sales.
                - img "Line chart showing detailed monthly net sales revenue and gross profit movement." [ref=e160]
                - group [ref=e161]:
                  - generic "Details" [ref=e162] [cursor=pointer]
              - complementary [ref=e163]:
                - heading "Compare the same periods" [level=3] [ref=e164]
                - paragraph [ref=e165]: +₱17,000,000.00
                - paragraph [ref=e166]: 2026 · selected dates · 5/12 months matched vs 2025. Uses the same recorded periods.
                - button "Explore growth & margin" [ref=e167] [cursor=pointer]
            - generic [ref=e168]:
              - generic [ref=e170]:
                - heading "Monthly sales change" [level=2] [ref=e171]
                - paragraph [ref=e172]: 4 adjacent observed month pairs. Blue = increase; red = decrease.
              - paragraph [ref=e173]: "Largest monthly change: ₱13,000,000.00 in Sep 26."
              - img "Net sales change between adjacent observed full calendar months" [ref=e175]
              - group [ref=e176]:
                - generic "Details" [ref=e177] [cursor=pointer]
        - generic [ref=e178]:
          - group [ref=e179]:
            - generic "How these metrics are calculated" [ref=e180] [cursor=pointer]
          - group [ref=e181]:
            - generic "About this sales view" [ref=e182] [cursor=pointer]
          - group [ref=e183]:
            - 'generic "Observed Derived Profit basis: Gross profit excludes operating costs. Sales changes show where to investigate. Help" [ref=e184] [cursor=pointer]':
              - generic [ref=e185]:
                - generic [ref=e186]: Observed
                - generic [ref=e187]: Derived
              - generic [ref=e188]:
                - strong [ref=e189]: "Profit basis:"
                - text: Gross profit excludes operating costs. Sales changes show where to investigate.
              - generic [ref=e190]: Help
        - group [ref=e191]:
          - generic "Sales and order breakdowns" [ref=e192] [cursor=pointer]
```