# Pre-registration: do public medical tender awards come before MedShield's large orders? — 29 November 2026

**Status:** rules only. The joined data has not been built and no joint statistic has been calculated. The test runs
**once**, after this file and its run script are committed, with no change to any rule below.

Background: [PhilGEPS tender-signal scope](../../docs/proposals/PHILGEPS_TENDER_SIGNAL_SCOPE.md). Large orders
(delivery receipts of ₱500,000 or more) are 44.6% of 2020–2026 value. Knowing them in advance would cut peso error from
49.7% to 20.7% ([perfect-pipeline bound](../pipeline_value_planning_20261123/README.md)). Decisions 017, 026, 036 and 040
apply.

## What the author has already seen (disclosed before the test)

- PhilGEPS **calendar-month shares** of awarded budget, 2022–2025, pooled across all 16 provinces (peaks in January,
  March and December; June 7.1%, September 7.8%).
- MedShield **company monthly totals and receipts**, 2020-01 to 2026-09, including which months had the largest
  forecast misses (all large-order underforecasts).
- No month-by-month comparison of PhilGEPS against MedShield, at any lag, has been made.

## Question

Does the monthly value of public **Drugs and Medicines** awards in MedShield's provinces rise **1, 2 or 3 months
before** MedShield's monthly large-order value?

## Data (fixed)

| | Definition |
|---|---|
| **Outcome Y(t)** | Monthly large-order value, PHP: sum of eligible net sales of delivery receipts (month, DR) whose net is ≥ ₱500,000. Built with the exact loader and rules of [pipeline_value_planning_20261123/run.py](../pipeline_value_planning_20261123/run.py) (eligible itemized sales, contracts excluded, total ₱638,015,351.53). Self-check: the loader must reproduce that total and 81 months, or stop. |
| **Signal X(t)** | Monthly sum of `contract_amount_php` from [philgeps_regions_4a_4b_5_awards.csv](../regional_open_data_20261128/philgeps_regions_4a_4b_5_awards.csv) where `business_category` = "Drugs and Medicines", `award_published_date` is present, and `province` is one of MedShield's eight delivery provinces: Albay, Batangas, Camarines Norte, Camarines Sur, Cavite, Laguna, Marinduque, Quezon. Month = month of `award_published_date` (the date the award became public, so the signal is known in time). Missing or non-positive amounts count as 0. A month with no rows is 0. |
| **Months** | Target months t = 2022-04 to 2026-09 (54 months), so every lag uses signal months from 2022-01 onward. |
| **Lags** | k = 1, 2, 3 months: compare X(t−k) with Y(t). |

Change from the scope note: it listed seven provinces. Albay is added because it is a MedShield delivery area. This is
fixed before any joint look.

## Primary test (H1: lead association)

For each lag k:

1. **Remove the trend between years.** Within each calendar year, rank the months by X(t−k) and separately by Y(t)
   (average ranks for ties), then subtract that year's mean rank from each.
2. **Statistic ρ_k** = Pearson correlation of the two centred rank series (a within-year Spearman correlation).
3. **p-value:** one-sided (ρ > 0), permutation test shuffling Y's months **within each year**, 10,000 shuffles,
   seed 20261129.
4. **Holm correction** across the three lags.

**H1 passes for lag k only if all three hold:**
- (a) Holm-corrected p < 0.05;
- (b) ρ_k > 0 in **both halves**: 2022-04 to 2024-06 and 2024-07 to 2026-09 (27 months each), computed the same way;
- (c) ρ_k ≥ 0.20.

If more than one lag passes, the lag with the smallest Holm p is reported as the best lead (ties: shorter lag).

## Secondary (only if H1 passes; descriptive, no new claim)

For the best lag k\*: flag month t as **"tender-active"** when X(t−k\*) is above the median of the previous 12 months
of X (needs 12 prior months; months without them are not flagged). Report the median Y in flagged vs unflagged months,
overall and in each half. This shows what a planning flag would have looked like. It is not a forecast test.

Also reported regardless of the H1 result (descriptive only): ρ_k for "Medical Supplies and Laboratory Instrument"
awards, and ρ_k using all MedShield eligible net (not only large orders) as Y.

## What a result means

| Result | Consequence |
|---|---|
| **H1 fails at all lags** | PhilGEPS stays read-only market context (decision 040). Record the failure; do not retry with other lags, categories or provinces on the same data. |
| **H1 passes** | PhilGEPS tender activity may be shown as **planning context** (like the disease calendar, decision 017): "public tender activity is high; large orders may follow." It is **not** a forecast input. |
| **Later, only after a pass** | A separate pre-registered forecast test (held-out quarters, against mean_6 and the readiness range, decision 038 bias limit) is required before the forecast could change. |

## Rules that do not change

- Public aggregates only. No matching of PhilGEPS awards to MedShield buyers, receipts or contracts (decisions 026, 036).
- Awards to other suppliers are included. The signal measures public market activity, not MedShield's share.
- No source row is removed and no month is excluded after the run.
- Report every number, including failures. A pass is a candidate finding, not business approval.

## Known limits

- 54 target months is a short history. A real lead may be missed (low power).
- Award-to-delivery timing varies (staggered deliveries), which can blur a lead.
- PhilGEPS coverage starts 2022 Q1. Official 2021 files currently serve 2024 Q4 data and are not used.

## Next step

Write `run.py` in this folder that implements exactly these rules. Commit both files, then run once and save
`results.json` and a plain-language `README.md`.
