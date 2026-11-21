# ABC research Gold connection and Product review

31 October 2026 · Accountable role: Orchestrator. Bounded WP6 consumer delivered;
the full sales/external implementation and original objectives remain partial.
Review mode: implementer self-review and a separately written Fraction/count
oracle, not a separate person reviewer or attributable client acceptance.

## Readiness, plan and ownership

Inspected operating/execution guidance, current dirty tree, running services,
connected memory, implementation plan/status/current state and retained receipts
before editing. Backend tsx watcher parent 34604 and Next dev 13860 belong to the
migration checkout. No manual restart or Next build. The original workspace,
chapters and existing originalItemizedSource test edit were outside ownership.
No new dependency, source fact, schema, category/mapping approval or model pointer.

Goal: let a reviewer examine the frozen financial-label ABC experiment, including
its weak cohorts and missing results, without mistaking it for observed ABC,
accepted SKU classification, clinical priority or operational stock guidance.
The frozen artifacts and original Gold support this research slice. Its source
features are prior-year financial/support values; exact-label disjointness is
not verified SKU-family disjointness. The stronger feature/family specification
in the proposed WP6 plan is not silently claimed as fulfilled.

Plan: package exact retained protocol/prediction/report identities; reconcile
fresh Gold inputs; add immutable readback and protected route; implement typed
Product review/export states; test actual handlers; stage and verify a retry;
independently reconcile current exports; update canonical guidance and memory.

| Observable acceptance | Actual result/evidence |
|---|---|
| Frozen evidence preserved; no fitting or implicit approval | artifact.json binds exact inherited protocol/registration/selection/prediction/report hashes; all activation/identity/unit/publication flags false |
| Current original dataset/fact/receipt/key/catalog/policy/Delta and complete aggregate inputs match | Fresh 8,872 product/year and 4,182 comparison-month groups match exact value hashes; source drift/missing/duplicates reject |
| Cases, prior-year cutoffs, cohorts, confusion counts and metrics agree | 1,032 cases/433 members/40 groups; gateway/client recomputation and separate Fraction/count verification |
| Development selection stays frozen | prior_abc retained; no later-period selection or fabricated held-out challenger |
| Empty support and unassessed models remain distinct | Zero evaluated support/null rates versus unavailable model/support/rates; only supported case exports enabled |
| Source quality survives API/table/CSV | Target/feature status arrays, explicit unreviewed-export label counts, CSV provenance; counts are labels, not transactions |
| Actual UI/export behavior clears stale state | 60 compiled scopes, source/reload/malformed/outage/race/disposal checks; five native scopes/eight downloads and reload disable/recovery |
| Product renderer and existing consumers remain intact | Marked research tables survive actual cleanup; 52 backend/19 Python tests, types/lint and board regression pass |

Business impact is retrospective model review. Architecture remains offline
Python → controlled Gold candidate → validated TypeScript gateway → Next client.
Security uses existing authenticated access, fixed scope and safe source failures;
CSV strings guard formula prefixes, tables use textContent, and no server secret
enters the browser. Source SQL comes only from an exact byte-pinned package.

## Changed paths

- `services/analytics_service/jobs/package_abc_research.py` packages existing
  evidence without training; `services/tests/test_package_abc_research.py` checks
  actual membership/contract and altered-source rejection.
- `backend/src/abcResearch.ts` reads one Gold key, verifies fresh inputs and
  recomputes cases/cohort metrics/selection; `backend/scripts/stage-abc-research.ts`
  implements prepare/apply/verify in the existing candidate table.
- `backend/src/server.ts`: authenticated `/api/sales/abc-research`, rejects all
  supplied query filters and returns safe 503 on analytical inconsistency.
- `frontend/services/api/abc-research-model.ts`, `abc-research-panel.ts` and
  `frontend/hooks/use-dashboard-runtime.ts`: independent period/model/cohort
  controls, confusion/per-class/case tables, quality status and two CSV downloads.
- `frontend/services/api/descriptive-products-runtime.ts`: preserve explicitly
  marked research tables during illustrative-table cleanup.
- `backend/tests/abcResearch.test.ts` and
  `frontend/e2e/abc-research-contracts.cjs`: actual route/model/panel/cleanup checks.
- Canonical API/database/current-state/status/testing/objective guidance updated.

## Gold identity and staging

Artifact SHA-256 is
`5620b4d9af3b79258d0f687b00d102e7e3ea3625c78d70906c0ec460ba453dac`;
Gold key is `abc_<artifact_sha256>` in the existing
`workspace.medshield_gold.fact_forecast_run_candidate`. The source remains the
original itemized fact at Delta 0. Forecast `original_`, `rolling_`, `unit_` and
`tournament_` candidates retain their existing contracts and pointers.

`staging/` retains prepare, one insert, exact readback, zero-insert retry and the
first response. `stage-final/` retains fresh final source controls/response after
adding explicit per-case source provenance; the artifact and Gold row did not
change. Both final prepare and verify were read-only. Staging is not business
publication, and candidate storage grants no model or procurement approval.

Actual staging sequence from backend:

```powershell
node --import tsx scripts/stage-abc-research.ts ../outputs/wp6_abc_ui_20261031/artifact.json ../outputs/wp6_abc_ui_20261031/staging --prepare
node --import tsx scripts/stage-abc-research.ts ../outputs/wp6_abc_ui_20261031/artifact.json ../outputs/wp6_abc_ui_20261031/staging --apply
node --import tsx scripts/stage-abc-research.ts ../outputs/wp6_abc_ui_20261031/artifact.json ../outputs/wp6_abc_ui_20261031/staging --apply
node --import tsx scripts/stage-abc-research.ts ../outputs/wp6_abc_ui_20261031/artifact.json ../outputs/wp6_abc_ui_20261031/staging --verify
node --import tsx scripts/stage-abc-research.ts ../outputs/wp6_abc_ui_20261031/artifact.json ../outputs/wp6_abc_ui_20261031/stage-final --prepare
node --import tsx scripts/stage-abc-research.ts ../outputs/wp6_abc_ui_20261031/artifact.json ../outputs/wp6_abc_ui_20261031/stage-final --verify
```

Use new destinations rather than overwriting existing preparations/responses.
No source ingestion, source/master mutation or operational release was executed.

## Actual company findings and limits

The 27 October fit is inherited; no new fit or calibration occurred. Four models
have 83-case 2024 validation evidence. Only majority and selected prior_abc have
140-case 2025 test and 210-case partial-2026 results. Held-out XGBoost remains
unassessed; selected baseline probabilities are absent. Development XGBoost raw
probabilities are explicitly uncalibrated and validation-only.

| prior_abc cohort: all | Cases | Macro-F1 | Balanced accuracy | Accuracy | A recall |
|---|---:|---:|---:|---:|---:|
| 2024 development validation | 83 | 53.67% | 53.68% | 60.24% | 54.55% |
| Retrospective 2025 test | 140 | 43.79% | 45.91% | 60.71% | 42.11% |
| Partial January–September 2026 | 210 | 36.64% | 38.69% | 67.62% | 16.00% |

Overall accuracy does not hide weak A recall. Two 2025 labels with unclassified
targets were excluded from three-class evaluation; the panel states this. Two
2025 test label cases and all 210 partial-2026 label cases have unreviewed-export
target provenance. These are source-label cases, not transaction counts. Missing
prior observations are not zero sales. The 2026 extension is not annualized.

Retrospective target-observed membership is not verified true catalog cold-start;
aliases may cross exact-label partitions. Revised Gold does not prove issue-time
historical availability. Partial-year class comparisons, unreviewed inputs,
absent selected-baseline probabilities and nonclinical/noninventory labels limit
use. No operational benefit, accepted classifier, scope amendment or score gain.

## Checks, recovery and reproduction

`checked-checks.json` binds current code hashes, actual commands, Asia/Manila times,
logs and exit codes: 52 scoped backend tests, 19 Python tests, backend/frontend/
script types, frontend lint, 60 compiled actual-handler scopes and existing board
check pass. Initial `checks.json` and `final-checks.json` retain earlier attempts.
Native testing caught the Product renderer deleting the new panel. The explicit
marker fixed that boundary. The first cleanup-test mock also returned that marker
for illustrative tables; its failed result is retained, the mock was corrected,
and the checked suite passes. Source-quality refinement followed before final
captures. Earlier `compiled-final/` and `compiled-reviewed/` are historical;
current verification uses only `compiled-checked/` and `native/`.

`verify.py` imports no application/model calculation. Independent Fraction/count
metrics, source/artifact/member identities, frozen selection and current compiled/
native table/CSV checks pass **60,687 assertions**. Identity/count/null checks are
exact; rates use absolute tolerance 1e-12. `verification.json` owns the actual
final command/time/result. Earlier 182/149/17 broad receipts retain their original
dates; they were not relabeled as newly run.

From root, use a new compiled destination:

```powershell
node frontend/e2e/abc-research-contracts.cjs outputs/wp6_abc_ui_20261031/stage-final/response.json outputs/new_abc_ui_check
python -X utf8 outputs/wp6_abc_ui_20261031/verify.py
python -X utf8 outputs/wp6_abc_ui_20261031/seal.py --check
```

`manifest.json` binds dirty implementation/docs/evidence bytes and HEAD; HEAD
alone does not identify this checked tree. The seal is evidence integrity only.

Fresh browser discovery returned no bound tab; a fresh localhost tab used the
existing signed-in Admin. Five observed scopes cover selected test baseline,
partial no-prior cohort, empty test cohort, unassessed held-out XGBoost and
validation XGBoost. Eight actual metric/case downloads reconcile. Reload clears
both exports and recovers. Full-page screenshot retains the actual panel;
viewport/clip captures were unreliable and stay labeled observations. No full
responsive/accessibility/all-role or controlled remote rollback approval follows.

Next engineering/model/analyst owners extend eligible territorial/unit cohorts
and source-bound real/prospective studies where supported. Reviewed identity,
clinical/account/as-of and operating-data gaps remain explicit constraints,
without repeated intake requests. QA retains full native/recovery/rollback;
researcher/client/adviser retains manuscript and attributable acceptance.

Skills applied: current product-management-frameworks, business-analysis and
architecture guidance for bounded ownership/acceptance and dependency order;
backend/frontend/database/security/analytics/coding/testing/technology-stack and
UI rules for fixed Gold inputs, prior-only features, honest denominator/absence
states, protected routes, source provenance, actual handlers and independent
metrics; documentation standards for canonical contracts and dated handoff.
Previously read current guidance was reused where scope/content stayed aligned.
