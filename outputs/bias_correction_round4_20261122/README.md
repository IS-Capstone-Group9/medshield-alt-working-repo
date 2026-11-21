# Accuracy round 4: bias corrections — 22 November 2026

Offline, retrospective ([run.py](run.py)). Rules committed before the run (`f8f796f`,
[PREREGISTRATION.md](PREREGISTRATION.md), rules SHA-256 `b6933d2b…`); one execution; XGBoost 3.4.1. Target: company
routine net PHP, lead 1, the same 33 test months as rounds 1–3 (Jan 2024–Sep 2026). Disease and weather not used
(decision 017).

## Result: all three failed; mean_6 stays the reference

| Method | Test WAPE | Bias | Development WAPE | Win rule |
|---|---|---|---|---|
| mean_6 (reference) | **32.7%** | −20.0% | 46.8% | — |
| Log mean_6, smeared (LOG_SM) | 31.2% | −16.9% | 50.3% | **Fail** |
| Global XGBoost, ratio-corrected (GLOBAL_RS) | 30.1% | −15.2% | 49.3% | **Fail** |
| Global XGBoost, Tweedie (GLOBAL_TW) | 45.3% | +2.1% | 56.0% | **Fail** |
| Log mean_6, uncorrected (component) | 34.0% | −25.6% | 43.5% | not a challenger |
| Global XGBoost, round 3 (component) | 46.2% | −40.8% | 48.4% | not a challenger |

| Check (96.67% interval of mean abs-error difference per month, PHP) | LOG_SM | GLOBAL_RS | GLOBAL_TW |
|---|---|---|---|
| Interval entirely below 0 | No (−136,904 to +24,325) | No (−404,164 to +224,191) | No (−141,790 to +1,210,234) |
| \|bias\| ≤ 5% | No | No | Yes |
| Better in both halves | No (first half ₱7.72M vs ₱7.70M) | No (₱9.82M vs ₱7.70M) | No |

## What the corrections did

- **Smearing worked as designed but could not fix the bias.** It raised forecasts by 6–16% (factor 1.06–1.16) and cut the
  log model's test bias from −25.6% to −16.9%, giving the lowest test error of the log variants. The remaining bias is
  the 2024–2026 growth that any six-month average lags. In development (2022–2023, falling sales) the same correction
  over-forecast (+20.6%). The correction helps when sales rise and hurts when they fall, as the preprocessing round found
  for log.
- **The ratio correction gave the lowest test WAPE of any method so far (30.1%)** but failed. All its gain is in the second
  half (2025–2026). In the first half it was worse than mean_6, its factor swung from 0.79 to 2.31, and bias stayed −15%.
- **The Tweedie objective fixed the total bias (+2.1%) but made forecasts far noisier.** Ingredient WAPE was 123.3% vs
  94.1% for per-ingredient mean_6, and the company total was 45.3%.

## Verification

- The reference reproduces rounds 1–3 exactly (32.6732%).
- Separate pandas code reproduces REF (32.6732%) and LOG_SM (31.2435%) to four decimals.
- Synthetic checks before freezing: lognormal bias −9.3% uncorrected vs +2.0% smeared; constant series unchanged.

## Reading

Four pre-registered rounds and about 46 methods have not beaten mean_6. The best corrections cut test error by 1.5–2.6
points but stay biased by 15–17%, because the error is a level shift between periods (decline in 2022–2023, growth in
2024–2026). A sales-only correction cannot predict that shift. Under decision 017, mean_6 stays the reference. The
models move to the jobs recorded in decision 027.
