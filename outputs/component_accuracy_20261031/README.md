# Signed sales component experiment — 31 October 2026

**Executed the component hypothesis;no acceptable one-month improvement. Mean6 remains selected.**

Accountable Data Analyst;implementation/QA/documentation sequential,self-review. [Plan](PLAN.md), [startup](startup.json), [pre-execution registration](study/registration.json), [81 source months](study/source-components.json), [frozen development choice](study/selection.json), [all480 forecast points](study/results.json), [48 score groups](study/metrics.csv), [diagnostics](diagnostics.json), [independent verification](verification.json) and [commands](commands.json) retain actual scope. These are fixed statistical recipes with no learned coefficients;they are not12 newly trained machine-learning systems. FINAL QA/paper remain deferred.

## Implemented hypothesis

`services/analytics_service/predictive/component_forecast.py` validates exact first-of-month dates,unique keys,dataset identity,positive>=0,negative<=0,and positive+negative=recorded net. The existing original-itemized financial components reconcile to the saved source for2020-01–2026-09,81 contiguous months. Missing source months or mismatched financial scope reject rather than zero-fill. Negative adjustments are preserved;none are deleted or renamed as business causes.

The fixed grid is positive mean3/6/12 × negative mean3/6/12(nine),plus positive median3/6/12 × negative mean12(three). Forecast components use only dates<=origin,and combine by signed addition. The three same-window mean recipes are algebraic controls:mean(positive)+mean(negative)=mean(net). They cannot count as independent accuracy innovations.90 control points pass exact independent reconciliation within declared numerical tolerance.

`services/analytics_service/jobs/run_component_accuracy.py` registers sources/code/Python/recipes before execution,uses the same30 one-month origins and freezes development choice before later scoring. Baselines are last_value,seasonal_naive,mean3/6. A challenger must improve development MAE>=5% against the strongest complete baseline and retain absolute normalized bias<=5%. No gate was changed after seeing results.

## Actual result

360 component predictions plus120 exact inherited direct baselines produce480 points/48 score groups. Development has19 cases per recipe,audit7 andinspected2026 extension4. All comparisons preserve exact calendar lead,population,target and denominator. The choice remains mean6.

| Recipe / stage | WAPE | Signed normalized bias | Finding |
|---|---:|---:|---|
| Direct mean6 / development |71.66%|+2.83%|Strongest baseline|
| Positive mean6 + negative mean12 / development |71.63%|+2.83%|Only0.029 percentage-point WAPE reduction;fails5% gain gate|
| Positive median12 + negative mean12 / development |58.82%|−22.30%|Lower absolute error but fails bias gate|
| Same median recipe / audit |61.85%|−60.39%|Worse than direct mean6 WAPE58.23%|
| Same median recipe / extension |58.87%|−40.85%|Worse than direct mean6 WAPE56.53%|

The mean6/negative12 recipe is slightly worse on audit58.24% and identical on extension56.53%. Some other recipes win isolated later-stage comparisons,but those results cannot select a model. All48 groups are retained in the CSV. Lower development WAPE achieved by persistent underforecasting is a genuine loss/bias tradeoff,not an overall accepted improvement.

## What the components explain

Across these81 recorded months,positive eligible sales sum to₱515,165,004.00 and negative corrections to−₱1,522,815.58,conserving₱513,642,188.42 net. Absolute corrections are0.2956% of positive sales in aggregate. This small overall share does **not** imply every month is negligible:October2020 corrections reach25.58% of that month's positive sales. The source values stay intact.

For this registered scored period,changing correction windows while retaining positive mean6 produces negligible error change. Moving to positive medians changes the sales-level forecast substantially and introduces underforecast bias. This weakens the hypothesis that separating correction forecasts alone will solve the current one-month error. It does not prove corrections never matter or establish the cause of irregular sales. Observed invoice/billing sales remain different from unconstrained medicine demand.

## Verification

8 focused tests pass(5 new component tests,3 existing report-metric tests). They cover hand conservation and direct-mean equivalence,future mutation,currency scale,invalid signs/source identity/dates/duplicates/gaps and development-only gain/bias guards. Five new tests also passed before execution.

4697 independent stdlib checks pass over input/code/preserved-file hashes,source dates/81 signed-source months,all480 point keys/actuals/forecasts,90 direct-mean controls,48 complete-cohort score groups,CSV parity,development-only selection,component profiles and stage comparisons. No project model/metric function is imported by the verifier. These checks establish arithmetic/source integrity,not a forecast-accuracy target or business/model approval.

All historical outcomes were already inspected;registration here does not make a new untouched test. Small retrospective cohorts,dependent errors and historical-vintage uncertainty remain. No uncertainty intervals,statistical significance,prospective evaluation or operational benefit is claimed. Previous3/6-month research findings and unsuccessful feature/ABC studies remain unchanged.

No fresh warehouse query,runtime/API/UI change,model/source/publication switch,role/account/CORS change,Next build,commit,push,deployment,chapter or original-workspace write. Existing migration Next/gateway services were observed through CIM because manage_task unavailable,and left running. All pre-existing analytical/test files and16 protected chapter/test artifacts retain hashes. Pipeline/Documentation affected;Graphs/Paper:no project change.

Recheck from migration root:

```powershell
python -X utf8 -m unittest services.tests.test_component_forecast services.tests.test_report_forecast_metrics -v
python -X utf8 outputs/component_accuracy_20261031/verify.py
```

New executions require a new output directory and registration. The exact executed commands are in commands.json. Existing outputs are not overwritten.

## Next action and limits

The one-month and ABC targets remain unmet;do not declare model development complete. Analyst/model owner should freeze this tested candidate registry and prepare a separate company-PHP forward-evaluation contract before newly accepted months are used,with same-case baseline comparisons,WAPE/MAE/bias and an explicit decision-loss tradeoff. This must remain separate from the existing HOSPITAL-unit prospective protocol. No forward issue was generated or later actual invented in this turn. Genuine issue-time order/calendar information or prediction-time product/catalog attributes may be evaluated only when a supported existing source binds them;past billing totals and indistinguishable cold-label inputs cannot be relabeled as such facts. Do not repeat requests for unavailable operating records or loosen the gate simply to produce a passing percentage.

Further same-history parameter sweeps would remain development exploration and could overfit consumed outcomes;they cannot supply the missing prospective evidence. Source/domain/model owners retain those requirements and approval decisions. FINAL QA and manuscript edits stay deferred;no original-objective score or publication/procurement acceptance changes.

Guidance applied:Data Analyst,worker/execution;analytics/database for signed scope/calendar/conservation and comparable loss;coding/testing/stack for isolated offline recipes and failure guards;documentation guidance reused for actual bounded results. Self-review only;no subagents or external approvals claimed.
