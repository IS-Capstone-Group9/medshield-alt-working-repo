# Medicine-only analytics and forecast scope — 21 November 2026

Offline, descriptive ([run.py](run.py)); no pass/fail test and no approval. Pinned Gold v0 cells + catalog v2, 2020-01–2026-09.
Filter: catalog v2 says **medicine** and the generic name is known. Categories: WHO ATC level 1, plus "Medicine, no ATC group".
Routine sales (documents under ₱500k) are forecast; large orders are kept apart.

## Scope (2020-01–2026-09, ₱513.6M)

Rerun 29 November 2026 after decisions 043–046 (catalog reclassification and ATC corrections). The 21 November run gave
sensory organs (S) 14.9% because systemic drugs carried eye/ear ATC codes; those figures are superseded.

| Part | Net | Share |
|---|---|---|
| **Medicines (kept)** | **₱378.7M** | **73.7%** |
| Medical supplies | ₱66.8M | 13.0% |
| Non-medical | ₱37.8M | 7.4% |
| Medicine label, generic not identified | ₱13.6M | 2.6% |
| Medical equipment | ₱12.3M | 2.4% |
| Unclassified labels | ₱4.5M | 0.9% |

Routine sales are 55.0% of medicine sales. Full table: [scope.csv](scope.csv); categories by year: [category_by_year.csv](category_by_year.csv).

## Forecast for October 2026 (routine medicines)

mean_6 of the medicine routine total: **₱5.40M**, split by each category's share of the last 12 months
([forecast_2026_10.csv](forecast_2026_10.csv)): antiinfectives (J) 48.4%, cardiovascular (C) 10.5%, alimentary (A) 9.0%,
blood (B) 8.2%, nervous system (N) 5.4%, respiratory (R) 5.3%, hormones (H) 4.1%, musculoskeletal (M) 2.9%, others under 2%
each (no ATC group 1.0%, sensory organs 0.6%).
A candidate figure only: September 2026 is the last month of data, so it cannot be checked against an actual.

## How well this works on past months (2024-01–2026-09, already inspected)

| Level | Error (WAPE) | Bias |
|---|---|---|
| Medicine routine total, mean_6 | **32.1%** | −18.5% |
| Categories, each forecast directly with mean_6 | 51.0% | −18.5% |
| Categories, total split by trailing 12-month shares | 49.7% | −18.5% |

Forecasting the medicine total is about as accurate as the company routine total (32.7%). Category figures are much
rougher (about 50%) whichever way they are made; splitting the total is slightly better and always adds up. Cardiovascular
(31%) and nervous system (about 38%) are the steadiest groups and antiinfectives are about 47–48%; blood, alimentary and
hormones are 52–67%, and respiratory and genito-urinary are above 68%.
Per category: [category_error_2024_2026.csv](category_error_2024_2026.csv).

## Limits

₱13.6M of medicine labels have no identified generic and ₱4.5M of labels stay unclassified (mostly brand-only names);
an FDA registry lookup would move value into categories. Contract lines (NDA) are excluded throughout.


## Rerun on corrected categories — 30 November 2026

After decisions 064–065 (corrected categories stored in Gold v2): medicines with an identified generic are
74.3% of 2020-01 – 2026-09 sales (₱381.5M); October 2026 routine medicine candidate
₱5.42M; medicine total backtest WAPE 32.1%, bias -18.4%; categories
directly 50.9%, top-down 49.7%. The figures above are the 30 November pre-correction run.
