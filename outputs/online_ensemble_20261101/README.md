# Narrow joint-affine forecast extension — 1 November 2026

**Executed:90 new origin-local affine LP fits. No candidate passes the registered improvement rule or requested<10%/<5% WAPE target;mean6 stays selected.** No source/default/model/publication pointer changed.

Supporting Data Analyst owned only three new implementation/test files and this packet. Required analytics,coding,testing,stack and database skills were read/applied;current business definitions/source/research contracts consulted. Parent owns integration,independent numerical verification and project-memory record. This packet records implementer self-review,not independent human/model acceptance.

## Why this is a narrow extension

Prior [accuracy improvement](../accuracy_improvement_20261031/README.md) already evaluated convex absolute-loss blends,switches and separate capped residual bias corrections. Those are not relabelled as new work. The parent approved only one bounded delta:jointly estimate four simplex baseline weights and one signed intercept in a single L1 linear program. Three fixed recipes use trailing12,24 or all eligible completed inner origins. The intercept is bounded by±20% of the outer-origin trailing12 mean absolute recorded net sales. No recipe was added after seeing results.

Source/target remain original itemized all-buyers net-sales PHP,contracts excluded,training from2020-01. The retained schedule is exactly19development,7retrospective-audit and4already-inspected extension origins,one calendar month ahead. Each inner baseline forecast requires12months history;its target must be observed by the outer origin;at least8 completed inner cases are required. Actual signed values are not clipped or zero-imputed. An all-zero scale or LP failure is explicit;failed cases are retained and make the whole corresponding score group unavailable rather than shrink the cohort.

[Registration](study/registration.json) binds source/reference/code/Python/numpy/scipy identities and the exact configs,schedule,target and choice rule before execution. Source identity matches the retained reference;baseline outer predictions are recalculated and crosschecked to1e−12relative/1e−6PHP absolute tolerance. [Trace/results](study/results.json) retain each inner origin,training actual and baseline vector,weights,intercept/cap,scale,training objective,current baseline vector and final prediction. New code remains byte-identical to registration.

## Actual results

| Stage | mean6 WAPE | Affine12 WAPE | Affine24 WAPE | Affine-all WAPE |
|---|---:|---:|---:|---:|
| Development,n19 |71.66%|86.92%|78.12%|79.22%|
| Retrospective audit,n7 |58.23%|61.55%|69.80%|64.92%|
| Inspected extension,n4 |56.53%|51.95%|56.76%|56.76%|

All90 fits succeeded;210 total predictions include120 exact inherited four-baseline cases. There are21model/stage groups. The isolated extension improvement for affine12 is not a development-selected improvement;its extension normalized bias is−30.05%,and its development errors are worse. The choice was written after development and before later-stage scoring. [Frozen selection](study/selection.json) retains mean6;candidate-pass,below10 andbelow5 flags arefalse. [All metrics](study/metrics.csv) retain every baseline/challenger and error/bias result. No cherry-picking of the inspected extension or metric replacement.

The fixed guard is≥5% development MAE improvement versus the strongest complete baseline plus absolute normalized bias≤5%. User targets are WAPE strictly<10% or<5% in addition to that guard. WAPE is100*sum(abs(prediction−actual))/sum(abs(actual));signed normalized bias uses the same denominator and prediction−actual sign. All outcomes were previously inspected:these results are retrospective research,not an untouched confirmation or prospective performance.

## Implementation and checks

- [Model](../../services/analytics_service/predictive/online_baseline_ensemble.py):normalized joint L1 LP,nonnegative weights summing1,bounded intercept,origin-only features/traces and explicit numerical failures.
- [Runner](../../services/analytics_service/jobs/run_online_ensemble.py):exclusive pre-fit registration,no overwrite of executed/partial study,source/baseline parity,development freeze and whole-cohort failure handling.
- [Tests](../../services/tests/test_online_baseline_ensemble.py):hand constant/linear examples,signed/currency scaling,future mutation,inner cutoff/weights/cap/objective,missing/nonfinite/zero input,solver failure,selection and exclusive registration/partial-output refusal.

Before fitting,8new tests passed ([log](tests-before-fit.txt)). After execution,19new/existing accuracy/report tests passed ([log](tests-final.txt));registered code hashes remain unchanged. Actual commands/outcomes are in [commands](commands.json). Source/code/reference history and default selections were not rewritten. No cloud request,runtime service,UI,source/master/category/model approval,procurement action or manuscript change.

Register/execute from repository root:

```powershell
python -X utf8 -m services.analytics_service.jobs.run_online_ensemble --mode register --source outputs/wp4_forecast_tournament_20261030/source.json --reference outputs/wp4_new_tournament_20261030/results.json --output outputs/online_ensemble_20261101/study
python -X utf8 -m services.analytics_service.jobs.run_online_ensemble --mode execute --source outputs/wp4_forecast_tournament_20261030/source.json --reference outputs/wp4_new_tournament_20261030/results.json --output outputs/online_ensemble_20261101/study
python -X utf8 -m unittest services.tests.test_online_baseline_ensemble services.tests.test_accuracy_improvement services.tests.test_report_forecast_metrics -v
```

These study commands already ran;do not rerun register/execute against the completed study directory. Reproduction needs a separately named empty directory and preserved current registration identities. Missing/invalid data never triggers a fallback fit. Parent's independent model-family feasibility diagnostic is separate and was not used to expand/tune this grid.
