# PHP tournament Gold connection and Forecast review

30 October 2026 · Accountable role: Orchestrator · bounded WP4 integration.
The full sales/external implementation remains partial. Review mode is implementer
self-review plus a separately written numerical oracle, not an independent person.

## Readiness, ownership and acceptance

Before editing, inspected the dirty tree, running services, connected project
memory, execution plan/status/current state and retained integration receipts.
The backend tsx watcher (parent 34604) and Next dev (13860) belong to the migration
checkout. They were left running; no manual restart or Next build. The original
workspace, chapters and existing originalItemizedSource test edit were outside
write ownership. No new package or framework.

The next supported outcome was a consumer for the already registered 22-recipe
PHP tournament. It is not a regional/unit study or accepted forecast. Existing
original/rolling/unit readers and their model selections remain separate.
Plan: validate artifact/current Gold controls; implement readback and protected
route; implement a typed separate panel; test real handlers and failure cases;
stage through the established insert-only candidate flow; reconcile actual
Gold/native exports; document and update memory.

| Acceptance | Evidence |
|---|---|
| Current dataset/receipt/key/Delta/policy/catalog and complete monthly inputs match retained execution | Gateway source checks; fresh staging/readback monthly.json; independent canonical monthly hash |
| One immutable candidate, exact readback, no duplicate retry or source/model pointer mutation | stage-plan, stage-receipt (insert true), stage-retry (false), stage-verification (false); existing candidate table only |
| Correct origin/target/lead, actuals, training-only scale, scores and development selection | 1,980 point checks; 198 groups; backend and separate Python recomputation |
| Missing predictions stay null; incomplete recipes cannot win; no future/unit/clinical/approval inference | All 22 recipes retained; 81 unavailable groups; false flags and explicit limitations |
| Table/chart/CSV agree for requested window, lead and model | 198 compiled production-handler views/1,980 export rows; four native Admin table/download scopes |
| Source/reload/failure/validation change clears stale results/exports, including races | Compiled handlers and native reload disable/recovery observations |
| Existing current-source and board behavior remains intact | 39 focused/regression backend tests, board compiled check, workspace/script types and lint |

Business value: compare recorded-sales financial research at a chosen lead and
inspect its errors without turning it into a purchase decision. Data/security:
no schema change, original Gold fact stays pinned at Delta 0; authenticated fixed
scope, bounded named-key candidate reads, safe failure responses and text-only
table rendering. Python remains offline. No source/reference/identity approval.

## Delivered paths and contract

- `backend/src/tournamentResearch.ts`: exact artifact/source identities, fresh
  monthly controls, complete calendar/model case coverage, per-origin seasonal
  naive training scale, recomputed error/MASE groups and development-only rule.
- `backend/scripts/stage-tournament-research.ts`: prepare/apply/verify using the
  existing `workspace.medshield_gold.fact_forecast_run_candidate`; registered
  code checks, insert-only MERGE, immutable conflict/readback checks and retry.
- `backend/src/server.ts`: authenticated fixed-scope `/api/sales/tournament-research`,
  400 for any supplied filters, safe 503 on missing/inconsistent analytical source.
- `frontend/services/api/tournament-research.ts` and dashboard hook: separate
  Forecast chart/table/model comparison/CSV; independent filter controls;
  validated identities, calendar, metrics and selection; lifecycle cleanup.
- `backend/tests/tournamentResearch.test.ts` and
  `frontend/e2e/tournament-research-contracts.cjs`: actual route/client functions
  and compiled production event handlers; isolated DOM does not prove native QA.
- Canonical API/database/current-state/status/testing/objective guidance updated.

Gold stores exact artifact `6f48c17c1e581864a42b5e34acc0747eff008fc7e8b87155e8bab0562d92055d`
under `tournament_<artifact_sha256>`. Registration is
`de9493b198e85768cbdbd42ea05ebb52618c51fd93cae020cc086d2eecc03c65`.
All 107 current monthly controls match the existing original research history.
The retained fit executed at 19:52 on 30 October; this continuation reads it and
does not relabel that fit as new. No model fitting or future forecast generated.

## Actual findings and interpretation

There are 19 development origins, seven retrospective-audit origins and four
inspected-extension origins per lead. The 1,980 attempted predictions comprise
117 complete groups and 81 unavailable Prophet groups (dependency absent during
the retained fit). Unavailable values and errors stay blank in CSV, never zero.

The development rule references `mean_6` at lead 1 and retains `seasonal_naive`
at leads 3 and 6. This changes no existing model selection or pointer. In the
four-case extension, lead-1 mean_6 WAPE is about 56.53%, MAE PHP 6,813,187.96 and
MASE about 1.68. Lead-3 seasonal-naive WAPE is about 48.81%. These substantial
errors do not establish accepted operational accuracy or business benefit.
Different leads target different months; compare models within a stage/lead.

Scales use history only through each origin, training start January 2020 and
seasonal lag 12. Error sign is prediction minus actual. MASE below 1 uses a
training benchmark scale; it is not proof of superiority on the same holdout.
Revised historical inputs lack verified issue-time vintages; both audit and
extension have already been inspected. No untouched prospective claim, calibrated
interval, DM significance, unit/TP consequence, clinical urgency, complete company
coverage or regional pharmaceutical forecast is added. The Decision Board's
regional-unit forecast remains unavailable.

## Actual checks and reproduction

`checks.json` records actual commands, Asia/Manila times, exit codes and checked
dirty-code hashes. All 39 selected backend tests pass, including 12 new tests;
backend/frontend/script types, frontend lint, all 198 compiled views and board
regression pass. Missing legacy rolling/unit fixtures were detected before suite
selection; those unchanged suites are not claimed as newly run. Earlier
182-backend/149-Python/17-verifier receipts retain their execution dates.

`verify.py` imports no application/model calculation. It independently verifies
the artifact/current monthly hash, origin-local scales, signed/absolute/squared
errors, support/MASE, development selection and final compiled/native exports.
`verification.json` retains its final actual assertion count and command time.
Final reconciliation passes 52,229 assertions. Its first attempt detected an
empty final native observation array; the empty file remains retained and all
four views/downloads were recaptured before the passing check. This was an
evidence-capture defect, not a numerical or application pass.
Tolerances: PHP/metric arithmetic max 1e-8 absolute or 1e-10 relative; rendered
two-decimal PHP values within 0.0051. Nulls/keys/flags/identity/support are exact.

From root, use a new compiled output destination:

```powershell
node frontend/e2e/tournament-research-contracts.cjs outputs/wp4_tournament_ui_20261030/staging/response.json outputs/new_tournament_check
python -X utf8 outputs/wp4_tournament_ui_20261030/verify.py
```

The actual stage sequence, from backend, was:

```powershell
node --import tsx scripts/stage-tournament-research.ts ../outputs/wp4_new_tournament_20261030/results.json ../outputs/wp4_tournament_ui_20261030/staging --prepare
node --import tsx scripts/stage-tournament-research.ts ../outputs/wp4_new_tournament_20261030/results.json ../outputs/wp4_tournament_ui_20261030/staging --apply
node --import tsx scripts/stage-tournament-research.ts ../outputs/wp4_new_tournament_20261030/results.json ../outputs/wp4_tournament_ui_20261030/staging --apply
node --import tsx scripts/stage-tournament-research.ts ../outputs/wp4_new_tournament_20261030/results.json ../outputs/wp4_tournament_ui_20261030/staging --verify
```

Do not overwrite existing preparation, response, receipt or export files; use
new destinations. `manifest.json` binds implementation and retained evidence
bytes, including dirty changes. A byte seal is not publication approval.
Check the existing seal with
`python -X utf8 outputs/wp4_tournament_ui_20261030/seal.py --check`.

## Native scope, limitations and next owner

Fresh browser discovery returned no bound tab; a fresh localhost tab used an
existing signed-in Admin session. `native-final/` retains actual lead-1/3/6
reference and unavailable Prophet table/download observations plus reload
clearing/recovery. `native/` and `compiled/` retain earlier observations before
minor final presentation/assertion refinements; final assertions use only
`native-final/` and `compiled-final/`. Full responsive/accessibility/all-role,
controlled remote rollback and attributable client/adviser acceptance remain open.

Engineering/model owners next implement source-bound eligible ABC classifier
readback/consumer integration. Analyst/source owners retain longer compatible
territorial/unit cohorts, reviewed therapeutic/account/as-of dependencies and
real evaluations. Prospective outcomes require elapsed future observations;
unavailable operating records remain constraints, not repeated intake requests.
Researcher/client/adviser retains manuscript and attributable acceptance. No
original-objective score changes or whole-plan completion.

Skills applied: product-management-frameworks for bounded measurable scope;
business-analysis/architecture guidance reused for dependency/claim boundaries;
backend/frontend/database/security/analytics/coding/testing/technology-stack
standards and UI rules for typed readback, noninflating source checks, origin
availability, explicit missing states, auth, actual handlers and numerical checks;
documentation standards for current contracts, inherited receipts and handoff.
