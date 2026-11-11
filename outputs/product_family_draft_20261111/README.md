# Product-family draft, 11 November 2026

**Status: DRAFT for human review. Not applied to Gold, models or the dashboard.** Offline and read-only; original itemized
sales (contracts excluded, `e87cae21…ff10`, ₱638,015,351.53). Accountable Data Analyst; catalog owner review required.

## Method

Rule-based text normalisation of each recorded label (`build.py` docstring): drop bracketed maker or pack notes, cut at the
first strength, size or gauge token, drop dosage-form words. No drug dictionary is used, so **a brand is not linked to its
generic** (for example, AMBLOSYL is not linked to amlodipine), and different products sharing a first word may be merged wrongly.

## Result

- 5,623 labels form 3,515 draft families; 1,002 families hold more than one label. The top 100 families carry 55% of net.
- Examples: BUPIRIGHT (ampule, vial, 5MG/ML), SHARJVAX (1500 IU and 3000 IU), LACTAMOX (tablet and suspension).

### Share of A-class items that had no sales the previous year

| Year | Label A items, % new | Family A items, % new |
|---|---|---|
| 2019 | 130, 31% | 113, 26% |
| 2020 | 136, 34% | 124, 27% |
| 2021 | 103, 50% | 91, 36% |
| 2022 | 145, 35% | 130, 35% |
| 2023 | 302, 62% | 190, 37% |
| 2024 | 109, 37% | 88, 25% |
| 2025 | 134, 46% | 112, 40% |
| 2026 (Jan–Sep) | 131, 93% | 101, 62% |

Grouping lowers churn in every year except 2022, where it is unchanged, but 25–62% of A families are still new each year.
Real portfolio change or remaining naming variation is not yet separated.

## Review

`family_draft.csv` lists every label under its draft family, sorted by family net (largest first), with
`review_status = DRAFT_NEEDS_REVIEW`. Reviewing the top roughly 150 families covers most value. For each family: confirm,
split (different products) or merge (brand of the same generic). After approval, rerun ABC–XYZ, TSB and safety stock on families.
