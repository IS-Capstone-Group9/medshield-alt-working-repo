# SO4 second test: routine-stock policy and XGBoost buffer — 21 November 2026

Offline, retrospective, simulated on recorded sales ([run.py](run.py)). The rules were fixed in the docstring and
committed before the run (`6897be1`, [PREREGISTRATION.md](PREREGISTRATION.md)). This is a **sequential** test, designed
after the [first SO4 test](../so4_segment_policy_20261121/README.md) failed, and it covers the same months, so it is
exploratory. The service limit is unchanged. One execution. XGBoost 3.4.1. Nothing here changes mean_6 (decision
017), activates a stock rule or authorizes a purchase.

**Policies** (246 medicine ingredients, replay Jan 2022–Sep 2026, 14-day lead time, first-expiry-first-out, lost sales;
the simulation is identical to the first test):

- **SINGLE** (reference): 6-month mean plus an error-based buffer; it stocks all demand, including large orders.
- **HYBRID**: the same formula on routine demand only, with a buffer for every ingredient; large orders are bought to
  order. It answers whether holding stock for large orders pays.
- **XGB**: HYBRID, but the buffer comes from an XGBoost model that predicts each ingredient's 95% demand level from
  recent sales, sales pattern, months since the last sale, large-order share and calendar month. It learns across all
  ingredients and is retrained each December using past data only.

## Result: no policy passed

| Shelf life 12 months | Routine demand served | Average stock | Expired share | Rule outcome |
|---|---|---|---|---|
| SINGLE (reference) | 87.0% | ₱12.58M | 7.8% | — |
| HYBRID | 76.1% (halves 86.3% / 69.8%) | ₱6.69M (−47%) | 7.4% | **Fail** on service (limit −2 points) |
| XGB | 88.3% (94.4% / 84.4%) | ₱14.93M (+123% vs HYBRID) | 14.8% | **Fail** on stock and expiry (vs HYBRID) |

The single policy reproduces the first test exactly (87.0%, ₱12.58M, 7.8%). XGBoost's 95% level was well calibrated:
actual demand stayed at or below it in **94.4%** of cases. It bought its extra service with the most stock and roughly
double the expiry.

### By shelf life (served / average stock / expired)

| Shelf life | SINGLE | HYBRID | XGB |
|---|---|---|---|
| 6 months | 85.2% / ₱10.18M / 18.6% | 75.2% / ₱5.56M / 17.9% | 87.3% / ₱12.84M / 33.1% |
| 12 months | 87.0% / ₱12.58M / 7.8% | 76.1% / ₱6.69M / 7.4% | 88.3% / ₱14.93M / 14.8% |
| 18 months | 87.3% / ₱13.77M / 4.6% | 76.5% / ₱7.28M / 4.3% | 89.0% / ₱17.31M / 8.3% |
| 24 months | 87.5% / ₱14.65M / 2.7% | 76.9% / ₱7.67M / 2.5% | 89.7% / ₱18.94M / 5.8% |
| 36 months | 88.3% / ₱16.53M / 1.4% | 77.4% / ₱8.50M / 1.5% | 90.7% / ₱21.30M / 3.4% |

## What the two SO4 tests show together

All five policies at a 12-month shelf life (COVER and SEGMENT come from the first test):

| Policy | Routine served | Average stock | Expired | Reading |
|---|---|---|---|---|
| SEGMENT (no buffer for unreliable items) | 68.5% | ₱4.96M | 4.1% | Cheapest; too little service |
| HYBRID (routine stock only) | 76.1% | ₱6.69M | 7.4% | Loses service as sales grew in 2025–26 |
| COVER (2 months of average demand) | 80.8% | ₱8.14M | 5.1% | Simple middle option |
| **SINGLE (reference)** | **87.0%** | **₱12.58M** | **7.8%** | **Kept** |
| XGB buffer | 88.3% | ₱14.93M | 14.8% | Most service, at the highest stock and expiry |

1. **No challenger beats the single policy on service, stock and expiry together.** The choice is a trade-off: more
   service costs more stock and more expiry. The planner picks a point on this range; the data cannot pick it for them.
2. **Stock held for large orders also protected routine service.** Without it, routine service fell most in the second
   half (69.8%), when routine sales grew quickly and trailing averages lagged (the same under-forecast seen in the
   2025→2026 test, mean_6 bias −24.5%).
3. **XGBoost works as a calibrated 95% estimate.** Its coverage was right, but a well-calibrated per-ingredient 95% level
   is expensive across 246 ingredients, and it does not beat the simpler error-based buffer on value.
4. **Large-order readiness as cash or credit:** a reserve set to the 90th percentile of the previous 24 months' large-order
   totals covered 78.4% of months (descriptive), within the 70–90% band used for the earlier government range.

## Verification

- Synthetic checks before freezing: feature construction on a constant series, quantile-model coverage on random data
  (95.1%), and the simulator.
- A separately written calculation, including its own stock targets, reproduces HYBRID's service, stock and expiry to
  four decimals. SINGLE matches the first test exactly.

## Limits

These are simulations on recorded sales, with lost sales assumed and lead time and shelf life taken from the
assumptions register. No stock or lot records exist (decision 019). The months were already seen in earlier studies,
and this test was shaped by the first one.
