---
date: 2026-11-29
timestamp: 2026-11-29T19:13:30+08:00
timezone: Asia/Manila
workstreams:
  - Graphs
status: recorded
---

# Turn Record — Fix Duplicate `#salesGrowthHeader` / `Filters` Button Leak

- **Request summary:** User reported a duplicate `Filters` button appearing above/with the `COMPARISON SCOPE` bar.
- **Affected workstream(s):** Graphs / Dashboard UI.
- **Outcome:** Work changed; verification performed.
- **Changed source/artifact paths:**
  - `frontend/app/overrides.css` — Split `#salesGrowthHeader.dashboard-scope-toolbar` out of the `.analytics-output-hub.dashboard-page-toolbar { display: flex !important; }` selector and scoped its surface styling to `.medshield-root .content[data-sales-header="active"] > #salesGrowthHeader.dashboard-scope-toolbar` without overriding `display: none !important`.
- **Checks performed and limits:**
  - `npx playwright test e2e/sales-growth-layout.spec.ts e2e/product-page-layout.spec.ts`: 15/21 passed, including `leaving Growth restores the page` (verifying `#salesGrowthHeader` hides when navigating away from Sales Analysis); the 6 failures are pre-existing assertions from earlier UI standardization (e.g., `#salesGrowthExports` outlined button color and `#productScopeText` wording).
- **Next action and owner:** Adrian refreshes the browser to confirm no duplicate `Filters` button appears on Overview, Product Sales, or any other page.
