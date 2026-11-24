# Product catalog activity chart — 24 November 2026

Owner: Frontend Engineer; self-reviewed, no delegation. The user approved the proposed horizontal bar chart after requesting that Product Sales be easy for nontechnical people. State: implementation and local contracts pass; browser QA remains unverified.

## Outcome and scope

Product Sales → Find a product → Product catalog now shows one horizontal chart of four mutually exclusive activity groups. Labels say Sold before and during the latest year, First recorded in that year, Last recorded in the preceding year, and Last recorded two years earlier or before. Exact counts sit beside the bars, with a shared zero-based scale and the existing Product Sales blue. Small screens put the labels above the bars. The total and grouped-name/sales coverage remain separate headline figures.

The chart uses `summary.by_activity` from the existing authenticated `/api/sales/catalog-review` gateway response. It creates no additional API read or analytical fallback. Its counts must reconcile exactly to `summary.labels`; unknown, invalid or inconsistent groups leave the catalog unavailable and disable its download. The gateway constructs the map by reducing actual rows, so absent groups represent zero only when the remaining counts reconcile to the complete total. Confirmed empty catalogs show a plain empty state. Failures during rendering clear partial values too.

The caption explains that names and recorded sales activity are not current stock, and that first recorded does not establish a product launch. The available-year range and latest recorded sale month come from the response. Details contains a four-row exact-value table and the original source/mapping notes; the full catalog stays a CSV download. CSV status labels use the same first/last-recorded wording. Its population, columns, yearly amounts and filename are retained. Historical `caNew` and `caLapsed` IDs now identify the corresponding exact-value cells.

Production scope: `frontend/services/api/catalog-activity.ts` and `catalog-area-panel.ts`. Tests: `frontend/e2e/catalog-activity-contracts.cjs` and `catalog-area.spec.ts`. Canonical state/testing and this evidence packet record the result. No backend, API, database, warehouse, model, publication, procurement, authentication or deployment change. Candidate mapping/status remains under the existing contracts. No fresh live dataset acceptance is claimed.

## Observable criteria and results

| Criterion | Result and evidence |
|---|---|
| 1. Four activity groups reconcile to the supplied total, with a shared scale; mapping stays separate | PASS: actual model and renderer contracts, using invented counts 8 + 10 + 12 + 30 = 60. Axis maximum 30; bar lengths compare to 30, not to mapping coverage. Mapping fixture separately has 5 names / 25% of sales. |
| 2. Missing, negative, fractional, unknown and inconsistent data do not become chart values | PASS: isolated contracts reject these inputs, clear nodes/metrics and disable download on source and partial-render failures. Known zero and empty states remain distinct. |
| 3. Existing data wiring compiles; periods come from supplied data | PASS: frontend TypeScript and focused lint; renderer status uses the fixture's September 2026 date; model additionally accepts a 2030 period with corresponding keys/labels. |
| 4. Chart fits actual desktop/phone geometry; native Details and CSV work in a browser | NOT VERIFIED: eight browser cases are prepared/discovered, including 320/580/1024/1440px, keyboard Details, common bar alignment, CSV, empty and unavailable states. No browser was launched. |

The isolated DOM model exercises the actual compiled panel renderer and its load/failure paths, but does not establish browser CSS geometry, accessibility-tree behavior or live integration. Fixture amounts are invented and never replace failed live dashboard data.

## Commands and evidence

All commands run from `frontend/`:

```powershell
node --test e2e/catalog-activity-contracts.cjs
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/catalog-activity.ts services/api/catalog-area-panel.ts e2e/catalog-area.spec.ts
node node_modules/@playwright/test/cli.js test e2e/catalog-area.spec.ts --list
```

Nine local contracts pass. Types and lint exit 0. Test discovery lists eight Chromium cases; discovery is not a browser pass. Actual command results are in `checks.json`. Source hashes, checked HEAD/branch and preservation checks are in `verification.json`. CRLF-aware `git diff --check` also passes.

Pending browser command:

```powershell
node node_modules/@playwright/test/cli.js test e2e/catalog-area.spec.ts --workers=1 --reporter=line --output=../outputs/catalog_activity_chart_20261124/browser
```

Automatic approval review previously failed on the account usage limit before an escalated browser command ran. This remains unresolved; no retry via another permission path, browser screenshot or visual pass is claimed. A production build was not run against the shared development cache. No services were restarted.

## Guidance, recovery and handoff

Reused reads: `.agents/worker-operating-model.md`, execution contract, Frontend Engineer role, `.skills/frontend-standards.md`, coding/testing/technology-stack standards, analytics frameworks and `.agents/rules/ux-ui-design-rules.md`. They informed summary-first design, one chart, accessible text/exact values, zero versus missing, existing handler/ID preservation and source boundaries. Installed Next CSS guidance, canonical API/current-state/testing and scoped project-memory guidance were consulted. No external research was needed for this repository UI change.

Pre-edit byte backup: `.cache/restore-points/catalog-activity-chart-20261124-150202/` with manifest. The existing browser spec was clean at task start and is recoverable from HEAD; the activity model and local contract file are new. Preserve unrelated dirty work and compare later edits before restoring. The absent `.codex/obsidian-memory.local.json` connection prevented shared-vault updates; a repository fallback turn record is under `turns/` here.

Next action/owner: user can refresh Find a product to review the chart. Frontend QA should run the prepared browser cases when approval review is available, then inspect desktop/phone geometry and CSV behavior. This packet does not close live, business publication or procurement gates.
