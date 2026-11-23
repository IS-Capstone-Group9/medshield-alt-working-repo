# SO4 third test: occurrence × size stock target — 22 November 2026

Offline, retrospective simulation on recorded sales ([run.py](run.py)). Rules committed before the run (`96c4af3`,
[PREREGISTRATION.md](PREREGISTRATION.md)); one execution; XGBoost 3.4.1. 246 medicine ingredients, replay Jan 2022–Sep
2026, 14-day lead time, simulation identical to the two earlier SO4 tests. Third test on the same months, so exploratory.
Nothing here changes mean_6, activates a stock rule or authorizes a purchase.

**OCC** sets each ingredient's stock target from two forecasts:
- the chance it sells next month (an XGBoost classifier, retrained each December on past data);
- the size of its recent selling months.

The target is the 95% (or 90%) point of that combined distribution. Large orders are stocked, as in the single policy.

## Result: failed

| Shelf life 12 months | Routine served | Average stock | Expired share | Large orders from stock |
|---|---|---|---|---|
| SINGLE (reference) | 87.0% | ₱12.58M | 7.8% | 46.6% |
| OCC | **88.5%** (halves 93.5% / 85.4%) | ₱19.68M (**+56%**) | 17.8% | 44.4% |

Rule H: service passed (better in both halves); stock failed (needed ≥10% lower, was 56% higher); expiry failed at 12
months and was higher at every shelf life (6: 34.3% vs 18.6%; 18: 10.6% vs 4.6%; 24: 4.7% vs 2.7%; 36: 1.6% vs 1.4%).

| Shelf life | SINGLE served / stock / expired | OCC served / stock / expired |
|---|---|---|
| 6 | 85.2% / ₱10.18M / 18.6% | 87.7% / ₱17.04M / 34.3% |
| 12 | 87.0% / ₱12.58M / 7.8% | 88.5% / ₱19.68M / 17.8% |
| 18 | 87.3% / ₱13.77M / 4.6% | 88.6% / ₱22.89M / 10.6% |
| 24 | 87.5% / ₱14.65M / 2.7% | 88.8% / ₱22.69M / 4.7% |
| 36 | 88.3% / ₱16.53M / 1.4% | 89.5% / ₱26.20M / 1.6% |

## Sell-next-month classifier (ingredient grain)

12,546 origin-ingredient cases: Brier 0.122 vs 0.130 for the all-history selling share, mean predicted 32.4% vs 30.5%
observed. The classifier is calibrated and slightly better than the baseline, but its gain at ingredient grain is much
smaller than P5 at family grain (0.142 vs 0.244).

## Reading

- **The occurrence part worked.** The classifier was calibrated.
- **The size part made it expensive.** A 95% point of an irregular ingredient's selling-month sizes sits near its
  largest recent months. Holding that for every ingredient raised stock by ₱7.1M to gain 1.5 points of service. This is
  the same pattern as the XGBoost 95% buffer in the second test (88.3%, ₱14.93M, 14.8%).
- **Three SO4 tests now show the same frontier.** More service costs more stock and more expiry, and no demand input has
  moved the single policy off it.
- **Outcome.** The single policy stays the reference. OCC becomes a sixth row in the §4.11.5 trade-off table: the
  highest-service, highest-stock option.

## Verification

- The single policy reproduces both earlier SO4 tests exactly (87.0%, ₱12.58M, 7.8%).
- The copied simulation functions match the second test's source, compared as source code.
- Synthetic checks of the OCC target were run before freezing.
- OCC's own stock figures were not recomputed by separate code.
