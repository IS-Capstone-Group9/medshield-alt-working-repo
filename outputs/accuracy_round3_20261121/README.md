# Accuracy round 3: global model, method per pattern, ensemble — 21 November 2026

Offline, retrospective ([run.py](run.py)). The rules were committed before the run (`17fcac6`,
[PREREGISTRATION.md](PREREGISTRATION.md)); one execution; XGBoost 3.4.1. Target: company routine net PHP (large-order
documents excluded), one month ahead, the same 33 test months as earlier rounds (Jan 2024–Sep 2026). Disease and weather
are not used (decision 017). mean_6 stays the reference.

## Result: all three failed

| Method | Test WAPE | Bias | Development WAPE | Win rule |
|---|---|---|---|---|
| mean_6 (reference) | **32.7%** | −20.0% | 46.8% | — |
| Theta (ensemble component) | 33.4% | −16.7% | 48.6% | not a challenger |
| Equal-weight ensemble (mean_6, Theta, global, pattern) | 35.7% | −27.2% | 47.4% | **Fail** |
| Method per ingredient pattern (mean_6 / SBA / none) | 38.9% | −31.1% | 46.3% | **Fail** |
| Global XGBoost across ingredients, summed | 46.2% | −40.8% | 48.4% | **Fail** |

All three fail every part of the rule: the bootstrap interval (Bonferroni-adjusted, 96.67%) is not below 0, the bias is
above 5%, and none is better in both halves. Intervals of the mean absolute-error difference per month: ensemble
−₱17k to +₱243k, pattern method −₱74k to +₱545k, global model +₱225k to +₱800k.

## Secondary finding: ingredient-level accuracy

| Ingredient-level WAPE, test months (pooled) | |
|---|---|
| Each ingredient's own mean_6 | 94.1% |
| Method per pattern | 95.4% |
| **Global XGBoost** | **85.2%** |

The global model was more accurate for individual ingredients, by about 9 points, but failed for the company total. The
likely reason is the pre-registered objective: minimizing absolute error predicts each ingredient's **median**. For
irregular demand the median is below the average (often zero), and medians do not add up to the total, so the summed
forecast fell 41% short. A version trained for the average (squared-error or Tweedie objective) could aggregate better.
That would be a new test, not a rescue of this one.

## Verification

- Synthetic checks before freezing: Theta on constant and linear series (7.0 and 89.0, the classic values), SBA (4.75),
  pattern classes, and the bootstrap.
- The reference reproduces the earlier rounds exactly (32.6732%). Separate pandas code reproduces the reference and the
  per-ingredient mean_6 baseline (94.0848%). The global model's own ingredient-level figure was not separately recomputed.

## Reading

This round closes the search among sales-only methods. Across about 43 methods, nothing beats a six-month average for
company sales. The remaining error comes from large orders and growth, which only advance order information can address.
The two useful by-products are a more accurate ingredient-level forecaster (relevant to SO4 stock levels) and a clear
explanation of why bottom-up machine learning undershoots totals.
