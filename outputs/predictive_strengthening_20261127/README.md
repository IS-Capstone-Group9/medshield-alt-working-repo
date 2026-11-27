# Strengthening the predictive layer: split peso forecast and drift correction

27 November 2026 · Gold v0, January 2020–September 2026 · **retrospective (all test months previously inspected)**

[PREREGISTRATION.md](PREREGISTRATION.md) was written and hashed ([registration.sha256](registration.sha256)) before the scoring code existed. [run.py](run.py) refuses to run if the registration changed. Routine pesos reconcile in every month, and the quarterly reference reproduces its registered 9.9936%.

## Result: no candidate passed; the current references stay

| Study | Candidate | Reference | Bootstrap interval < 0 | Bias ≤ 15% | Better in both halves | Outcome |
|---|---|---|---|---|---|---|
| A: total pesos, monthly (57) | Split: receipts × 3-month value per receipt + 12-month large-order mean, **50.8%** (bias −13.9%) | mean_6 **49.7%** (−10.8%) | No | Yes | No | **Loses** |
| A secondary: routine pesos | Receipts × 3-month value per receipt, **37.9%** (−5.3%) | routine mean_6 **38.4%** (−6.4%) | No | Yes | Yes | Not significant |
| B1: routine receipts, monthly (57) | Growth-adjusted mean_6, **17.7%** (+0.1%) | mean_6 **16.6%** (−0.7%) | No | Yes | No | **Loses** |
| B2: routine receipts, quarterly (11) | Growth-adjusted mean_2, **11.6%** (−8.7%) | mean_2 **9.99%** (−3.7%) | No | Yes | No | **Loses** |

## What we learned

- **Splitting pesos does not fix the peso problem.** The routine part is slightly better (37.9% vs 38.4%), but not significantly. The large-order part, forecast as its expected monthly value, adds error. Large orders are the unpredictable piece. A better formula cannot replace information about when they will arrive.
- **Growth adjustment reacts late.** It reduced the 2026 under-forecast (monthly bias −9.1% → −6.1%; quarterly −10.3% → −8.1%). But it over-corrected in 2024 after growth slowed (monthly +2.8% → −9.5%), so overall error rose. The 2026 drift is real, and a trailing growth factor does not anticipate it.
- **The simple averages remain the best tested forecasts.** This confirms decisions 031 and 032 on a new target and a new correction. It is a valid negative finding for SO3.

## Forecasts from the September 2026 cutoff (unverified)

| Target | Retained reference | Tested alternative (not adopted) |
|---|---|---|
| October 2026 routine receipts | **109.5** (mean_6) | 118.6 (growth factor 1.083) |
| Q4 2026 routine receipts | **328.5** (mean_2) | 355.8 |
| October 2026 total pesos | ₱18.5M (mean_6, planned as a range) | ₱16.1M (routine ₱8.2M + large expected ₱7.9M) |

The alternatives are shown only to describe the size of the drift question: if growth continues, the reference may run about 8% low. Plan with the reference and its existing 80% range. The range already covers the alternatives (October 83–140, Q4 278–378).

## What would actually make peso forecasting strong

The [perfect-pipeline bound](../pipeline_value_planning_20261123/README.md) shows that knowing dated large-order amounts would cut total-peso error from 49.7% to 20.7%. That requires data the company holds but MedShield does not: open tenders and purchase orders with expected month and amount. See [docs/FORECAST_DATA_REQUIREMENTS.md](../../docs/FORECAST_DATA_REQUIREMENTS.md).

## Files

- [results.json](results.json): scores, bootstrap intervals, half-window checks, yearly WAPE/bias, and the forecasts above.
- To reproduce, run `python -B -X utf8 outputs/predictive_strengthening_20261127/run.py` from the repo root.
