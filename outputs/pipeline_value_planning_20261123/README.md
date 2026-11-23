# Pipeline value and cost-based planning amount — 23 November 2026

Offline and retrospective: every month here has been inspected before. Rules were committed before the run (`e216e79`,
rules sha `237b8720`), and the study was run once. The self-check reproduced the reference: mean_6 lead-1 WAPE 49.67%,
bias −10.76% (57 months, 2022-01 to 2026-09). Nothing here changes mean_6 (decision 017) or authorizes a purchase.
Results: [results.json](results.json). Reproduce: `python -X utf8 outputs/pipeline_value_planning_20261123/run.py`.

## A. What knowing large orders in advance would be worth

| Forecast | WAPE | Bias | Error removed vs mean_6 |
|---|---|---|---|
| mean_6 on the total (reference) | 49.7% | −10.8% | — |
| A1 perfect pipeline: routine mean_6 + the month's actual large orders | **20.7%** | −3.4% | **58.3%** |
| A2 timing only: routine mean_6 + a typical large month when one occurs | 45.7% | −22.6% | 7.9% (worse than mean_6 in the second half) |

- More than half of the forecast error comes from large orders whose **amount** is unknown in advance. Knowing only
  **when** they come barely helps.
- A1 is an upper bound. It needs dated order records with amounts (tender awards, purchase orders), which the client
  does not currently provide. The data recommendation is to record large orders with expected amount and delivery
  month when they are issued.

## B. Planning amount by cost ratio (scenario table)

Planning amount = mean_6 × a quantile of mean_6's own past actual-to-forecast ratios (past cases only). The cost ratios
are assumptions, not client-approved costs. Evaluation covers 2024-01 to 2026-09 (33 months).

| Under:over cost | Level | Coverage | Calibrated (±10 pts) | Pinball loss vs plain mean_6 | Helps both halves |
|---|---|---|---|---|---|
| 1:1 | 50% | 27.3% | No | ₱1.78M vs ₱1.63M | No |
| 1.5:1 | 60% | 36.4% | No | ₱1.84M vs ₱1.82M | No |
| 2:1 | 67% | 39.4% | No | ₱1.85M vs ₱1.94M | No |
| 4:1 | 80% | 69.7% | No | ₱1.62M vs ₱2.20M | Yes |
| **9:1** | **90%** | **87.9%** | **Yes** | **₱0.96M vs ₱2.38M** | **Yes** |

- Only the 90% level passes both checks. Its average planning amount was 2.4 times the mean_6 forecast
  (₱14.1M vs ₱5.9M a month), so it fits only when a shortfall costs about nine times as much as idle cash or stock.
- The lower levels covered far less than intended because sales rose through 2024–2026 and the earlier error ratios
  understate that growth.
- Treat the 90% amount as a readiness ceiling scenario beside the quarterly range, not as a forecast or an order.
