# Decision-grain study — 23 November 2026

Offline, retrospective ([run.py](run.py)). Rules committed before the run (`1f21449`,
[PREREGISTRATION.md](PREREGISTRATION.md)); one execution. Routine sales (delivery receipts under ₱500,000 in the
month) from the approved sales view; the input reproduces the earlier rounds' routine totals exactly. Test window
2024Q1–2026Q3 (rolling 3-month: 31 monthly origins).

## Error at the grain of each decision (reference method, test window)

| Decision | Grain | Reference | Test WAPE | Bias |
|---|---|---|---|---|
| Next three months, cash and stock | Company routine, rolling 3-month total | 3 × six-month mean | **27.8%** | −22.0% |
| Quarterly budget | Company routine, quarter | Mean of last 2 quarters | 32.0% | −24.0% |
| Monthly baseline | Company routine, month | Six-month mean (mean_6) | 32.7% | −20.0% |
| Regional allocation | Region × quarter (4 series) | Mean of last 2 quarters | 33.8% | −24.0% |
| Buyer-type planning | Buyer type × quarter (4 series) | Mean of last 2 quarters | 42.1% | −24.0% |
| Product planning | Medicine ingredient × quarter (all ingredients) | Each ingredient's own 2-quarter mean | 78.2% | −21.8% |

## Challengers: all failed

| Grain | Selected on 2022–2023 | Test WAPE (reference) | Result |
|---|---|---|---|
| Region × quarter | Last quarter | 30.1% (33.8%) | Fail: interval not below 0, bias −20.4%, not better in both halves |
| Buyer type × quarter | Last quarter | 42.7% (42.1%) | Fail |
| Rolling 3-month | 3 × 12-month mean | 33.7% (27.8%) | Fail (worse) |
| Ingredient × quarter | Top-down split by 4-quarter shares | 81.0% (78.2%) | Fail (worse) |

The three-month mean would have scored 27.0% on the rolling target, but it tied with the reference in development
(28.7%) and was not selected. Reporting it as the winner would be choosing on the test window.

## Reading

1. **The rolling three-month total has the lowest error recorded for a company-level sales figure (27.8%),** with the
   same simple method. The gain comes from the grain, not the model. Month-to-month swings partly cancel within three
   months, and a three-month window matches stock cover with a 14-day lead time.
2. **Splitting by region or buyer type adds error.** Region × quarter is close to the company quarter (33.8% vs 32.0%)
   because CALABARZON holds 87% of routine sales. Buyer type is worse (42.1%) because sales shift between government,
   hospital and private accounts.
3. **Quarterly ingredients are better than monthly** (78.2% vs 86.2% in the multi-scale benchmark), but still too
   noisy for product forecasts. A top-down share split did not help.
4. **The bias is about −20% at every grain.** No change of scale removes it, because it is the 2024–2026 growth that any
   trailing average lags. Choosing the grain lowers the random part of the error, not the level shift.

## Verification

- Context figures reproduce earlier rounds exactly: monthly mean_6 32.7% (−20.0%), quarterly mean 32.0% (−24.0%).
- Separate pandas code reproduces the rolling 3-month reference (27.7505%) and region × quarter reference (33.7865%)
  to four decimals.
- Coarser grains have lower error partly because aggregation cancels errors. Each figure is the error at the grain
  where that decision is made, not proof of a better method.
