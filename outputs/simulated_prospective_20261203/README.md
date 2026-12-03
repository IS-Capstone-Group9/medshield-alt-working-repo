# Simulated prospective test (A1) — 3 December 2026

**Pre-registered** ([PREREGISTRATION.md](PREREGISTRATION.md), rules SHA-256 `692778e4ffe2…`), run once. Output:
[results.json](results.json), [stdout.txt](stdout.txt). Retrospective planning evidence; no forecast approval, no purchase.

## Why

The client cannot provide October 2026 onward (decision 070), so no truly prospective score is possible. This test
freezes every method and every 80% range at **September 2025** and scores the next 12 months (Oct 2025 – Sep 2026)
once, as if MedShield had gone live at the end of September 2025.

**Limit:** these months were already part of earlier backtests, and the methods were chosen on 23 Nov 2026. This is a
frozen-origin replay, not a blind test. No method or setting was chosen again here.

**Relation to the 2 Dec dress rehearsal** ([outputs/dress_rehearsal_20261202/](../dress_rehearsal_20261202/README.md)): the
rehearsal froze the *forecasts* and never updated them (up to 12 months ahead). This test freezes the *method and
ranges* but updates monthly with new sales, as the live system runs. Its "fixed origin" variant reproduces the
rehearsal's point errors exactly. Hit counts differ by one month (9/12 vs 8/12 receipts; 7/12 vs 8/12 pesos) because
the two calibrate their ranges differently.

## Results (rolling operation, ranges frozen at Sep 2025)

| Target | Method | WAPE | Bias | Inside 80% range | Naive WAPE | Gate |
|---|---|---|---|---|---|---|
| Quarterly routine receipts | Mean of last 2 quarters | **12.5%** | −9.2% | 3 of 4 | 13.9% | G1 (≤15%, ≥3/4): **PASS** |
| Monthly routine receipts | mean_6 | **13.9%** | −7.6% | 10 of 12 | 15.4% | G2 (≤20%, ≥8/12): **PASS** |
| Monthly routine pesos | mean_6 | 33.7% | −20.2% | **10 of 12** | 41.2% | G3 (range ≥8/12): **PASS** |
| Monthly total pesos | mean_6 | 37.0% | −22.4% | 11 of 12 | 60.4% | Reported only |

Stricter variant (every month forecast from September 2025 alone): quarterly receipts 13.4% (3/4), monthly receipts
15.5% (9/12), routine pesos 42.8% (7/12), total pesos 49.2% (9/12).

## Reading

1. **The approach would have held up live.** The receipts forecasts stayed close to their retrospective scores (12.5%
   against 10.0% quarterly; 13.9% against 14.0% monthly). The peso ranges held in 10–11 of 12 months.
2. **Every method beat the naive benchmark**, by +1.4 to +23.4 points. The gain is largest on total pesos, where a
   simple average absorbs large-order swings that "same as last month" does not.
3. **The consistent miss is under-forecasting during growth.** Bias was −8% to −22%. The quarter outside its range was
   2026Q3 (392 receipts against 277.5 forecast, range 230–314), and pesos broke above the range in July 2026. A six-month
   average lags a rising trend. This is a known, explainable weakness: in a growth period, read the upper half of the
   range.
4. Peso point error stays about 34–37%, so pesos remain a range (decisions 031–032).
