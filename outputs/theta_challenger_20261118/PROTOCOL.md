# One non-seasonal Theta challenger — frozen before historical scoring

Owner: Data Analyst; engineering, QA and writing guidance applied in the same agent. Implementer self-review only. User authorized the additional Theta test and order-aware regression only if dated snapshots exist. No model activation, dashboard/API publication or procurement authority.

## Hypothesis and source

The fixed Theta level/trend forecast might adapt better than a six-recorded-month mean to recent routine-sales levels without imposing annual seasonality. This is an exploratory hypothesis on already inspected history, not an untouched final test. One specification; no window/theta/optimizer/feature search or outcome-dependent retry.

Fresh read-only `capture.json`: original itemized Gold dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, fact v0; monthly routine net PHP, all buyers, no standalone contracts, monthly eligible documents >= ₱500,000 excluded. Months with fewer than 50 eligible lines remain missing. Source history 2017-01–2026-09; Gold latest remains September 2026. Capture includes the exact SQL and raw aggregate decimal cells, source identity, calendar and original deterministic references.

## Fixed candidate and equal evaluation

- Target/origin: calendar one-month ahead, 24 development targets 2022-01–2023-12; 33 retrospective assessment targets 2024-01–2026-09. The target month is never fitted. Information availability is simulated from recorded history; actual historical entry vintages remain unverified.
- Candidate: statsmodels 0.14.6 `ThetaModel`, theta=2, `deseasonalize=False`, `use_test=False`, `fit(use_mle=False, disp=False)`. OLS time drift plus fitted SES, no regressors or seasonal tests. Origin-local population-standard-deviation scaling, then invert to PHP; no clipping or uplift.
- Calendar: Theta requires equally spaced observations. Use only the latest contiguous recorded calendar run before each target (minimum 24). Do not compress gaps, interpolate, fill missing as zero, or fit on post-origin observations. For this frozen input the run starts January 2020 for every fitted origin; unlike SARIMA, earlier gapped calendar history is not used. Target dates, lead and actuals match the prior comparisons.
- Reference: mean of the last six recorded observations strictly before the same target, matching the existing mean_6 definition. Both common-case and all-reference summaries; missing target/fit stays unavailable, never substituted by mean_6.
- Reject fitting exceptions, convergence warnings, nonfinite parameters/forecast and alpha outside (0,1]. Other warnings retained. The library does not expose optimizer status through ThetaModelResults; do not claim separately inspected convergence. Exact constant histories use their analytic constant Theta forecast, including observed zero or signed negative values.
- Report WAPE=`100*sum(abs(error))/sum(abs(actual))`, normalized bias=`100*sum(forecast-actual)/sum(abs(actual))`, MAE, RMSE, coverage, paired win count and chronological half errors. Zero denominators leave percentages null.
- Exploratory numerical guard: complete expected assessment coverage; 90% paired mean absolute-error-difference interval wholly below zero; absolute normalized bias <=5%; lower total absolute error in both chronological halves. Moving blocks length 6 (non-circular, truncate at series end), 2,000 draws, Python Random seed 20261118; 5th/95th percentiles use linear interpolation. Negative candidate-minus-reference difference is better. This is not prospective/model/business acceptance.

## Order-aware feasibility

Search controlled repository sources, header-only advance-event CSV, canonical input contracts and current warehouse table/schema metadata. Delivered contract amounts/date_delivered alone are not issue-time order snapshots. Require dated availability/capture/revision evidence, expected delivery month, eligible PHP basis, cancellations/reschedules, scope/overlap reconciliation and attributable completeness/linkage receipt. No confidential contract product details required. Without verified snapshots, do not fit order-aware regression, invent orders or reconstruct them backward from outcomes. Report the scoped search limitation.

## Checks and future confirmation

1. Freeze protocol, runner, adapter/tests, verifier, source capture and order review hashes plus package versions before scoring. One sealed historical attempt; preserve failures.
2. Independently recompute source/calendar/target/reference values using Decimal, OLS/SES/Theta forecast arithmetic from retained parameters, errors, paired bootstrap, guard decisions, prediction CSV and prior mean_6/seasonal source identities. PHP tolerance 0.01; dimensionless metric tolerance 1e-8. Exact period/count/decision checks.
3. Test missing calendar, constant/signed/zero values, failures, origin isolation and source/hash drift; run only affected application checks (no UI/runtime changes or shared build).
4. Preserve a future confirmation declaration: same candidate/target/lead and numerical guard on the first 12 eligible unseen accepted target months after September 2026, choices frozen now. No new-month score until those outcomes exist. Historical improvement, if any, is exploratory only.

Method basis: installed `statsmodels.tsa.forecasting.theta` implementation and docstrings (frozen package/file identity); [Theta model reference](https://www.statsmodels.org/v0.14.6/generated/statsmodels.tsa.forecasting.theta.ThetaModel.html).
