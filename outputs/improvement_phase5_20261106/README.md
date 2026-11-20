# Phase 5: local integration verification — 6 November 2026

**The bounded local technical checks pass. The wider improvement project remains open at its data, approval, prospective and independent-review gates.** No commit, push, merge, deployment, warehouse change or source/pin replacement occurred.

Accountable Orchestrator; QA, security and documentation responsibilities performed sequentially, same-agent self-review. Applied current product-management, testing, analytics, frontend, backend, security, coding/stack and documentation standards. Documentation standards informed reproducible commands and separation of fresh checks from inherited results; security guidance required environment-only login and safe retained evidence.

## Fresh results

- **67 frontend fixture cases pass:** 65 cases across eight affected specs, plus two login-environment failure checks. Fixtures cover page wording, chart/filter/export behavior, loading/unavailable states, no analytical substitution, retired-panel isolation, recovery and archival rendering.
- **100 backend cases pass:** purchase capacity, planning/weighted allocation, analytics formula examples, Databricks admission/retry/deadline behavior, cancellation ownership and original/rolling/tournament/regional/unit research readers.
- **35 offline Python cases pass:** measurement, rolling helpers, volatility intervals and ABC rank policy. These are synthetic/unit checks, not fresh real-data model experiments.
- Frontend TypeScript/lint, backend TypeScript/script types, generated CSV bindings and real-loopback cancellation checks pass.
- **Five authenticated live Forecast loads pass:** 15.513 / 12.778 / 10.755 / 11.229 / 9.020 seconds, each below the proposed local 20-second benchmark. All observed gateway GET responses were 200, all eight active Forecast routes loaded, and the retired research route was never requested. The live test also checks the reading-guide heading/limit and formal-score text. Phone/desktop captures show no horizontal overflow.
- **Direct route reconciliation:** 16/16 initial reads returned 200; all eight serial-versus-concurrent numerical fingerprints and source identity sets matched. Six prior-source comparisons passed immediately; two omitted-field checks passed after the harness repair below. All eight routes therefore match the prior source-identity controls. An unauthenticated analytical read returns 401.
- PD2 and PD3 frozen implementation/input registrations remain intact. Their earlier 1,336/5,593 independent-code numerical checks and historical experiment findings are inherited, not rerun. No model recipe was fitted, changed, selected anew or activated.

Timing starts at Forecast navigation after login/core readiness and waits for pending dashboard GETs; it excludes initial authentication/core load. The warehouse and caches may be warm, using one test identity on local source services. This is not cold-start, multi-user, hosted capacity or a contractual SLA. Live screenshots were checked for coarse layout at reduced display size; every research paragraph was not audited for readability by a separate person.

## Changes and retained recovery

`frontend/e2e/helpers/dashboard.ts` contained pre-existing hard-coded login fallbacks. They were removed: both login values must now be supplied through `MEDSHIELD_E2E_USERNAME` / `MEDSHIELD_E2E_PASSWORD`, otherwise the helper fails before navigation. `frontend/e2e/login-environment.spec.ts` checks both missing-variable cases without contacting an account. The live Forecast spec adds production-page reading-guide and objective-status assertions.

The initial `check_routes.py` report is deliberately retained as **FAIL** in [route-checks.json](route-checks.json): its identity projection omitted `fact_delta_version` and `source_table`. This produced missing-field mismatches on external regression and forecast validation, even though both reads succeeded and their fresh numerical/source projections were stable. The allowlist was extended to include those exact metadata keys. The same four reconciliation criteria were rerun on only those two routes; [route-identity-recovery.json](route-identity-recovery.json) passes. No product data, expected value or acceptance criterion was changed. Do not represent the initial report as a pass.

Fresh numerical hashes compare this turn's serial/concurrent responses. Their projection format differs from the older harness, so **old numerical-hash equality is not claimed**. Earlier before/after numerical parity remains inherited evidence in the [gateway packet](../improvement_step3_20261106/README.md); source table/version/dataset/policy/hash fields are compared directly against its controls. `check_routes.py` retains only hashes, counts, timings and source identity metadata, not raw response records or authentication material.

Login values were initially absent. The user supplied login direction during this turn; values were used only in temporary child-process environment variables, then cleared. Credentials, tokens and storage state were not written to project artifacts. No source pin or authentication configuration was changed to bypass access controls.

## Executed commands and evidence

From `frontend/`:

```text
npx tsc --noEmit
npm run lint
npx playwright test e2e/dashboard-filter-placement.spec.ts e2e/overview-analytics-sections.spec.ts e2e/graph-clarity.spec.ts e2e/chart-initialization-contract.spec.ts e2e/forecast-validation.spec.ts e2e/dashboard-recovery.spec.ts e2e/predictive-research.spec.ts e2e/analytics-output-hub.spec.ts --workers=2 --output=../outputs/improvement_phase5_20261106/fixtures
npx playwright test e2e/login-environment.spec.ts --workers=1 --output=../outputs/improvement_phase5_20261106/login-fixtures
node node_modules/@playwright/test/cli.js test e2e/predictive-research-live.spec.ts --workers=1 --repeat-each=5 --reporter=json --output=../outputs/improvement_phase5_20261106/live-results
```

Frontend TypeScript was run again after the additional live/helper contracts; `frontend-types-final.log` exits 0. Lint's configured production paths are unchanged after its passing run; e2e files are compiled/executed by Playwright and checked by TypeScript.

From `backend/`:

```text
npx tsc --noEmit -p tsconfig.json
npm run typecheck:scripts
node --import tsx --test tests/purchaseCapacity.test.ts tests/planningScenario.test.ts tests/planningGateway.test.ts tests/weightedPlanning.test.ts tests/request-context.test.ts tests/databricks-runtime.test.ts tests/research-monthly-sharing.test.ts tests/originalResearch.test.ts tests/rollingResearch.test.ts tests/tournamentResearch.test.ts tests/regionalForecastResearch.test.ts tests/unitBaselineResearch.test.ts tests/analytics-formula-crosscheck.test.ts
```

From repository root, with `PYTHONPATH=.` for Python:

```text
python -X utf8 -m unittest services.tests.test_measurement_contract services.tests.test_rolling_accuracy services.tests.test_volatility_intervals services.tests.test_abc_rank_policy
python -X utf8 outputs/improvement_step4_20261106/run.py check
python -X utf8 outputs/volatility_intervals_20261106/run.py check
node frontend/e2e/dashboard-script-bindings.cjs
node frontend/e2e/common-request-cancellation.cjs
python -X utf8 outputs/improvement_phase5_20261106/check_routes.py
python -X utf8 outputs/improvement_phase5_20261106/check_routes.py --recover-identities
```

Owned services ran current source: backend `node --import tsx src/server.ts`; frontend `node node_modules/next/dist/bin/next dev`. No frontend build ran. Recorded owned process trees were stopped; ports 3000/5000 are free. `.env` was not printed or edited. Logs, live reporter/receipts and screenshots are retained in this folder. `baseline.json` records the revision/dirty inventory; `identity.json` binds final checked files and timestamps. `cleanup.json` records process teardown.

## Acceptance by plan criterion

| Criterion | Status | Evidence / limit |
|---|---|---|
| Phase 0 baseline and safety evidence | PASS, inherited | [Baseline](../improvement_step1_20261106/README.md); current dirty/process inspection in baseline/cleanup records |
| Phase 1 clarity, loading/error distinction, charts, glossary and export contracts | PASS in selected current fixture scope | frontend-fixtures.log; 65 cases, including phone/desktop companion/guide contracts; prior full page audit remains inherited |
| Every live page interpreted by a separate reviewer | NOT VERIFIED | Product/QA reviewer still needed; current agent is the implementer |
| Retired request absent; five loads below proposed 20 s; no unexpected 503 | PASS, bounded local sample | live-report.json and live-verification.json, 5/5 |
| Gateway/planning/source/cancellation tests | PASS | backend-tests.log, 100/100; cancellation.log; bindings.log |
| Fresh route numerical repeat equality | PASS, 8/8 | route-checks.json, serial versus concurrent; old numeric format not compared |
| Prior dataset/table/version/policy/source identity preservation | PASS after harness recovery | Six initial comparisons plus two in route-identity-recovery.json; initial harness failure retained |
| Warehouse outage explicitly unavailable; shared cancellation does not poison source | PASS in isolated tests | Backend and browser fixture failure probes; no live warehouse outage manufactured |
| Warehouse sizing/plan optimization | No change; earlier inspection inherited | [Read-only plan](../improvement_step3_closeout_20261106/README.md); operator retains broader profiling |
| Model preregistration/integrity and honest negative results | PASS for bounded studies | Current frozen checks; [PD2 negative](../improvement_step4_20261106/README.md), [PD3 narrow retrospective guard](../volatility_intervals_20261106/README.md) |
| General 10–15% WAPE / ≤5% bias and future accuracy | FAIL / NOT VERIFIED respectively | Existing company errors remain high; no untouched future result or new point-model win |
| Phase 4 meaning/objective map and separate score status | PASS in technical scope | [Module map](../improvement_phase4_20261106/README.md), new live assertions; actual reviewer acceptance remains open |
| Phase 5 types/lint/browser/backend/offline/live selected checks | PASS | Named commands/logs above; this is not every repository test or distinct-role acceptance |
| Documentation, link consistency, final diff and memory | PASS | Final verification record and completed turn; unrelated edits preserved |
| Source review, adviser/client/model approval and prospective work | NOT VERIFIED / dependency-gated | Owners and next actions below; no approval inferred |
| Owned services stopped; ports and temporary environment cleared | PASS | cleanup.json and final inspection |

## Remaining gates and next owners

- **Adrian/adviser:** D1 per-series/horizon error wording and formal objective amendment/reporting inclusion. Original **12.5/33 = 37.9%** stays formal; proposed 25/25 technical credit is separate.
- **Adrian/client/source steward:** D2 reporting/forecast target and controlled all-recorded monthly inputs; business owner owns D3 large-document threshold. No base-series target was silently chosen.
- **Source/catalog stewards:** outstanding source lines/months and verified SKU/unit/pack/account meaning; only approved corrections through the controlled ingestion process.
- **Model/data owners:** reviewed external joins/vintages/dependency decisions; controlled November history before the registered December prospective issue and later scoring. Do not tune failed historical candidates or activate PD3 ranges from this guard alone.
- **Product/QA reviewer:** independent live-page interpretation and actual-user/role acceptance. **Operator:** broader cold/multi-user/hosted profiling if required. No messages were sent to these owners.

The local integration deliverable is reviewable. Required unverified human/data/prospective criteria keep the overall project open; passing engineering checks does not certify business outcomes, data completeness or procurement readiness.
