# FINAL QA continuation — 31 October 2026

**Scoped repairs and Admin/native checks delivered. FINAL QA remains open.**

Accountable QA Engineer; supporting frontend, DevOps and documentation work was
performed sequentially by the same agent. Self-review only. This is cross-cutting
QA, not completion of the implementation plan's WP13 account-recommendation study.
No commit, push, publication, hosted deployment, role/account modification,
source/model switch, new study, procurement or human acceptance occurred.

## Identity, ownership and plan

`startup.json` records HEAD, the initial dirty tree and protected source hashes.
`PLAN.md` records the acceptance criteria, ordered plan, impacts and applied
skills. `checked-identity.json` identifies final source and the checked patch versus HEAD (including retained pre-existing edits);
HEAD alone does not describe this dirty checkout. Timestamps use Asia/Manila
(browser observations also retain their original UTC timestamps).

Only the migration checkout was edited. The original workspace was never written.
Existing chapter files and `backend/tests/originalItemizedSource.test.ts` are
protected by before/after hashes. Existing gateway/Next dev services were left
running; no Next production build ran. Gold/gateway analytics and Supabase
identity/audit boundaries remain unchanged. Entered planning values are explicitly
synthetic QA assumptions, not observed company operating records.

## Repairs

- `frontend/services/api/dashboard-navigation-runtime.ts`: align the drawer
  script cutoff with CSS at1024px. Previously761–1024px toggled desktop state
  while CSS kept the sidebar offscreen. Closed drawer is inert; closing it returns
  focus to the toggle. `dashboard-navigation-contracts.cjs` covers nine boundaries;
  native pointer recovery passes at824px and770px.

- `frontend/hooks/use-dashboard-runtime.ts`: destroy mount-owned legacy Chart.js
  instances before removing canvases, both on teardown and analytical-unavailable
  replacement. Cleanup uses the engine's canonical global-handler registry,
  including export functions omitted from the old handwritten subset.
- `frontend/services/api/dashboard-engine.ts`: export that existing registry for
  shared teardown ownership; inline-handler bridging remains unchanged.
- `frontend/services/api/prescriptive-planning-runtime.ts`: named, keyboard-focusable
  scroll regions and visible focus for all five ordinary Planning tables; name
  the calculated allocation table. The existing unavailable-territory repair is
  preserved, not reimplemented.
- `frontend/services/api/dashboard-help.ts` and `dashboard-interactions.ts`: name
  the help dialog; move focus inside on open; contain Tab/Shift+Tab; close with
  Escape and restore opener focus after keyboard/button/backdrop dismissal.
- `frontend/e2e/dashboard-runtime-lifecycle.cjs` and
  `dashboard-help-contracts.cjs`: production-hook/installer regression coverage.

## Acceptance results

| Criterion | Result and observed evidence |
|---|---|
| Unavailable territory and summary agree | **Pass, Admin native.** Quezon remains selected as unavailable, scope remains Quezon, zero products/export disabled. `native/observations.json`, selector screenshot and final remount record. |
| Manual All selection loads matching shortlist | **Pass, Admin native.** Explicit All loads five products, All/all scope, October 2025–September 2026. No automatic widening. |
| Incomplete and complete draft save/reload | **Pass, Admin native.** Actual JSON downloads preserve blank demand versus stock/budget `0`; complete weighted-capacity draft exactly matches its input request. Successful reload resets acknowledgment/results/export. |
| Weighted/legacy/capacity/unit fields | **Pass, scoped native + compiled.** Declared `synthetic QA units`, cap 6/0, blank zero-weight risk score; legacy import resets balanced/default/new fields. Actual weighted, zero-cap and balanced CSVs reconcile. |
| Malformed/oversized/stale/incompatible imports | **Pass, Admin native.** Four actual file chooser imports reject; snapshots prove no partial input or result mutation. `native/rejections.json`. Rejection preserves the current valid state; successful import clears results. |
| Source/scope invalidation | **Pass, Admin native.** Buyer-cluster change immediately clears inputs/result/export/acknowledgment. Actual Data Source → Recheck source reload clears results/acknowledgment, restores a ready mount and one style element. |
| Actual download parity | **Pass, scoped.** Five actual CSVs/24 rows; two retained valid draft downloads plus earlier invalid QA fixture download. `verify_downloads.py` passes 460 independent checks; planning uses exact Decimal/integer arithmetic and 243-combination enumeration per weighted case. Regional source/policy/artifact/publication pins agree with retained source-bound response, not a new model fit. |
| Keyboard navigation/responsive geometry | **Pass for measured sample.** Nine pages × three viewports = 27 actual keyboard switches, no document overflow. Final measured CSS sizes 1440×900, 770×1024, 391×844. Some analytical panels were loading during the sweep; that is not full chart/table acceptance. |
| Planning table scrolling/help focus | **Pass, corrected native.** Phone input region takes focus, ArrowRight moves scrollLeft >100 px, visible outline. Help is named/modal, initial focus enters, Tab/Shift+Tab contain it, Escape closes and focus returns. Status/error nodes observed with status semantics. No screen-reader announcement audit is claimed. |
| Complete visual/pointer/accessibility acceptance | **Not verified.** Screenshots retain clipping/paint/scale artifacts, especially phone captures. The tablet pointer failure was diagnosed and repaired; native recovery at824px/770px passes. DOM dimensions establish tested geometry, not exact-device visual signoff. A full pointer, chart/table/details and assistive-technology walkthrough remains open. |
| Real linked-role/RLS acceptance | **Not verified beyond observed Admin session.** User clarified there is only one user/Admin session. No manager/analyst/viewer identities were manufactured. The inherited 287-observation synthetic role matrix is not real-identity acceptance. |
| Actual frontend rollback/reapply | **Partial.** Actual isolated Next dev current → prior HEAD → reapply starts and restores the existing Admin session; all three fail visibly on denied origin. `isolated-rehearsal.json` and source hashes bind phases. Source-backed panels/exports, complete pending-network cancellation and release-artifact parity remain unverified. |
| Hosted rollback | **Not verified.** No approved/configured staging target, current/prior hosted releases, operator or recovery procedure was discovered or supplied. No production host was created or switched. |

## Fresh automated checks

Final post-navigation-repair native sweep asserts all27 expected active pages.
Initial sweep sizes769×1024/391×845 remain historical observations. Two long
post-repair batches hit CDP deadlines; partial/mismatched observations were not
counted. The completed rerun used smaller batches and checked every active page.

Commands, cwd, times, exits and logs are in `checks.json` / `final-checks.json`.
These are fresh executions, separate from all inherited suite/fixture receipts:

- Navigation regression: nine script/CSS drawer boundaries, inert state, toggle/focus.
- Scope regression: four actual renderer cases.
- Draft validator: eight valid / 87 rejected; weighted/legacy event round-trip.
- Ordinary capacity: 33 actual compiled UI/draft/gateway/CSV cases.
- Dated capacity: 58 actual compiled UI/gateway cases.
- Regional research: 198 actual compiled handler views / 1,980 exported points,
  malformed/outage clearing, concurrency, stale response and disposal checks.
- Help installer: named dialog, initial focus, Tab/Shift+Tab, Escape, close/focus
  restoration and listener ownership in an isolated DOM model.
- Hook lifecycle: repaired current/reapply, disposal before frame, late source
  response after disposal, source-unavailable chart cleanup. Full canonical global
  handler cleanup is asserted. React, engine/network and panel dependencies are
  modeled; no independent browser/network-abort claim. The prior HEAD hook
  reproduces the chart leak and is a retained failed rollback finding, not passed
  current release acceptance.
- Final frontend TypeScript and lint pass. No application build or unrelated
  full backend/Python suite was repeated; prior fixture packaging results remain
  inherited and hosted CI was not run.

Reproduce from repository root into **new** destinations for artifact-producing
scripts (do not rewrite historical packets):

```powershell
node frontend/e2e/dashboard-runtime-lifecycle.cjs outputs/new_hook_receipt.json
node frontend/e2e/dashboard-help-contracts.cjs
node frontend/e2e/dashboard-navigation-contracts.cjs
node frontend/e2e/planning-scope-recovery.cjs
node frontend/e2e/planning-draft-contracts.cjs outputs/new_drafts
node frontend/e2e/planning-draft-roundtrip.cjs outputs/new_drafts
node --import ./backend/node_modules/tsx/dist/loader.mjs frontend/e2e/planning-capacity-contracts.cjs outputs/new_ordinary_capacity
node --import ./backend/node_modules/tsx/dist/loader.mjs frontend/e2e/dated-capacity-contracts.cjs outputs/new_dated_capacity
node frontend/e2e/regional-forecast-contracts.cjs outputs/wp4_regional_php_ui_20261031/response.json
python -X utf8 outputs/final_qa_20261031/verify_downloads.py
```

## Native reproduction and attempt limits

Use the existing authorized Admin session. Planning defaults to unavailable
Quezon; wait for source-ranked status, inspect selected option/summary, choose
All explicitly. Enter one blank demand and explicit stock/budget zero, save,
alter and reload. Import the labeled synthetic complete request, save/reload,
acknowledge and calculate. Cap 6 yields six purchased units/₱3/30% mean
fulfillment; cap 0 yields zero purchases. Legacy balanced case buys 20 units for
₱10/100% mean fulfillment. These are QA assumptions only. Reject the four files
and compare the complete state before/after; valid reload must clear results.
Change Buyer Cluster, then use Data Source → Recheck source and inspect cleared
state. Download through real browser controls and compare files, not generated
strings. Actual post-repair capacity CSV is byte-identical to pre-repair CSV.

Viewport override requests are scaled by this browser, with scaling changing during
the session. Final requests1080×675,577×768,293×633 yielded1440×900,770×1024,391×844.
Earlier requests972×608,
519×691 and 264×570 yielded1440×900,769×1024,391×845; requesting 1440×900 first
yielded 2133×1333. Phone input region: Tab focus / ArrowRight; help: open by
Enter, inspect focused Got it, Tab/Shift+Tab, Escape, inspect opener focus.
Temporary overrides were reset. Original-origin route-away/remount evidence is
separate from the isolated rollback, and no synthetic inputs remain in the
final fresh dashboard.

`attempts.json` retains early pointer, fixture/dependency, disabled-download,
nonfocusable-table, harness, Turbopack-root and first-compilation failures.
The initial complete fixture mistakenly supplied an input reference without
EOQ fields; the application correctly rejected it. Corrected valid fixture
clears the optional reference. This is not an application validation defect.

Isolated current/prior/reapply snapshots predate the final tablet-navigation repair;
they are not a rollback of the final changed code. Full final-source rollback
remains unverified. The isolated copies retain exact hashes and only public browser config
was copied. A node_modules junction was used; Turbopack rejected dependencies
outside its root, so owned dev startup used `--webpack` and a separate cache.
Gateway probe: Origin localhost:3000 →200; localhost:3101 →403
`CORS_ORIGIN_DENIED`. The allowlist was not changed. Actual source-backed native
rollback requires an operator-approved isolated origin/environment. Runtime
network-abort proof remains open; generation/disposal suppression is unit tested.
Only owned isolated processes were stopped. Automatic approval review rejected
scratch/cache/dependency-link/public-config cleanup as “blocked by policy”;
scratch files remain local, including dependency junctions. Do not recursively
copy/publish the scratch directory; use the manifest/patch and named receipts.

## Next owners and unchanged gates

QA: complete pointer/visual/assistive-technology and settled full-panel checks,
then real manager/analyst/viewer sessions when existing authorized identities
are supplied. Release operator: identify approved isolated/staging origin,
current/prior artifacts, access, recovery procedure and before/after deployment,
source/model/publication parity. Engineering: verify full frontend pending-
request cancellation and native release rollback under that environment.
Source/model owners and client/researcher/adviser retain their separate
data/model/publication/human gates. Original objective scores, WP13 study status
and paper remain unchanged. See canonical status/testing/deployment updates.
