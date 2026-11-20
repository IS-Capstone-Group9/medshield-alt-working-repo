# Model reporting closeout — 2 November 2026

Accountable subtask role: Data Analyst, with Frontend Engineer presentation responsibility. Handoff to root Orchestrator. Paper remains deferred. This packet consolidates retained results; it does not refit, activate or approve models.

## Delivered

- [Forecast matrix](forecast_series_model_lead_matrix.csv): 410 company/regional/pilot model × stage × calendar-lead rows, including explicit unavailable recipes and MIMAROPA/Bicol history. PHP financial targets and HOSPITAL ampoules remain separate.
- [ABC matrix](abc_comparative_matrix.csv): 40 evaluated/cohort rows plus four explicitly unassessed held-out XGBoost rows; confusion counts, all class support/precision/recall/F1 and selection identity retained.
- [Reproducible checker](build_report.py) uses only stdlib Decimal/confusion/calendar arithmetic, without application scoring imports. [Receipt](verification.json) binds all saved input bytes by SHA-256. Run from repository root: `python -B -X utf8 outputs/system_first_20261102/models/build_report.py`.
- Company tournament point availability now shows the actual saved missing reason, matching the export and regional panel, rather than describing every unavailable result as a missing dependency. The compiled production-handler regression checks every displayed reason.

## Conclusions and boundaries

2024 validation prior-year ABC macro-F1 is 0.536737 with A recall 0.545455, versus depth-2/depth-3 XGBoost macro-F1 0.432079/0.434671 and A recall 0.363636. Neither challenger meets the frozen gain/recall guard. The comparative conclusion is **validation-only for XGBoost**. Only baseline scores exist in later 2025/partial-2026 windows; no held-out challenger or calibrated-probability claim is made. This resolves the reporting gap without changing the frozen evaluation or selecting from inspected later data. A stronger challenger test requires a separate declared protocol.

Company mean6 lead-one WAPE remains 71.660928% development, 58.229127% retrospective audit and 56.529574% inspected extension. All are substantial errors; `100 − WAPE` is not forecast accuracy. Development chooses mean6 at lead one; other leads retain seasonal-naive under the frozen rule. Audit/extension cannot select a replacement. Nine Prophet recipes are unavailable in this retained tournament execution; older fitted Prophet studies retain their historical scope.

CALABARZON supports this registered complete-history financial study. MIMAROPA/Bicol have 56/81 and 38/81 eligible months and are unavailable under this design. Missing months remain missing, not zero. The documented BUPIRIGHT pilot covers two exact 4 mL labels/HOSPITAL channel; its 18-month research window, four methods, leads one/three and 40 predictions do not establish territorial unit-demand performance. Real external-feature benefits, prospective validity, source completeness and operational approval remain separate gates.

## Fresh verification

| Check | Actual result | Evidence |
|---|---|---|
| Independent retained arithmetic | 10,681 checks pass; 410 forecast and 44 ABC rows | `verification.json` |
| Gateway ABC/tournament/regional/unit suites | 40/40 pass, zero skips, isolated HTTP/provider fixtures | `gateway-tests-unsandboxed.txt` |
| Compiled company handlers/chart/table/CSV | 198 views / 1,980 points pass | `tournament-ui-tests.txt` |
| Compiled ABC handlers/matrix/class/case/CSV | 60 views pass; 20 unevaluated, four empty scopes retained | `abc-ui-tests.txt` |
| Compiled regional handlers/chart/table/CSV | 198 supported views / 1,980 points plus unavailable regions pass | `regional-ui-tests.txt` |

Initial sandbox gateway run had 28 pass/three `fetch failed` localhost failures (`gateway-tests.txt`). Approved rerun outside sandbox, with the actual unit suite included, passed 40/40. The failed attempt is preserved. No build or shared service start occurred. These are current isolated checks over inherited predictions, not fresh warehouse reads, signed-in/native browser QA, new historical feature-availability verification, release acceptance or human approval.

## Ownership, skills and review

Changed application files: `frontend/services/api/tournament-research.ts`; `frontend/e2e/tournament-research-contracts.cjs`. Pre-existing dirty edits are retained. Required guidance read/applied: worker operating model/execution contract, Data Analyst and Frontend Engineer roles; analytics frameworks (same cohort, calendar leads, negative results), database standards (source identity), frontend standards/UI rules (availability), coding/testing standards (minimal fix and focused regressions), technology stack (gateway-only runtime). Canonical business definitions/predictive operations and current study audit informed claim boundaries.

Review mode: subtask self-review and independently implemented arithmetic; root owns integrated review/types/lint and final code manifest. Root/QA next verifies named integrated delivery. Source/model owners retain external/identity/prospective gates. No manuscript, objective score, source candidate, runtime model selection or publication decision changed.
