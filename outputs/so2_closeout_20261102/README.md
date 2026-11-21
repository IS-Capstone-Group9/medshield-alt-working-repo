# SO2 comparative evaluation closeout — 2 November 2026

Accountable Data Analyst; supporting QA/documentation responsibilities performed sequentially (self-review). User requested completion of the **proposed** SO2, retaining recorded-product and supported delivery-area commercial review. Original SO2 commitments/approval records remain separate.

## Delivered

A separately declared **frozen-recipe retrospective comparator extension** now evaluates both original XGBoost configurations on exactly the same eligible label/year cases as majority and prior-year ABC in2025 and January–September2026. This supplies the previously absent challenger held-out-partition report without changing the original experiment, validation selection, dashboard research binding or runtime model.

[Declaration](declaration.json) was written before either new fit. It binds the original protocol/source, runner/package versions, inherited prediction/selection hashes, two fixed configurations, training/evaluation stages, metrics and no-reselection rule. Execution produced two fits from2,742 original training-partition observations through2024,1,400 predictions and40 model/stage/cohort summaries. [Results](results.json), [comparison CSV](model-comparison.csv), [predictions](predictions.json), [training preprocessing](preprocessing.json) and saved model files retain evidence identity. Both baselines reproduce their original later-stage cases exactly.

This is an inspected retrospective evaluation: original labels/outcomes were inspected before the old design, so neither that design nor this extension is a blind/untouched final test. Exact normalized source-label separation does not prove SKU-family separation or future catalog cold-start validity. Training-only medians/missing indicators use the original six prior-year features. No target-year financial input, test-stage training, early stopping, recipe tuning, threshold selection or later-score model reselection occurs. Partial2026 stays a separate window and is not annualized.

## Actual findings

| Evaluation window | Method | Cases | Accuracy | Macro-F1 | A recall |
|---|---|---:|---:|---:|---:|
| 2025 | Majority | 140 | 59.29% | 0.2481 | 0.00% |
| 2025 | Prior-year ABC | 140 | 60.71% | 0.4379 | 42.11% |
| 2025 | XGBoost depth2 | 140 | 63.57% | 0.4496 | 31.58% |
| 2025 | XGBoost depth3 | 140 | 62.86% | 0.4348 | 31.58% |
| Jan–Sep2026 | Majority | 210 | 66.67% | 0.2667 | 0.00% |
| Jan–Sep2026 | Prior-year ABC | 210 | 67.62% | 0.3664 | 16.00% |
| Jan–Sep2026 | XGBoost depth2 | 210 | 67.62% | 0.3664 | 16.00% |
| Jan–Sep2026 | XGBoost depth3 | 210 | 67.62% | 0.3664 | 16.00% |

Depth2 has a modest2025 macro-F1 increase of0.0117203 versus persistence, but lower A recall. Both2026 challengers give exactly the persistence class predictions. These findings do not warrant XGBoost superiority, replacement or operational inventory use. The **original2024 validation selection remains prior_abc**, unaffected by this retrospective report. Original validation results remain0.5367 persistence versus0.4321/0.4347 challenger macro-F1.

The declared research objective is comparative evaluation, not a promised classifier winner or high accuracy. Descriptive ABC/Pareto and financial review remain distinct from next-year classifier generalization. Derived source-label classes are not approved SKU/client-account identities. Empty cohorts retain null scores; all40 summaries retain counts/confusion matrices, class support, precision, recall/F1 and history cohort coverage.

## Verification

- `PYTHONPATH=services python -X utf8 -m analytics_service.abc_comparator_extension --mode declare --output outputs/so2_closeout_20261102`: declared before fitting; no overwrite of declarations.
- Same command with `--mode execute`: two actual saved fits, no warehouse writes; [execution log](execution.log). Completed results cannot be silently overwritten/refit.
- `python -X utf8 outputs/so2_closeout_20261102/verify_independent.py`: **8,514 independent checks**, [receipt](independent-verification.json). Separate Python Fraction/count arithmetic checks all1,400 case identities/targets/cohorts, train/test label separation, training medians,40 confusion/per-class/aggregate summaries and source/artifact bindings; tolerance1e-12. It does not import application metric code.
- `python -X utf8 -m unittest services.tests.test_abc_comparator_extension services.tests.test_abc_protocol services.tests.test_abc_evaluation`: **21 tests pass**, [receipt](tests.log). Includes wrong declaration rejection before fit, duplicate-execution rejection, original protocol/selection and exact saved-model reload predictions/probabilities. Existing original ABC tests pass.
- Original protocol/source code and retained protocol/results/selection/predictions were not modified. [Verification manifest](verification.json) records checked code/data/result hashes and original baseline identity. Documentation/source links and scorecard arithmetic were checked; no new build, browser or live warehouse query is claimed for this offline extension.

## SO2 completion and runtime boundary

The proposed SO2's five deliverables are evidenced: recorded product/area review, contribution/growth, Pareto/descriptive ABC, actual baseline/XGBoost comparison, and explicit evaluation/reporting closeout. The earlier [provisional checklist](../proposed_objective_progress_20261102/README.md) used five equal-weight deliverables per objective and awarded only half credit for final comparison scope. This extension earns that final half credit: proposed SO2 now5/5=100%; overall proposed checklist24.5/25=98%, with SO5 final whole-dashboard acceptance still partial. This is bounded technical/research delivery credit, **not original-objective acceptance, official academic grading, forecast accuracy or business/model approval**. The earlier96% snapshot remains dated history.

Existing [Product ABC gateway/UI](../wp6_abc_ui_20261031/README.md) continues to display the original source-bound validation comparison and selected-baseline audit. Its old XGBoost audit-unavailable cells correctly describe that frozen run. This separate extension is delivered as an offline report/CSV and integrated working-paper evidence; it is not falsely represented as the old dashboard run. No local files feed dashboard analytics. Any future dashboard integration of this extension needs a distinct verified warehouse candidate and gateway binding; no such runtime integration or activation is required to replace the existing valid original comparison, and none is claimed here.

## Canonical and paper updates

Current state, predictive operations and objective register link this separately scoped extension. Working Chapters4–5 add the new evidence without rewriting the earlier original-run findings; proposed guide links the report. New provisional score snapshot records SO2 closure and98% overall under the same checklist. Original objectives/manuscript source PDFs, past scores, approvals and model selection remain retained.

Applied guidance: Data Analyst/analytics-frameworks for fair same-population comparison, retrospective and negative-findings boundaries; database/business definitions for label/source identity and missing versus zero; coding/testing/technology-stack for offline execution, failure guards and saved-model reproducibility; documentation standards for dated original versus extension findings. No new dependency, credentials, source reingestion, geography mapping, browser fallback, operational improvement or human acceptance is introduced. Existing services/dirty user changes were preserved; process inventory was unavailable and no service/build operation was attempted.

Next: Engineering/QA owns final SO5 whole-dashboard revision/source acceptance. Source owner retains completeness/identity/mapping gates; adviser/client retains actual scope/business acceptance. A distinct warehouse integration owner is needed only if the study elects to expose this extra comparator run in the live dashboard later.

## Later SO5 acceptance checkpoint

The [final local integrated acceptance](../so5_acceptance_20261102/README.md) closes the remaining provisional checklist item; the [new dated snapshot](../so5_acceptance_20261102/updated-proposed-scorecard.json) is25/25=100%. This prior98% snapshot and original-objective scores remain retained.
