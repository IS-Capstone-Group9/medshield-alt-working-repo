# Pre-registration — activity breakdown forecasts (23 November 2026)

Written before any outcome was extracted. Only category names and line counts were viewed (`categories.ts`). The SHA-256
of this file is recorded in `rules_sha256.txt` and in `results.json` before and after the run. One run; no changes after it.

## Question

Total routine delivery receipts forecast well (9.99% WAPE quarterly, decision 032). Do other activity measures forecast
as well? Four families of targets, all from the approved sales view `workspace.medshield_warehouse.sales_area_v1`
(pinned Gold v0, decision 030), eligible net lines only, months 2020-01..2026-09.

## Definitions

- Receipt: distinct non-null `dr_number` in a month. A receipt is **large** when its month total is ≥ ₱500,000 (same
  rule as decision 031); otherwise **routine**.
- Lines: eligible lines. Distinct products: distinct `normalized_product` with eligible lines.
- Gross margin %: Σ `gross_margin_amount` / Σ `net_sales` over lines with `is_gross_margin_technically_eligible`.

## Targets and methods

| ID | Target | Grain | Groups | Reference | Challengers | Test window |
|---|---|---|---|---|---|---|
| T1a | Routine receipts by buyer type | quarter | government, hospital, private_accounts, house_accounts | mean of last 2 quarters | last quarter; same quarter last year; mean of last 4 | 2024Q1–2026Q3 (11) |
| T1b | Routine receipts by delivery area (recorded label) | quarter | QUEZON, BATANGAS, CAM SUR, CAM NORTE, MARINDUQUE, CAVITE (geographic labels with ≥ 500 lines since 2020) | same | same | same |
| T2a | Lines per receipt (all receipts) | month | company | mean of last 6 months | last month; same month last year; mean of last 12 | 2024-01–2026-09 (33) |
| T2b | Distinct products sold | month | company | same | same | same |
| T3 | Chance of ≥ 1 large receipt next month | month | government, hospital, private_accounts, house_accounts | share of months since 2020-01 with one (up to the prior month) | coin flip (Brier 0.25); last month's outcome as 0/1 | 2024-01–2026-09 (33) |
| T4 | Gross margin % | quarter | company | mean of last 2 quarters' margin % | last quarter; same quarter last year; mean of last 4 | 2024Q1–2026Q3 (11) |

80% range: forecast × (1 + 10th/90th percentile of ratio errors of all earlier evaluable periods since 2020; at least 8
quarters or 24 months). For T4 the errors are additive (percentage points).

## Rules (fixed now)

1. **Usable forecast** (T1, T2): reference WAPE ≤ 15% **and** 80% range coverage 70–90% on the test window.
   T4: reference MAE ≤ 3.0 percentage points **and** coverage 70–90%.
2. **Challenger wins** only with lower error than the reference in both halves of the test window (first 6 quarters /
   last 5; first 17 months / last 16) **and** |bias| ≤ 5% (T4: |mean error| ≤ 1.0 pt). Otherwise the reference stays.
   The best observed score is reported but is not a winner unless it wins.
3. **T3 passes** for a buyer type when its Brier score < 0.25 **and** < the last-month rule **and** the mean predicted
   chance is within 10 points of the observed rate.
4. Groups with fewer than 8 test-window periods with any activity are reported as "too sparse" and not scored.
5. No dropping of periods, no cumulative error, no model choice after seeing test scores (decision 032 reporting rules).

## Known limits (stated before the run)

2024–2025 company itemization is partial; area labels are recorded labels (only part are client-confirmed places);
receipts count documents, not customers. Results are retrospective planning evidence; nothing is approved, and decision
017 is unchanged.
