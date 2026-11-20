# Lagged activity and prior-portfolio feature experiment — 31 October 2026

**Executed12 new candidate recipes. No candidate passes the predeclared overall selection rule;existing one-month/ABC selections stay unchanged.**

Accountable Data Analyst;implementation/QA/documentation sequential,self-review. [Plan](PLAN.md), [startup](startup.json), [pre-fit registration](study/registration.json), [forecast choice](study/forecast-selection.json), [ABC choice](study/abc-selection.json), [forecast results](study/forecast-results.json), [ABC results](study/abc-results.json), [feature receipts](study/feature-receipts.json), [forecast CSV](forecast-metrics.csv), [ABC CSV](abc-all-metrics.csv), [collision diagnostic](feature-collisions.json), [independent verification](verification.json) and [commands](commands.json) retain actual scope. No candidate grid or selection threshold was revised after later results. FINAL QA/paper remain deferred.

## New implementation

`services/analytics_service/predictive/asof_features.py` adds versioned `origin_known_sales_features_v1`:

-19 lagged activity/calendar/financial features for one-month recorded-PHP forecasts,including prior transaction/eligible counts. Positive12-month absolute-sales normalization is fitted from each feature origin,and targets are next-month net sales divided by that origin's scale. Inner training targets never pass the outer forecast origin. Training-only centering/scaling. Absolute-error models weight observations by the origin-local scale so their normalized absolute-loss objective corresponds to raw PHP loss.
-Six forecast recipes:histogram MAE boosting(3/7 leaves),ridge(alpha1/10),median quantile regression(alpha.01/.1). Signed actuals stay signed;no future transaction counts,imputed missing months or physical demand claims.
-20 prior-only ABC raw fields:six existing historical inputs,four prior-class indicators,and ten prior-year portfolio share/rank/boundary/growth/history/return fields. These use exact recorded-label joins and only years before target_year. Missing historical measures remain explicit;training-only median imputation plus missing indicators produces40 columns. No product name/ID or current-year class enters the model matrix. Full historical portfolio membership is retrospective and does not prove historical catalog availability or verified SKU-family disjointness.
-Six ABC recipes:ordinary/class-balanced XGBoost depths2/3 and balanced logisticC.1/1.

The new runner `services/analytics_service/jobs/run_feature_accuracy.py` registers exact input/code/environment before fitting,freezes choices before scoring later target labels,and retains all forecast candidates and validation alternatives. Full as-of feature receipts are diagnostic lineage,not extra training inputs. Historical artifacts/old code and default selections are unchanged.

## Actual one-month results

180 new forecasts plus120 exact inherited baseline predictions produce300 points/30 model-stage groups. Same30-origin retained source schedule as the previous22-recipe research:19 development,7 retrospective audit and4 inspected extension cases. Development selection requires>=5% MAE gain against the strongest of all four complete baselines AND absolute normalized bias<=5%;otherwise keep existing mean6.

| Recipe / stage | WAPE | Signed normalized bias | Decision meaning |
|---|---:|---:|---|
| mean6 / development |71.66%|+2.83%|Strongest development baseline|
| quantile alpha.1 / development |68.08%|−10.24%|Lower absolute error,but fails bias guard|
| quantile alpha.1 / audit |59.18%|−50.32%|Worse than mean6 WAPE58.23%|
| quantile alpha.1 / extension |59.13%|−46.15%|Worse than mean6 WAPE56.53%|
| histogram3 / development |71.24%|−9.83%|Fails gain and bias guards|
| histogram3 / audit |51.30%|−42.22%|Audit improvement alone cannot select it|
| histogram3 / extension |75.70%|−31.61%|Worse than mean6|

Both ridge variants perform poorly in development(WAPE224.68%/153.60%). They are retained as unsuccessful results,not dropped. Small training sets range24–63 examples for19 raw features;this is a limitation,not a proven sole cause of model failure. Every candidate/stage and reference is in the CSV. One-month research selection remains mean6. No new operationally approved model or error target is established.

## Actual ABC results

Six development fits were completed. Eight models×83 validation cases plus the selected baseline on140 retrospective2025 and210 partial2026 cases produce1014 saved cases and50 overall/cohort groups. No new challenger was refitted or scored on later target labels because none meets the validation macroF1 gain>=.02 with no A-recall loss.

| Validation model,n83 | Accuracy | MacroF1 | A recall |
|---|---:|---:|---:|
| PriorABC persistence |60.24%|0.5367|54.55%|
| Portfolio logisticC.1 or1 |59.04%|0.5414|54.55%|
| Portfolio XGBoost depth2 ordinary |62.65%|0.5093|45.45%|
| Portfolio XGBoost depth3 balanced |60.24%|0.5240|45.45%|

Logistic improves macroF1 by only0.00461,below the required0.02. XGBoost's higher raw accuracy costs macroF1 and A recall,so it is not an accepted overall improvement. Persistence remains selected;the later baseline scores are not a new XGBoost audit.

The feature-collision diagnostic finds43 distinct input vectors among83 validation cases.41 cases share one identical vector but have three different actual classes(3A,15B,23C). Under deterministic predictions from exactly these vectors,the maximum possible correct count **on this fixed sample** is65/83(78.31%). This is a diagnostic ceiling for these available features and these observed labels,not a bound on future data,additional legitimate features,probabilistic metrics or all pharmaceutical classification. It does not authorize adding future product names/current-year sales to distinguish them. Recorded labels are not certified new SKU launches or stable account identities.

## Verified next available input

An independent retained-source check finds81 months of positive recorded sales and negative corrections that reconcile exactly to the2020-01–2026-09 forecast net-sales source. `next-input-readiness.json` records unique calendar normalization,zero net mismatches and exact positive+negative conservation. This supplies a concrete next hypothesis:separately model positive sales and financial corrections,then reconcile signed net forecasts. No component forecast has been fitted in this turn and no improvement is inferred from input availability.

The first direct string join usedYYYY-MM-01 againstYYYY-MM and falsely matched zero months. Its receipt is retained as `next-input-readiness-first-calendar-mismatch.json`;the actual dates were then inspected,first-of-month ISO dates validated and uniqueYYYY-MM keys reconciled. This was a verification-harness calendar mismatch,not real missing company history. No failed receipt is counted as passed source evidence.

## Verification and limitations

18 focused tests pass(7 new feature tests,8 existing ABC tests,3 independent report-metric tests). New tests cover future-source mutation,currency scaling,inner target cutoff,hand activity/share/growth arithmetic,missing history,prior-feature/current-target isolation,training-only preprocessing and strongest-baseline/bias/audit-selection guards. Seven new tests also passed before fitting.

The standalone stdlib verifier passes86579 checks over all registered inputs/code/preserved files,300 forecast points,30 forecast score groups,3175 as-of feature receipts and historical portfolio calculations,training-only transformer statistics,1014 classifier cases/50 confusion/cohort groups,CSV parity,both frozen choices,collision counts and81-month signed component reconciliation. It imports no project feature,model,metric or selection functions. It recomputes feature/metric arithmetic;it does not independently reimplement tree/logistic training or turn correct software into accurate forecasts.

All later outcomes were already inspected in prior work. Pre-fit registration here does not create a fresh untouched test. Small/overlapping retrospective cohorts and source-vintage uncertainty remain. No claim of statistical significance,causal transaction-count effect,prospective accuracy or original-objective completion. Previous lead3/6 bias-correction results remain recorded separately and were not overwritten or retuned.

No fresh warehouse query,Gold/model/source/publication pointer change,API/UI change,account/role/CORS edit,Next build,commit,push,deployment,chapter or original-workspace write. Existing migration Next/gateway processes remain running;CIM used because manage_task unavailable. All pre-existing analytical/test files and16 protected artifacts retain their hashes. Graphs and Paper:no project change. Pipeline and Documentation affected.

Recheck from migration repository root:

```powershell
python -X utf8 -m unittest services.tests.test_asof_features services.tests.test_abc_evaluation services.tests.test_report_forecast_metrics -v
python -X utf8 outputs/accuracy_features_20261031/verify.py
```

Register new executions into a new empty directory using the exact arguments in `commands.json`;never overwrite a completed study or relabel the historical audit as unseen.

## Next owner/action

Analyst/model owner:preregister and test the already-reconciled positive-sales/negative-correction component hypothesis for one-month PHP forecasting,with same-case direct baselines and strict bias/strongest-baseline gates. It is input-ready,not model-ready. For ABC,additional algorithm sweeps on indistinguishable missing-history inputs cannot establish reliable cold classification;prioritize a documented prediction-time catalog/attribute contract if a genuine existing source supports it,or keep explicit unavailable/low-information status. Do not fabricate product attributes,accounts,clinical mappings,vintages or unavailable operating records. Source/model/forward-evaluation approvals remain separate. FINAL QA and paper stay deferred;no broader acceptance gate is closed.

Applied guidance:Data Analyst/worker/execution contracts;analytics/database for as-of financial target/cohort and exact source joins;coding/testing/stack for isolated offline recipes and leakage guards;documentation for bounded evidence/handoff. Self-review;no external reviewer/subagent result claimed.
