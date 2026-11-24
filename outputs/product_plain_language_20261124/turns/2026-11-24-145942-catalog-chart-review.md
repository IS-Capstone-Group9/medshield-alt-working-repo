# Turn record — 24 November 2026, Asia/Manila

Summary status: recorded

- Request: assess whether a chart is appropriate for the Product catalog card shown in the screenshot. Workstream: Graphs/dashboard. Owner: Frontend Engineer; no delegation.
- Outcome: recommendation only; no application/source change. One horizontal bar chart of the four sales-activity groups would help compare product-name counts. Keep the total as a KPI and mapping coverage separate. Do not chart total, new, inactive and mapped figures together as a pie: mapping is a different dimension.
- Evidence: `catalog-area-panel.ts` exposes `summary.by_activity` and `summary.by_mapping`; `descriptiveCatalog.ts` counts each source label once by its activity/mapping; the canonical SQL CASE assigns first-recorded-2026, recorded-before-and-in-2026, last-recorded-2025, or earlier-recorded activity. All four activity counts are already available through the existing route.
- Plain labels proposed: Sold before and during 2026; First recorded in 2026; Last recorded in 2025; Last recorded in 2024 or earlier. Use exact counts, a Product names axis and the available-record period. First recorded does not prove a product launch; missing recent sales does not prove discontinuation. Grouped/64%-of-sales remains separate mapping coverage.
- Checks/limits: read-only source/API/SQL inspection; no numerical/model change or fresh warehouse/browser test. No chart built in this assessment. Existing browser-verification limitation remains open. Local memory pointer absent; repository fallback record used.
- Next action/owner: Frontend Engineering can implement the single activity-count chart using the reconciled existing summary, with an exact-value table and explicit missing-source state.
