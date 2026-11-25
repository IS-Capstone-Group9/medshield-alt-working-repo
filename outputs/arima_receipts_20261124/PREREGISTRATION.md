# Pre-registration — ARIMA(1,1,1) vs two-quarter mean on routine receipts, pooled series (24 November 2026)

Written before this run. SHA-256 recorded in `rules_sha256.txt` and checked by `run.py`. One run; no changes after it.

## Why, and the disclosed bias

ARIMA(1,1,1) scored 8.73% vs 9.99% for the two-quarter mean on company quarterly routine receipts but failed the win rule
([model redirect](../model_redirect_20261123/README.md)): its bootstrap interval (−11.9, +6.6) crossed zero after a
Bonferroni adjustment for 11 challengers, with only 11 test quarters. This test gives it one fair second chance with more
evidence per quarter. **Disclosed:** ARIMA is chosen *because* it looked best on these same quarters, and the test window
has been seen before. A win here is retrospective, weaker evidence than a prospective test, and does not replace the
headline forecast without a separate decision.

## Data and series

Quarterly routine delivery receipts (receipt month total < ₱500,000), 2020Q1–2026Q3, from
`outputs/activity_breakdown_20261123/buyer_monthly.csv` and `area_monthly.csv` (approved sales view, pinned Gold v0).
Seven series, fixed now: company total (sum over all buyer types), government, hospital, private_accounts,
house_accounts, QUEZON, BATANGAS. The series overlap (buyer types sum to the total; areas overlap buyer types). The
bootstrap resamples whole quarters across all series together, so cross-series correlation is kept.

## Methods

- Reference: mean of the last two quarters (MEAN2).
- Single challenger: ARIMA(1,1,1), statsmodels `ARIMA(h, order=(1,1,1)).fit().forecast(1)`, refitted at every origin on
  all history from 2020Q1. A fit failure, non-finite forecast, or |forecast| > 10 × the largest history value uses the
  last value and is counted.
- Development (reported only): 2022Q1–2023Q4. Test: 2024Q1–2026Q3 (11 quarters).

## Win rule (same as the benchmark, with k = 1)

Per test quarter, pooled absolute error over the seven series. ARIMA wins only if **all** hold:
1. Moving-block bootstrap of mean(|e_ARIMA| − |e_MEAN2|) per quarter, block 1, 2,000 resamples, seed 20261117: the 90%
   interval lies entirely below zero (one challenger, so no Bonferroni widening).
2. Pooled test bias within ±5%.
3. Lower pooled error than MEAN2 in both halves (first 5 quarters, last 6).

Also reported, not part of the rule: per-series WAPE and the share of series where ARIMA beats MEAN2.

## No changes after the run

No dropping series or quarters, no other ARIMA orders, no second run.
