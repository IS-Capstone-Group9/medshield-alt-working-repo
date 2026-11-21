# MedShield optimization steps 1–6

The work started on 2 November 2026 and resumed on 5 November 2026, Asia/Manila.
Orchestrator owned integration. Backend, Frontend/BI and Data Analyst workers
owned their scoped changes. Client answers and business tolerances were deferred
at the user's direction.

| Step | Engineering result |
|---|---|
| 1. Baseline | Both profiles captured three client-cold sessions, three authenticated reloads and 49 authenticated reads across five routes. The same harness recorded response times, bytes, browser resource work and numerical fingerprints. |
| 2. Client clarity | Existing model explanations and the human review rubric were carried forward. The explanations report historical error and evidence limits using current validated gateway responses. See the [prior source-bound client evidence](../client_model_evidence_20261102/README.md). |
| 3. Gateway controls | One statement budget covers queueing, submission, polling and chunks. Shared admission and result caches enforce capacity. Request IDs and JSON timing headers help trace queue and warehouse work. Shared reads retain their own cancellation ownership. |
| 4. Frontend work | The dashboard refreshes summaries for affected pages and refreshes every page when the source changes. The [native benchmark](frontend/measured-summary.json) measured 5,370 → 450 DOM calls for 30 single-page updates and 3,560 → 620 for 20 hidden-page updates. Three repeated runs preserved readouts, exports and lifecycle behavior. |
| 5. Offline evaluation | The [unit evaluator](models/README.md) calculates forecasts once per origin and lead. Calls fell from 50 to 10 and median evaluation time fell from 3.74 to 2.70 ms with exact output parity. The earlier company, ABC and unit studies were rechecked against their registered inputs and retained results. |
| 6. Integration | Gateway regressions, frontend checks, isolated builds and live checks are recorded below and in the final receipt. |

The operating model, architecture, and security guidance kept the same
Databricks Gold analytical and Supabase identity boundaries. The code changes
cover `backend/src/databricks*.ts`, source validation and snapshot ownership,
`backend/src/requestContext.ts`, `backend/src/server.ts`, the frontend output hub,
the offline evaluation wrapper and focused test fixtures. See the [API contract](../../docs/API.md)
and [execution settings](../../docs/SETUP.md#gateway-execution-settings).

## Live timing comparison

| Workload | Before median | After median | Successful reads before / after |
|---|---:|---:|---:|
| Client-cold login to dashboard ready | 5.64 s | 8.87 s | 3 / 3 sessions |
| Authenticated reload | 0.97 s | 1.84 s | 3 / 3 sessions |
| Summary | 159 ms | 316 ms | 20 / 20 |
| Dashboard status | 159 ms | 421 ms | 20 / 20 |
| Monthly sales research | 5.82 s | 23.11 s | 3 / 2 |
| ABC research | 9.06 s | 28.94 s | 3 / 1 |
| Medicine-unit research | 5.13 s | 13.26 s | 3 / 3 |

The [before profile](before/live-profile.json) ran on 2 November and the
[after profile](after/live-profile.json) ran on 5 November with freshly started
local verification processes. Provider and process state differed across days.
The [comparison](live-comparison.json) includes p95 and all failed samples in
route timings. Successful numerical fingerprints match on all five routes.
The after run returned 46 of 49 successful responses. Two 503s recorded zero SQL
submissions during observed authentication timeouts. The third followed two ABC
source submissions and its underlying failure is unclassified. The before
gateway lacked SQL timing counters. The observed live regression remains open
for a controlled repeat on stable identity and warehouse services.

## Verification

- [Final gateway suite](backend/verified.tap) passes 117 tests, including deadline,
  capacity, cancellation, source and scope isolation, authenticated route shapes
  and explicit failures. A snapshot fixture needed the new request-context
  dependency wired in. The initial failure is retained in `focused-final.tap`.
- [Frontend worker evidence](frontend/verification.json) records 10 native cases,
  13 compiled installer configurations and scoped lint/types. The integrated
  hook lifecycle harness now models DOM `append` and passes its eight cases.
- [Offline evaluation evidence](models/README.md) records 18 passing tests, 612
  fresh prior-study checks and 194 profile verification checks. The faster unit
  workload used roughly 1 KB more median traced allocation.
- Frontend types and full lint passed. Both isolated builds passed. The initial
  isolated frontend copy omitted the `types` directory, which caused its type
  check to fail. The source inventory was corrected and the build passed with
  its own cache. See [frontend build](frontend-build-final.log),
  [backend build](backend-build-final.log) and [build source inventory](isolated-build-source.json).
- The [standalone smoke](standalone-smoke.json) verified anonymous login and 11
  static assets on a temporary loopback process. Authenticated browser checks
  use the separate local development target.
- The [final live run](live-final.log) passed three authenticated flows. It
  covered all three explanation panels at narrow and desktop widths, keyboard
  operation, source failure and recovery, and same-source API, chart, table and
  native CSV agreement. The earlier sign-in timeout is retained in
  `integrated-browser/`. Temporary development verification processes were stopped
  after the final checks.

The [verification manifest](verification.json) records the checked files,
individual receipts and remaining gates. The gateway capacity settings follow
the existing three-query default with new queue and cache limits. The frontend
benchmark justified narrowing observer work. It did not require a startup
module split. See the [gateway settings](../../docs/SETUP.md#gateway-execution-settings).

## Client decisions deferred

The [review record](../client_model_evidence_20261102/client-understanding-review.json)
holds the pending walkthrough and decision tolerances for sales, ABC and units.
The client or facilitator owns attributed comprehension answers. The model and
source owners need reviewed identities, legitimate forecast-time evidence and
controlled later observations before prospective evaluation. The current model
research evidence and publication gates govern those decisions.
