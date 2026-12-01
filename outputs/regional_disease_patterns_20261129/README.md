# 16-Province Regional Disease Patterns & Case-Forecast Benchmarks (29 November 2026)

**Scope:** All **16 provinces** across Region IV-A (CALABARZON), Region IV-B (MIMAROPA), and Region V (Bicol) for **6 priority planning diseases** (Dengue, Leptospirosis, Typhoid Fever, Influenza-like Illness, Acute Bloody Diarrhea, Rabies).  
**Source:** Live Databricks Silver `workspace.medshield_silver.external_restart_doh_monthly_candidate` (`2018-01` to `2026-09`, strictly region-matched per decision 020; `6,609` province-disease-month rows) + HDX Project CCHAIN `disease_fhsis_totals.csv`.

> **Governance Boundary ([DECISIONS.md](../../docs/DECISIONS.md) Decisions 017 & 033):** These are **territory disease-pattern and case-forecast benchmarks** for **disease- and weather-informed planning** only. They **do not** drive or adjust MedShield's sales forecasts (`mean_6` / `mean_2` remain unchanged) and **do not** authorize procurement quantities. Clinical treatment protocols for ILI/SARI, Acute Bloody Diarrhea, and Rabies remain pending clinician review (gate G04).

---

## 1. 1-Month-Ahead Territory Case-Forecast Benchmarks (2024-01 to 2026-09 · 528 Province-Months Each)

Strictly origin-available rolling benchmarks across all 16 provinces (`disease_case_forecast_benchmarks_16prov.csv`):

| Disease | Total Cases (2024–Sep 2026) | 3-Month Mean WAPE | Calendar-Month Mean WAPE | Same-Month Last Year WAPE | Best Baseline | Planning Takeaway |
|---|---:|---:|---:|---:|---|---|
| **Dengue** | 150,980 | **48.8%** | 52.4% | 77.0% | 3-month rolling mean | Momentum-led; track recent 3-month surge + temperature anomaly |
| **Influenza-like Illness (ILI)** | 79,732 | **57.6%** | 60.2% | 70.3% | 3-month rolling mean | Strong seasonal/momentum wave; ready for Medicine Outlook after G04 |
| **Typhoid Fever** | 7,727 | **45.2%** | 74.3% | 76.8% | 3-month rolling mean | Lowest error among all 6 diseases; tracks recent 3-month trend closely |
| **Leptospirosis** | 4,185 | 95.0% | 70.5% | **66.8%** | Same-month last year | Sharp typhoon/flood spikes; seasonal calendar beats rolling average |
| **Acute Bloody Diarrhea** | 2,706 | **52.6%** | 68.9% | 79.9% | 3-month rolling mean | Tracks recent level well; ready for Medicine Outlook after G04 |
| **Rabies** | 199 | **112.9%** | 117.3% | 134.2% | 3-month rolling mean | Too rare/sparse for case forecasting; plan `SPEEDA` via ABTC facility footprint |

---

## 2. Delivered Files (`outputs/regional_disease_patterns_20261129/`)
- `province_disease_seasonal_calendar_16prov.csv`: 96 rows (16 provinces × 6 diseases) with 2018–2025 total/average annual cases, 2026 YTD cases, top 3-month seasonal peak window, peak share %, and **"prepare by"** month (1 quarter ahead).
- `disease_case_forecast_benchmarks_16prov.csv`: Full 16-province WAPE comparison across all 3 baselines.
- `fhsis_open_summary.json`: Coverage summary of HDX Project CCHAIN `disease_fhsis_totals.csv` (raw file saved in git-ignored `data/medshield/raw/open_data_20261128/`).
- `build_disease_patterns.ts`: Reproducible Databricks Silver extraction & benchmark script.
