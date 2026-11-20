# Rolling-origin accuracy study — 6 November 2026

Accountable Data Analyst; single agent, self-review. Offline, read-only on retained [source-area.json](../local_data_model_validation_20261105/source-area.json). Pre-registered in [PREREGISTRATION.md](PREREGISTRATION.md) (sha256 1360a832…db1fb, written before any fit; its hash is in [results.json](results.json)). **Retrospective development evidence only**: every outcome month was already inspected by earlier studies. No model, source, score, runtime or approval changed.

Code: [rolling_accuracy.py](../../services/analytics_service/rolling_accuracy.py), 9 tests in [test_rolling_accuracy.py](../../services/tests/test_rolling_accuracy.py). Run: `PYTHONPATH=. python -X utf8 outputs/model_accuracy_run_20261106/run.py`.

## Result: no candidate met the win rule in any of 15 series/lead cells

Series: company (81 months), BATANGAS (81), HOSPITAL (74), QUEZON (76), and the three-area sum (74); leads 1/3/6; 45–57 rolling origins per cell (versus 4–19 before). Five candidates (median_6, winsor_mean_12, combo_equal, combo_robust, bias_mean_6) × 15 cells = 75 comparisons. **None** had a 95% block-bootstrap interval below 0 versus the reference baseline. Largest point gains: QUEZON lead 1 winsor_mean_12 −3.9 pp (CI −9.5 to +1.8), company lead 1 median_6 −2.7 pp (CI −7.3 to +0.1). Company-level median/combination candidates carried −19% to −26% bias (underforecast), failing the ≤5% guard regardless. Reference baselines are mean_3 or mean_6 in all 15 cells; seasonal naive never was.

Reference WAPE: company 49.7/48.7/60.2% (leads 1/3/6), BATANGAS 25.9/28.0/32.2%, QUEZON 39.3/36.6/38.5%, HOSPITAL 57.8/62.4/66.7%. The 10% target is not approached anywhere.

## Other pre-registered checks
- **Intervals (empirical 80%):** mean coverage 70.4% (range 50–85%); HOSPITAL lead 3 59%, three-area sum lead 3 50%. Miscalibrated by the pre-registered 70–90% rule in 5 of 15 cells. Mean width is 0.9–3.3× the forecast, so the honest message is that month-level ranges are very wide.
- **Bottom-up vs direct:** identical to 1e-10 for all three baselines. This is mathematical (a sum of means equals the mean of the sum), so the check is uninformative for these linear forecasters; reconciliation only matters for non-linear models.
- **Independent recomputation:** 18/18 checks (company mean_3, mean_6, median_6 WAPE and bias at three leads, pure Python) match to 1e-10 ([verification.json](verification.json)).
- **Tests:** 9/9 pass, including a mutation test that data after the origin cannot change a forecast.

## Not done, and why
- **ABC rank policy (Phase 3):** retained ABC case files hold labels and predictions, not product-year revenue or features. Needs a controlled Gold read; no credential use was attempted. Existing origin-known ABC feature study already failed its guard.
- **Prospective forecast (Phase 4):** no November snapshot or order archive; first eligible issue is 2026-12 days 1–3.
- **External variables / Prophet (Phase 5):** no reviewed join or restored dependency.
- **Planning/UI consumption (Phase 6):** nothing qualified, so no consumer change.

## Interpretation
Wider rolling evidence reproduces the earlier conclusion: mean_3/mean_6 are hard to beat and month-level PHP sales are noisy. Simple robustness (median, winsorizing, averaging) gives small, statistically indistinguishable changes. "Baselines established, improvement not shown" stands. The decision-relevant gain available now is calibrated ranges, which need recalibration before use (undercoverage), not a better point forecast.

## Addendum — interval recalibration (same day)
Pre-registered in [PREREGISTRATION_ADDENDUM_INTERVALS.md](PREREGISTRATION_ADDENDUM_INTERVALS.md) before running; run [run_intervals.py](run_intervals.py) → [intervals.json](intervals.json). Rule: mean coverage 75–85% for nominal 80% AND ≥12 of 15 cells within 70–90%.

| Method | Mean coverage | Range | Cells in 70–90% | Mean width (× forecast) | Rule |
|---|---:|---|---:|---:|---|
| A percentile (parent) | 70.4% | 50–85% | 9 | 1.62 | not met |
| B conformal, all past errors | 76.5% | 53–94% | 8 | 1.44 | not met |
| C conformal, last 24 errors | 76.8% | 56–90% | 11 | 1.57 | **not met (11 < 12)** |
| D conformal at 90% level | 88.1% | 71–100% | 8 | 2.62 | not met (reported against 80%) |

Conformal methods raise average coverage into the target band, but cell-to-cell coverage stays uneven, so **no method is calibrated** under the registered rule. C is the closest; it was not adopted, and the rule was not relaxed after seeing results. Likely cause (inference): error volatility changes over time, which exchangeability-based intervals do not handle. Intervals remain 1.4–2.6× the forecast wide, so they communicate uncertainty rather than precision. Any future use needs a new registered recalibration (e.g. volatility-scaled) judged on outcomes not yet seen. 10/10 unit tests pass (added a conformal hand example and a no-future-leak check).

## Phase 3 — ABC rank policy (same day, executed after the Gold read)
Pre-registered in [PREREGISTRATION_PHASE3_ABC.md](PREREGISTRATION_PHASE3_ABC.md) before any score; code [abc_rank_policy.py](../../services/analytics_service/abc_rank_policy.py) (6 tests), run [run_abc.py](run_abc.py) → [abc_results.json](abc_results.json); retained input is only [product-year aggregates](abc_product_year_aggregates.json) (hash-keyed; raw rows deleted). Source: authenticated read-only `/api/sales/sectors`, dataset e87cae21…ff10, Delta 0, 40,171 rows; control total ₱638,015,351.53 matched. Retrospective; recorded-label keys, identity `needs_review`; separate from the frozen `original_abc_label_v1` protocol.

| Year (n, actual A) | B0 prior-year label: macro-F1 / A recall | R3 weighted 3-year score: macro-F1 / A recall |
|---|---|---|
| 2022 (836, 145) | 0.495 / 38.6% | 0.563 / 51.0% |
| 2023 (1,727, 303) | 0.425 / 20.5% | 0.434 / 21.8% |
| 2024 (595, 109) | 0.490 / 36.7% | 0.486 / 33.0% |
| 2025 (909, 134) | 0.477 / 35.8% | 0.442 / 39.6% |
| Pooled 2022–24 | 0.459 / 28.4% | 0.485 / 31.6% |

**No policy met the win rule.** R3 came closest: pooled macro-F1 +0.026 (cluster-bootstrap 95% CI +0.012 to +0.040, excludes 0, clears the 0.02 threshold) and higher pooled A recall, but A recall fell below baseline in 2024 and macro-F1 was lower in the 2025 confirmation year (0.442 vs 0.477). R1 (+0.007, CI −0.007 to +0.022) and R2 (−0.003) show no gain. Interpretation: a smoothed multi-year score may help in some years, but the benefit is not consistent across years, so it is not shown to beat prior-year persistence. A recall stays low for every method (about 20–52%), which matches the earlier ABC studies. Independent pure-Python recomputation of B0 and R3: 16/16 checks match ([verify_abc.py](verify_abc.py)).
