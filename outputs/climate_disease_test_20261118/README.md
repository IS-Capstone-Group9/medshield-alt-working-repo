# Temperature and humidity → dengue — results (18 November 2026)

Rules: docstring of [run.py](run.py), SHA-256 `ef28c306edd6…`, committed in [PREREGISTRATION.md](PREREGISTRATION.md) before the single
execution. NASA POWER monthly weather for the seven decision-020 territories; DII, statistic and permutation procedure reused
from [the rain → disease test](../rain_disease_test_20261118/README.md). Signal months 2018-01 to 2026-07, 721 pairs per test.
Decision 017 applies: planning early-warning context only.

## Summary
**Passed.** Temperature comes before dengue, most strongly two months later, and adds information beyond rainfall.
Humidity's apparent link is explained by rainfall.

## Primary: signal vs dengue DII, within territory and year — PASS

| Signal | Leads by | ρ | Holm p |
|---|---|---|---|
| Humidity | 1 month | +0.179 | 0.0008 |
| Humidity | 2 months | -0.058 | 0.9326 |
| Temperature | 1 month | +0.153 | 0.0008 |
| Temperature | 2 months | +0.408 | 0.0008 |

## Beyond rainfall (rainfall-linked part removed from both series) — PASS for temperature only

| Signal | Leads by | ρ | Holm p |
|---|---|---|---|
| Humidity | 1 month | -0.081 | 1.0000 |
| Humidity | 2 months | -0.231 | 1.0000 |
| Temperature | 1 month | +0.180 | 0.0008 |
| Temperature | 2 months | +0.437 | 0.0008 |

## Interpretation and limits
- Temperature → dengue at 2 months (ρ +0.41, +0.44 beyond rainfall) is consistent with Seposo et al. 2024 and Iguchi et al. 2018.
- Humidity adds nothing once rainfall is accounted for (ρ −0.08 and −0.23), so rainfall remains the main early-warning signal.
- Unlike the stricter rain test, this design did not remove the usual month-of-year pattern. Within a year the hot season
  (April–May) precedes the dengue season (July–October), so part of the temperature result may be the seasonal calendar
  rather than unusually hot months. Treat temperature as supporting context, not an independent warning.
- Association, not proof of cause; NASA POWER values are modelled grid estimates.
