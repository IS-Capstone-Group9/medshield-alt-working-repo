# Medicine-only analytics and forecast scope — 21 November 2026

Offline, descriptive ([run.py](run.py)); no pass/fail test and no approval. Pinned Gold v0 cells + catalog v2, 2020-01–2026-09.
Filter: catalog v2 says **medicine** and the generic name is known. Categories: WHO ATC level 1, plus "Medicine, no ATC group".
Routine sales (documents under ₱500k) are forecast; large orders are kept apart.

## Scope (2020-01–2026-09, ₱513.6M)

Rerun 29 November 2026 after decisions 043–044 (catalog reclassification and ATC corrections). The 21 November run gave
sensory organs (S) 14.9% because systemic drugs carried eye/ear ATC codes; those figures are superseded.

| Part | Net | Share |
|---|---|---|
| **Medicines (kept)** | **₱374.3M** | **72.9%** |
| Medical supplies | ₱66.8M | 13.0% |
| Non-medical | ₱37.8M | 7.4% |
| Medicine label, generic not identified | ₱17.4M | 3.4% |
| Medical equipment | ₱12.3M | 2.4% |
| Unclassified labels | ₱5.0M | 1.0% |

Routine sales are 54.9% of medicine sales. Full table: [scope.csv](scope.csv); categories by year: [category_by_year.csv](category_by_year.csv).

## Forecast for October 2026 (routine medicines)

mean_6 of the medicine routine total: **₱5.38M**, split by each category's share of the last 12 months
([forecast_2026_10.csv](forecast_2026_10.csv)): antiinfectives (J) 48.7%, cardiovascular (C) 10.6%, alimentary (A) 8.6%,
blood (B) 8.2%, nervous system (N) 5.5%, respiratory (R) 5.3%, hormones (H) 4.1%, musculoskeletal (M) 2.9%, others under 2%
each (no ATC group 1.0%, sensory organs 0.6%).
A candidate figure only: September 2026 is the last month of data, so it cannot be checked against an actual.

## How well this works on past months (2024-01–2026-09, already inspected)

| Level | Error (WAPE) | Bias |
|---|---|---|
| Medicine routine total, mean_6 | **32.3%** | −18.6% |
| Categories, each forecast directly with mean_6 | 51.5% | −18.6% |
| Categories, total split by trailing 12-month shares | 50.3% | −18.6% |

Forecasting the medicine total is about as accurate as the company routine total (32.7%). Category figures are much
rougher (about 50%) whichever way they are made; splitting the total is slightly better and always adds up. Cardiovascular
(31%) and nervous system (about 38%) are the steadiest groups and antiinfectives are about 47–48%; blood, alimentary and
hormones are 52–67%, and respiratory and genito-urinary are above 68%.
Per category: [category_error_2024_2026.csv](category_error_2024_2026.csv).

## Limits

₱17.4M of medicine labels have no identified generic and ₱5.0M of labels stay unclassified (mostly brand-only names);
an FDA registry lookup would move value into categories. Contract lines (NDA) are excluded throughout.
