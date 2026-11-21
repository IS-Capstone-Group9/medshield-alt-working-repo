# Preprocessing and scale round — 21 November 2026

Offline, retrospective ([run.py](run.py)). The rules were committed before the run (`72bc664`,
[PREREGISTRATION.md](PREREGISTRATION.md)); one execution; XGBoost 3.4.1, scikit-learn 1.9.1. Target: company routine net
PHP, one month ahead. Each model's preprocessing was picked on the **development months (2022–2023)** and tested once on
the **33 test months (2024-01–2026-09)**. mean_6 stays the reference (decision 017); disease and weather are not used.

Preprocessing tried: **log** transform (with smearing back-transform), **inflation adjustment** (PSA Quezon medicines
price index, 2018 = 100), **outlier capping** (median ± 3 robust deviations, origin-local), **working-day adjustment**
(Monday–Friday count), and inflation + working days together. Models: mean_6, Theta, Ridge on lags, and a global XGBoost
model across ingredients (squared-error objective this time).

## Result: no challenger passed

| Model | Picked on 2022–2023 | Test WAPE | Bias | Win rule (Bonferroni, 4 models) |
|---|---|---|---|---|
| mean_6 | none (raw) | **32.7%** | −20.0% | reference |
| Theta | inflation-adjusted | 33.5% | −16.7% | **Fail** |
| Ridge | log | 39.6% | −7.1% | **Fail** |
| Global XGBoost | none (raw) | 92.5% | +58.0% | **Fail** |

## Full grid (test WAPE; for transparency, not eligible to pass)

| Model | Raw | Log | Inflation | Cap | Working days | Inflation + days |
|---|---|---|---|---|---|---|
| mean_6 | 32.7% | 30.7% | 32.7% | 34.7% | 32.4% | 32.4% |
| Theta | 33.4% | 30.3% | 33.5% | 33.3% | 32.9% | 33.0% |
| Ridge | 38.4% | 39.6% | 38.3% | 36.2% | 39.3% | 39.2% |
| Global XGBoost | 92.5% | — | 98.7% | — | 99.1% | 99.6% |

## What each preprocessing step does here

- **Log transform: a bias shift, not an accuracy gain.** It has the lowest test error for mean_6 (30.7%) and Theta
  (30.3%), but it was *worse* on the development months (mean_6 49.9% vs 46.8%), which is why it was not selected. It
  lifts forecasts by about 6–9 points of bias in both periods: development bias +13.6% → +21.5% (sales falling, so
  worse), test bias −20.0% → −14.0% (sales growing, so better). Choosing it because of the test months would be
  cherry-picking a lucky direction.
- **Working-day adjustment:** a small, inconsistent effect (test 32.4% vs 32.7%; development slightly worse).
- **Inflation adjustment:** practically no effect. Medicine prices moved slowly, and the index is carried flat through 2026.
- **Outlier capping:** worse (34.7%, bias −28%). With large orders already removed, the remaining routine spikes are real
  sales, and capping them deepens the under-forecast.
- **Global XGBoost with a squared-error objective:** it over-forecast badly (+58% bias). Scaled ingredient targets have
  rare huge ratios that squared error chases. Combined with round 3 (absolute error: −41% bias), neither objective makes
  a summed ingredient model work for the company total.

## Verification

- Synthetic checks before freezing: each pipeline on a constant series, weekday counts, capping on a noisy series, and
  Ridge. One bug was fixed before freezing (the log smearing window).
- The reference reproduces 32.6732%. Separate code reproduces mean_6/log (30.6554%) and mean_6/working days (32.3946%).

## Limits

The price index ends at 2025-12 in this extract and is carried forward. Public holidays are ignored in the working-day
count. All months were already inspected in earlier studies.
