# SARIMA comparison reliability check — 18 November 2026

Owner: Data Analyst, with gateway/frontend/QA/documentation support in the same turn.
Scope: offline routine itemized net sales (PHP), then a gateway-backed Research panel.
This is a diagnostic repair on previously inspected history, not a fresh model tournament.
Preserve the earlier second-chance artifacts unchanged. No model activation or procurement approval.

Before fitting, `run.py --prepare` freezes this protocol, script, environment and input hashes.
Only one safer specification is evaluated; no order/optimizer/window search or outcome-dependent retries.

- Input: `../forecast_second_chance_20261118/cells.csv`, with its manifest SHA-256 checked.
- Same target as study A: routine sales exclude documents of at least ₱500,000 in a month.
- Calendar 2017-01–2026-09. A month with fewer than 50 eligible lines stays missing, never zero.
- Expanding origin-local history; development targets 2022-01–2023-12; retrospective assessment 2024-01–2026-09; lead 1.
- Replay original SARIMA (0,1,1)(0,1,1,12), unscaled, unconstrained, maxiter 200, with warnings and optimizer diagnostics retained.
- Safer comparator: same orders/season, origin-local population-standard-deviation scaling (constant series uses max absolute value or 1), stationarity/invertibility enforced, no trend, L-BFGS maxiter 200, cov_type none, simple_differencing false. Calendar NaNs remain state-space missing observations.
- Reject nonconvergence, nonfinite parameters/log likelihood/prediction and exceptions as unavailable. No baseline replacement and no arbitrary clipping of peso predictions. Preserve warnings even on accepted fits.
- Reference: mean of last six recorded values, recomputed at every origin.
- Report full-reference and common-case WAPE, MAE, RMSE, signed mean error and normalized bias; coverage and missing reasons accompany every stage. Positive bias means overprediction.
- Diagnostic gate: complete assessment coverage, 90% moving-block paired absolute-error-difference interval entirely below zero (3-month blocks, 2,000 resamples, seed 20261117), absolute normalized bias at most 5%, lower absolute error in both chronological halves. Incomplete coverage prevents passing. No retrospective gate permits activation.
- Per-origin forecasts, scale, parameters, training hash, calendar count, warnings, convergence and runtime are retained. Charts show gaps for unavailable predictions. Chart/table/CSV use the same rows.

Acceptance: (1) frozen identity and origin-only fitting checked; (2) unavailable fits never disguised as mean_6; (3) metrics independently recomputed from retained predictions; (4) source-bound Gold payload read through authenticated gateway with explicit 503 on source/version/hash mismatch; (5) Research chart, exact table, CSV and mobile/error/retry behavior checked. Self-review only.

Method references: [SARIMAX](https://www.statsmodels.org/v0.14.6/generated/statsmodels.tsa.statespace.sarimax.SARIMAX.html), [fit](https://www.statsmodels.org/v0.14.6/generated/statsmodels.tsa.statespace.sarimax.SARIMAX.fit.html). Installed package versions are frozen in registration.json.
