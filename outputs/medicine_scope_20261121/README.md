# Medicine-only analytics and forecast scope — 21 November 2026

Offline, descriptive ([run.py](run.py)); no pass/fail test and no approval. Pinned Gold v0 cells + catalog v2, 2020-01–2026-09.
Filter: catalog v2 says **medicine** and the generic name is known. Categories: WHO ATC level 1, plus "Medicine, no ATC group".
Routine sales (documents under ₱500k) are forecast; large orders are kept apart.

## Scope (2020-01–2026-09, ₱513.6M)

| Part | Net | Share |
|---|---|---|
| **Medicines (kept)** | **₱355.9M** | **69.3%** |
| Medical supplies | ₱63.2M | 12.3% |
| Non-medical | ₱38.1M | 7.4% |
| Unclassified labels | ₱31.9M | 6.2% |
| Medical equipment | ₱12.3M | 2.4% |
| Medicine label, generic not identified | ₱12.2M | 2.4% |

Routine sales are 55.1% of medicine sales. Full table: [scope.csv](scope.csv); categories by year: [category_by_year.csv](category_by_year.csv).

## Forecast for October 2026 (routine medicines)

mean_6 of the medicine routine total: **₱4.90M**, split by each category's share of the last 12 months
([forecast_2026_10.csv](forecast_2026_10.csv)): antiinfectives (J) 21.7%, no ATC group 24.5%, sensory organs (S) 14.9%,
cardiovascular (C) 9.7%, alimentary (A) 7.1%, blood (B) 6.6%, nervous system (N) 5.4%, respiratory (R) 4.2%, others under 2% each.
A candidate figure only: September 2026 is the last month of data, so it cannot be checked against an actual.

## How well this works on past months (2024-01–2026-09, already inspected)

| Level | Error (WAPE) | Bias |
|---|---|---|
| Medicine routine total, mean_6 | **31.9%** | −17.6% |
| Categories, each forecast directly with mean_6 | 56.3% | −17.6% |
| Categories, total split by trailing 12-month shares | 55.2% | −17.6% |

Forecasting the medicine total is about as accurate as the company routine total (32.7%). Category figures are much
rougher (about 55%) whichever way they are made; splitting the total is slightly better and always adds up. Cardiovascular
(31%) and nervous system (36–37%) are the steadiest groups; blood, alimentary, respiratory and hormones are above 70%.
Per category: [category_error_2024_2026.csv](category_error_2024_2026.csv).

## Limits

The 24.5% "no ATC group" bucket and the ₱31.9M of unclassified labels may hide medicines; improving the catalog would move
value into categories. Contract lines (NDA) are excluded throughout.
