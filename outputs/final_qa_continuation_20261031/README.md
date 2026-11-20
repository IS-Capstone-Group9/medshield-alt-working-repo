# Continued FINAL QA: request lifetime and settled views — 31 October 2026

**Scoped cancellation repair and native walkthrough delivered. FINAL QA remains open.**

Accountable QA Engineer, with frontend engineering and documentation performed
sequentially; self-review. This continues the user's remaining-QA request, not
the separate WP13 account-recommendation study. No account/role/CORS change,
warehouse/model/source/publication write, commit, push, deployment or Next build.
The original workspace, existing dirty work and protected chapters/test are
preserved. Previous scratch cleanup rejection was not retried.

## Scope, identities and plan

`PLAN.md`, `startup.json`, `before/`, `checks.json` and `identity.json` bind this
turn's plan, checked source, dirty state, command times and incremental changes.
Asia/Manila timestamps are used; native captures retain UTC observation times.
The prior [QA packet](../final_qa_20261031/README.md) owns inherited checks and
limitations. Its results were not all rerun or relabeled as current execution.

The business outcome is a current, reviewable scenario/research screen after an
input/scope change or navigation. A cancelled result cannot restore stale exports.
Analytical values still require Gold/gateway contracts; no fallback was added.
HTTP abort is a client resource/lifetime control, not proof of Databricks SQL-job
cancellation or operational approval.

## Changes

- `frontend/services/api/api-client.ts`: optional GET `signal`, preserving normal
  callers/authentication/error contracts. An aborted POST response body now rejects
  rather than being converted into an empty successful object. Non-aborted empty
  and non-JSON compatibility is retained and tested.
- `frontend/services/api/dashboard-interactions.ts`: separate owned Planning
  shortlist/solve controllers. Scope replacement aborts old shortlist and solve;
  input invalidation aborts solve; dashboard reset aborts both and invalidates the
  previous main-source response generation. Existing stale-response guards remain.
  There is no global API abort registry that could cancel another panel's request.
- `frontend/hooks/use-dashboard-runtime.ts`: invoke the request reset at teardown
  as well as mount. Existing panel/chart/style/global-handler disposal is retained.
- `frontend/services/api/regional-forecast-research.ts`: own one controller per
  load, abort on source invalidation/disposal, retain generation/disposal guards
  against transports that cannot cancel. Existing rendering/arithmetic/pins stay.
- `frontend/e2e/request-cancellation-contracts.cjs`: real loopback HTTP/fetch
  regression using compiled production client and Planning events. Local auth
  and payloads are explicitly synthetic; no external calls or real identities.
- Existing regional/hook harnesses now assert abort signals and the teardown
  reset. Canonical current-state/testing/status/deployment notes and memory updated.

## Actual verification

| Check | Result and limit |
|---|---|
| GET cancellation before headers | Pass with actual Node fetch/loopback HTTP; server response closes before completion and caller rejects with AbortError. Initial pre-fix run failed on a deadline because GET ignored the signal. |
| GET and POST cancellation while reading body | Pass; real incomplete response streams abort and reject, not an empty successful POST result. |
| Cancellation while awaiting auth headers | Pass; no HTTP request is sent after the held synthetic auth resolves. No credential is retained in the receipt. |
| Existing success/error behavior | Pass; observed zero/null preserved, JSON/non-JSON/empty failure status retained, private query excluded from error message, non-aborted empty POST still returns an empty object. |
| Planning scope/input/reset ownership | Pass; old shortlist aborts, replacement recovers, input-invalidated solve never applies a result, reset closes owned shortlist/solve. An unrelated panel's actual HTTP request survives Planning reset and completes normally. |
| Regional source/disposal and stale response | Pass; 198 compiled production-handler views/1,980 points plus abort assertions, malformed/outage recovery, races and stale/disposal guards. Fixture transport deliberately can ignore cancellation; generation guards still work. |
| Hook lifecycle | Pass for repaired current/reapply, early/pending disposal and unavailable cleanup. Mount/teardown each call reset; charts/styles/listeners/global exports clear. Prior HEAD's known chart-leak failure is retained, not counted as a passing rollback. React/engine/panel dependencies are modeled. |
| Native pending Planning invalidation | Pass, existing Admin. Calculating state observed; budget edit resets acknowledgment/result/export; state stays cleared; valid recalculation recovers. This is UI evidence, not a browser network trace. |
| Actual post-repair downloads | Pass; fresh Planning and regional CSVs are byte-identical to their previous actual source-bound downloads. The new check imports no application arithmetic. No new model fit or operating records. |
| Settled views and responsive sample | Nine desktop views and 18 tablet/phone view cases inspected. No unnamed visible controls or document overflow in the retained samples. Ledger snapshots were replaced after actual 1–25/40,171 completion, rather than accepting a loading placeholder. |
| Keyboard/details/dialog/scroll | Product evidence summary expands/collapses by Enter with visible focus; phone commercial table takes focus and ArrowRight moves scrollLeft >118px. Phone help is named/modal, fits the viewport, focuses Got it and contains Tab. Escape closes help and drawer and returns focus to the available menu toggle. Planning ArrowDown changes horizon1→3 and clears acknowledgment/result/export. |
| Native departure/remount | Regional Loading state observed before following the existing Itemized preview route; return remount checks one style owner, empty scenario/result, acknowledgment/export clearing. Actual browser physical abort is not directly observed; transport proof is the separate real-HTTP test. |
| Types/lint and scoped diff | Pass on changed frontend source. No production build ran against the active Next dev cache. |
| Full release/role/assistive-technology acceptance | Still open: only Admin exists, no approved source-backed isolated/staging target/releases/operator/recovery were supplied, and no actual screen-reader announcement/conformance assessment was conducted. |

`cancellation.json` retains eleven grouped checks and per-request real HTTP
close/completion observations. `cancellation-before.txt` retains the failing
pre-fix attempt. `regional-contracts.txt`, `hook-contracts-final.txt`, `types.txt`
and `lint.txt` retain actual focused checks. `native-download-parity.json` records
both actual download identities. `native/settled-audit.json` and
`native/layout-audit.json` retain per-view controls, statuses, tables, charts and
measured viewport dimensions, without claiming that unavailable research is live.

## Native geometry and failed attempts

Desktop was measured at1440×900. Tablet samples were855×1137; the final settled
tablet ledger was769×1024. Phone was391×845. The browser's override/paint scaling
changed during the session; these are actual DOM CSS dimensions, not requested
device sizes. Browser captures still contain right/bottom padding/paint artifacts.
A native app-pixel inspection showed the browser rendering cleanly within its
scaled pane; the app-wide image was not retained because it includes unrelated
sidebar/chat context. This does not certify every pixel or replace a full
assistive-technology review. No source data/model was changed to make views pass.

The native ledger wait hit a browser/CDP deadline while the query was pending;
a later direct status inspection found completion and no console error. The
first phone-dialog script expected the drawer to remain open after Escape and
could not find Collapse navigation. Inspection confirmed Escape had closed both
overlays and focus was on Open navigation. The retained initial direct-opener
focus comparison is false; the correct available-menu focus check is true.
Neither failed automation assumption is counted as application acceptance.

## Reproduce

From repository root (new receipt destinations preserve this packet):

```powershell
node frontend/e2e/request-cancellation-contracts.cjs outputs/new_cancellation.json
node frontend/e2e/regional-forecast-contracts.cjs outputs/wp4_regional_php_ui_20261031/response.json
node frontend/e2e/dashboard-runtime-lifecycle.cjs outputs/new_hook_lifecycle.json
```

The request test binds only an ephemeral127.0.0.1 server and closes it in finally.
Its synthetic responses never enter the live dashboard or replace Gold values.
Native checks used the existing Admin session and explicitly labeled QA planning
assumptions. The final dashboard is restored without those inputs/results.

Skills reused while current: `.skills/testing-standards.md` (risk/actual execution),
frontend/coding/technology/UI guidance (owned lifetime, focus and states), security
guidance (auth compatibility, local-only test, no broadened access), analytics
guidance (source/scenario distinction and exact export parity), documentation and
project-memory guidance (dated, bounded claims). Host computer-use guidance was
applied to fresh access, actual UI, downloads and native screenshot diagnosis.

## Next owners

QA retains full visual/assistive-technology review and real non-Admin roles when
existing authorized identities become available. The release operator supplies an
approved source-backed isolated/staging origin, current/prior final artifacts,
operator access and recovery procedure. Engineering/QA then verifies complete
frontend rollback, all request families and deployment/source/model/publication
parity. Scoped Planning/regional cancellation is established; whole-application
or warehouse-job cancellation is not inferred. Prior isolated snapshots predate
these repairs. Client/adviser/model/publication and original-objective gates stay
separate. No whole FINAL QA, WP13 study or capstone completion is claimed.
