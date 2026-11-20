# Controlled correction preview — 1 November 2026

**Delivered: source-bound, read-only complete-period correction review, dashboard controls and JSON handoff.** This is local SO5 engineering progress; no live replacement, business approval or score upgrade. The [original objective register](../../docs/OBJECTIVE_EVIDENCE_REGISTER.md) remains at12.5/33 with all objectives partial.

## Ownership and acceptance

Primary Orchestrator implemented the pure planner, gateway service/route, backend tests and documentation. Supporting Frontend/QA worker owned only `sales-intake-panel.ts` and `sales-intake.spec.ts`. Roles/required skills were read and applied; same-scope guidance from the prior turn was reused where current. Existing dirty source/docs, unfinished intake, running development tasks and connected memory were inspected before editing. No unrelated source,master,financial eligibility,model,pin or environment change.

Plan: establish a read-only response contract; independently implement backend reconciliation and frontend consumer; check success/failure and exact controls; run integration/regression/types; inspect screenshots,document retained limits and record memory. Business value: let the data operator understand a correction without appending both snapshots or silently replacing published data.

| Criterion | Fresh check and result |
|---|---|
| Exact accounting and scope | Signed example108−8+10=110;100 independently generated cent-valued cases; above-Number-precision arithmetic; original outside-period rows retained; full declared scope removed before corrected rows added: PASS |
| Duplicate/missing semantics | Multiset comparison excludes only file-local reference; repeats stay repeated; known/missing gross-profit counts retained; empty-set controls distinguished from observed zero; no quantity aggregation: PASS |
| Source identity/authorization/failure | Actual service verifies both owners,manifests,reports,source bytes/counts/net and category-reference equality; missing/rejected/mismatched sources fail; actual HTTP auth/role/JSON/size/query cases: PASS with isolated provider |
| No remote write or release authority | Provider mock records only GETs; deterministic result contains candidate-only,true unpublished/no-authorization flags and explicitly unverified completeness: PASS |
| Bounded review |4KiB JSON,10reviews/15min,existing source limits,ordered2017+ month interval and1200 observed-month cap; oversized history rejects without truncating: PASS |
| Browser handoff | Actual compiled production handler reads isolated HTTP response,validates nested fields/identities/accounting/monthly controls,downloads exact vetted JSON,rejects raw/approval fields and clears stale results: PASS |
| Lifecycle and layout | Pending correction cancelled on source reload without cancelling explicit file submission; disposed listeners removed; keyboard/expanded1280px/390px screenshots inspected: PASS within isolated fixture scope |
| Live cloud/serving replacement | NOT VERIFIED. Existing Jobs/private-volume403 and missing intake configuration are inherited,not rechecked. No warehouse write,release application or client acceptance. |

The backend accepts `POST /api/sales/ingestions/:previousId/correction-review` with `{corrected_ingestion_id,period_start,period_end,complete_period_asserted:true}`. Both snapshots remain immutable. The previous candidate is **not claimed to be the live release**. A complete-period assertion is input,not independently verified completeness or a persisted/signed attestation. Empty corrected files/whole-period deletion are unsupported. Category-review flags may remain unresolved and no mapping approval follows.

Response binds the two candidate/source identities,their counts,category reference,declared months,global/monthly controls and a server-calculated deterministic SHA256. Exact raw field formatting changes can count as changed rows; multiset matches are not business-record links. The JSON contains no raw business rows. A digest is not signature,publication approval or trusted timestamp. Final release reconciliation must bind the actual serving dataset separately.

## Changed implementation and guidance

- [Pure correction planner](../../backend/src/intakeCorrection.ts), [service](../../backend/src/salesIngestion.ts), [router](../../backend/src/salesIngestionRoutes.ts), [28 correction tests](../../backend/tests/intake-correction.test.ts).
- [Dashboard panel](../../frontend/services/api/sales-intake-panel.ts), [browser tests](../../frontend/e2e/sales-intake.spec.ts).
- [Runbook](../../docs/CONTROLLED_SALES_INTAKE.md), [API](../../docs/API.md), [security](../../docs/SECURITY.md), [testing](../../docs/TESTING.md), [current state](../../docs/CURRENT_STATE.md), [objective register](../../docs/OBJECTIVE_EVIDENCE_REGISTER.md).

No notebook/schema/source/master,authentication implementation,analytical source/model pointer or manuscript edit. No new inline/global handlers. No production build or manual service restart. The existing gateway watcher may reload changed source.

## Executed checks

| Directory / command | Actual result and evidence |
|---|---|
| backend: `node --import tsx --test --test-concurrency=1 tests/*.test.ts` |525passed,0failed/skipped/cancelled; [full log](backend-regression.txt). This run preceded one added test; no claim that526 ran here. |
| backend: `node --import tsx --test tests/intake-correction.test.ts tests/sales-ingestion.test.ts tests/sales-ingestion-pipeline.test.ts` |70passed:28 correction+40 intake+2 real offline-Python/gateway; [final focused log](backend-focused.txt). Includes subsequent observed-month cap test. |
| frontend: `node node_modules/@playwright/test/cli.js test e2e/sales-intake.spec.ts --workers=1` |9passed; [final browser log](frontend-browser.txt). Fake HTTP/cloud responses,actual compiled client handler. |
| backend/frontend: respective `node node_modules/typescript/bin/tsc --noEmit` (backend `-p tsconfig.json`) |PASS; [backend](backend-types.txt), [frontend](frontend-types.txt) |
| frontend: focused ESLint on `services/api/sales-intake-panel.ts` |PASS; [log](frontend-lint.txt). Broader prior lint is not rerun/claimed. |
| Existing running gateway: health GET and anonymous correction POST |200 and401; [HTTP receipt](local-http.json). Does not establish authenticated or Gold/cloud availability. |
| Expanded screenshot inspection |[Desktop](intake-1280.png), [phone](intake-390.png); selected scrolled states are readable,no horizontal overflow in measured fixtures. Not full human/device/source acceptance. |

One browser test initially failed because `getByRole` excludes hidden controls inside closed details. [Failed attempt](frontend-browser-first-failure.txt) remains. The test now checks the actual hidden control's disabled state; [focused retry](frontend-browser-focused.txt) and full9-case rerun pass. No product acceptance criterion was removed.

## Historical evidence drift

The supporting worker's first browser execution accidentally refreshed `outputs/controlled_intake_20261101/intake-1280.png` and `intake-390.png` before the capture paths were corrected. Original image bytes were unavailable for restoration. The earlier frozen receipt is preserved,so its original screenshot hashes no longer match; these refreshed files cannot prove the old UI state. Current screenshots are retained here. Prior gateway dev stdout/stderr also changed as the existing watcher appended runtime logs; those are live logs,not frozen source evidence. The current verification receipt records this drift instead of rewriting the earlier receipt. No historical test count is promoted to a fresh pass.

## Remaining gate and owner

Data/release operator supplies appropriate private-volume/Jobs access and configured isolated target; QA then checks two real source/run/Delta candidates,real completeness,corrected-scope conservation,retry/recovery and the actual serving-release comparison. Engineering still needs the applicable approved release-application/rollback workflow; this preview does not implement that mutation. Client/CEO/adviser retains attributable business/academic acceptance. Original model/unit/external/warning/recommender/inventory-outcome requirements remain open. Paper is unchanged.

Applied skills: product/business analysis for bounded progress and acceptance; architecture/backend/database/security for candidate-source and role boundaries; analytics for signed money,units and missing-value meaning; coding/stack/testing for implementation/failure checks; documentation for canonical contract updates. Frontend worker applied its primary frontend and conditional backend/security/analytics/testing guidance and UI rules. Worker self-review plus primary integration/self-review; no independent human approval.
