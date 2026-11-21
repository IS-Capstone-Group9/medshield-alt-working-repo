# Development-only accuracy improvement — 31 October 2026

**Measured error reductions at leads3/6 against the existing selected baselines;one-month and ABC improvement not achieved. Research candidates only.**

Accountable Data Analyst; implementation,QA and documentation sequential,self-review. [Plan](PLAN.md), [startup identity](startup.json), [registration](study/registration.json), [forecast choice frozen before later scoring](study/forecast-selection.json), [ABC choice](study/abc-selection.json), [all forecast results](study/forecast-results.json), [all forecast metrics](study/forecast-metrics.csv), [selected comparison including stronger baselines](selected-comparison.csv), [ABC cases/cohorts](study/abc-results.json), [tests](focused-tests.log), [independent verification](verification.json) and [commands](commands.json) retain actual evidence. No historical model/result overwrites,source/model/publication switch or runtime deployment. FINAL QA and paper editing remain deferred.

## What changed

`services/analytics_service/predictive/adaptive_ensemble.py` adds an origin-local adaptation experiment. It uses six transparent experts:last value,seasonal naive,mean3/6/12 andmedian6. At each outer origin and actual calendar lead,it reconstructs only inner forecasts whose target has already been observed. Ten fixed candidates were specified before fitting:

- Six convex absolute-loss blends:up to12/24 completed inner origins,with0/.05/.2 shrinkage toward mean6. Nonnegative weights sum to1;the LP objective includes explicit absolute forecast loss and weight distance. Positive origin-local scaling is reversed.
- Two switches:choose the expert with lowest recent completed-case MAE over up to12/24 origins.
- Two bias corrections:add the median completed-case residual to mean6,capped at half the recent six-month absolute sales level. This is correction of past forecast error,not injection of later outcomes or clipping actual source values.

The new `services/analytics_service/jobs/run_accuracy_improvement.py` registers both studies' code/source/environment before fitting. It saves forecast development choices before scoring the later stages. It also tests four fixed shallow XGBoost variants(depth2/3,ordinary/class-balanced),adding origin-known priorABC one-hot features to the existing six prior-year inputs and training-only missing-data preprocessing. Training labels alone determine sample weights. Current-year classes,product names andIDs never enter feature matrices. No cold cases are omitted from headline accuracy.

`services/tests/test_accuracy_improvement.py` checks exact hand trend correction,constant-series/convex weights,currency scaling,future mutation,inner target cutoff,missing-calendar rejection,prior-class/target isolation,hand class weights and development/validation-only selectors.

## Actual forecast results

Same retained original-itemized Gold PHP capture and same30-origin schedule as the22-recipe study:19 development,7 retrospective2025 audit and4 inspected2026 extension origins,each at leads1/3/6.1260 total points include900 new candidate forecasts and360 exact inherited baseline predictions.126 model/stage/lead score groups are reported. No imputation or changed target population.

Development selection under this new fixed research rule requires at least5% lower MAE than the existing per-lead selected reference,and absolute bias no more than1percentage point worse than that reference. It chooses `bias_w24` at lead3 and `bias_w12` at lead6;lead1 retains mean6. This is a separate research screening rule,not a change to the original model release gate. In particular,the selected development biases are−6.41%/−6.80%,so neither establishes compliance with the original absolute-bias≤5% promotion rule.

| Stage / cases per lead | Lead | Existing selected reference WAPE | Development-selected recipe WAPE | Relative MAE reduction |
|---|---:|---:|---:|---:|
| Development,n19 |3|103.15%|65.10%|36.89%|
| Development,n19 |6|101.46%|70.09%|30.92%|
| Retrospective2025 audit,n7 |3|63.97%|59.72%|6.64%|
| Retrospective2025 audit,n7 |6|68.92%|57.49%|16.59%|
| Inspected2026 extension,n4 |3|48.81%|32.65%|33.11%|
| Inspected2026 extension,n4 |6|53.22%|40.27%|24.33%|

References at leads3/6 are seasonal naive because those are the existing frozen selected references. Relative MAE and WAPE reduction agree only because each comparison uses the same actual cases and denominator. The new methods do **not** beat every alternative:the lowest observed audit baseline is last_value at lead3(WAPE39.84%) andmean3 at lead6(48.30%),both better than the chosen new recipes. These after-the-fact winners cannot be substituted as development selections. At extension,the new lead3 recipe32.65% slightly beats the best four-baseline alternative(mean6,33.65%);lead6 improves40.27% against the best baseline(seasonal naive,53.22%). All alternatives are retained,not hidden.

Lead1 is unchanged:development71.66%,audit58.23%,extension56.53% WAPE. Absolute errors and negative audit bias remain substantial. These are recorded company-PHP sales forecasts,not medicine-unit demand,territorial forecasts or stockout prevention. Leads use exact origin-to-target month distance;2026 extension lead1 targetsJan–Apr,lead3Mar–Jun andlead6Jun–Sep. Do not call these four-case results whole-year performance.

![Actual retained-error comparison](forecast-error-comparison.png)

All historical outcomes were already inspected in earlier work. Registration before this execution does not make them an untouched test. No hypergrid was revised after this run's audit. Gains are retrospective evidence and can be optimistic;overlapping multi-step errors are dependent. No significance or prospective-accuracy guarantee is claimed. The old active/frozen selections and original clause scores remain unchanged.

## Actual ABC outcome

Four new XGBoost fits were completed on development training rows. Class-balanced variants improve validation macroF1 to0.5153 compared with the old depth3 challenger0.4347,but still lose to priorABC persistence0.5367 and have worse A recall(45.45% versus54.55%). Ordinary variants also fail. No challenger meets the predefined +.02 macroF1/A-recall guard. Persistence remains selected;there is no claim that ABC accuracy improved overall.

848 saved cases cover6 validation models×83 cases plus the selected persistence baseline on140 retrospective2025 and210 partial2026 cases.40 score groups retain all/empty/cold/low-history/established cohorts. Because no challenger was selected,no new XGBoost model was refitted or scored on later stages. Persistence retains60.71% accuracy/macroF10.4379 on2025 and67.62%/0.3664 on partial2026. Missing prior-only information for never-observed labels remains a real limitation;recorded-label membership is not verified SKU-family/cold-launch truth. No added clinical/account facts were invented.

## Verification

19 focused tests pass(new8,existingABC8 and report-metric3). Eight new tests also passed before execution. Independent stdlib verification passes25121 checks over all input/code/preserved-file hashes,1260 keys/targets,900 new recipe predictions and calibration cutoffs,convex feasibility/objective bounds,126 forecast score groups/CSVs,848 classifier cases/40 confusion/metric groups and both development-only selections. It imports no project forecast,metric or classifier function. LP weight feasibility/objective recomputation is not a separate global optimality proof. Forecast accuracy is independently recomputed from actual saved cases,not inferred from tests.

The plotted PNG was generated using Matplotlib and visually inspected;labels,case counts and baseline distinctions are readable. No browser/whole-app FINAL QA,Next build,fresh warehouse query,model activation,publication,commit,push,deployment or original-workspace write. Existing gateway/Next dev processes were inspected via CIM because manage_task is unavailable,and left running. Prior protected chapters/test and all pre-existing analytical/test files remain unchanged.

Recheck from repository root:

```powershell
python -X utf8 -m unittest services.tests.test_accuracy_improvement services.tests.test_abc_evaluation services.tests.test_report_forecast_metrics -v
python -X utf8 outputs/accuracy_improvement_20261031/verify.py
```

To rerun the experiment,use the exact source/reference/protocol arguments in `commands.json`,register a new empty output directory,then execute. Existing results are not overwritten. Source/code/environment changes require a new registration.

Method references:[SciPy LP constraints and objective](https://docs.scipy.org/doc/scipy/reference/generated/scipy.optimize.linprog.html),[XGBoost estimator/sample-weight API](https://xgboost.readthedocs.io/en/stable/python/python_api.html). These support implementation semantics,not MedShield performance or approval.

## Next action / owners

Analyst/model owner:retain promising lead3/6 bias-correction recipes as unpublished candidates;prioritize one-month and ABC improvement using genuinely origin-known information rather than additional sweeps on the same audit. Any next study must preregister its added features/selection rule and distinguish development exploration from a future evaluation. Stronger-baseline comparisons and the existing stricter model/bias/data gates remain required before runtime integration. Source/domain owners retain actual unit/territory/clinical/account/vintage/operating-evidence requirements;do not repeat requests for unavailable operating records or invent facts. Existing future-issue protocol needs genuinely new controlled history;no prospective result can be manufactured today. FINAL QA remains deferred,and no business/model/publication/procurement approval or paper claim is closed by this scoped improvement.

Skills applied:analytics/database for comparable target/calendar/source and cohort trace;coding/testing/stack for isolated offline recipes and leakage/failure guards;documentation for reproducible bounded results. Review mode:self-review,no separate agents or external acceptance.
