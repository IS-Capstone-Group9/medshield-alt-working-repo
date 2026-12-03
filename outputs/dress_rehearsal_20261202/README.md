# Dress-rehearsal forecast test (pre-registered, 2 Dec 2026)

Rules: the docstring of [run.py](run.py), committed in `0e66254` **before** the run (rules SHA-256 `b7f9ad5d…`, unchanged
by the later code fix). Results: [results.json](results.json). Reason: decision 070, no October 2026+ data will arrive.

Forecasts were made as if it were **September 2025**, frozen, and scored once on **Oct 2025 – Sep 2026**. Unlike the
registered rolling tests, they were never updated, so the last months are forecast up to 12 months ahead.

## Result: accuracy and ranges hold by the stated reading rule

| Forecast (frozen at Sep 2025) | Error (WAPE) | Bias | Inside 80% range | Registered rolling benchmark |
|---|---|---|---|---|
| Routine receipts, monthly (mean_6) | **15.5%** | −13.2% | 8 of 12 | 14.0% (lead 1) |
| Routine receipts, quarterly (mean_2) | **13.4%** | −13.2% | 3 of 4 | 9.99% |
| Routine pesos, monthly (mean_6) | 42.8% | −34.6% | 8 of 12 | 32.7% routine (lead 1) |
| Routine pesos, quarterly | 35.4% | −34.6% | 3 of 4 | quarterly range 72.7% coverage |

Reading rule fixed before the run: quarterly receipts ≤ 15% and monthly receipts ≤ 20% → **accuracy holds (yes)**;
monthly ranges cover ≥ 8 of 12 → **ranges hold (yes)**.

## What happened month by month

- **Oct 2025 – May 2026 (horizons 1–8):** receipts stayed inside the range in 7 of 8 months. Error was small.
- **Jul – Sep 2026:** receipts jumped to 114, 122 and 156 against a frozen 88.8. That is the 2026 growth already
  reported in SO1 (Jan–Sep 2026 sales +₱75.7M year over year). All misses are **under-forecasts**.

## Plain-language meaning

The delivery-receipts forecast keeps its accuracy even when nobody updates it for a year. The peso forecast stays
weak, as in the registered tests. A frozen forecast held for about 8–9 months, then a real business change (2026
growth) left it behind. That is why the dashboard re-forecasts every month from the latest data.

Code note: the first attempt stopped on months with no recorded sales (2017-05..08, 2017-10, 2018-01..02,
2019-10..12). Back-test origins touching those months are skipped; 21 origins were used per quarterly horizon.
Not a new model; no registered rule re-judged; forecast and procurement approval remain false.
