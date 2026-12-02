# SO4 stock-policy replay with client operating inputs — 2 December 2026

**Post-hoc, not pre-registered.** No registered verdict is re-judged. Simulated only; no purchase instruction.

[run.py](run.py) re-runs the [registered replay](../so4_segment_policy_20261121/README.md) unchanged except lead
time and shelf life. Output: [results.json](results.json), [stdout.txt](stdout.txt).

## Client inputs (verbal answers to the business-information request, 2 Dec 2026)

| Input | Client answer | Used here |
|---|---|---|
| Supplier lead time | At least 1 week; worst about 1 month | 7 days (normal), 30 days (worst); 14 days kept for comparison |
| Delivery to clients | 2–3 days after receipt from the supplier | Not modelled (downstream of stock) |
| Shelf life on receipt | 2–3 years | 24 and 36 months; 12 months kept as the old assumption |
| Storage cost | About ₱50,000 a month | Reported only; no average stock value, so no holding % |
| Actual expired stock | ₱0.5M–₱1M a year | Compared with simulated expiry below |
| How orders are decided | By contract received; the full contract must be delivered | Interpretation (below) |

## Population

278 medicine ingredients (catalog v2 with the 30 Nov corrected categories, decisions 064–065). Replay origins
2022-07..2026-09, routine demand plus large orders, monthly review, FEFO, lost sales. The registered study ran on the
earlier catalog (246 ingredients), so the 14-day / 12-month cell here (86.6% / ₱13.37M / 8.1%) differs slightly from the
registered reference (87.0% / ₱12.58M / 7.8%).

## Results (routine fill / average stock / simulated expired share)

| Lead | Shelf life | SINGLE | COVER (2 months) | SEGMENT |
|---|---|---|---|---|
| 7 d | 12 mo (old) | 84.4% / ₱10.50M / 6.6% | 80.3% / ₱8.78M / 5.6% | 65.0% / ₱4.28M / 3.3% |
| 7 d | **24 mo** | 84.8% / ₱12.31M / **2.5%** | 81.2% / ₱10.90M / 2.2% | 65.5% / ₱4.77M / 1.4% |
| 7 d | **36 mo** | 85.3% / ₱13.85M / **1.5%** | 81.5% / ₱12.26M / 1.3% | 65.8% / ₱5.07M / 0.6% |
| 14 d | 12 mo (old) | 86.6% / ₱13.37M / 8.1% | 80.3% / ₱8.78M / 5.6% | 68.1% / ₱5.16M / 4.1% |
| 14 d | 24 mo | 87.1% / ₱15.68M / 3.0% | 81.2% / ₱10.90M / 2.2% | 68.8% / ₱5.79M / 1.6% |
| 14 d | 36 mo | 87.8% / ₱17.75M / 1.7% | 81.5% / ₱12.26M / 1.3% | 69.1% / ₱6.17M / 0.8% |
| 30 d | 12 mo (old) | 89.7% / ₱19.25M / 10.8% | 80.3% / ₱8.78M / 5.6% | 74.0% / ₱7.46M / 6.5% |
| 30 d | **24 mo** | 90.3% / ₱22.73M / **3.7%** | 81.2% / ₱10.90M / 2.2% | 74.9% / ₱8.52M / 2.2% |
| 30 d | **36 mo** | 91.4% / ₱25.95M / **2.0%** | 81.5% / ₱12.26M / 1.3% | 75.4% / ₱9.13M / 1.1% |

Simulated SINGLE expiry value at the client's settings: ₱0.66M–₱1.99M a year (7–30 days × 24–36 months).

## Reading

1. **The old 12-month assumption overstated expiry two to five times.** At the client's 2–3-year shelf life, simulated
   SINGLE expiry is 1.5–3.7%, against 6.6–10.8% at 12 months. Every policy stays under the SO4 ≤5% expiry target.
2. **The simulation agrees with the client's figure.** Simulated SINGLE expiry of about ₱0.7M–₱2.0M a year overlaps the
   client's reported ₱0.5M–₱1M, most closely at a 7-day lead time (₱0.66M–₱1.09M). This is a consistency check, not
   validation. The replay covers medicine ingredients only and ignores contract-driven buying.
3. **The trade-off ordering is unchanged.** SINGLE serves the most and holds the most stock in every cell. With expiry
   now small, SINGLE's main cost is **stock held** (₱12–26M), not expiry. A planner choosing more coverage now trades
   mainly cash tied up in stock, not wasted medicine.
4. **Lead time matters more than shelf life for stock.** Moving from a 7-day to a 30-day lead time raises SINGLE stock
   ₱12.3M → ₱22.7M at 24 months. Confirming the usual supplier lead time is now the most valuable missing input.
5. **Scope.** The client buys to fill contracts, so this replay applies to routine, non-contract replenishment.
   Contract quantities are set by the contract, not by a stock rule.

No stock, batch or lead-time records exist. The client's answers are verbal values and stay labelled as scenario inputs
(`config/planning_assumptions.json`, `client_reported_20261202`).
