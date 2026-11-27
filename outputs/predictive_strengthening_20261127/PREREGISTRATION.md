# Pre-registration: strengthening the predictive layer

Registered 27 November 2026, before any scoring code for these candidates was written or run. The SHA-256 of this file is recorded in `registration.sha256` before `run.py` executes. **All test months (2022–2026) have been inspected in earlier studies, so every result is retrospective.** No new month after September 2026 exists. Forecasts for October–December 2026 are issued from the September 2026 cutoff and are unverified.

## Data

- `outputs/count_target_20261123/monthly_counts.csv`: routine receipts and routine pesos per month. Routine means delivery receipts under ₱500,000.
- `outputs/whole_catalog_alias_review_20261122/monthly-peso-sales.csv`: large-order pesos per month (`large_document = 1`).
- Both reconcile to Gold v0: routine pesos match in all 107 months, and total = ₱638,015,351.53.
- Only January 2020 onward is used, because that span is contiguous. A missing month fails the run; it is never filled.

## Study A: split peso forecast (monthly, lead 1, total company pesos)

- **Candidate SPLIT:** `receipts_hat × value_hat + large_hat`, where:
  - `receipts_hat` = mean of the last 6 months of routine receipts
  - `value_hat` = routine pesos ÷ routine receipts over the last **3** months (recent value per receipt)
  - `large_hat` = mean of large-order pesos over the last 12 months (expected value; calendar-free, because large-order timing is not predictable at p = 0.134)
- **Reference:** mean_6 of total pesos.
- **Secondary report, no decision:** the routine part (`receipts_hat × value_hat`) against routine-peso mean_6.
- **Note:** a 6-month `value_hat` would make the routine part identical to routine mean_6, so it is not tested.

## Study B: level correction for receipt drift

- **Candidate GROWTH:** the same formula as registered R5. Forecast × `clip(1 + 0.5 × (last 12 / prior 12 − 1), 0.7, 1.3)`, applied to:
  - **B1 monthly:** routine receipts, lead 1. Reference: mean_6 receipts (decision 031).
  - **B2 quarterly:** routine receipts, next quarter. Reference: mean of the last 2 quarters (decision 032). The growth factor uses the last 4 quarters ÷ the prior 4 quarters.
- Registered R5 is unchanged and still waits for new months. This study is a separate, retrospective test.

## Test windows

- **A and B1:** targets January 2022 to September 2026 (57 months). The first target needs 24 months of history.
- **B2:** targets 2024Q1 to 2026Q3 (11 quarters), as registered for decision 032.

## Win rule (standard; decision 038)

A candidate wins only if **all** of these hold:

1. The paired moving-block bootstrap (block 3, 2,000 resamples, seed 20261127) of mean |candidate error| − |reference error| has a 90% interval entirely below 0. For 11 quarters, use block 2.
2. |normalized bias| ≤ 15%.
3. WAPE is lower than the reference in both halves of the test window (first ⌊n/2⌋ targets, then the rest).

## Reporting

- WAPE, bias and yearly WAPE/bias for each candidate and its reference.
- All misses kept; no target is dropped.
- A loss is reported as a loss. A win changes nothing in the dashboard without a new decision, and is retrospective only.
- October 2026 (lead 1) and Q4 2026 forecasts from each method, labelled unverified.
