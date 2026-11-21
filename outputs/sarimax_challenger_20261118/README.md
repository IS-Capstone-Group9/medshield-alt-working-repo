# Calendar-only SARIMAX test — 18 November 2026

**This fixed SARIMAX specification did not beat mean_6.** It adds one input known before forecasting: the target month's count of Monday–Friday calendar weekdays. It is not an order-aware model, a verified operating-day model, or a disease/weather forecast. The earlier SARIMA already used the SARIMAX software without exogenous inputs.

## Matched assessment result

Same **33** calendar one-month-ahead routine-itemized PHP targets, January 2024–September 2026:

- Calendar SARIMAX WAPE **37.6467%**; mean_6 **32.6732%**; fresh no-X SARIMA control **38.3366%**.
- Calendar SARIMAX improves on the fresh no-X control by **0.6900 percentage points**, but its WAPE is **4.9735 points higher than mean_6** (15.2218% higher relative error).
- Normalized bias **−14.0847%**, versus mean_6 **−20.0268%**. Bias improves but remains outside ±5%.
- MAE **₱1,399,246.16**, versus mean_6 **₱1,214,393.29**. RMSE **₱2,019,186.10**, versus **₱2,024,049.40**. Different error measures can move in different directions.
- SARIMAX has lower absolute error in **16/33** months. The 90% paired mean absolute-error-difference interval is **−₱182,332.81 to +₱383,075.19 per month**, crossing zero. Half-window differences are **+₱7,359,527.93** and **−₱1,259,383.22**.
- Complete coverage passes. Paired-interval, bias and both-halves guards fail. **Exploratory numerical guard not met; no promotion.**

Development: 24 targets in 2022–2023, SARIMAX **51.5561%** WAPE versus mean_6 **46.8337%**. All **57/57** candidate fits and **57/57** control fits are available. Candidate fits retain **23** starting-parameter UserWarnings; the control retains **24**. No settings were changed after the results.

[Comparison chart](comparison.png) · [exact 57-row prediction/error CSV](predictions.csv) · [sealed results and fit traces](results.json)

## Frozen design and source

[Protocol](PROTOCOL.md), [registration](registration.json) and [digest](registration.sha256) bind one candidate and one no-X reproduction control before scoring. Both use SARIMAX(0,1,1)(0,1,1,12), no trend, enforced stationarity/invertibility, state-space missing observations, origin-local response scaling, L-BFGS maxiter200, cov_type none and statsmodels0.14.6. The sole X feature is `(calendar weekday count − 22) / 2`, with a separate known target-month row. There is no holiday, order, disease/weather or target-actual feature; no window/order/feature search or uplift.

Fresh [SELECT-only aggregate capture](capture.json): dataset `e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10`, fact v0, 107 source-month controls and a 117-month calendar through September 2026. Monthly documents ≥₱500,000 are excluded from routine PHP; standalone contracts excluded; months below50 eligible lines remain missing. Earlier calendar gaps remain present. Targets, actuals and last-six-recorded mean_6 references match the earlier studies. Historical entry/publication vintages remain assumed, not independently verified.

The X is a limited calendar proxy, not advance institutional-order knowledge. Its negative result does not rule out every SARIMAX specification or a separately justified order-aware version. No verified issue-time order archive was identified in the [inherited scoped feasibility check](../theta_challenger_20261118/order-feasibility.json); no such archive was supplied for this test. Order-aware regression remains untested. Confidential contract product detail is not required or inferred.

## Verification, initial failure and numerical-control finding

- **13 focused tests pass**: eight calendar/SARIMAX cases plus five inherited SARIMA reliability cases. Hand-counted leap-year weekdays, future-feature separation, origin alignment, preserved missing values, invalid histories, unavailable fits, signed predictions, no-X control and a real synthetic fit are covered. [Actual test receipt](unit-test-receipt.json).
- `python -X utf8 outputs/sarimax_challenger_20261118/verify_current.py` passes **1,852 current-experiment assertions**, with an explicit prior-control numerical-drift status. Independent Decimal/datetime source/reference/feature/metric/bootstrap/guard/CSV checks and trusted-engine filtering from stored parameters reproduce the current forecasts without fitting. This is not an independent optimizer/Kalman implementation or validation of historical entry vintages. [Receipt](verification.json).
- The original frozen verifier stopped at assertion247 because it compared binary floats from older CSV sums and fresh Gold decimals for exact equality. Monthly source values differ by at most **₱0.000000004**, inside the already declared source tolerance. The frozen verifier is preserved unchanged; a separate current-experiment verifier uses that declared tolerance and reports older prediction drift explicitly. Current forecast-reconstruction tolerance remains **₱0.01**, dimensionless metric tolerance **1e-8**; no model guard or candidate choice changed. [Erratum](verification-erratum.json).
- The prior no-X forecasts are **not cent-identical**: largest difference **₱1,173.75**, with assessment WAPE **38.3366%** now versus **38.3353%** previously. Two diagnostic no-X fits at the largest-difference origin (2025-02), using the old versus fresh inputs with identical code/settings, reproduce their respective stored forecasts exactly. This supports optimizer sensitivity to input floating-point representation at that origin, not a changed economic sales total. It does not prove every difference has the same cause. [Diagnostic](control-numeric-diagnostic.json). The current X/no-X comparison uses the same fresh inputs; no older score is substituted.
- The actual [run-once guard](guard-check.json) rejects a second candidate execution before fitting and leaves the result unchanged. Original registration/code/input hashes remain sealed.
- From `backend`, `npx --no-install tsc --noEmit -p tsconfig.scripts.json` passes. No frontend/runtime change, source write, shared-cache build or browser test. The scientific figure is generated from sealed results and visually reviewed.

Reproduce current checks with `verify_current.py` and the focused test command in the receipt. `verify.py` is retained as the failed original check, not described as passing. Use repository-root `PYTHONPATH` for runner invocation; do not overwrite the completed attempt. All outcomes were previously inspected; zero eligible new months exist beyond September2026. Future accuracy and any model/business/adviser/procurement acceptance remain unmeasured. mean_6 and the immutable 36-entry runtime review remain unchanged; this is additional offline research evidence.

Working Chapter4 text is updated; formatted manuscript review remains separate. Revision, code/input hashes, exact criteria and remaining owners: [handoff](handoff.json).
