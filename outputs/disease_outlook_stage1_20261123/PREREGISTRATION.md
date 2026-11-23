# Pre-registration (DRAFT, awaiting approval): Medicine Outlook Stage 1 — disease case forecast (23 November 2026)

**Status: draft. Not executed on real data. Not committed.** Decision 033. Rules are the docstring of [run.py](run.py). SHA-256:

`38f78f2f05e4af0e6c544dcb891b2203396f04a6f64119b4ef6034b4f1d84c41`

`run.py` refuses to run if the docstring hash differs. The code was smoke-tested only on **synthetic random case counts**
(scratchpad, not retained); no real-data forecast or score has been seen.

## Question (plain language)
Rain is followed by dengue and leptospirosis about a month later (passed, `rain_disease_test_20261118`). Can a small
weather-informed model forecast **next month's reported cases per province** better than simple rules? This is Stage 1 of
the outlook; the target is disease cases, never MedShield sales.

## Design
- **Provinces (7):** Batangas, Camarines Norte, Camarines Sur, Cavite, Laguna, Marinduque, Quezon.
- **Diseases:** dengue and leptospirosis (primary, 1 month ahead); typhoid and 2 months ahead are secondary.
- **Model W:** count regression (negative binomial range) with province, calendar month, last month's cases, and the rain
  severity index this month and last month, with population as exposure.
- **Model N:** the same without rain (shows whether weather adds anything).
- **Baselines:** same month last year; average of the same calendar month in earlier years.
- **Test:** every month of 2024–2025, each forecast using only data available at the time (rolling origin).
- **Adopted only if:** W has lower error (WAPE) than both baselines overall **and** in each of 2024 and 2025, **and** beats
  N with a significant sign test. If it beats the baselines but not N, the case forecast may be used but the outlook must
  not claim weather improves it. Otherwise the outlook uses the risk calendar.

## Known limits (stated before running)
- Temperature and ENSO are not yet in the repository; they are left out rather than added after seeing results.
- Leptospirosis and typhoid counts are small per province (about 4,000 and 8,000 cases in total), so error will be high.
- Rain severity index is a NASA POWER proxy, validated against PAGASA stations (ρ 0.70).

## Governance
Decisions 017 and 033. A pass feeds the territory medicine-need outlook only; it never enters a sales forecast and
authorizes no purchase.
