# Current delivery-area/STL verification — 2 November 2026

**Scoped verification passed.** QA Engineer accountable; frontend/data/backend responsibilities performed sequentially. This follow-up checks the newer area/STL work that drifted after the preceding dashboard checkpoint. It does not grant complete-release, client/adviser or operational approval. This verification made no manuscript edits; the other chat separately completed its working Chapter 4/5 changes.

## Final verification after waiting

The user instructed “wait for it first”. The delivery-area implementation chat reported completion before the final run. The completed [source checkpoint](after-wait-checkpoint.json) and exact `after-wait-source/` copies stayed unchanged throughout verification. Earlier logs below retain their narrower scopes.

- **30 backend tests and six live browser cases pass**, covering pair/STL integration plus all nine area history and coverage views at 1440/390px. See [backend log](after-wait-backend.log) and [browser log](after-wait-browser.log).
- Fresh configured Gold/source and candidate readers pass. The rerun independently passes **8,665 source/calendar/STL checks and 480 pair/STL downloaded-CSV assertions** ([log](after-wait-independent.log)).
- All-nine-area verification passes **17,052 assertions over 18 history CSVs and two coverage CSVs**, plus **1,200 checks over 90 area/year comparison cases** ([receipt](all-nine-independent-checks.json)). These categories overlap earlier checks and are not a unique combined test count.
- Backend script/source types, frontend types and full frontend lint pass (`after-wait-*-types.log`, `after-wait-frontend-lint.log`).
- The final [manifest](verification-manifest.json) supersedes the preserved pre-wait manifest. No source changes occurred after the completed snapshot.

## Earlier checkpoints and outcome

- Fresh configured Gold readers validate the original itemized analytical version 0, dataset/mapping/monthly identities and separate immutable area-STL candidate. There are 1,032 area/month groups, three fitted histories and 195 total components. The selected January–September 2026 Quezon/Batangas display contains 18 components, not 195.
- Common observed-period comparisons, matched-year coverage, paired financial populations, missing months and Cavite replacement rollup pass focused checks. No gap filling or regional-to-area substitution occurs.
- Found and repaired one keyboard defect: the area tables' horizontal scroll wrappers were not focusable. `delivery-area-panel.ts` now supplies named focusable regions; arrow-key scrolling and expanded-panel automated accessibility pass at1440/390px.
- Preserved concurrent source-owner additions to CSV year/base-year/end-month metadata and associated tests. The [latest checkpoint](verification-checkpoint.json) remained stable through final checks. Existing facts, mappings, source/model pins and approval flags were not changed by this task.

## Evidence and acceptance

| Criterion | Actual fresh verification |
|---|---|
| A1: live source/candidate identity | [Receipt](live-receipt.json): dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, fact version 0, mapping `4c5f44013464395efa49c133f2d141646930f9437a23e60e8b05cf0298392df4`, monthly digest `3c3732944ea115a3e12465bd48ee1d0322a503beb7c44e60a64e85b54cff586c`. STL artifact `b048eddb4de40a23596b8b1392f33dc86ca8b89ce9171b5c7b72fdc04f1dba1f`, candidate version 0. Both reader validations pass against actual configured Databricks. |
| A2–A3: coverage, comparisons and no double count | [20 focused backend cases](backend-tests-final.log) pass, zero failures/skips. Includes source conservation, common/YoY months, hand-solvable zero/missing/paired-population cases, Cavite replacement rollup, source mutation rejection and actual protected-route401/400/503 behavior. |
| A4: independent financial/calendar/STL arithmetic | [Independent receipt](independent-checks.json) passes 8,665 checks over fresh inputs and frozen fit input identity. Component reconstruction tolerance is PHP 0.000001, strength tolerance 1e-12. Fitted histories: Quezon 76 months, Batangas 81, Cavite province 38; gaps split histories, minimum 36 consecutive observed months. Quezon seasonal strength 0 remains visible. This is retrospective decomposition, not origin-safe forecasting. |
| A5: current live API/UI/native outputs and recovery | [Four-case repaired browser suite](browser-final.log) passes desktop/mobile flows: keyboard, same-scope comparison, API/STL-table values,18 selected components, native monthly/STL outputs, empty peer cohorts, explicit October–December gaps, rollup selection and source/STL-only503 recovery. Both expanded panel audits report zero detected WCAG-rule violations. |
| A5: latest source-owner metadata/test additions | [Latest desktop/mobile rerun](latest-browser.log) passes2/2 after adopting the newer export metadata/test additions. [Independent latest export run](independent-latest.log) checks 480 amount/count/status/component assertions against those actual downloaded files. These two cases repeat existing cases and are not counted as two extra unique browser tests. |
| A6: types/lint/source stability | [Backend types](backend-types.log), [latest frontend types](frontend-types-latest.log) and [frontend lint](frontend-lint.log) pass. Scoped diff/link checks and exact source/evidence hashes are in the final manifest. No affected source drift was present at the final checkpoint recheck. |

## Repair, first attempts and independent verification details

`frontend/services/api/delivery-area-panel.ts` is the only application file changed by this QA follow-up: all four `.area-scroll` wrappers gain `tabIndex=0`, `role=region` and their table's accessible name. The existing focus-visible style is retained. No arithmetic, source query, displayed population or table value was changed by this repair. [New focused browser regression](../../frontend/e2e/delivery-area-integration.spec.ts) checks numerical table parity, named keyboard-scroll regions, isolated STL failure clearing and same-artifact recovery.

The initial [expanded integration run](integration.log) failed both widths with `scrollable-region-focusable`. The repaired four-case run passes, including explicit focus and ArrowRight movement when content exceeds its container. Initial [area browser flow](browser.log) and [backend run](backend-tests.log) already passed their narrower scopes; the failure was found by the additional expanded accessibility coverage. Failed artifacts are retained.

The independent verifier is an isolated copy of the existing method checker with a new evidence destination; the historical packet was not overwritten. Its first run incorrectly compared the frozen artifact's `input_sha256` with newly serialized live JSON. The next run exposed that the newer API adds coverage/study-summary fields and updates its STL availability description. Final logic retains exact hash verification of the original frozen input bytes, asserts equality of fresh numerical arrays/source contract/comparison/rollup policy, and separately recomputes the newer coverage summaries. It does not replace the stored hash or call application scoring helpers. Both failed attempt logs and [final source/fit checks](independent-final.log) are retained. Final CSV checks require both desktop/mobile native outputs and exactly 480 checks, preventing a silent pass with no downloaded files.

Live capture saves aggregate area/month source and candidate components for reproducible verification, not raw sales records or browser fallback. No model fitting, table staging, ingestion, provider refresh, remote write or publication was performed in this follow-up. The candidate's prior creation belongs to the [implementation packet](../delivery_area_20261102/README.md); this task only reread and verified it.

## Reproduce

From repository root:

```powershell
node --import ./backend/node_modules/tsx/dist/loader.mjs outputs/area_stl_verification_20261102/capture-live.cjs
python -B -X utf8 outputs/area_stl_verification_20261102/verify_independent.py
```

The independent verifier expects this packet's after-wait-browser native CSVs plus the retained original staging/source controls. It rechecks input identities rather than treating local files as live dashboard values.

From backend:

```powershell
node --import tsx --test tests/deliveryAreaReview.test.ts tests/regionalSalesReview.test.ts tests/areaPriorityReview.test.ts tests/regionalStlReview.test.ts tests/delivery-area-coverage-review.test.ts
node node_modules/typescript/bin/tsc -p tsconfig.scripts.json --noEmit
```

From frontend, use fresh destinations when reproducing:

```powershell
node node_modules/@playwright/test/cli.js test e2e/delivery-area-live.spec.ts e2e/delivery-area-integration.spec.ts e2e/all-delivery-areas-live.spec.ts --workers=1 --trace=off --output=../outputs/area_stl_verification_20261102/new-browser
node node_modules/typescript/bin/tsc --noEmit
npm run lint
```

The existing localhost3000 frontend/login and localhost5000 gateway health checks returned 200. Services were left running; no restart/start or Next build occurred. Trace/video recording is disabled. Screenshots and CSVs are local aggregate analytical evidence, not publication artifacts. Selected mobile recovered-STL capture was visually reviewed; automated checks cover both tested widths.

## Ownership, boundaries and remaining gates

The inspected [implementation contracts](../delivery_area_20261102/README.md) and current API/database guidance remain authoritative. Area comparison is itemized/all-buyers and independent of topbar filters. Source Qty, raw labels and retrospective STL do not establish verified medicine-demand forecasts, stable accounts, complete geography, disease causes or operational replenishment.

This closes the previously named area/STL integration gap for the [bound current snapshot](verification-manifest.json). The original 14-case dashboard packet stays dated and is not rewritten as a fresh global release. Any later source changes require affected checks again. Broader production/all-role/device/human assistive-technology/release acceptance remains with QA/release owners. Actual client/adviser review remains pending the existing [review checklist](../live_dashboard_acceptance_20261102/REVIEW_CHECKLIST.md). Data operator retains snapshot-preservation review by 26 September 2027. Writer owns subsequent manuscript review; this verification made no manuscript edits.

Skills applied: testing/execution contract for scoped criteria and failed-attempt retention; frontend/UI/coding for the minimal focus repair; analytics/database for matched populations, source identities and independent Decimal/variance/reconstruction checks; security for protected routes, credential-free evidence and browser-only failure injection; technology stack/architecture for Gold/gateway/offline boundaries; documentation standards for canonical handoff. Roles/skills were read and applied; self-review, no delegated worker or independent release audit is claimed.

Final self-review limitation: the broad shared-documentation `git diff --check` reports CRLF/trailing-whitespace findings across existing dirty changes. No broad formatting cleanup was performed. Functional/type/lint passes above remain scoped to their commands.
