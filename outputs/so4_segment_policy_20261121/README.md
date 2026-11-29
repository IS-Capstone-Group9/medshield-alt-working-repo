# SO4 segment stock policy, packs to order and expiry exposure — 21 November 2026

Offline, retrospective, simulated on recorded sales ([run.py](run.py)). The rules were fixed in the docstring and
committed before the run (`9fbf32f`, SHA-256 `a6308adc…`, [PREREGISTRATION.md](PREREGISTRATION.md)). The first
execution stopped while saving (a numpy true/false value cannot be written to JSON) before anything was printed. The
fix touches serialization only (outside the rules; hash unchanged), and the second execution is the one reported.
Nothing here changes mean_6 (decision 017), activates a stock rule or authorizes a purchase.

**Question.** Does a stock policy that follows the ingredient planning readings (decision 024) hold less stock and
expire less than today's single policy, without losing routine service? And what does the current prescription mean
in billing units (decisions 023/025)?

**Setup.** 246 medicine ingredients (catalog v2). Each month-end from Dec 2021 to Sep 2026 sets an order-up-to level
using only data up to then. The replay runs Jan 2022–Sep 2026 with first-expiry-first-out and expiry, and lost sales
when stock runs out. Metrics cover Jul 2022–Sep 2026. Lead time 14 days (assumption A3). Shelf life on receipt is
6–36 months (assumption A6), with 12 as the base.

- **SINGLE** (today's approach, ingredient level): 6-month mean plus a safety stock from past errors (95%, or 90% for
  very erratic demand). It stocks all demand, including large orders.
- **SEGMENT** (decision 024 readings): it stocks routine demand only and supplies large orders to order. Smooth and
  erratic ingredients keep a 95% safety stock; intermittent and lumpy ingredients have none; rare and no-sale
  ingredients hold no stock.
- **COVER** (benchmark): two months of average demand.

## Result: failed (T1)

| Check (shelf life 12 months) | SEGMENT | SINGLE | Rule | Outcome |
|---|---|---|---|---|
| T1 Routine fill rate | 68.5% (halves 79.4% / 61.6%) | 87.0% (90.9% / 84.6%) | no more than 2 points lower | **Fail** |
| T2 Average stock (sales value) | ₱4.96M | ₱12.58M | at least 10% lower, both halves | Pass (−61%) |
| T3 Expired share of stock received | 4.13% | 7.77% | no higher, and for ≥ 4 of 5 shelf lives | Pass (5 of 5) |

The segment policy as registered is **not** a better policy. It saves stock and expiry by giving up too much service.

### Expiry exposure by policy and shelf life (all three policies)

| Shelf life on receipt | SINGLE fill / expired | SEGMENT fill / expired | COVER fill / expired |
|---|---|---|---|
| 6 months | 85.2% / 18.6% | 66.8% / 13.5% | 76.9% / 11.6% |
| **12 months** | **87.0% / 7.8%** | **68.5% / 4.1%** | **80.8% / 5.1%** |
| 18 months | 87.3% / 4.7% | 68.8% / 2.7% | 81.0% / 3.1% |
| 24 months | 87.5% / 2.7% | 69.0% / 1.5% | 81.7% / 1.6% |
| 36 months | 88.3% / 1.4% | 69.3% / 0.8% | 82.0% / 0.9% |

At a 12-month shelf life, the single policy expires about **₱3.6M a year at sales value** (₱1.5M at the 0.4097 cost
share). Only 47% of large-order value could be served from its stock, so most of the extra stock held for large orders
does not do its job. Short shelf lives (6 months, typical for some vaccines) make expiry the dominant cost for every
policy. This is the first calculated expiry exposure in the project. Before this, expiry was an entered scenario only.

### Where the service is lost (post-hoc diagnostic, not a registered check)

[diagnostic_post_hoc.py](diagnostic_post_hoc.py) splits routine shortage by each ingredient's segment in the month before:

| Segment | Routine demand | SINGLE fill | SEGMENT fill |
|---|---|---|---|
| Smooth / erratic | ₱59.8M | 96.3% | 94.0% |
| Intermittent / lumpy | ₱56.0M | 84.8% | 52.0% |
| Rare / none | ₱8.9M | 39.0% | 0.5% |

Dropping the safety stock for intermittent and lumpy ingredients causes most of the loss. This is the input for any
next variant (for example, keeping a safety stock there). That variant needs its own pre-registration, because these
months have now been seen.

## Packs to order, September 2026 prescription (descriptive)

[prescription_packs_2026_09.csv](prescription_packs_2026_09.csv): order-up-to level per ingredient (segment and single
policy) converted to pieces and billing units through the ingredient's dominant standard product.

| Unit basis | Share of prescription value (₱9.53M, 131 ingredients) |
|---|---|
| Approved (strength check) | 14.2% |
| Accepted by Adrian (decision 025) | 44.1% |
| Working estimate (decision 023) | 32.3% |
| No unit | 9.4% |

**58.3% of the prescription can be stated in billing units on an approved or accepted basis.** Examples: rabies vaccine
2.5 IU/0.5 mL, about 1,406 vials at ₱1,580; ceftriaxone 1 g, about 3,296 vials at ₱102; omeprazole 40 mg, about 7,138
pieces at ₱55. These are working conversions, not purchase quantities.

Limits: an ingredient's stock is converted as if it were all its dominant product. That product's share of the
ingredient ranges from 35% to 100%, shown per row. Most latest billing units are single pieces, so "boxes_to_hold"
counts billing units. One sanity check fails: **co-amoxiclav 500/125 mg** shows ₱886 per piece, which is implausible
for a tablet. Its accepted billing unit is probably a box and should be rechecked before any use.

## Verification

- Synthetic hand-checks before freezing: constant demand (100% fill, stock 50), a one-month shelf life (66.7%
  expired), short stock (60% fill), and large orders kept out of stock.
- A separately written simulator reproduces the fill rate, average stock and expired share of SINGLE and SEGMENT to four
  decimals. It reuses the module's order-up-to levels, so those are covered by the synthetic checks only.

## Limits

Recorded sales are treated as demand, and lost sales are assumed when stock runs out. No stock, lot, lead-time or
supplier records exist (decision 019), so this is a simulation under cited assumption ranges, not measured stock
performance. The fill rate here is a peso fill rate at ingredient level; the earlier O4 study reported cycle service at
family level (94.4%), and the two are not comparable. All months were already inspected in earlier studies.

## Post-hoc sensitivity: lead time × shelf life (29 November 2026)

**Not pre-registered.** This does not change any pre-registered verdict. [sensitivity_lead_time.py](sensitivity_lead_time.py) re-runs the replay unchanged except for lead time (7/14/21/30 days, via protection period P = 1 + lead/30) and shelf life (6/12/24 months). Output: [sensitivity_lead_time.json](sensitivity_lead_time.json). The 14-day / 12-month cell reproduces the registered reference exactly (87.0% fill / ₱12.58M stock / 7.8% expired).

| Lead | SINGLE fill / stock / expired (SL 12) | COVER (SL 12) | SEGMENT (SL 12) |
|---|---|---|---|
| 7 d | 84.9% / ₱9.88M / 6.3% | 80.8% / ₱8.14M / 5.1% | 65.4% / ₱4.11M / 3.3% |
| 14 d | 87.0% / ₱12.58M / 7.8% | 80.8% / ₱8.14M / 5.1% | 68.5% / ₱4.96M / 4.1% |
| 21 d | 88.7% / ₱15.03M / 9.0% | 80.8% / ₱8.14M / 5.1% | 71.2% / ₱5.87M / 5.1% |
| 30 d | 90.2% / ₱18.11M / 10.4% | 80.8% / ₱8.14M / 5.1% | 74.3% / ₱7.14M / 6.5% |

Across all 12 cells (4 lead times × 3 shelf lives), the fill-rate ordering stays SINGLE > COVER > SEGMENT, and SINGLE always holds the most stock. SINGLE also has the highest expired share in every cell. The trade-off conclusion therefore does not depend on the 14-day or 12-month assumptions. Longer lead times raise SINGLE stock steeply (₱9.9M → ₱18.1M at SL 12). COVER does not change with lead time because it is a fixed two months of demand. Simulated only. There are no stock, lead-time or expiry records, and this is not a purchase instruction.
