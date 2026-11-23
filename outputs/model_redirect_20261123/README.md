# Model redirect study — 23 November 2026

Offline, retrospective ([run.py](run.py)). Rules frozen before the run ([PREREGISTRATION.md](PREREGISTRATION.md), second
freeze `073aa1e0`; the first execution stopped at its self-check and scored no new target). All 23 model families of the
21 November multi-scale benchmark, imported unchanged, on four routine targets. Same 33 test months (Jan 2024–Sep 2026),
same win rule. Self-check passed: pesos reproduce the benchmark for all 23 models (difference 0).

## Result: no model beats the simple average on any target

| Routine target | Reference (test WAPE) | Best model | Models passing the win rule |
|---|---|---|---|
| Delivery receipts per quarter | MEAN2 9.99% | ARIMA(1,1,1) 8.73% | 0 of 11 |
| Delivery receipts per month | MEAN6 14.02% | MEAN12 13.83% | 0 of 22 |
| Lines per month | MEAN6 27.05% | MEDIAN6 25.91% | 0 of 22 |
| Pesos per month | MEAN6 32.67% | HOLT_DAMPED 32.32% | 0 of 22 |

## Redirect table (each model's best use)

Each model's best use is the target where its error is lowest relative to the six-month mean. No model passes there, so
the six-month mean stays the method for that target.

| Model | Pesos | Lines | Receipts | Best use |
|---|---|---|---|---|
| MEAN12 | 35.8 | 27.1 | **13.8** | Receipts (not significant) |
| HOLT_DAMPED, COMBO, SES | 32.3–32.5 | **26.4–26.8** | 14.2–14.4 | Lines (not significant) |
| MEDIAN6 | 33.9 | **25.9** | 14.7 | Lines (not significant) |
| RIDGE, ARIMA111, HW_DAMPED, SNAIVE | 34–57 | 32–44 | 14.3–20.6 | Receipts |
| WMEAN6, MEAN3, THETA, tree models, NAIVE, SARIMA | 32.5–40.6 | 28–38 | 14.5–20.5 | Pesos |
| SBA, CROSTON, TSB, PROPHET | 40–55 | 28–43 | 14.5–24.2 | Lines |

Every model, including those that failed on pesos, has much lower error on receipts (13.8–24.2%) than on pesos
(32.3–57.4%). The target matters far more than the model.

## What it means

- Redirecting the models to receipts lowers their error by roughly half, but none beats the six-month mean, so
  decision 017's reference stays.
- Use: receipts per month and per quarter for workload planning with MEAN6 / MEAN2; complex models add no accuracy.

## Verification

Separate pandas code reproduces MEAN6 receipts 14.0167%, MEAN12 receipts 13.8263%, MEAN6 lines 27.0521% and quarterly
MEAN2 receipts 9.9936%. The test window was used before, so results are retrospective.
