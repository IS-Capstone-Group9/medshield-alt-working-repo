# Quarterly peso model tournament

28 November 2026 · 2020 Q1 – 2026 Q3 (27 quarters) · test 2024 Q1 – 2026 Q3 (11 quarters) · **retrospective**

[PREREGISTRATION.md](PREREGISTRATION.md) was written and hashed ([registration.sha256](registration.sha256)) before the scoring code existed. Ten methods were compared with the reference (mean of the last two quarters) on routine and total pesos per quarter. The reference reproduces its registered 32.0% routine WAPE. No fitted model failed to converge into a fallback.

## Result: no method passed the full rule; the reference stays

| Target | Best methods (WAPE, bias) | Reference | Outcome |
|---|---|---|---|
| Routine pesos | Last quarter 28.8% (−20.4%); Theta 29.8%; drift 30.4%; ARIMA 31.1% | 32.0% (−24.0%) | No method's improvement is distinguishable from chance; every bias is beyond 15% |
| Total pesos | ARIMA(1,1,1) 26.0% (−19.0%); Holt damped 27.9% (−23.4%); last quarter / SES 28.5% (−24.0%) | 35.8% (−30.7%) | **Significantly better error** for ARIMA, Holt damped and last quarter (90% interval below zero; Holt and last quarter better in both halves), but all fail the 15% bias limit |

Full table: [results.json](results.json). Mean-of-4, median-of-4 and same-quarter-last-year were clearly worse.

## What this means

1. **The real problem is bias, not the model.** Every method under-forecast by about 17–31%. The business grew through 2024–2026 and every method trails it. This matches the drift found in the yearly error table (G10).
2. **Methods that follow the latest level do better on total pesos.** Holt damped, last quarter and ARIMA reduce total-peso error from 35.8% to about 26–28%, a statistically clear improvement, because they react faster to the higher recent level. They still fail because they remain about 19–24% too low.
3. **Treat it as a lead, not an adoption.** 20 comparisons were made on quarters already examined, so one or two nominal passes could appear by chance. Any change needs a new pre-registered test on future quarters.
4. **The planning message is unchanged and stronger:** plan toward the upper end of the peso range while growth continues. The faster-reacting methods put 2026 Q4 total pesos at about ₱67–75M against the reference's ₱55.6M, and routine pesos at about ₱27–30M against ₱22.3M. All are inside or near the upper part of the registered ranges.

## 2026 Q4 forecasts (unverified, not adopted)

| Method | Routine | Total |
|---|---|---|
| Reference (2-quarter mean) | ₱22.3M | ₱55.6M |
| Last quarter | ₱29.5M | ₱67.1M |
| Holt damped | ₱30.2M | ₱75.0M |
| ARIMA(1,1,1) | ₱27.0M | ₱74.9M |

To reproduce, run `python -B -X utf8 outputs/quarterly_peso_tournament_20261128/run.py` from the repo root (needs statsmodels).
