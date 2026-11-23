# Count-target study: order activity vs pesos — 23 November 2026

Offline, retrospective ([run.py](run.py)). Rules committed before the run (`131db9a`,
[PREREGISTRATION.md](PREREGISTRATION.md)); one execution. Routine sales (receipts under ₱500,000 in the month) from the
approved sales view; the input reproduces the earlier rounds' routine pesos and line counts exactly. Same method
(six-month mean) on three targets, same 33 test months (January 2024–September 2026).

## Result: delivery receipts are far more predictable than pesos

| Routine target | Test error (WAPE) | Bias | Month-to-month variation (CV) | Hypothesis |
|---|---|---|---|---|
| **Delivery receipts per month** | **14.0%** | −3.7% | 0.20 | **Supported**: 97.5% interval of the difference vs pesos −27.3 to −8.6 points; lower in both halves |
| Delivery lines per month | 27.1% | −5.7% | 0.39 | Not supported: interval −13.7 to +4.8 points (lower in both halves, but not significantly) |
| Net pesos per month | 32.7% | −20.0% | 0.72 | Reference (reproduces rounds 1–4) |

Challengers selected on 2022–2023 (12-month mean for lines; smoothing for receipts and pesos) did not beat the six-month
mean under the standard rule. The six-month mean stays the method for every target.

## Why

From 2024 to 2026, routine receipts rose 19% (88 to 105 a month), while the average value per receipt nearly tripled
(₱20.6k to ₱57.3k). Value per receipt varies far more (CV 0.56) than the number of receipts (0.20). This confirms the
6 November finding that order size, not order count, drives the swings. The receipt forecast also has almost no bias
(−3.7% vs −20.0%): the 2024–2026 growth came mainly from bigger orders, which a peso trailing average lags.

## What it means

- **MedShield can forecast order activity well:** about 14% error for the number of routine delivery receipts, with the
  simplest method and no external data. This is the lowest error of any target tested in the project.
- **Peso error comes from order size.** Order size changed level in 2024–2026, so the size part should be planned as a
  range (quarterly range, readiness reserve), not forecast as one number.
- **Use:** receipts per month for delivery workload, staffing and order processing; pesos per quarter with a range for
  budgets. A peso figure can be read as receipts × a recent value-per-receipt range.

## Verification

Separate pandas code reproduces all three test errors to four decimals (14.0167%, 27.0521%, 32.6732%). The test
window was used by earlier rounds, so the result is retrospective.
