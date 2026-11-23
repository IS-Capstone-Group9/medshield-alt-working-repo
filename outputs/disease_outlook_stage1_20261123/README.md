# Medicine Outlook Stage 1: disease case forecast — results (23 November 2026)

Rules: docstring of [run.py](run.py), SHA-256 `38f78f2f05e4…`, committed in [PREREGISTRATION.md](PREREGISTRATION.md) (`c02f371`)
before the single real-data execution. Results: [results.json](results.json); forecasts per disease and horizon in
`forecasts_*.csv`. Run with `C:\Python313\python.exe`. Decisions 017 and 033 apply. Target is reported disease cases, not sales.

## Result

| Disease, 1 month ahead | Rain model W | No-rain model N | Same month last year | Calendar-month mean | Verdict |
|---|---|---|---|---|---|
| **Dengue** (primary) | **27.5%** | 28.6% | 71.9% | 47.2% | **CASE_FORECAST_WITHOUT_WEATHER_SKILL** |
| **Leptospirosis** (primary) | 67.2% | 66.3% | 73.0% | 71.4% | **FAIL** (2025: 76.0% vs baseline 73.5%) |
| Typhoid (secondary) | 48.4% | 47.0% | 108.7% | 77.8% | reported: case forecast without weather skill |

WAPE over 7 provinces × 24 months (2024–2025). Two months ahead, no model beats the calendar-month mean for dengue or
leptospirosis (reported, not adopted).

- **Dengue:** the case model is much better than simple rules (27.5% vs 47.2%), in both 2024 (29.7% vs 51.2%) and 2025
  (25.3% vs 43.0%); 80% range coverage 83%. **Rain adds nothing measurable** beyond last month's cases and the calendar
  (rain better in 88 province-months, worse in 80; p = 0.29).
- **Leptospirosis:** better than simple rules in 2024 but not in 2025; counts are small (1,539 cases over 2 years).
- **Typhoid:** same pattern as dengue (secondary, so not adopted).

## What this means for the outlook (decision 033)
- **Dengue:** use the case forecast, **without** claiming that weather improves it. The forecast works mainly from recent
  cases and the season. Rain stays an early-warning signal (rain → disease association passed), not a forecast improver.
- **Leptospirosis:** no forecast; the outlook shows the risk calendar (Aug–Nov) and the rain early warning.
- **Typhoid:** risk calendar for now; a forecast needs its own primary registration.
- Wording: "dengue case outlook based on recent cases and season", never "weather-driven forecast".
- Reported cases, not true incidence. Authorizes no purchase.
