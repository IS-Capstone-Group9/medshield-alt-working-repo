# Completed-error occurrence calibration — 1 November 2026

**Three new origin-local calibration recipes completed. None passes the fixed development gain/bias guard; neither below10% nor below5% WAPE is achieved.** Mean-error and ratio corrections improve the inspected extension, but cannot be selected using that later result. Runtime mean6 and the earlier uncalibrated research candidate remain unchanged.

Accountable Data Analyst, with sequential QA/Technical Writer self-review. [Plan](PLAN.md), [registration](study/registration.json), [all69 monthly base forecasts](study/cache.json), [full results/traces](study/results.json), [metrics CSV](study/metrics.csv), [development selection](study/selection.json), [separate verification](verification.json), [actual commands](execution.json).

## Fixed new delta

The preceding [rate study](../occurrence_rates_20261101/README.md) identified alpha.3/beta.1 as a development-qualified product-occurrence research candidate with later underforecasting. This study fixes that predictor and tests calibration against its own previous completed one-month errors. Earlier company-baseline bias corrections are not relabelled as new results.

For every captured monthly origin with at least12 company months, the base is recomputed using only origin-known product financial history. Sixty-nine base forecasts cover December2020–August2026 origins and January2021–September2026 targets. At an outer issue origin, only the preceding12 completed targets≤that origin enter calibration, requiring at least8 contiguous cases. The current/future target actual never enters its correction.

Three recipes were registered before base-cache generation or calibrated forecasts:

- Add the trailing12 arithmetic mean of actual-minus-base residuals.
- Add their trailing12 median.
- Multiply the current base by trailing12 sum(actual)/sum(base), bounded to[.5,2].

Additive adjustments are capped at±50% of trailing12 mean absolute company sales. Signed actuals and final forecasts are not clipped; invalid denominator or missing calendar fails explicitly. No recipe was added or retuned after results.

## Actual same-case results

| Recipe | Development WAPE | Development normalized bias | Audit WAPE | Inspected extension WAPE |
|---|---:|---:|---:|---:|
| Retained company mean6 |71.66%|+2.83%|58.23%|56.53%|
| Uncalibrated occurrence control |67.11%|−2.84%|60.17%|70.02%|
| Mean residual12 |71.54%|−2.22%|60.08%|53.39%|
| Median residual12 |61.98%|−35.84%|63.52%|56.14%|
| Ratio12 |70.66%|−1.19%|60.67%|54.27%|

Selection still requires at least5% development MAE gain versus the strongest complete company baseline AND absolute normalized bias≤5%. The inherited uncalibrated control is not a new calibration candidate. Mean and ratio variants miss the gain requirement. The median variant improves development absolute error but fails the bias guard materially. No new calibrator qualifies; the new study's fallback choice remains mean6. The previous uncalibrated research selection is preserved separately.

The inspected extension's mean-corrected WAPE53.39% versus baseline56.53% is a bounded observed improvement in four cases, not a reason to select it or a prospective claim. Its audit still worsens to60.08% versus58.23%. All historical windows were inspected previously, and this study is explicitly sequential development exploration. It does not demonstrate stable future improvement, the10%/5% targets, statistical significance, medicine-unit demand or an operational benefit.

## Source and runtime boundaries

Target remains original-itemized signed net-sales PHP, contracts excluded, with the same19 development/7 inspected audit/4 inspected extension one-month origins, training from January2020. Product labels remain recorded financial keys, not verified canonical SKUs. Empty eligible positive financial subsets are not verified zero physical demand, product availability or inventory observations. First-positive elapsed-history initialization is an explicit modeling convention.

The source panel is reused from [the original occurrence reconstruction](../product_occurrence_20261101/README.md), including its inherited81-month/405 exact source controls. Current runs freshly check registered source/parser/code hashes, source-panel financial sums, base forecasts and corrections. No new warehouse read, source custody or historical availability attestation occurred; the earlier HTTP400 remains an inherited provider limitation. Advance order/tender/customer timing was not invented. Actuals, corrections, spikes and difficult cases remain in the unchanged evaluation.

All90 new calibrated forecasts,30 raw occurrence controls and120 exact company baseline controls completed:240 points/24 complete groups, zero failures. Cache rows carry future actuals for evaluation, but the correction function explicitly filters completed targets and tests show that altering current/future actuals leaves the correction unchanged.

## Checks and reproduction

Seven new tests pass before registration;10 new/existing metric tests pass afterward. They cover hand-computable correction/cap/factor arithmetic, current/future actual mutation, completed cutoff, duplicated/missing inner targets, signed/currency behavior, invalid/nonfinite ratios, source mismatches, registration drift and overwrite refusal.

Separate stdlib/Decimal verification imports no project model code. It rebuilds161,413 product states for all69 cached base forecasts directly from the sparse source, then checks origin vocabulary, calendar leads, calibration inputs/adjustments,240 forecasts,24 score groups, development choice and CSV parity. All17,767 checks pass. This is separate numerical self-review by the same accountable agent, not independent human or business acceptance.

From the migration root:

```powershell
python -X utf8 -m unittest services.tests.test_occurrence_calibration services.tests.test_report_forecast_metrics -v
python -X utf8 outputs/occurrence_calibration_20261101/verify.py
```

The verifier preserves its first dated receipt. Registration/execute commands in [execution.json](execution.json) have already run; use a new empty output directory for reproduction. Code/input/environment drift and existing partial/completed outputs reject execution. Previous registered source/model/selection artifacts were not edited. No new dependency, build/browser suite, runtime/API/UI, source table, auth/credential, model/default/publication, manuscript or original-score change occurred. CIM inspected existing Next/gateway processes because `manage_task` was unavailable; services were left running.

## Next decision and owner

Analyst/model owner retains all calibrator results, earlier uncalibrated candidate and unchanged baseline. The later four-case correction benefit requires a distinct prospective assessment before reliance; it cannot override the failed development rule. Any further model changes remain exploratory on these inspected windows. Source/business owners retain prediction-time evidence, reviewed identity and custody decisions; operational/publication gates remain separate. No current forecast issue, restricted itemization request or procurement action is created.

Applied/reused `.skills/analytics-frameworks.md` for same-target/as-of/guard/claim semantics; `database-standards.md` for financial source identity/conservation; `coding-standards.md`, `testing-standards.md`, `technology-stack.md` for isolated offline execution and meaningful failure probes; `documentation-standards.md` for canonical evidence/handoff. Data Analyst/QA/writer and current business/predictive/testing contracts informed the work. No subagents or external human reviewer participated.
