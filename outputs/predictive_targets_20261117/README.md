# Predictive targets P5 and P6 — results (17 November 2026)

Rules: docstring of [run.py](run.py), SHA-256 `c6e61895f3b8…`, committed in [PREREGISTRATION.md](PREREGISTRATION.md) before the first
execution. Input: pinned itemized Gold v0 snapshot ([input_manifest.json](input_manifest.json)), 21,688 rows, total ₱638,015,351.53.
The first execution stopped while loading, before any calculation: the extract wrote product names with JSON quoting, so a
label containing a quote mark failed to match the family mapping. The extract was fixed to standard CSV quoting and re-run
(same rows and total); rules and calculations are unchanged. Offline and retrospective; candidate evidence only.

## Summary

| Target | Result | Use |
|---|---|---|
| P5 will a class-A product family sell next month? | **Passed** all four checks | Eligible for a separate dashboard decision: a monthly "likely to sell / unlikely to sell" list for top families |
| P6 routine sales by therapeutic group next month | **Failed** (gain not reliable; bias −18%) | Keep company-level routine forecast only; show groups as description |

## P5. Top family sells next month

Candidate: share of the last six months with sales. Baseline: sold last month (persistence).

| Window | Cases | Base rate | Brier candidate | Brier baseline | AUC | Mean predicted |
|---|---|---|---|---|---|---|
| Development (2021-06 to 2023-12, reported only) | 4,122 | 37% | 0.146 | 0.227 | 0.87 | 46% |
| **Test (2024-01 to 2026-08)** | 3,448 | 42% | **0.142** | 0.244 | **0.87** | 47% |

Checks: bootstrap interval of the Brier difference [-0.124, -0.088] is below zero;
calibration 46.8% predicted vs 42.5% observed (limit 10 points); better in both halves
(0.132 vs 0.209; 0.153 vs 0.280); AUC 0.87 (bar 0.70).
Accuracy at a 50% cut-off: 78%. Only 42% of top-family months have a sale, so "top" families are themselves
lumpy; the six-month activity share separates regular sellers from occasional ones well.

## P6. Routine sales by therapeutic group

Test WAPE: candidate (group 6-month mean) 70.1%, last value 78.5%, top-down 73.1%.
The candidate was lower in both halves against both baselines, but the bootstrap interval crossed zero and the bias
(-17.9%) exceeded the 5% limit, so it fails the standard win rule. Per-group test WAPE (description only):

| Group | Test routine sales | WAPE |
|---|---|---|
| Vaccine Immune Serum | ₱16.9M | 64% |
| Antibacterial | ₱15.7M | 50% |
| Medical Supply | ₱5.3M | 127% |
| Cardiovascular | ₱4.2M | 45% |
| Obstetric | ₱4.2M | 57% |
| Gi Acid Antispasmodic | ₱4.1M | 91% |
| Vitamins Minerals | ₱3.2M | 25% |
| Respiratory | ₱2.3M | 79% |
| Analgesic Antipyretic | ₱2.2M | 38% |
| Critical Care | ₱2.2M | 72% |
| Antiseptic | ₱1.7M | 67% |
| Anaesthetic | ₱1.3M | 74% |
| Renal Anemia | ₱1.2M | 198% |
| Antiprotozoal | ₱1.1M | 68% |
| Anticoagulant | ₱1.1M | 141% |
| Medical Equipment | ₱0.5M | 148% |
| Non Medical | ₱0.5M | 221% |
| Ppe Infection Control | ₱0.4M | 156% |
| Cns | ₱0.1M | 150% |

Nothing here changes the dashboard forecast or authorizes a purchase.
