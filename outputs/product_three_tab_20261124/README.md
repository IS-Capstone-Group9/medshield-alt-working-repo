# Product Sales three-tab restoration — 24 November 2026

Owner: Frontend Engineer. State: done; self-reviewed, no delegation. The user asked to improve Product Sales using the existing mockups, then explicitly selected the saved three-tab design.

Branch: `medshield/medshield_frontend_04`, HEAD `2dca05cbc5be45572ef49eb7935fe8a47bbb4b3a`, with previous local work retained. `verification.json` binds the final source hashes and checks to this dirty working tree.

## Delivered

- **Sales overview:** four source-derived KPIs; Top 3/Top 6 ranking; full-population comparison of positive-sales share versus product-name share; a short products-to-review queue and expandable sales evidence.
- **Product explorer:** search, five-row paging, exact sales and row evidence; ingredient, catalog and recorded-area/group panels; complete selected-cohort CSV. Search and the displayed chart count do not change the ABC denominator or export population.
- **Planning studies:** four concise historical-study summaries with their candidate/unavailable labels; supporting study and ABC evidence stays closed until requested.
- Preserved the current typography and spacing fixes: Inter, responsive page title, 17px card headings, consistent body/label styling, white cards with gray borders, 20px desktop and 16px phone insets/gaps, equal mobile Filter/Export controls and an export menu that fits the viewport. Tabs support arrows, Home/End, visible focus and stable selection during filter changes.

Implementation: `frontend/services/api/product-page-layout.ts` re-exports the restored `product-sales-workspace.ts`. The scoped additions in `descriptive-products-runtime.ts` supply the ranking-count control, five-row workspace paging, existing full-population comparison and source-derived product-name count. Existing non-workspace analytical consumers retain their prior behavior. No inline handlers were added; listeners remain attached to their existing DOM nodes. The incoming original-source wording change is retained.

The saved workspace was recovered from `outputs/frontend_plan_20261124/baseline/files/frontend/services/api/product-sales-workspace.ts`, whose SHA-256 matches the retained 22 November redesigned manifest (`5afe4e539ef39da4eefe46e199411eb8dcd47126216f9a4164f6cac4e7bcf172`). The actual hash is recorded programmatically in `verification.json`. Only the scoped Product runtime patch was recovered from the earlier stash; no branch switch or whole-stash restore occurred.

## Verification

All criteria pass in fixture scope: three accessible views, stable filtering/export ownership, closed supporting evidence, clear source failures, unchanged analytical contracts, responsive fit and consistent reference-page styling.

From `frontend/`:

```powershell
node node_modules/@playwright/test/cli.js test e2e/product-page-layout.spec.ts e2e/product-readability.spec.ts e2e/product-prioritization.spec.ts e2e/product-evidence-policy.spec.ts --workers=1 --reporter=line --output=../outputs/product_three_tab_20261124/browser
node node_modules/@playwright/test/cli.js test e2e/product-page-layout.spec.ts --grep 'category filter|tabs and supporting|Product Sales matches' --workers=1 --reporter=line --output=../outputs/product_three_tab_20261124/final-previews
node node_modules/@playwright/test/cli.js test e2e/overview-dashboard-grid.spec.ts e2e/overview-monthly.spec.ts e2e/area-readability.spec.ts e2e/capstone-panels.spec.ts --workers=1 --reporter=line --output=../outputs/product_three_tab_20261124/reference-browser
node node_modules/typescript/bin/tsc --noEmit --incremental false
node node_modules/eslint/bin/eslint.js services/api/product-page-layout.ts services/api/product-sales-workspace.ts services/api/descriptive-products-runtime.ts e2e/product-page-layout.spec.ts e2e/product-readability.spec.ts
```

Results: **28/28 Product**, **7/7 final tab/preview**, and **36/36 reference** cases pass. These are 64 distinct browser cases plus seven affected reruns. Both the first and final types/lint checks pass; `git -c core.whitespace=cr-at-eol diff --check` passes. Logs are retained as `playwright.log`, `final-previews.log` and `reference-playwright.log`. Final desktop/phone screenshots for all three views were captured; the overview desktop/phone and Explorer/Planning desktop plus detailed phone evidence were visually inspected.

## Fixture previews

| View | Desktop | Phone |
|---|---|---|
| Sales overview | [Preview](product-sales-1440-fixture.png) | [Preview](product-sales-390-fixture.png) |
| Product explorer | [Preview](product-explorer-1440-fixture.png) | [Preview](product-explorer-390-fixture.png) |
| Planning studies | [Preview](planning-studies-1440-fixture.png) | [Preview](planning-studies-390-fixture.png) |

All amounts and source failures in these screenshots are **synthetic fixtures**, not live financial evidence or a runtime fallback. Fresh signed-in live analytics, production build and deployment were not performed. Existing dev servers remain running; no shared `.next` build was run. No gateway/model/warehouse configuration or publication/purchase action changed.

## Recovery and handoff

Pre-edit byte copies and SHA-256 manifest: `.cache/restore-points/product-three-tab-20261124-120025/`. This preserves the latest four-section Product version and its typography, not merely Git HEAD. To undo this restoration, reconcile later edits before restoring the original Product entry, runtime and two test files from that snapshot, and remove the newly added workspace only after confirming no later changes depend on it. Reconcile dated documentation rather than overwriting it. Existing backend, Planning brief, Medicine Outlook and branch-integration changes are retained.

Applied guidance: worker operating model/execution contract, Frontend Engineer role, frontend/coding/testing/technology-stack standards, analytics frameworks for populations/evidence labels, UI design rules and installed Next CSS documentation. The local memory pointer remains absent, so this packet contains the fallback turn record.

Next action/owner: user reviews Product Sales in the running app. Changes are local and uncommitted; live analytical acceptance remains separate.
