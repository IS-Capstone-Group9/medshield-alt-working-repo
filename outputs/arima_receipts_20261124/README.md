# ARIMA(1,1,1) second chance on routine receipts — 24 November 2026

Pre-registered ([rules](PREREGISTRATION.md), SHA-256 `9ddf5222…`), one run. Results: [results.json](results.json),
[console](run_output.txt). Reproduce: `python -X utf8 outputs/arima_receipts_20261124/run.py`. Note: the first attempt
stopped while saving (a numpy boolean was not JSON-serializable) before any result was printed or written. Only the save
line changed; the computation is deterministic.

## Result: ARIMA does not win; the two-quarter mean is better on the pooled evidence

Self-check: on the company total it reproduces the earlier study exactly (MEAN2 9.99%, ARIMA 8.73%).

| Pooled over 7 series, 2024Q1–2026Q3 | ARIMA(1,1,1) | Two-quarter mean |
|---|---|---|
| Test WAPE | 17.7% | **16.0%** |
| Test bias | −0.3% | −1.9% |
| Development WAPE (2022–2023) | 20.0% | **17.3%** |

| Win rule | Result |
|---|---|
| 90% interval of the error difference below zero | **No:** +1.3 to +22.3 receipts per quarter, entirely *above* zero, so ARIMA is worse |
| Bias within ±5% | Yes |
| Better in both halves | **No:** worse in the first half (694 vs 557), about equal in the second (696 vs 702) |

Per series (test WAPE, ARIMA vs mean): total 8.7 vs 10.0; government 56.1 vs 56.7; Batangas 17.0 vs 18.8; hospital
28.2 vs 27.5; house accounts 30.3 vs 28.3; Quezon 18.5 vs 15.6; private accounts 18.4 vs 9.7. ARIMA is better on 3 of 7.

## Reading

The 8.73% on the company total was a favourable draw on one series. Given more series over the same quarters, ARIMA is
worse overall, and clearly worse where the simple mean works best (private accounts, Quezon). The two-quarter mean stays
the reference (decisions 032, 035). Report ARIMA(1,1,1) as the best observed result on the total that did not
generalize. Only a prospective test on new quarters could change this.
