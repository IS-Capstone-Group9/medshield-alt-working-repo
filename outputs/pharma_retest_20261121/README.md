# MedShield forecast and association retest

21 November 2026 · Historical evidence · One month ahead

The [monthly score export](forecast-scores.csv) includes every model and failed historical guard. The [register coverage export](register-coverage.csv) accounts for all 36 earlier entries, including the 14 previously labeled failed. An earlier entry can be a point model, an interval, an association, a diagnostic, an inventory policy, or a future-data gate. Its original evidence and target remain visible. The current [protocol](PROTOCOL.md) fixes comparable dates and scopes for this forecast run.

## Data preparation

The pinned itemized source reconciles 39,286 eligible lines and ₱638,015,351.53. Catalog keys were normalized and checked for unique exact matches. The 66 assessment category-months reconcile to the buyer capture. The [coverage and buyer audit](coverage-and-buyers.json) includes Government, Hospital and other recorded buyer labels, with routine and large-document sales retained. Company itemized inclusion was about 48% in 2024–2025 and 98.5% in January–September 2026. These percentages describe company-level records. Individual category coverage is unknown, and the model inputs were left in recorded pesos. Missing item-months, signed returns and genuine spikes remain visible. Confidential standalone contracts are excluded.

The frozen [shortlist](shortlist.csv) and [presentation alias sensitivity](mapped_medicine_results.json) were independently replayed. The original labels still yielded 0 of 330 common cases. Candidate aliases recover 204 of 297 medicine presentation-months. The supply anchor has no catalog presentation match. The November catalog mapping is retrospective and remains a candidate for validation against sellable SKUs and pack sizes.

## Forecast results

All 188 settings supplied 33 assessment forecasts per scope. Incomplete development fits are recorded in the per-scope JSON. No challenger passed the full historical rule.

- **Routine medicines.** Log-transformed six-month average scored **29.45% WAPE** versus **31.94%** for raw `mean_6`. The log version underforecast by **12.19%**.
- **Routine medical supplies.** Fixed-alpha exponential smoothing scored **63.13% WAPE** versus **72.58%** for `mean_6`, with **−7.45%** bias.
- **All itemized medicines.** LightGBM scored **45.13% WAPE** versus **46.05%**, with **−10.16%** bias.
- **All itemized medical supplies.** The strongest observed WAPE was **71.44%** for Box–Cox λ 0.25 versus **75.37%**, with **−36.15%** bias.

Each JSON includes monthly forecasts, errors recorded by fit, development scores, the 2026 sensitivity, bias and paired comparisons. The benchmark's stored estimators were applied at each origin using history through the preceding month. Recent, weighted and seasonal averages, Holt and Holt–Winters, Theta, ARIMA, SARIMA, the calendar SARIMAX variant, Croston/SBA/TSB, Prophet, Ridge, ensemble and tree learners, and the listed transformations are included. A nominal improvement on the previously inspected assessment remains exploratory. The six-month reference and Decision 017 govern the dashboard.

## Associations and archived methods

The original [category association](replays/category_disease_test_20261115__run/results.json) and its [mapping sensitivity](replays/category_disease_test_20261115__sensitivity_v0_1/results_sensitivity_v0_1.json) have separate results. The [coverage-aware retest](association.json) takes month-to-month log changes and retains unknown months. Both January 2021–December 2025 and the earlier January 2021–December 2023 window were evaluated. Of 128 combinations, 120 had sufficient paired evidence and zero passed Holm adjustment. The exact raw series for the original DII/RSI model association is unavailable. Historical association screening remains subject to serial dependence and reporting changes. Disease and weather continue to inform preparedness.

The 28 archived study runs preserve prior time windows and targets. They include the formerly failed volatility ranges, split forecasts, day-15 estimates, survival forecasts, weather-regime intervals and delivery-disruption tests. The company-level foundation and neural replay ran Chronos, TimesFM, N-BEATS-style and DeepAR-style methods. The ABC development fits, held-out XGBoost refits and same-case classifier comparison have separate folders. The [batch](replay-receipts.json), [supplemental](supplemental-replays.json) and [volatility](pd3-receipts.json) receipts record exact-byte equality or support numerical comparison with runtime metadata excluded. The first association mapping-sensitivity replay exposed a nested output-path problem. The original artifact was restored byte for byte, and the corrected isolated replay reproduced it exactly.

Historical execution preserves the original test verdicts. Prospective or approved physical-quantity models require the existing input and validation gates. No test used an actual after September 2026.

## Verification

Run `python -B -X utf8 outputs/pharma_retest_20261121/verify.py` from the repository root. This independently scores the forecast exports with Decimal, reconciles the 132 actuals to the original pilot, checks all estimable Holm adjustments, and verifies the archived replay digests and alias replay. Read the protocol and runner for estimator versions and scope before repeating the analysis.
