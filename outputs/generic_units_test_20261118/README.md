# Units per generic (renamed labels merged) — results (18 November 2026)

Rules: docstring of [run.py](run.py), SHA-256 `9510158de696…`, committed in [PREREGISTRATION.md](PREREGISTRATION.md) before the single
execution. Same as test B of [the second-chance study](../forecast_second_chance_20261118/README.md) except that series are summed by
candidate generic name ([mapping](../generic_mapping_20261118/), from the Sales Catalog Review; not client-confirmed).

## Summary
**Merging fixed continuity but no model passed.** All 7 selected generics still sell in 2024–2026 (under raw labels, 7 of
10 products had disappeared), yet units remain too lumpy to forecast: the 6-month mean itself errs by 83%.

## Selected generics (selection on 2020–2023 only)
| Generic | Labels merged | Units 2020–2023 | Units 2024–Sep 2026 | Months with sales 2024–2026 |
|---|---|---|---|---|
| carboprost | 9 | 1,462 | 1,481 | 28 of 33 |
| trimetazidine dihydrochloride | 3 | 3,064 | 204 | 4 of 33 |
| paracetamol / vitamin b1 / vitamin b6 / vitamin b12 | 2 | 1,604 | 379 | 18 of 33 |
| hydrocortisone | 22 | 2,194 | 46,545 | 23 of 33 |
| phytomenadione | 10 | 2,247 | 17,748 | 32 of 33 |
| cefalexin | 36 | 5,096 | 1,660 | 33 of 33 |
| clopidogrel | 17 | 1,077 | 526 | 19 of 33 |

## Results (lead 1, test 2024-01 to 2026-09)
| Model | Development WAPE | Test WAPE | Test bias | Result |
|---|---|---|---|---|
| 6-month mean (reference) | 68.2% | 82.8% | -25.8% | reference |
| Seasonal naive | 76.1% | 99.9% | -84.0% | failed |
| SARIMA (0,1,1)(0,1,1,12) | 139.0% | 97.5% | -13.1% | failed |
| Ridge | 95.5% | 193.8% | +69.7% | failed |
| HistGBDT | 85.4% | 95.3% | -23.2% | failed |

## What this means
- The generic mapping solved the naming problem: merged series continue through 2026.
- Unit demand per product is dominated by occasional very large quantities (hydrocortisone 2,194 → 46,545 units;
  phytomenadione 2,247 → 17,748), consistent with tender-sized orders or a change in what one recorded unit counts.
  Recorded units remain unverified, so these jumps cannot yet be separated.
- Product-level unit forecasting needs verified billed units and order context (tenders), not a different model.
  The passed top-family prediction (P5: will a family sell next month) remains the usable product-level signal.
