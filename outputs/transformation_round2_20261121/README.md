# Transformation round 2 — 21 November 2026

Offline, retrospective ([run.py](run.py)). The rules (the run.py docstring, SHA-256 `600cf3da…67fb5c98`) were committed
before the run (`241aa6a`, [PREREGISTRATION.md](PREREGISTRATION.md)). One execution; no failed fits. Target: company routine
net PHP, monthly, one month ahead. Each transformation's setting was chosen on the development months (2022–2023) and
tested once on the 33 test months (2024-01–2026-09). mean_6 stays the reference (decision 017).

These are the transformations not tried in the [preprocessing round](../preprocessing_round_20261121/README.md), which
covered log, price index, outlier capping and working days.

## Result: no transformation passed

| Transformation | Setting chosen on 2022–2023 | Test WAPE | Bias | Win rule (Bonferroni, 4) |
|---|---|---|---|---|
| mean_6 (reference) | raw | **32.7%** | −20.0% | reference |
| Box-Cox | mean_6, λ = 0.25 | 33.4% | −24.3% | Fail |
| Seasonal adjustment (STL) | mean_6 | 49.0% | −16.7% | Fail (significantly **worse**) |
| Quantity × price | quantity 6 months, price 6 months | 32.7% | −20.0% | Fail (identical to mean_6; see below) |
| Hierarchy (13 drug groups + rest) | SES, bottom-up | 33.8% | −18.4% | Fail |

## Full grid (test WAPE, ordered by development WAPE; for transparency, not eligible to pass)

| Setting | Development | Test | Bias |
|---|---|---|---|
| Box-Cox mean_6 λ 0.25 / 0.5 / 0.75 | 44.2 / 45.1 / 46.0% | 33.4 / 32.9 / 32.7% | −24.3 / −22.9 / −21.5% |
| Box-Cox SES λ 0.25 / 0.5 / 0.75 | 45.4 / 46.5 / 47.6% | 33.6 / 33.2 / 32.9% | −22.1 / −20.7 / −19.4% |
| Box-Cox Theta λ 0.25 / 0.5 / 0.75 | 46.6 / 47.2 / 48.0% | 33.9 / 33.7 / 33.6% | −20.8 / −19.4 / −18.1% |
| STL + mean_6 / SES / Theta | 49.7 / 50.1 / 51.1% | 49.0 / 49.4 / 49.6% | −16.7 / −17.1 / −17.4% |
| Quantity × price q6p6 / q3p6 / q6p3 / q3p3 | 46.8 / 47.0 / 47.9 / 57.0% | 32.7 / 32.7 / 30.1 / 31.1% | −20.0 / −13.7 / −16.3 / +2.6% |
| Hierarchy SES bottom-up / OLS | 45.3 / 48.5% | 33.8 / 32.4% | −18.4 / −17.7% |
| Hierarchy Theta bottom-up / OLS | 47.6 / 48.6% | 32.2 / 33.3% | −17.5 / −16.8% |

## What it shows

1. **Settings that look best in one period are worst in the other.** Box-Cox λ 0.25 was the best setting on 2022–2023
   and the worst of the three mean_6 Box-Cox settings on 2024–2026. Quantity × price with 3-month windows scored 30.1–31.1% on test but
   47.9–57.0% in development. The log transform did the same in the earlier round. This is a sign that the two periods
   behave differently, not that a better transformation exists.
2. **Seasonal adjustment hurts badly** (49.0%). Last year's month-of-year pattern does not repeat, so adding it back adds
   error. This agrees with decision 017 and the multi-scale benchmark, where every seasonal model ranked low.
3. **Forecasting by drug group and adding up** gives about the same error as forecasting the total directly (32.2–33.8%).
4. **Design flaw, disclosed:** quantity × price with equal 6-month windows is algebraically the same as mean_6. Average
   quantity × (6-month sales ÷ 6-month quantity) equals average sales, and the fallback is mean_6 too. Its development
   score tied the reference, so it was selected and could not differ from it. That configuration should have been
   excluded before freezing. The other three quantity × price settings were properly different and are in the grid.

## Data audit (descriptive)

- 81 months 2020-01–2026-09, all present; no month with negative routine sales. 1.7% of routine product-months have
  negative net (returns) and 1.6% have negative quantity; these are normal returns and were kept.
- Routine sales by year: 2020 ₱32.3M, 2021 ₱45.9M, 2022 ₱44.4M, 2023 ₱39.2M, **2024 ₱21.7M**, 2025 ₱45.1M, 2026 (9
  months) ₱55.8M. Year on year: +42%, −3%, −12%, **−45%, +108%**.
- Months more than 3 robust deviations from the median: 2023-02, 2025-09, 2026-07, 2026-08 and 2026-09.
- Volatility (coefficient of variation): routine 0.60, total 0.84.

**The data problem is recording, not scale.** The earlier workbook reconciliation (6 November, CURRENT_STATE) found that the
itemized rows behind every forecast hold only 48.5% (2024) and 47.7% (2025) of the client's stated sales, against 98.5%
in 2026 and 83–100% in 2020–2023. The rest is 352 contract lines (₱118.3M, no product breakdown) and 651 rows with no
product (₱32.3M). The test window therefore spans a change in what was recorded, which no transformation of the same
rows can correct. The client data request already asks about the contract lines (item A2).

## Verification

- The rules hash in results.json matches PREREGISTRATION.md; the reference reproduces 32.6732%.
- Separate pandas code recomputes three cells to four decimals: quantity × price q6p3 (30.0796%), Box-Cox mean_6 λ 0.5 as
  a squared mean of square roots (32.8961%), and STL + mean_6 (48.9711%).

## Limits

All months were inspected in earlier studies; this is the sixth round on the same test months. Any pass would only have
qualified for a forward test.
