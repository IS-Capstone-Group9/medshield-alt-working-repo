# Pre-registration: quarterly peso model tournament

Registered 28 November 2026, before any scoring code was written or run. The SHA-256 of this file is recorded in `registration.sha256` before `run.py` executes. **All test quarters have been inspected in earlier studies, so results are retrospective.** No quarter after 2026 Q3 exists.

## Question

Can any standard forecasting method predict **next quarter's pesos** better than the reference (mean of the last two quarters)?

## Data

- Monthly routine pesos: `outputs/count_target_20261123/monthly_counts.csv`. Large-order pesos: `outputs/whole_catalog_alias_review_20261122/monthly-peso-sales.csv` (`large_document = 1`). Together they reconcile to Gold v0 (₱638,015,351.53).
- January 2020 to September 2026 (contiguous) → 27 full quarters, 2020 Q1 to 2026 Q3.
- **Targets:** (T1) routine pesos per quarter; (T2) total pesos per quarter.

## Methods (each forecasts one quarter ahead, using only quarters before the target)

| ID | Method |
|---|---|
| REF | Mean of the last 2 quarters (reference, decision-grain study) |
| M1 | Last quarter (naive) |
| M2 | Mean of the last 4 quarters |
| M3 | Median of the last 4 quarters |
| M4 | Same quarter last year (seasonal naive) |
| M5 | Simple exponential smoothing (statsmodels, fitted α) |
| M6 | Holt damped trend (statsmodels, fitted) |
| M7 | Theta method (statsmodels ThetaModel, period 4, deseasonalize off) |
| M8 | ARIMA(1,1,1) (statsmodels) |
| M9 | Drift: last quarter + average quarterly change over all prior quarters |
| M10 | Equal-weight combination of M5, M6 and M7 |

Fitted models use all quarters before the target (expanding window), with a minimum of 8 training quarters. A fit failure falls back to REF for that quarter and is counted and reported.

## Test window

2024 Q1 to 2026 Q3 (11 quarters), the same window as the registered quarterly studies.

## Win rule (standard; decision 038)

A method wins only if **all** hold: the paired moving-block bootstrap (block 2, 2,000 resamples, seed 20261128) of mean |method error| − |reference error| has a 90% interval entirely below 0; |normalized bias| ≤ 15%; and it beats the reference's WAPE in both halves of the test window (first 5 quarters, last 6).

**Multiple comparisons:** 10 methods × 2 targets are tested. A single nominal win is reported as such, and adoption would still need a prospective check on new quarters.

## Reporting

WAPE and bias for every method and target, the win-rule checks, fit-failure counts, and each method's 2026 Q4 forecast (unverified, not adopted). Losses are reported as losses. No dashboard figure changes without a new decision.
