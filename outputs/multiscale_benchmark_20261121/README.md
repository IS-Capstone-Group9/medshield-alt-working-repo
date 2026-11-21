# Multi-scale benchmark of all model families — 21 November 2026

Offline, retrospective ([run.py](run.py)). The rules (the run.py docstring, SHA-256 `6b856a00…6959438`) were committed
before the run (`7484a43`, [PREREGISTRATION.md](PREREGISTRATION.md)). One execution covered all five scales and took about
an hour. statsmodels 0.15.0, prophet 1.5.0, scikit-learn 1.9.1, xgboost 3.4.1, lightgbm 4.7.0. Data: pinned Gold v0
cells and catalog v2, net PHP, 2020-01–2026-09, one period ahead. Test: 33 months 2024-01–2026-09 (11 quarters at Q).
Development: 2022–2023. mean_6 stays the reference (decision 017); disease and weather are not used.

Full per-scale rankings are in [tables.md](tables.md), generated from [results.json](results.json) by
[summarize.py](summarize.py).

## Scales

| Scale | Series | What is forecast |
|---|---|---|
| Q | 1 | Company routine sales by quarter (reference MEAN2, the quarterly analogue of mean_6) |
| LT | 1 | Company total monthly (routine + large-order documents) |
| LR | 1 | Company routine monthly (large-order documents of ₱500k+ removed) |
| M | 13 | Routine monthly by WHO ATC level-1 drug group |
| S | 50 | Routine monthly for the 50 largest medicine ingredients (by 2020–2023 routine net) |

The 23 models were: naive and seasonal naive; 3-, 6- and 12-month means; a 6-month median and a weighted mean;
exponential smoothing (SES, damped Holt, damped Holt-Winters); Theta; ARIMA and SARIMA; Croston, SBA and TSB; Prophet;
Ridge on lags; a four-model combination; per-series random forest, HistGradientBoosting, XGBoost and LightGBM (at LT and
LR); and pooled versions of the same four across series (at M and S). Q used the 12 models that fit quarterly data.

## Result: no challenger passed at any scale

| Scale | Reference | Best challenger (test WAPE, bias) | Best machine-learning model | Prophet |
|---|---|---|---|---|
| Q | MEAN2 32.0% (−24.0%) | NAIVE 28.8% (−20.4%) | — | 54.6% |
| LT | MEAN6 41.8% (−24.2%) | MEDIAN6 41.7% (−31.3%) | RF 50.1% | 66.2% |
| LR | MEAN6 32.7% (−20.0%) | HOLT_DAMPED 32.3% (−16.8%) | RF 34.7% | 55.4% |
| M | MEAN6 53.9% (−13.2%) | MEAN12 52.5% (−17.8%) | XGB_POOLED 60.9% | 73.1% |
| S | MEAN6 86.2% (−13.5%) | MEDIAN6 80.2% (−40.7%) | XGB_POOLED 101.0% | 128.8% |

Win rule: block-bootstrap interval entirely below zero (Bonferroni-adjusted for 11 or 22 challengers), |bias| ≤ 5%, and
better in both test halves. Every interval except one crossed zero. The challengers with bias inside ±5% (for example
HGB and XGB at LR, pooled RF and XGB at M) all had higher error than the reference.

## What the benchmark shows

1. **Simple methods win at every scale.** The top six at every scale are naive, means, medians, exponential
   smoothing, Theta, ARIMA or their combination. The best challenger is never more than 1.4 points better than the reference at
   LT, LR or M, and none of those gaps is distinguishable from noise.
2. **Machine learning ranks in the lower half everywhere.** Per-series models are 2–5 points worse than mean_6 on
   company routine and 8–18 points worse on the company total. The best pooled model is 7 points worse on drug groups
   and 15 points worse on ingredients. With 48–72 months of history per origin they fit noise. Their bias is smaller,
   or turns positive for pooled models, but their error is higher.
3. **Seasonal models do poorly.** Prophet is in the bottom four at every scale and seasonal naive in the bottom half;
   SARIMA and damped Holt-Winters are in the lower half at LR, M and S. This is consistent with decision 017: there is no stable seasonal pattern to exploit in this company's sales.
4. **Error grows quickly as the scale gets smaller.** mean_6 scores 32.7% for company routine, 53.9% per drug group and
   86.2% per ingredient. Ingredient-level point forecasts are not reliable enough to order from on their own. This
   supports the SO4 approach of planning ingredients by demand pattern with stock buffers.
5. **Large orders cost about 9 points.** The total series scores 41.8% against 32.7% for routine sales, again confirming
   that large orders should be planned separately from routine stock.
6. **The ingredient median is a warning, not a win.** MEDIAN6 at S is the only challenger whose bootstrap interval lies
   entirely below zero (significantly lower absolute error). It fails the bias rule at −40.7%. It wins by predicting a
   typical month and ignoring spikes, so it would under-stock spiky ingredients. The bias rule exists for this case.
7. **Quarterly data does not remove the problem.** The quarterly reference (32.0%) is barely better than the monthly one
   (32.7%), and its bias is still −24%. The error is a level shift as sales grew, not month-to-month noise that would
   average out. Naive (last quarter) does best at Q for the same reason, but its interval crosses zero.
8. **Model rankings are stable at fine scales and not at the company scale.** The Spearman correlation between
   development and test ranks is 0.89 for ingredients and 0.79 for drug groups, but 0.22 for company routine monthly.
   At the company level the top models are interchangeable.

Unstable model: damped Holt-Winters at Q (10.5% failed fits, replaced by naive as the rules require). Every other model
was at or below 4.3% failures.

## Verification

- The rules hash in results.json matches PREREGISTRATION.md.
- The references reproduce earlier studies: LR mean_6 32.6732% and LT mean_6 41.8%.
- Separate pandas code (not the runner's functions) recomputes seven cells to four decimals: LR MEAN6 and WMEAN6, Q MEAN2
  and NAIVE, S MEAN6 and MEDIAN6, and M MEAN12. It also confirms 13 drug-group and 50 ingredient series.

## Execution note

The run was started once at 11:01 and wrote results.json at 12:04. During the run I wrongly thought it had died, because
the machine was locked and short test commands were being stopped. It had not died, and it was not restarted. No result
was viewed before the run finished.

## Limits

All months were already inspected in earlier studies, so this is a retrospective comparison. Any pass would only have
qualified for a forward test. Default model settings were used; no model was tuned on test months. Quarterly and monthly
WAPE are not directly comparable, because aggregation smooths errors.
