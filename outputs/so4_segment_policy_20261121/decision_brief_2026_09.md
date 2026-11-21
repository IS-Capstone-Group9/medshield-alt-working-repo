# Planning decision brief — September 2026 review

For: Adrian (planning reviewer). Purpose: record one real planning decision made with MedShield (SO4 evidence). The
decision is yours. Candidates and simulations do not authorize purchases.

## The decision

Which stock policy should guide the next planning cycle (October 2026 onward)?

| Option | What it is | Simulated on 2022–2026 sales (12-month shelf life) |
|---|---|---|
| **A. Single policy** | 6-month mean + safety stock from past errors; stocks for all demand including large orders | Routine fill 87.0%; average stock ₱12.6M; 7.8% of stock expires (about ₱3.6M a year at sales value) |
| **B. Segment policy (as tested)** | Follows the ingredient readings; no safety stock for unreliable ingredients; large orders supplied to order | Routine fill 68.5% (failed the service check); stock ₱5.0M; 4.1% expires |
| **C. Routine stock only (tested 21 Nov)** | Buffer for every ingredient, large orders bought to order | Routine fill 76.1% (failed); stock ₱6.7M; 7.4% expires |
| **C2. XGBoost buffer (tested 21 Nov)** | As C, buffer from an XGBoost 95% demand estimate | Routine fill 88.3%; stock ₱14.9M; 14.8% expires (failed stock and expiry) |
| **E. Two months of cover** | Hold two months of average demand | Routine fill 80.8%; stock ₱8.1M; 5.1% expires (simple middle option) |
| **D. Defer** | Keep the current practice until stock and lead-time records exist | — |

Analyst recommendation: **A.** Neither challenger tested on 21 November beat it
([second test](../so4_hybrid_xgb_20261121/README.md)). If stock or expiry matters more than service, E is the simple
lower-stock alternative. A is the only tested option that keeps routine service high without the XGBoost buffer's expiry cost. Its
weakness is large orders: only 47% of their value could be served from its stock, so a financial readiness reserve
(the government order-size range, decision 024 readings) is the better tool for them. Set short-shelf-life products
(vaccines and antitoxins) apart, because at a 6-month shelf life 18.6% of stock received would expire.

## Largest items under the September 2026 prescription

From [prescription_packs_2026_09.csv](prescription_packs_2026_09.csv). Order-up-to = target stock after the review.

| Ingredient | Reading | Option A target | Option B target | Billing units (approx.) | Unit basis |
|---|---|---|---|---|---|
| Rabies vaccine | Large orders lead | ₱7.38M | ₱2.22M | B: ~1,406 vials | Accepted (decision 025) |
| Tetanus antitoxin | Large orders lead | ₱4.44M | ₱0.74M | B: ~2,723 pieces | Accepted |
| Cefuroxime | Erratic | ₱1.19M | ₱0.68M | — | No unit |
| Omeprazole | Lumpy | ₱0.96M | ₱0.39M | B: ~7,138 pieces | Accepted |
| Ceftriaxone | Erratic | ₱0.70M | ₱0.34M | B: ~3,296 vials | Accepted |

## Your decision (fill in)

- Decision: adopted / modified / rejected / deferred — option: ___
- Reason (one or two sentences): ___
- Changes, if modified: ___
- Reviewer and date: ___

Once recorded here (or in the dashboard's Planning review after the `planning_decisions` Supabase migration is applied),
it becomes SO4 evidence that the system supported a real decision. It is not evidence of a measured benefit.
