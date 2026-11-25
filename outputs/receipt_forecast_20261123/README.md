# Receipt forecast and decomposed peso range — 23 November 2026

Offline, retrospective ([run.py](run.py)). Rules committed before the run ([PREREGISTRATION.md](PREREGISTRATION.md),
sha `272081b0`); one execution. Routine sales (receipts under ₱500,000 in the month), approved sales view (decision 030).

## Receipt forecasts (pipeline step 2b)

| Planning figure | Forecast | 80% range | Past error (bias), 2024–2026 | Range coverage |
|---|---|---|---|---|
| Routine delivery receipts, October 2026 (6-month mean) | 109.5 | 83–140 | 14.0% (−3.7%) | 81.8% of 33 months |
| Routine delivery receipts, Q4 2026 (2-quarter mean) | 328.5 | 278–378 | 10.0% (−3.7%) | 81.8% of 11 quarters |

Methods come from the count-target and model redirect studies (no model beat these averages).

## Decomposed peso range (step 3b): not adopted

Q4 pesos = receipt forecast × value-per-receipt 10th/50th/90th percentile of the last 12 months (₱33.2k / ₱56.6k / ₱80.0k).

| Q4 routine peso range | Coverage 2024Q1–2026Q3 | Mid error (bias) | Mean width / actual |
|---|---|---|---|
| Registered 3 × mean_6 (stays) | **72.7%** | **32.0%** (−24.0%) | 0.81 |
| Decomposed (receipts × value range) | 36.4% | 37.7% (−33.9%) | 0.68 |

It fails two of the three adoption conditions (coverage and error); only the width condition passes. The range is narrower but missed 7 of 11 quarters, because value
per receipt kept rising, so last year's value range was too low. The registered quarterly peso range stays
(the registered Q4 2026 range is ₱15.61M–₱36.83M using 2017-start history). The 2020-start pipeline variant uses a shorter calibration history. Order size cannot be read from the recent past either.

## Verification

Separate pandas code reproduces October 109.5, Q4 328.5 and the Q4 range 278.0–378.0. The run also recomputes the
registered peso range (72.7%, 31.96%, Q4 ₱22.35M) exactly. The test window was used before, so results are retrospective.
