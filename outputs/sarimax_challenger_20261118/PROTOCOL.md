# Calendar-only SARIMAX challenger — one frozen specification

User request: test SARIMAX. Owner: Data Analyst with same-agent engineering, QA and writing support; self-review only. This is an offline experiment; no runtime/model activation, source-fact change, forecast publication or procurement approval.

## Question and bounded novelty

The earlier SARIMA was fitted with the statsmodels SARIMAX class **without exogenous inputs**. Repeating that under a new name is not a new model. This challenger adds one genuinely available-in-advance calendar input: the target month's count of Monday–Friday weekdays. Hypothesis: variation in calendar exposure might explain some routine-sales variation. This is a calendar proxy, not verified MedShield operating days, holidays, order schedules or a causal demand measure. Prior calendar models/timing tests were negative; no prior gain is presumed.

Order-aware SARIMAX still lacks verified dated advance-order snapshots (see inherited hashed Theta order-feasibility receipt). Do not infer orders from delivered sales, manufacture vintages or use disease/weather regressors under decision 017.

## Source and fixed model

- Fresh SELECT-only capture: original itemized Gold dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, fact v0, routine net-sales PHP/all buyers, documents >=₱500,000 excluded, standalone contracts excluded. Monthly line eligibility >=50; missing calendar months remain missing, never zero.
- Full calendar 2017-01–2026-09. Target dates: 24 development months in 2022–2023; 33 retrospective assessment months in 2024-01–2026-09. One calendar month ahead; training excludes the target. Historical entry availability remains assumed, not independently verified.
- One candidate: SARIMAX(0,1,1)(0,1,1,12), no trend; stationarity/invertibility enforced; `simple_differencing=False`; L-BFGS maxiter200, cov_type none, statsmodels0.14.6. No order/window/optimizer/feature search or post-result retry.
- Single exogenous regressor: `(Monday–Friday count − 22) / 2`, fixed transform, no learned/calendar target-outcome adjustment. Training calendar features cover only training rows; a separate one-row target feature is calculated from the known calendar. No holiday or operation-day assumption added. In a seasonal-differenced model avoid annual sine/dummy regressors that seasonal differencing would annihilate.
- Origin-local response scaling: population standard deviation of recorded history; if zero, maximum absolute value or1. Preserve NaNs in calendar positions. At least24 recorded observations. Unconverged fit, convergence warning, nonfinite parameters/log likelihood/forecast or exception gives unavailable; retain warnings, raw prediction and diagnostic parameters. Never substitute mean_6 or clip signed predictions.
- Refit one no-X SARIMA control with the identical seasonal specification/scaling/optimizer at every origin. This is a reproduction control, not another searched challenger. Reconcile it to the earlier safer SARIMA when available.
- Primary reference remains the last six recorded observations strictly before the identical target. Report candidate-common and all-reference coverage separately. Secondary X/no-X comparison uses only their common cases.

## Metrics and decision

WAPE=`100×sum(abs(error))/sum(abs(actual))`; normalized bias=`100×sum(forecast−actual)/sum(abs(actual))`; MAE/RMSE, available/expected cases, monthly wins and half-window errors. A zero denominator leaves percentage metrics null. No `100−WAPE` accuracy.

Exploratory numeric guard on the33 assessment targets: complete expected coverage; 90% paired mean absolute-error-difference interval wholly below0; absolute normalized bias <=5%; lower absolute error in both chronological halves. Non-circular moving blocks length6, truncated at series end;2,000 draws;Python Random seed20261118;linear-interpolated5th/95th percentiles. Negative candidate-minus-reference difference is better. Passing this inspected-history guard does not establish prospective/model/business acceptance. No new eligible actual months exist after September2026.

## Observable checks

1. Freeze protocol, code/tests/verifier, fresh capture and inherited order-feasibility hash plus package/library identity before scoring; one sealed attempt.
2. Check hand-counted calendar weekdays/leap years, separate future exog, next-month alignment, preserved missing/zero/signed values, exceptions/nonconvergence/nonfinite outputs, no-X control and real synthetic fit.
3. Independently reconstruct source/reference with Decimal and calendar with datetime; verify training hashes/scale and known target features. Rebuild forecasts by filtering retained parameters without fitting, plus independent Decimal errors/bootstrap/guard/CSV checks. This does not independently optimize parameters or implement a second Kalman filter. PHP tolerance0.01; dimensionless metrics1e-8.
4. Verify actual run-once refusal and sealed hashes; retain result, trace, exact CSV and scientific comparison figure. No frontend/app build for this offline-only change. Record current-source identity, limitations, canonical register and working-paper evidence.
