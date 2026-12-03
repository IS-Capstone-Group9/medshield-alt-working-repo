# SO1 robustness checks — 1 December 2026

Descriptive and offline, run once. The rules were fixed in the [run.py](run.py) docstring before the first run →
[results.json](results.json). One post-hoc check, labelled as such, is in
[sensitivity_complete_years.py](sensitivity_complete_years.py) → [results_complete_years.json](results_complete_years.json).
Data: canonical loader (₱638,015,351.53 check), 2020-01 to 2026-09 (81 months, ₱513,642,188.42). Nothing here changes
a forecast, a decision or an earlier result.

Purpose: answer three review questions about the SO1 evaluation table. Is the ₱500k large-order cut arbitrary? Do large
orders hide seasonality? Is the 3.6× order-size growth an outlier artifact?

## R1. Large-order threshold sensitivity: pre-registered statement FALSE, explained by the partial year

| Threshold | Large documents | Large share | Routine share | Calendar p (2020–Sep 2026) | Calendar p (complete years 2020–2025, post-hoc) |
|---|---|---|---|---|---|
| ₱250k | 504 | 64.1% | 35.9% | 0.224 | 0.287 |
| **₱500k (reference)** | **231** | **44.6%** | **55.4%** | **0.134** | **0.124** |
| ₱1M | 70 | 21.6% | 78.4% | **0.032** | 0.147 |

- **The share depends on the cut, as expected.** At ₱250k about 64% of pesos are "large"; at ₱1M about 22%. Report
  the 55/45 split as the share at the ₱500k cut, not as a fixed property of the business.
- **The "no calendar" verdict failed at ₱1M** (p = 0.032, unadjusted), so the registered robustness statement is FALSE.
  The ₱1M+ orders are almost absent in October to December. But 2026, the year with the most big orders, has no
  October to December data yet. The within-year permutation cannot move 2026 values into those months, so the partial
  year inflates the January to September means. The post-hoc rerun on complete years gives p = 0.147, and p ≥ 0.12 at
  all three cuts. Over three thresholds, Holm would also give 0.095 for the original 0.032.
- **Wording:** "No calendar pattern was detected at any cut once the incomplete 2026 year is excluded." October to December 2026 will not be available
  (decision 070), so this is the final result.

## R2. Company seasonality, total vs routine: statement TRUE

| Series (log monthly net) | Calendar permutation p | STL seasonal strength | Band |
|---|---|---|---|
| Total sales | 0.275 | 0.311 | weak |
| Routine sales (large orders removed) | 0.639 | 0.210 | weak |

Removing large orders does not reveal a hidden seasonal pattern; routine sales are *less* seasonal. The category test
([category_disease_test_20261115](../category_disease_test_20261115/README.md) T2) already used routine sales with Holm
correction, so the 0 of 19 result is not caused by large-order noise.

## R3. Pesos per receipt, mean vs median: statement FALSE (median grew 1.9×, not ≥ 2×)

| Year | Receipts | Mean | Median |
|---|---|---|---|
| 2020 | 1,384 | ₱38,352 | ₱8,000 |
| 2021 | 1,315 | ₱59,209 | ₱8,775 |
| 2022 | 1,596 | ₱39,621 | ₱8,775 |
| 2023 | 1,326 | ₱46,930 | ₱7,600 |
| 2024* | 1,059 | ₱26,883 | ₱9,275 |
| 2025* | 1,155 | ₱76,684 | ₱12,800 |
| 2026 (Jan–Sep) | 1,021 | ₱137,316 | ₱15,260 |

\*2024–2025 company itemization is partial.

- **The 3.6× rise in the mean is mostly large orders.** The typical receipt grew 1.9× (₱8,000 → ₱15,260). Most of that
  came in 2025–2026 after five flat years.
- Philippine consumer prices rose roughly a quarter over 2020–2026, so real growth in the typical order is about 1.5×.
  This is an approximate external comparison, not a computed deflator.
- **Wording:** "The typical delivery nearly doubled (median ₱8.0k → ₱15.3k). The average rose 3.6× because of a growing
  number of very large orders."

Limits: retrospective and descriptive. Receipts count documents, not customers. 2026 covers nine months. Authorizes no
purchase.
