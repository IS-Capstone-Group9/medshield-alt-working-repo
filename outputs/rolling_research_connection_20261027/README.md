# Rolling-research comparison connected — 27 October 2026

Adrian authorized a separate comparison for the evaluated monthly-refresh run and
asked when to complete each specific objective. Accountable Orchestrator; sequential
backend/database/frontend/QA self-review. Applied repository product-management,
architecture, backend, database, frontend/UI, analytics, security and testing skills.

## Delivered

Refresh **Forecast → Monthly-refresh forecast research · Unpublished**. Choose
one- or three-month lead, a frozen model configuration and either 2025 or
January–September 2026 audit. Chart, exact table, errors and CSV use the same cases.
The selected reference is mean_6 at both leads; selection was based on development
lead 1 with a lead 3 guardrail, not retrospective audit rankings.

The existing fixed-origin research panel, last_value selection and candidate are
preserved. The new panel has separate DOM IDs, chart instances, request/response
state and disposal. Audit/lead/model controls are local to each experiment;
Analysis filters do not change the frozen all-buyers itemized PHP scope. Contracts
remain excluded, source completeness unknown, substantial errors/underprediction
explicit and operational/financial/model approvals false. No future window is
offered. Both experiments remain research, not verified medicine demand.

New CSV metadata appends refresh policy, forecast lead and protocol SHA without
reordering existing columns. Each exported row retains true issue month/target
month/lead, signed error, dataset/table/Delta/policy, receipt/monthly/input/artifact
hashes, run identity and false approval flags. Different leads are never pooled
into a single score. Fixed-year versus rolling comparisons have different issue
times and cannot be described as identical-horizon gains.

## Candidate and runtime boundary

One new row was inserted into the **existing** Databricks
`workspace.medshield_gold.fact_forecast_run_candidate` table, keyed by
`rolling_2ac1325764efdac012f83a8c84fe622ffa190aefdc17acfdc9e000e1ea7d5245`.
The prepared plan, first insertion receipt and dated identical-retry receipt are
retained here. Retry reads the same immutable row and makes zero table writes.
No schema, original Gold/CSV, release pointer or operational model was changed.

- Artifact SHA: `2ac1325764efdac012f83a8c84fe622ffa190aefdc17acfdc9e000e1ea7d5245`.
- Execution/run: `353d0287c012078f09e4895cc5c1d546d4ac8ff09e8a0ca795a01708b1b94c35`.
- Protocol SHA: `72628dcae4570e17a0903cfc0924adeea272728a0b6a3ed0c0ef69070f50ae2a`.
- Dataset: `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`.
- Original source: `workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates`, Delta0.

The new authenticated `GET /api/sales/rolling-source-research` accepts no query
filters. Its reader validates the actual active original release, receipt/key and
approval contracts, new row key and exact artifact bytes, fresh 107-month Gold
digest, all 1,722 saved observed targets and all 126 error groups. It serves two
independent 441-case views, each with 21 configurations and real forecast leads.
Changed source/hash/duplicate row, missing warehouse or malformed payload fails
closed. Invalid query returns 400; required failure returns safe 503. Credentials,
private diagnostics, local JSON, Python jobs, historical runs and Supabase analytics
never supply runtime substitute measures. Fixed-source route is unchanged.

Staging follows the existing prepare/apply/verify publication path and byte-preserving
SQL helper, with saved registration/code/selection and current source validation.
It reports a candidate, not model activation. `training_cutoff` identifies the
latest fitted origin August 2026; September 2026 is the latest observed target.

## Actual verification

- [Actual reader and fixed-view preservation](live-verification.json): fresh
  Databricks original source/candidate reads, all score checks, 882 served cases,
  fixed hash/last_value unchanged.
- [Backend tests](backend-tests.tap):31 passing cases covering both readers,
  source/hash/version/approval failures, actual authenticated route code,400/503,
  legacy research and original STL regressions.
- [Compiled rolling UI](frontend-check.json): all 882 cases across 84
  model/lead/window chart/table/CSV selections, unsupported futures refused,
  separate IDs/lead controls, stale clearing/recovery and disposal races.
- The original compiled UI regression also passes all 441 cases/42 exports,
  including prior-source nullable future behavior; evidence remains in the
  original connection packet, freshly rerun for this shared-panel change.
- Backend source/scripts and frontend types, scoped frontend lint, runtime health/
  route authentication/frontend availability and documented link/diff checks pass.

Signed-in visual/responsive review remains **unverified**; compiled checks use
isolated DOM/Chart models. No browser/session permission bypass occurred. Fixture
failures during development (selected-model expectation and DOM innerHTML getter)
were corrected before the final passing checks. No new model training occurred.

Reproduce from `backend/`:

```powershell
node --import tsx scripts/stage-rolling-research.ts ../outputs/original_rolling_evaluation_20261027/run/evaluation.json ../outputs/rolling_research_connection_20261027 --verify
node --import tsx scripts/verify-rolling-research.ts
node --import tsx --test tests/rollingResearch.test.ts tests/originalResearch.test.ts tests/extension-research.test.ts tests/originalStl.test.ts
npm run typecheck:scripts
node node_modules/typescript/bin/tsc -p tsconfig.json --noEmit
```

From repository root: `node frontend/e2e/rolling-research-contracts.cjs` and
`node frontend/e2e/original-research-contracts.cjs`. From frontend: source noEmit
and scoped lint on `services/api/current-research-panel.ts` and
`hooks/use-dashboard-runtime.ts`. Preparation for a fresh stage directory uses
`--prepare`, then `--apply`; differing existing records cannot be replaced.

## Objective closure starts now

The [retained objective sequence](../objective_finish_plan_20261026/SEQUENCE.md)
already defines the whole-project dependencies. Current source/layer and research
evidence supersedes older preparation statuses; do not rerun unchanged ingestion.
The near-term focus after this connection is **SO1 current-source closure**, not
another company-PHP forecast experiment. Existing supported work counts as evidence,
but only its actual checked scope can close a clause.

| Objective | Next completion work | What still limits closure |
|---|---|---|
| SO1: performance and decomposition | Connect the dedicated original-source baseline, supported territory/matched-period YoY, signed contributions and territorial/conditional daily diagnostics; verify API/chart/table/CSV parity. | Attributable regional coverage, reporting/assumption limits, origin-safe SO3 linkage and actual scoped acceptance. |
| SO2: commercial priorities/classification | Finish current-source Pareto/ABC and territory/account priorities; evaluate the retained XGBoost classification task and reviewed slow-mover meaning. | Comparable SKU/account/location evidence and inventory availability; sales absence alone is not dead stock. |
| SO3: demand forecast/urgency | Use explicit product/unit/territory targets, issue-time disease/rainfall features, temporal evaluation and urgency labels. | Company PHP forecasts do not fulfill medicine-demand or external-regressor/urgency commitments. Actual quantity/source/error acceptance remains. |
| SO4: replenishment/planning | Verify real inventory, supplier lead/cost/expiry constraints, then evaluate feasible recommendations and pilot outcomes. | Inputs and acceptable demand are required; no invented stock or procurement execution. Actual improvement needs observation. |
| SO5: integrated DSS/control workflow | Continue authenticated end-to-end refresh/diagnose/prioritize/forecast/review/export, provenance and failure checks alongside other objectives. | Full intended workflow, retained alert/collaborative methods and scoped client/academic acceptance. |

This sequence does not require all independent SO2/SO3 tasks to wait for every SO1
gate; source-owner evidence gathering and SO5 QA can proceed alongside it. Paper
evidence integration proceeds with actual completed results; no objective percentage,
academic approval or operating benefit is inferred from this connection. No fixed
finish date is claimed without accounting for those dependencies.

Next: Adrian refreshes Forecast; Frontend QA performs the signed-in review when
available. Analyst/data/gateway engineering owns dedicated SO1 original-source
baseline integration as the next objective-closing implementation. Current source
and region/unit gaps remain explicit; existing missing-source-context questions
and successful notebooks should not be repeated.
