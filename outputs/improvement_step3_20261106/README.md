# Step 3 / Phase 2 gateway reliability — 6 November 2026

Accountable: Orchestrator, with Backend, Database (read-only) and QA responsibilities performed sequentially; self-review. Request: continue after UI clarity. User steering asked what the retired panel is and whether it is relevant. Explained that its superseded-allocation results are historical audit evidence and recommended removing its Forecast presentation. **No presentation choice was recorded**, so that panel/request was preserved.

## Outcome

Implemented overlapping monthly-source sharing, safe disconnect metrics and one bounded read-only connection-establishment retry. **80 backend tests passed.** Final five direct bursts returned **40/40 successful active-route responses**, all matching pre-change numerical fingerprints and source identities. Five actual browser Forecast loads also succeeded on every active route, settling in **10.805, 12.707, 13.539, 12.226 and 10.805 seconds**.

This is a bounded local result, not a general reliability guarantee or agreed latency SLA. The retired panel still generates its expected 503 on each browser load. The panel decision, agreed target and full query-plan inspection keep complete Phase 2 acceptance open. Do not advance model claims or infer business/publication acceptance from these checks.

## Evidence and changes

- `backend/src/originalResearch.ts`: current, rolling and tournament readers now share the same in-flight pinned monthly Gold query. They still validate their own artifacts, source identities and metrics. Only overlapping work is shared; success/failure is evicted before a later read. The first HTTP reader cannot cancel this shared source. Injected executors remain isolated.
- `backend/src/rollingResearch.ts`, `tournamentResearch.ts`: consume that shared read without changing SQL, eligibility or output values.
- `backend/src/databricks.ts`: retry only `UND_ERR_CONNECT_TIMEOUT`, once per conservatively recognized read-only statement, after a 100 ms delay inside its original deadline and admission slot. Mutations, uncertain SQL, resets, HTTP failures and response-body failures do not receive this retry. An outage still returns unavailable.
- `backend/src/requestContext.ts`: exposes retry counts via `Server-Timing`/logs and records one safe `gateway_request_aborted` event for an abandoned HTTP request. No query text, bodies or credentials are logged by the new metric event.
- Three tests under `backend/tests/`: new `research-monthly-sharing.test.ts`; updates to `databricks-runtime.test.ts` and `request-context.test.ts`.
- `backend/scripts/inspect-forecast-warehouse.ts`: GET-only warehouse/history inspection with allowlisted output; no SQL text, query/account IDs or credentials retained.
- `docs/API.md`: documents behavior and the operator check.

No frontend file, source pin, analytical definition, model, warehouse setting or approval changed in this phase. No commit, push, merge or deployment. [before-identity.json](before-identity.json) and [final-identity.json](final-identity.json) bind revision, timestamps (UTC with Asia/Manila context), dirty tree/diff and final file hashes. All Step 2 file hashes and the three original user documentation diffs were independently checked unchanged.

## What was observed

Initial serial reads succeeded on all eight active routes. The initial concurrent gateway burst succeeded in 14.237 s; a browser visit succeeded in about 20 s with only the retired route's expected 503. Header metrics showed up to about 3.8 s cumulative queue wait on some concurrent routes. This did not reproduce the previous active-route failure or prove queueing was its sole cause.

Code inspection found three independent reads of identical pinned monthly SQL. A focused executor test verifies three overlapping consumers submit one query, preserve zero/null semantics, survive the first caller's disconnect, and re-read after both success and failure. Later provider failure cannot return a prior completed success.

**Retained failed intermediate check:** after sharing alone, five bursts returned 39/40 successes. Round 4 took 22.064 s. Round 5's regional route returned 503; provider timing identified `UND_ERR_CONNECT_TIMEOUT` during submission, with about 10.6 s spent establishing a connection. All 39 successful responses matched controls. This justified the narrow connection retry. The intermediate failure is retained in after-bursts.json, after-metrics.json and fingerprint-comparison.json; it is not counted as a pass. No independently packaged intermediate source snapshot was retained; its exact stage is described here.

Final five direct bursts took **14.045 / 10.775 / 13.190 / 10.297 / 12.123 s**, with 40/40 successful responses and 40/40 numerical/source identity matches. [Final burst results](final-bursts.json), [parity](final-fingerprint-comparison.json). No connection retry was triggered in the final direct/browser sample; isolated tests establish retry behavior. Do not attribute all observed speed variation or the absence of later failures to the retry.

Browser checks reload the same authenticated dashboard between visits, wait for the core source state ready, click Forecast, and wait for tracked gateway reads to settle (45 s observation ceiling). Each visit calls all eight active routes plus the retired route. All active routes returned 200 on all five visits; all five obsolete requests returned expected 503. [Browser events/timings](browser-five-loads.json), [final screenshot](forecast-final-desktop.png). Timings begin at Forecast navigation and exclude initial login/core loading. Local caches and warehouse warmth vary across samples; these are not matched cold-start trials or multi-user capacity evidence.

## Reproduction and acceptance

Gateway: from `backend/`, `node --require ../outputs/live_perf_followup_20261105/provider-probe.cjs --import tsx src/server.ts`, with `GATEWAY_REQUEST_METRICS=1`. Frontend: from `frontend/`, `node node_modules/next/dist/bin/next dev`. Login values are supplied only to ephemeral runner environment fields; no login state, tokens or live traces saved.

Direct measurement: authenticated POST `/api/auth/login`, then complete each GET response before stopping the timer. Read eight routes serially for controls, then `Promise.all` the same eight per burst. Each complete GET has a 120 s client ceiling. [route-measurements.json](route-measurements.json) records exact query strings, timing headers, phase/round, source identities and numerical hashes. Numerical projection keeps numbers, booleans and nulls, omits string values and known volatile timestamp/cache-age fields; source identity strings are compared separately. Hash comparison is a separate projection/reconciliation check, not a fresh mathematical proof of each analytical formula.

Final backend command, from `backend/`:

```text
node --import tsx --test tests/request-context.test.ts tests/databricks-runtime.test.ts tests/research-monthly-sharing.test.ts tests/originalItemizedSource.test.ts tests/originalResearch.test.ts tests/rollingResearch.test.ts tests/tournamentResearch.test.ts tests/purchaseCapacity.test.ts tests/planningGateway.test.ts tests/planningScenario.test.ts
```

| Criterion | Result | Actual check / evidence |
|---|---|---|
| Backend source, request context, capacity and planning checks | PASS | 80/80, exit 0; backend-tests-final.tap. Includes 77 earlier cases plus 3 retry cases, not 157 distinct cases |
| Cancelled consumer cannot poison shared source | PASS (isolated) | Existing cache/source tests plus research-monthly-sharing test; no disruptive live outage injected |
| Source outage stays explicit; failed shared reads are not cached | PASS (isolated) | Forced HTTP 503/fresh-read recovery, original source and runtime cases |
| Retry cap, mutation/uncertain-SQL/reset/HTTP denial, original deadline/abort | PASS (isolated) | databricks-runtime tests; no live retry claimed |
| Backend source TypeScript | PASS | `npx tsc --noEmit -p tsconfig.json`; backend-types-final.log |
| Backend scripts TypeScript | PASS | `npm run typecheck:scripts`; backend-script-types.log |
| Five direct active-route bursts | PASS in sample | 40/40 responses; final-bursts.json |
| Numerical and source identity preservation | PASS | All 40 final responses match the serial controls; final-fingerprint-comparison.json |
| Five browser loads with zero unexpected errors | PASS in sample | browser-five-loads.json; no pending requests; five expected obsolete-route 503s |
| Proposed 20 s local threshold | Observed below threshold in final sample; agreement NOT VERIFIED | Both final direct and browser samples below 20 s; earlier 22.064 s failure retained |
| Retired panel/request decision and removal of console 503 | NOT VERIFIED / OPEN | User requested explanation/relevance, did not select removal or preserved explanation; frontend unchanged |
| Warehouse state and recent query metrics | PASS, read-only sample | warehouse-inspection-final.json, HTTP 200 for state/history |
| Full query-plan contents, production/multi-user or cold-load acceptance | NOT VERIFIED | Only plan availability states and metrics inspected; no general SLA established |
| Existing UI/user changes preserved | PASS | final-identity.json compares prior hashes |
| Services stopped, ports 3000/5000 free | PASS | cleanup.json and Get-NetTCPConnection check |
| Scoped whitespace | PASS | `git -c core.whitespace=cr-at-eol diff --check -- backend docs/API.md` |

## Warehouse/operator finding

The GET-only inspection found RUNNING, one 2X-Small serverless PRO cluster (min/max 1). The final 20 recent queries were FINISHED: median statement duration 333 ms, maximum 1,393 ms. None reported an overloading-queue timestamp. Three reported a plan exists; plan contents were not opened. This recent sample can include other readers and is not a uniquely tagged controlled experiment. It does not establish zero queueing at every time or justify a sizing change.

The operator should investigate provider connectivity and correlate route/SQL admission timing with fuller query profiles before considering warehouse capacity changes. No sizing, persistent caching, source ingestion/rebuild or warehouse lifecycle operation was performed. Official endpoint/field contracts consulted: [warehouse GET](https://docs.databricks.com/api/warehouses/v1/get-warehouse), [query history](https://docs.databricks.com/api/query-history/v1/list-queries). Missing metrics remain absent.

## Guidance, cleanup and remaining ownership

Applied repository operating/execution contracts with one accountable owner; read Backend/Database roles and skills; reused current product-management, architecture, analytics, coding/stack, security and testing guidance. These informed immutable input sharing, no stale fallback, conservative retries, sanitized metrics and separation of fixture/live evidence. No independent reviewer participated.

Own browser/service trees were stopped; ports 3000/5000 are free. Login variables/token were cleared from runner memory. Runtime/provider logs retain sanitized timing evidence; no raw analytical response rows were saved. Source/warehouse credentials remain server-side.

**Phase 2 remains open:** Adrian decides whether to remove the obsolete Stored predictive research section (recommended) or keep a short explanation and skip its request, and agrees the load target. Backend/QA then integrates that choice and rechecks the dependent browser flow. Data operator owns deeper plan/cold/concurrent-user verification. Adviser/model/source gates remain unchanged; no model experiment or acceptance is implied. The next model phase should not be reported started or complete while these phase gates remain unresolved.
