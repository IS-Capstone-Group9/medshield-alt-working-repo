# Activity vs value — 23 November 2026

Descriptive study; measures and statements were committed before the run (`b6a1068`, rules sha `de3f9b0e`), and it was
run once. The self-check passed (81 months, yearly pesos reconcile). Results: [results.json](results.json). Reproduce:
`python -X utf8 outputs/activity_value_20261123/run.py`. Nothing here changes a forecast or decision.

## Result: sales grew through bigger orders, not more orders

| Year | Pesos | Receipts | Pesos per receipt | Lines per receipt | Large orders (≥ ₱500k) | Large-order share | Products sold |
|---|---|---|---|---|---|---|---|
| 2020 | ₱53.1M | 1,384 | ₱38,352 | 2.9 | 27 | 39.1% | 769 |
| 2021 | ₱77.9M | 1,315 | ₱59,209 | 2.6 | 34 | 41.0% | 673 |
| 2022 | ₱63.2M | 1,596 | ₱39,621 | 2.5 | 23 | 29.8% | 838 |
| 2023 | ₱62.2M | 1,326 | ₱46,930 | 3.5 | 19 | 37.0% | 1,730 |
| 2024* | ₱28.5M | 1,059 | ₱26,883 | 2.6 | 5 | 23.7% | 595 |
| 2025* | ₱88.6M | 1,155 | ₱76,684 | 3.3 | 49 | 49.1% | 924 |
| 2026 (Jan–Sep) | ₱140.2M | 1,021 | ₱137,316 | 3.3 | 74 | 60.2% | 1,314 |

| Registered statement | Result |
|---|---|
| S1 monthly receipts vary less than monthly pesos | **True**: CV 0.27 vs 0.84 (pesos per receipt 0.77) |
| S2 pesos per receipt in 2026 at least twice 2020 | **True**: ₱137,316 vs ₱38,352 (3.6×) |
| S3 2026 receipts (annualized) within ±25% of the 2020–2023 mean | **True**: 1,361 vs 1,405 (−3%) |
| S4 2026 has more large orders than any earlier year | **True**: 74 in nine months |

Caveats: 2024–2025 company itemization is partial (*); 2026 is nine months; product counts are recorded labels with
aliases unmerged (the 2023 jump is partly label variants); receipts count documents, not customers.

## Story: from descriptive to prescriptive

1. **Descriptive.** Order activity is stable: about 1,000–1,600 receipts a year, and 2026 is on pace with 2020–2023.
   Order value is not: pesos per receipt rose from ₱38k (2020) to ₱137k (2026), and large orders reached 60% of 2026
   sales. Government (48.3%) and hospitals (33.4%) dominate, and over half of Government sales are large orders.
2. **Diagnostic.** Peso growth comes from bigger orders, not more orders. Large orders follow no calendar (p = 0.134),
   disease, weather or public-tender pattern, so they reflect buyer decisions that the sales records do not hold.
3. **Predictive.** Because activity is stable, it forecasts well: quarterly receipts 9.99%, monthly 14.0% (decisions
   031, 032). Because value keeps shifting, pesos do not: no model of 23 beat the six-month mean (49.7% total), and the
   receipts × value-per-receipt forecast failed (36.4% coverage) since value per receipt never settled. Knowing
   large-order amounts in advance would cut peso error to 20.7%.
4. **Prescriptive.** Forecast workload in receipts; plan money with peso ranges (quarterly 80% range, Government
   amount range, 90% planning amount); handle large orders as readiness, not forecasts; ask the client to record
   tenders and purchase orders with amount and delivery month when issued.
