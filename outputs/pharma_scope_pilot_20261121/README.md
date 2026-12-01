# Medicine and medical-supply forecast pilot

21 November 2026 · MedShield · Retrospective, one month ahead

The category pilot supports a routine medicine sales outlook as a planning reference. Medical-supply errors remain too high for a precise monthly buying estimate. All 16 challengers failed the historical win rule. Keep `mean_6` as the reference and give large-document sales their own preparedness review.

## Category model results

Each scope has 33 matched months from January 2024 through September 2026. WAPE is total absolute forecast error divided by total absolute actual sales. Lower values indicate lower error. The target is signed recorded net sales in PHP.

- **Routine medicines.** The three-month average led at **30.85% WAPE**, versus **31.94%** for `mean_6`. Its bias was **−11.38%** and the paired error-difference interval spanned **−₱158,068 to +₱109,973**. Last month, last year and exponential smoothing scored 43.63%, 53.22% and 31.77%.
- **All itemized medicines.** `mean_6` led at **46.05%**. Last month, last year, the three-month average and exponential smoothing scored 73.75%, 64.27%, 46.72% and 48.33%. This series includes large documents and has a different actual-sales denominator from the routine series.
- **Routine medical supplies.** Exponential smoothing led at **63.13%**, versus **72.58%** for `mean_6`. Its bias was **−7.45%** and its paired error-difference interval spanned **−₱75,684 to +₱2,423**. Last month, last year and the three-month average scored 71.29%, 138.62% and 67.92%.
- **All itemized medical supplies.** Exponential smoothing led at **71.85%**, versus **75.37%** for `mean_6`. Last month, last year and the three-month average scored 85.06%, 141.29% and 77.63%.

January–September 2026 gives a descriptive recent-period check. Routine medicine WAPE was 24.63% for the three-month average and 29.61% for `mean_6`. Routine supply WAPE was 58.18% for exponential smoothing and 71.39% for `mean_6`. The nine months are part of the same historical assessment.

## Item screening

Nine medicine labels and one medical-supply label met the development rule of 18 or more positive routine-sales months in 2022–2023. Of 330 planned label-months, 306 lacked a recorded routine-sales actual and 24 had an actual but lacked the history needed to score all five models on the same cases. Item-level WAPE is unavailable. Missing sales records remain unknown. Five shortlist labels have price-based units approved for analytical use, four have working price-based estimates, and one has no unit evidence. [Shortlist](shortlist.csv)

After the frozen run, a separate sensitivity applied catalog v2's same-category presentation aliases to the nine original medicine anchors. It recovered **204 of 297** matched presentation-months across eight of nine groups. Only two groups had all 33 matches. Pooled WAPE was **44.73%** for `mean_6` and **44.34%** for exponential smoothing. In January–September 2026, `mean_6` was **73.14%** on 45 of 81 planned cases. The supply label had no mapped presentation. These are post-hoc comparisons using candidate aliases and incomplete coverage. Validating those aliases against sellable presentations is the next data step. [Alias sensitivity](mapped_medicine_results.json)

## Reproduce and inspect

- [Frozen protocol](PROTOCOL.md) fixes the cohort, calendar, models, and numerical win rule. Its SHA-256 is `c820955575855d69426232853ab20f10d959ab5e68c789c053e62405e60f6b39`.
- [Gold capture manifest](../forecast_second_chance_20261118/input_manifest.json) identifies 21,688 itemized cells at fact version 0. The runner reconciles 39,286 eligible source lines and ₱638,015,351.53 across the full capture. [Catalog v2](../catalog_standardization_20261119/catalog_standardized_v2.csv) supplies the reporting category and the November 2026 unit evidence. This catalog is applied retrospectively.
- From the repository root, run `python -B -X utf8 outputs/pharma_scope_pilot_20261121/shortlist.py`, `python -B -X utf8 outputs/pharma_scope_pilot_20261121/run.py`, and `python -B -X utf8 outputs/pharma_scope_pilot_20261121/alias_sensitivity.py`. Read [monthly cases](monthly_cases.csv) for actuals, forecasts and missingness and [results](results.json) for metrics, intervals, and coverage. The main pilot rerun reproduced identical export bytes. [Independent verifier](verify.py)

The confidential standalone contracts are outside this analysis. Itemized coverage is partial in 2024–2025, and September 2026 is the last obtainable actual. The pilot provides a historical sales comparison. Physical reorder quantities require verified inventory, inbound commitments, pack sizes, supplier lead times and expiry. Use disease and weather in preparedness scenarios under [Decision 017](../../docs/DECISIONS.md#017-disease-and-weather-inform-planning-forecasts-stay-on-mean_6).
