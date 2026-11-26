# Comparison of medshield/update_10 with the current code

Reviewed 24 November 2026, 10:01 PHT (Asia/Manila). Accountable role: Code Reviewer. Analysis only; no implementation, checkout, merge, push, deployment or warehouse change.

Recommendation: address the three findings below before integration, then reconcile the local Product Sales work. The incoming branch contains the committed frontend work already; it does not contain the current uncommitted Product Sales redesign.

## Revision and scope

| Item | Checked identity |
|---|---|
| Current branch | `medshield/update_frontend_03` |
| Current commit / merge base | `88670b7419310c770de8e10a62f766c9ea304920` |
| Incoming branch | `origin/medshield/update_10` |
| Fetched incoming head | `43dec99630e5d72b6e78e68c5c6548dab4a621e4` |
| History | Current HEAD is an ancestor: 0 current-only, 39 incoming-only commits |
| Committed difference | 124 files; 48,406 insertions, 4,322 deletions; much of the volume is CSV, generated notebooks and paper/evidence artifacts |
| File groups | Backend 14; Databricks 10; canonical docs 5; frontend 39; outputs 56 |

The comparison also considered the existing dirty tree: seven modified tracked files plus the untracked Product Sales workspace and existing outputs. The tracked dirty diff remained 146 insertions / 377 deletions across the same seven files. No user source file was edited.

## Behavioral comparison

| Area | Current committed code | Incoming branch |
|---|---|---|
| Overview / Area presentation | Shared Overview and Area tabs | Retains those committed changes; scopes Overview filter CSS to active Overview |
| Contract records | Separate review route/page and selectable financial scopes | Removes review route/page; accepts itemized scope only; retired scopes return `410 CONTRACTS_EXCLUDED`; new Gold generation excludes contracts |
| Sales approval | Original-source candidate status | Adds decision-030 sales approval and corresponding dashboard labels; forecasts, mappings, units and stock rules retain separate status |
| Forecast page | Existing peso ranges and supporting studies | Adds routine receipt-count forecast: monthly mean of six months and quarterly mean of two quarters, with empirical 80% ranges |
| Analysis / paper | Earlier studies and draft | Adds decisions 026–031, billing-unit statuses, count-target and model studies, forward planning outputs and paper updates; mean_6 remains the peso reference |
| Local Product redesign | Three views in uncommitted working files | Absent from the incoming commit; preserve and integrate it separately |

## Actionable findings

### [P2] Freeze the approved dataset identity independently of the active source binding

Incoming `backend/src/salesApproval.ts:13–15` builds the historical decision-030 approval identity directly from `ITEMIZED_PREVIEW_BINDING`. When that operational binding changes for a future source, the historical approval changes with it, and `salesApprovalFor` immediately approves that replacement. This defeats the stated rule that any other source remains a candidate. A VM probe supplying a different dataset, receipt and count returned decision 030 dated 2026-11-23 for those new values. This is a reproduced refresh-path defect; it does not establish that the present pinned dataset is wrong.

Smallest repair: store the approved dataset ID, receipt and applicable version/count as fixed decision evidence, independent of the active binding. Test a changed active binding against that unchanged approval record.

[Incoming source snapshot](D:/Medshield_Main/.cache/reviews/update10-20261124/backend-snapshot/backend/src/salesApproval.ts:13) · [Probe and actual result](D:/Medshield_Main/.cache/reviews/update10-20261124/backend-snapshot/probes.json)

### [P2] Validate receipt-source identity or absolute controls before claiming reproduction

Incoming `backend/src/receiptForecast.ts:56–58,68–70` reads the mutable named view and checks only WAPE and interval coverage. It performs no pinned source validation or absolute count/checksum reconciliation. Both statistics are invariant when the complete series is scaled. Doubling every saved monthly receipt count produced a monthly forecast of 219 instead of 109.5, and a quarterly forecast of 657 instead of 328.5, while returning `reproduces_registered: true`. The creation-time view receipt is not checked by this runtime reader. A replaced or incorrectly redefined view can therefore serve different-scale values as reproduced evidence.

Smallest repair: bind the view's input to the approved source/version and reconcile a canonical month/count checksum or equivalent absolute controls before serving. Keep the statistical checks as an additional method check.

[Incoming reader](D:/Medshield_Main/.cache/reviews/update10-20261124/backend-snapshot/backend/src/receiptForecast.ts:68) · [Scaling probe](D:/Medshield_Main/.cache/reviews/update10-20261124/backend-snapshot/backend/review-probes.ts)

### [P2] Respect hidden state on the new receipt metric grid

Incoming `frontend/services/api/receipt-forecast-panel.ts:12` applies `display:grid` to the metric container even when it has `hidden`. That author rule overrides the browser's default hidden styling. The failure handler at line 65 consequently leaves the metric row visible after a source error. An isolated Chromium probe using the branch module and global/override styles observed `hidden: true`, computed display `grid`, a 56px visible box and the three placeholder metrics beneath the unavailable message.

Smallest repair: use `.rf-panel .rf-metrics:not([hidden])`, as the existing ingredient/glance panels do, or explicitly hide this panel's hidden descendants. Add a loading/unavailable visibility assertion.

[Incoming style](D:/Medshield_Main/.cache/reviews/update10-20261124/frontend-snapshot/frontend/services/api/receipt-forecast-panel.ts:12) · [Browser observation](D:/Medshield_Main/.cache/reviews/update10-20261124/frontend-snapshot/receipt-panel-offline.json) · [Screenshot](D:/Medshield_Main/.cache/reviews/update10-20261124/frontend-snapshot/receipt-panel-offline.png)

## Integration of the dirty tree

Three-way file simulations used current working bytes as ours, current HEAD as base and the fetched commit as theirs, with CRLF normalized to LF for comparison. They did not change the checkout.

- `docs/CURRENT_STATE.md`: one conflict between local Product Sales records and incoming dated records; preserve both relevant histories.
- `frontend/app/overrides.css`: one conflict; both sides apply the same `.active` filter fix, while incoming adds an explanatory comment.
- `frontend/services/api/descriptive-products-runtime.ts`: combined cleanly in the simulation, retaining the local Product logic and the incoming wording change.
- Other local modified/untracked Product files are untouched by the incoming committed diff. Their integration still needs the Product regression suite; no integrated application was built here.

## Verification and limits

Isolated snapshots used the installed local dependency trees. Snapshots were subsequently moved into ignored `.cache/reviews/update10-20261124/`; command working directories below describe their locations when run.

| Check | Actual outcome |
|---|---|
| Incoming backend `node .../typescript/bin/tsc --noEmit -p tsconfig.json` | Pass |
| Incoming frontend `node .../typescript/bin/tsc --noEmit --incremental false` | Pass |
| `tsx --test tests/receiptForecast.test.ts tests/salesApproval.test.ts tests/financialScope.test.ts tests/originalItemizedSource.test.ts` | 18 distinct checks pass after rerunning financial-route checks with localhost access; initial sandbox run had 17 passes and one `EACCES` environment failure |
| Playwright Overview grid, Monthly, Product layout and Product readability suites, one worker | 21/23 distinct checks pass; two Product readability checks fail at 390/1440px. The identical two failures reproduce in an unchanged HEAD snapshot, so they are inherited. One initial Overview fixture failed because its isolated sibling-backend cwd was absent; rerun passes with only that test-fixture cwd pointed at the incoming backend snapshot |
| Original-layer and notebook Python suites | 12/14 distinct checks pass after adding the required archived fixture inputs. Two generator equality checks fail on `PIPELINE_CODE_SHA256`; direct rendering in the current baseline also produces a hash-only mismatch. This is an existing reproducibility gap, not an established new runtime regression |
| Receipt calculation replay | October 109.5, Q4 328.5; saved ranges and backtest metrics reproduce; `forecast_approved` remains false |
| Review failure probes | Changed-binding approval and doubled-count acceptance reproduced; unavailable metric grid visibility reproduced in Chromium |
| `git -c core.whitespace=cr-at-eol diff --check HEAD <incoming-head>` | Pass; explicit CRLF handling avoids treating transport line endings as whitespace errors |

The initial Python snapshot lacked three immutable test inputs; those environment errors were resolved and only the affected tests were rerun. No live Databricks or authenticated production reconciliation, model training, business approval, full frontend production build or comprehensive manuscript/statistical audit was performed. Stored study assertions were read as evidence, not treated as fresh verification. The comparison does not grant publication or procurement approval.

Detailed process inspection through CIM was denied; no `manage_task` tool was available. No project services or build caches were started/stopped. The GitHub connector could not access the repository; an authorized Git fetch supplied the exact requested branch. The Obsidian project-memory pointer was absent, so the turn record is retained alongside this report instead of claiming a shared-vault update.

Skills applied: `.skills/coding-standards.md` (review quality and source tracing), `testing-standards.md` (risk-focused verification and inherited failure classification), `technology-stack.md` (runtime/data boundaries), `github-standards.md` (revision identity), `frontend-standards.md` and `.agents/rules/ux-ui-design-rules.md` (presentation and failure visibility), `backend-standards.md` (API/source checks), `database-standards.md` (grain/provenance), `analytics-frameworks.md` (forecast method and independent controls), `security-standards.md` (approval and authenticated route boundaries).

Next owner/action: implementation owner fixes the three findings; integrator preserves the dirty Product work and resolves the two simulated conflicts; QA reruns the affected approval/source/failure checks and integrated Product flows. Existing notebook identity and Product readability verification gaps remain visible.
