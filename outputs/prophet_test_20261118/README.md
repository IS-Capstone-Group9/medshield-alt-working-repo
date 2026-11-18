# Prophet and Prophet with external regressors — results (18 November 2026)

Rules: docstring of [run.py](run.py), SHA-256 `a9eb450c6d2f…`, committed in [PREREGISTRATION.md](PREREGISTRATION.md) before the scored run.
The first registration named prophet 1.1.6, which failed to load its backend before any fit on Python 3.13; only the version
string changed (to 1.5.0) — see the amendment in PREREGISTRATION.md. 104 recorded months (2017-01 to 2026-09).
Retrospective; test months 2024-01 to 2026-09 (33 each). No Prophet fallbacks were used.

## Summary
**Both failed on both targets.** The 6-month mean stays the reference; adding rainfall, disease and ENSO made Prophet no better.

## Company total net sales (lead 1)
| Model | Development WAPE | Test WAPE | Test bias | Result |
|---|---|---|---|---|
| 6-month mean (reference) | 65.8% | 41.8% | -24.2% | reference |
| Prophet | 71.8% | 65.6% | -31.8% | failed |
| Prophet + external (Quezon rain, dengue, leptospirosis, ONI; lag 1) | 84.8% | 63.6% | -39.5% | failed |

## Company routine net sales (big orders excluded, lead 1)
| Model | Development WAPE | Test WAPE | Test bias | Result |
|---|---|---|---|---|
| 6-month mean (reference) | 46.8% | 32.7% | -20.0% | reference |
| Prophet | 52.6% | 52.6% | -22.0% | failed |
| Prophet + external (Quezon rain, dengue, leptospirosis, ONI; lag 1) | 62.7% | 53.7% | -29.9% | failed |

## What this means
- Prophet's error was about 20 points higher than the simple 6-month mean on both targets. Prophet assumes a stable trend
  and yearly seasonality; MedShield's sales have weak seasonality and are driven by large, irregular institutional orders,
  so the fitted yearly pattern adds error rather than removing it.
- External regressors (Quezon rainfall, dengue and leptospirosis DII, ONI, each known one month ahead) did not help:
  63.6% vs 65.6% on total sales and 53.7% vs 52.6% on routine sales. This agrees with every disease/weather → sales test
  (decision 017): these signals precede disease, not MedShield's sales.
- All models, including the reference, under-forecast the 2024–2026 growth (negative bias).
