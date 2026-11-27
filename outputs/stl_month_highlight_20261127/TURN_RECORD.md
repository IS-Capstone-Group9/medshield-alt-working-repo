# Selected STL month highlight — 27 November 2026

Summary status: recorded. Date context: Asia/Manila.

Request/outcome: selecting July 2023 should highlight that month in the chart. Implemented a persistent amber month band, dashed guide, month label and outlined source-value points in all three STL charts. Both month selectors and chart clicks use the same selection. Latest fitted month remains the default. Highlight stays correct when the residual chart is opened or resized, and the selected full month is included in each canvas's accessible description. Choosing a gap/segment boundary cannot create an observation. Source components, full-history chart arrays, export rows, diagnostic dates and release identity are preserved.

Owner: Frontend Engineer with supporting QA and Technical Writing guidance applied in the same turn. Scope: frontend/services/api/stl-panel.ts, frontend/e2e/seasonality-simple.spec.ts and behavior/testing notes. Pre-existing dirty work preserved; base HEAD 4c447e0. Pre-edit copies, task-only.diff and source-identity.json bind the change independently of previous dirty edits. No delegation. Self-review only.

Acceptance/results:

1. July 2023 visibly highlighted on all three charts: PASS at 1440px and 320px. Browser checks inspect actual rendered amber pixels and selected point markers, not just control state. Canvas accessible descriptions identify July 2023.
2. Selecting February 2024 moves all markers and removes the prior selected points: PASS. Existing chart-click test also verifies selection propagation. Tests confirm all plotted numeric arrays remain identical before/after selection.
3. Residual disclosure opening and responsive sizing retain the highlight: PASS; desktop/phone July screenshots self-reviewed under browser/. Four existing default layouts also pass at 1440/824/390/320px.
4. Existing selected-month investigation, gap/segment, invalid/unavailable, component/CSV and date-scope contracts: PASS. No replacement values or added months.

Verification from frontend/ (existing browser cache):

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = 'C:\Users\Kerr Atabelo\AppData\Local\ms-playwright'
node node_modules/@playwright/test/cli.js test e2e/seasonality-simple.spec.ts e2e/descriptive-chart-integrity.spec.ts e2e/diagnostic-drilldown.spec.ts --grep 'STL|Seasonality|source-month|displayed parts|independently fitted' --workers=2 --output=../outputs/stl_month_highlight_20261127/browser
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/stl-panel.ts e2e/seasonality-simple.spec.ts
node e2e/dashboard-script-bindings.cjs
```

Results: 19 browser cases passed on the first run; types/lint/generated-script binding exited 0. Scoped CR-at-EOL-aware whitespace checks pass. The final explanatory sentence now says selection highlights the charts while retaining full-history values; no additional behavior was introduced by that text edit. No new production build was needed for this bounded interaction; the browser harness compiles the actual runtime. All amounts in browser fixtures/screenshots are invented, not live Gold data.

Guidance: reused worker operating model/execution contract, Frontend Engineer/QA/Technical Writer roles and previously loaded frontend, analytics, coding, testing, technology-stack and documentation standards plus UI rules. These govern shared state, accessible cues, scoped verification, unchanged analytical boundaries and documented evidence. Current behavior and testing notes updated in docs/CURRENT_STATE.md and docs/TESTING.md.

Limits/next owner: live signed-in Gold and deployment unverified; user/frontend operator can refresh the updated app and review the highlight. No services started/stopped; manage_task unavailable and fallback process inspection showed no visible node/python tasks before edits. Obsidian pointer .codex/obsidian-memory.local.json remains missing, so no shared-vault update is claimed; this is the repository turn record fallback. Publication and business gates unchanged.
