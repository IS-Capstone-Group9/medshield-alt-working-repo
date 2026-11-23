# Weather, disease and sales: descriptive charts (23 November 2026)

**Exploratory, not pre-registered.** Nothing here is a test or overrides the registered results
(`category_disease_test_20261115`, `rain_disease_test_20261118`, `quezon_disease_sales_test_20261118`). Decision 017 applies.
Run from repo root: `python -X utf8 outputs/weather_disease_descriptive_20261123/run.py` (asserts pinned total ₱638,015,351.53).

## Outputs
| File | What it shows |
|---|---|
| `monthly_dataset.csv` | `year_month, product_group, net_sales_php, large_order_sales_php, routine_sales_php, rain_mm, cases_dengue, cases_typhoid, cases_lepto`, each weather/disease column with `_lag1`, `_lag2`, plus `season`, `covid_period` |
| `1_heatmap_group_month.png` | Routine sales by calendar month ÷ group average |
| `2_rainy_vs_dry.png`, `rainy_vs_dry.csv` | Median monthly routine sales, rainy (Jun–Nov) vs dry (Dec–May); years where rainy was higher |
| `3_rain_disease_sales.png` | Rain → dengue/leptospirosis (holds), next to infection-line sales (do not follow) |
| `4_sales_budget_calendar.png` | Routine vs large orders per month, with rainy season and budget-year markers |
| `5_correlation_matrix.png`, `correlation_change_spearman.csv` | Change-on-change Spearman ρ, groups × weather/disease lags 0–2 (77 uncorrected pairs) |

## Product groups (mapping v0.1, H/M confidence; everything else → Others)
Fever/pain = analgesic-antipyretic · Respiratory, cough & cold = respiratory (ATC is held per category, so cough/cold cannot
be split from R03) · Antibiotics = antibacterial · Diarrhoea-related = antiprotozoal (metronidazole only; ORS and zinc were sold but fall outside the top-200 families
the mapping covers, so they sit in Others — correction 23 Nov, see ../disease_outlook_20261123/README.md) · Vaccines & sera · PPE · Others (72.3% of routine sales).

## What the charts show (descriptive)
- **Rainy vs dry, within the same year (2020–2026, 7 years):** fever/pain 1.00×, respiratory 0.74× (rainy higher in 2 of 7
  years), antibiotics 0.82× (2 of 7), PPE 1.07×, others 1.09×. No consistent rainy-season lift in infection medicines.
- **Vaccines & sera** are the exception that stands out: Jun–Sep about 1.4–2.3× their average; rainy higher in 5 of 7 years
  (ratio 2.46). The registered seasonality test did not flag this, so treat it as a lead to check (likely programme/rabies
  procurement timing), not a finding.
- **PPE** peaks (Feb, Jul) are single large deliveries, not a season.
- **Correlations:** the largest |ρ| is about 0.29 and signs flip across lags (antibiotics +0.26 at rain lag 1, −0.29 at lag 2),
  which is what chance looks like across 77 pairs.
- **Swings are driven by large orders** (chart 4), consistent with the budget/tender explanation.

## Limits
Rainfall is 4 PAGASA stations (2017–2024); disease is dengue, typhoid and leptospirosis only. Sales 2020–Sep 2026 recorded months.
Category mapping is AI-inferred and not client-verified. Correlation is not causation.
