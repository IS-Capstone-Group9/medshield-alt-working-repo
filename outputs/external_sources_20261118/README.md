# Supporting external sources and MedShield RSI v1 — 18 November 2026

All sources are public and free; downloads in [raw/](raw/) (kept separate from code), clean monthly tables in [clean/](clean/),
built by [scripts/build.py](scripts/build.py). Requests carried no project information.

## Sources added
| Source | What | Coverage | Clean file | Why it helps |
|---|---|---|---|---|
| NASA POWER daily (PRECTOTCORR, T2M, RH2M) | Daily rainfall, temperature, humidity at each territory point | 2001-01 to 2026-10, 8 territories | `rsi_v1_monthly.csv` | Long normal period (2001–2020) for a proper rainfall index; current through Oct 2026 |
| Open-Meteo ERA5 archive | Independent daily rainfall (reanalysis) | 2001-01 to 2026-10, 8 territories | `era5_monthly.csv` | Cross-check of NASA rainfall |
| NOAA CPC Oceanic Niño Index (ONI) | El Niño / La Niña strength, 3-month means | 1950 to Sep 2026 | `enso_oni_monthly.csv` | ENSO drives Philippine rainfall and dengue years; **Aug–Oct 2026 ONI +2.46, a strong El Niño** |
| PSA OpenSTAT CPI 2018=100 (table 0012M4ACP09) | Price index: All items, Health, Medicines and health products, Medicines/vaccines/pharmaceuticals | Jan 2018 to Dec 2025; Philippines, CALABARZON, **Quezon Province** | `psa_cpi_health_monthly.csv` | Pharmaceutical price context for MedShield's margin (2023 and 2025 drops) |

## MedShield RSI v1
Definition (fixed before any disease comparison; [build.py](scripts/build.py) docstring): for each territory and month, the average of
three percentiles against that territory's 2001–2020 normal for the same calendar month: (A) monthly total rainfall, (B) the
wettest 3-day total (flood proxy), (C) the number of heavy-rain days (above the territory's 95th percentile of wet days).
0–1; ≥ 0.90 very heavy, ≥ 0.75 heavy, ≤ 0.25 dry. Replaces fixed national caps with territory-and-month normals and
measures rain only (the earlier proxy mixed in wind and temperature).

Cross-check: NASA-based vs ERA5-based RSI v1 correlate 0.62–0.75 per territory (310 months each).

### Validation (pre-registered: [RSI_PREREGISTRATION.md](scripts/RSI_PREREGISTRATION.md), [validate_rsi.py](scripts/validate_rsi.py))
| Check | Result |
|---|---|
| 1. Agreement with approved PAGASA station rainfall (4 territories, 2017–2024, seasonal cycle removed) | ρ +0.70, **pass** |
| 2. RSI v1 → leptospirosis one month later (within territory and year) | ρ +0.11, Holm p 0.004, pass |
| 2. RSI v1 → dengue one month later | ρ +0.03, Holm p 0.22, **fail** |
| Overall (both checks required) | **Did not pass** |

Same months (2021–2025): old proxy → leptospirosis +0.46, dengue +0.25; RSI v1 +0.12 and +0.05.

**Interpretation.** RSI v1 measures how unusual the rain is for the place and time of year; the old proxy rises with the amount
of rain and therefore with the wet season, which is when disease rises. For disease early warning the amount of rain matters
more, so the early-warning card keeps the approved proxy (decision 012). RSI v1 is a validated, transparent "unusual rain"
indicator (gauge agreement 0.70, 2001–2026) for planning context such as flood-risk months. It was not adjusted to fit disease
data.
