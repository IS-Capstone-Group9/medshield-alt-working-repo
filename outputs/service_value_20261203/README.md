# Service targets (B1) and net peso value of each stock policy (B3) — 3 December 2026

**Pre-registered** ([PREREGISTRATION.md](PREREGISTRATION.md), rules SHA-256 `7914c6b85fb0…`), run once. Output:
[results.json](results.json), [stdout.txt](stdout.txt). Uses the registered SO4 replay engine unchanged (278 medicine
ingredients, 2022-07 .. 2026-09). Simulated, routine non-contract replenishment only; no purchase instruction.

Inputs: client values (decision 068: lead time 7–30 days, shelf life 24–36 months, expiry ₱0.5–1M a year), gross margin
59.03% (sensitivity 49.4% and 65.7%). **Assumed and swept:** capital cost 6/10/15% a year; the share of a shortage that
is a truly lost sale, 25/50/100%. Storage (₱50k a month) is a fixed facility cost, so it is excluded from the policy
comparison and charged per peso of stock only in an upper-bound B1 variant.

## B1 — what service level the economics support

Newsvendor critical ratio: the cost of being short (lost margin) against the cost of excess (capital tied up, plus
expiry risk while the excess waits to sell).

| Demand pattern | Ingredients | Share of routine pesos | Months excess waits | Ratio (base) | **Service target** | Worst case in the sweep |
|---|---|---|---|---|---|---|
| Smooth | 15 | 13.1% | 1.0 | 0.974 | **95%** | 0.81 (80%) |
| Erratic | 20 | 25.3% | 1.1 | 0.974 | **95%** | 0.81 (80%) |
| Lumpy | 74 | 39.1% | 2.8 | 0.964 | **95%** | 0.72 (below 80%) |
| Intermittent | 61 | 20.5% | 6.0 | 0.947 | **90%** | 0.61 (below 80%) |
| Rare (1 sale month in 24) | 34 | 2.0% | 24 | 0.546 | **Order on demand** | 0.14 |

Base: margin 59.03%, capital 10%, every shortage a lost sale, 14-day lead time, 24-month shelf life.

**Reading:** a 59% margin and low expiry make a shortage far costlier than excess stock. High service (90–95%) is
economically justified for 98% of routine pesos, and rare items should be ordered on demand. The worst case is driven
by the lost-sale share. If most shortages are only delayed, the case for high targets weakens sharply. **Ask the client:
when we are out of stock, does the customer wait or buy elsewhere?**

## B3 — net value of each policy a year, at the client's settings

Net value = margin on routine sales served − expired stock at cost − 10% capital cost on average stock at cost. Routine
demand is about ₱31.4M a year at sales value.

| Lead / shelf life | SINGLE | COVER | SEGMENT | SINGLE vs SEGMENT | Best (robust?) |
|---|---|---|---|---|---|
| 7 d / 24 mo | ₱14.75M (fill 84.8%) | ₱14.21M | ₱11.82M | +₱2.93M | SINGLE (9/9) |
| 7 d / 36 mo | ₱14.96M | ₱14.37M | ₱11.93M | +₱3.03M | SINGLE (9/9) |
| 14 d / 24 mo | ₱14.90M (fill 87.1%) | ₱14.21M | ₱12.35M | +₱2.55M | SINGLE (9/9) |
| 14 d / 36 mo | ₱15.20M | ₱14.37M | ₱12.48M | +₱2.72M | SINGLE (9/9) |
| 30 d / 24 mo | ₱14.98M (fill 90.3%) | ₱14.21M | ₱13.30M | +₱1.68M | SINGLE (8/9) |
| 30 d / 36 mo | ₱15.41M | ₱14.37M | ₱13.48M | +₱1.93M | SINGLE (9/9) |

**Expiry at cost, SINGLE:** ₱0.27M–₱0.81M a year (stock held ₱5.0M–₱10.6M at cost). This sits inside the client's
reported ₱0.5–1M, so the simulation is consistent with the business (a consistency check, not validation).

## Prescription

1. **Keep the higher-service SINGLE policy for routine replenishment.** It is worth about ₱1.7M–₱3.0M a year more than
   the lean SEGMENT policy and ₱0.5M–₱1.0M more than flat 2-month cover. SEGMENT saves expiry (₱0.05–0.22M) but loses
   far more margin through stock-outs. The ranking holds in 53 of 54 sensitivity cases.
2. **Set service targets by pattern:** 95% for smooth, erratic and lumpy items; 90% for intermittent; order on demand
   for rare items.
3. **The gap to close is service, not expiry.** SINGLE fills 85–91% against the 95% the economics support. Up to about
   ₱1.6M–₱2.8M of margin a year is still lost to shortages if every shortage is a lost sale. Whether more stock pays off
   was not tested here; it is the next study.
4. **The real constraint is cash.** Longer lead times raise stock held from ₱5.0M to ₱10.6M at cost. Confirming the
   usual supplier lead time remains the most valuable missing input.

Limits: medicine ingredients only; capital cost and lost-sale share are researcher assumptions (swept); no stock,
batch or lost-sale records exist; contract quantities are set by contracts, not by these rules.
