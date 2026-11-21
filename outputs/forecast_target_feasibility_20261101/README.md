# Attempt to reach below10% /5% forecast error

1 November 2026, Asia/Manila. **Target not reached.** User requested actual modeling work toward lower error. Interpretation: one-month forecast WAPE on the retained original-itemized company-PHP population and fixed calendar cases,not classification accuracy,medicine-unit demand or a changed aggregation. Original objectives and metric definitions are unchanged.

Data Analyst accountable. Supporting analyst owned the three new affine-extension source/test files and [execution packet](../online_ensemble_20261101/README.md). Primary owned the separate hindsight diagnostic,independent stdlib verification and canonical/memory integration. Existing dirty tree,running services,instructions,skills,memory and model/source contracts were inspected. No default model/source/runtime/warehouse/pin,approval or manuscript change.

## Plan and observable acceptance

Inspect earlier experiments to avoid repeating a failed hypothesis;freeze a bounded new delta and user targets before fitting;retain the same training scope and all19 development/7 retrospective audit/4 inspected extension origins;compare every candidate to four full-cohort baselines;freeze selection on development;test leakage/signed/zero/failure cases;retain all results;independently reconcile traces/metrics;report actual target attainment and limits. Target success requires WAPE strictly below10% or5%,plus existing ≥5% MAE gain against the strongest comparable baseline and absolute normalized bias≤5%. Scientific execution success is distinct from attaining the error target or operational acceptance.

Ordinary origin-known convex blends and residual corrections already exist. The new delta is only **jointly fitted simplex weights and a bounded signed intercept**,with trailing12/trailing24/all-completed-history windows. Four experts: last value,seasonal naive,mean3,mean6. Intercept cap is20% of the outer-origin trailing12 mean(abs(sales));training starts2020,uses only completed target months≤issue origin,and preserves signed observations. The study is a narrow extension,not an entirely new source of predictive information. No post-result expansion or tuning occurred.

## Actual execution

90new affine fits,120 exact inherited baseline predictions,210points,21stage/model groups,zero fit failures. Eight new tests passed before fitting and19 combined tests afterward. Source/code/environment/config identities were registered before execution and still match. [Metrics](../online_ensemble_20261101/study/metrics.csv), [development-only choice](../online_ensemble_20261101/study/selection.json), [full traces](../online_ensemble_20261101/study/results.json), [commands](../online_ensemble_20261101/commands.json).

| Model | Development WAPE,n19 | Retrospective audit WAPE,n7 | Inspected extension WAPE,n4 |
|---|---:|---:|---:|
| Retained mean6 baseline |71.66%|58.23%|56.53%|
| Joint affine,trailing12 |86.92%|61.55%|51.95%|
| Joint affine,trailing24 |78.12%|69.80%|56.76%|
| Joint affine,all completed history |79.22%|64.92%|56.76%|

No challenger passes the development improvement guard or either requested target. Mean6 remains selected;no model is promoted. Trailing12's four-case extension improvement cannot override its worse development result and −30.05% extension bias. Later windows were previously inspected and remain retrospective—not a new untouched test. Low training error,an isolated later improvement or95% interval coverage would not establish the requested forecast error.

## Optimistic family-specific feasibility bound

For nonnegative expert weights summing to1,any forecast lies between the smallest and largest expert prediction. Allowing the bounded intercept expands that interval. Even choosing its best point separately **after seeing each actual** cannot beat distance(actual,interval). Summing those minimum distances and dividing by sum(abs(actual)) gives an optimistic hindsight WAPE floor for this precise family.

| Window | Convex-only oracle floor | With allowed affine intercept |
|---|---:|---:|
| Development |27.34%|16.95%|
| Retrospective audit |32.49%|27.78%|
| Inspected extension |38.60%|31.62%|

Thus this registered bounded family cannot reach10% or5% on these fixed cases,even with an unattainable hindsight choice of weights/intercept. **This is not a universal lower bound for other models,legitimate features,new data or future performance.** It is not a forecast,selection score or operational result. The diagnostic uses future actuals deliberately and is marked ineligible for model selection. No case,spike,return or missing month was removed to achieve a smaller error.

[Oracle code](oracle_bound.py) independently reconstructs the four expert forecasts from retained source values,checks them against inherited predictions,and records [all case intervals and bounds](oracle-bound.json). Four hand-solvable positive/negative/zero interval assertions passed. This diagnostic did not change or expand candidate recipes.

## Independent verification and actual checks

`python -X utf8 outputs/forecast_target_feasibility_20261101/verify_affine.py --check-only` passes **14,303** stdlib checks over registered source/code hashes,210points/90new fit traces,inner origin/target cutoffs,expert formulas,weights/intercept limits,prediction and training-MAE reconstruction,21metric groups and unchanged development choice. [Initial verification receipt](independent-verification.json) is preserved;check-only emits a fresh result without replacing it. Forecast arithmetic tolerance1e−10 relative/1e−5 absolute;simplex tolerance1e−8. This verifies numerical consistency and constraints,not an independent implementation of the LP solver or live source attestation.

The supporting [test log](../online_ensemble_20261101/tests-final.txt) records19passing focused tests;the pre-fit log is retained separately. No application build/browser/runtime suite was necessary because models run offline and no consumer/default was changed. The data is a retained source-bound extraction;no fresh warehouse query or prospective issue/outcome was generated. Provider403 and new-source custody dependencies remain separate from these executable local experiments.

## Next decision/owner

Analyst/model owner should stop retuning this same bounded family toward an unattainable fixed-case target. Next work needs a distinct,predeclared hypothesis and genuinely issue-time-available information—for example documented order/contract timing or supported disaggregated sales histories if those records actually exist. Missing operational/customer facts must not be invented. Any changed target/aggregation is a separate business decision with its own evaluation,not fulfillment of the present10%/5% target. Keep actual temporal leads and strong baselines;report uncertainty where the series remains irregular. Source owner handles verified new history/inputs and model/business owners retain publication/usefulness decisions. No new data request or scope amendment was issued here.

Applied skills:analytics for targets/as-of/baselines/leakage and honest limits;database/business definitions for source identity and financial-versus-unit scope;coding/testing/technology stack for isolated registered implementation and meaningful failure checks;documentation for canonical evidence. Supporting model worker self-review and primary independent arithmetic/integration review;no independent human model acceptance. All original objective/model publication gates remain open.
