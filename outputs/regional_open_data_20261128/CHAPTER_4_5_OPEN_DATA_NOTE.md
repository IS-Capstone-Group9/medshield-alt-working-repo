# Regional Open-Data Evidence Note for Capstone Chapters 3–5 (28 November 2026)

**Scope:** All 16 provinces across Region IV-A (CALABARZON), Region IV-B (MIMAROPA), and Region V (Bicol).  
**Evidence Status:** `external_public_proxy` · `candidate_planning_context` (not MedShield sales, forecast inputs, or procurement authorization; decisions 017, 019, 026, 032, 033, 036).

---

## 1. Data Sources & Limitations (For Chapter 3)
- **PhilGEPS Open Data (23 quarterly CSVs, 2022 Q1–2026 Q3):** Extracted **79,581 deduplicated medical/supply line items** (**44,374 unique awards**, **1,084 coded procuring entities**, **₱47.80B** broad item budget; **₱37.48B** or **78.43%** under strict human-medical filter `Drugs and Medicines` + `Medical Supplies and Laboratory Instrument`). Supplier names are dropped and procuring entities are coded; no buyer or contract matching is performed.
  - *Observed upstream caveats:* PhilGEPS's official 2021 Q1–Q4 Google Drive links currently serve 2024 Q4 data (deduplicated); 2022 Q1–Q4 CSVs ship without header rows (parsed using the standard 46-column PhilGEPS 1.5 schema); 2026 modernized exports have incomplete award-date fields, so the fiscal calendar uses complete full years **2022–2025** only.
- **PSA OpenSTAT (`0211A6DAPG0` & `0012M4ACP22`):** Official 2010–2024 Census population (**26.24M** across IV-A, IV-B, V, with HUCs Lucena and Puerto Princesa merged into Quezon and Palawan) and monthly **Medicines CPI (`06.1.1`)** from January 2021 through October 2026.
- **HDX / DOH Health Facilities:** October 2026 province-level hospital and primary healthcare counts (`16` provinces) plus DOH municipality-by-ownership facility-type counts (`485` rows covering Hospitals, RHUs, BHS, Birthing Homes, and ABTCs).
- **DOH DPRI (`dpri.doh.gov.ph`):** Origin server returned **HTTP 521 (Web server is down)** on 28 November 2026; unavailable at collection time.

## 2. Diagnostic & Planning Findings (For Chapter 4)
1. **Medicine Price Inflation Benchmark & Observed MedShield Price YoY (SO1/SO2):** Between January 2021 and October 2026, PSA's official **Medicines CPI (`06.1.1`)** rose **+23.6% in CALABARZON** (`+4.2%` 2022, `+4.1%` 2023, `+2.4%` 2024, `+2.5%` 2025, `+3.6%` 2026 YTD), **+20.5% in MIMAROPA**, and **+19.9% in Bicol**. A read-only Gold diagnostic on unit-consistent products (`outputs/regional_open_data_20261128/medshield_price_yoy_vs_cpi.json`, `34–114` clean paired products/year) shows MedShield's median observed selling-price YoY was **0.0%** in 2022, 2024, 2025, and 2026 YTD (and **−8.6%** in 2023)—proving both that retail CPI cannot be used to backcast MedShield's wholesale/tender pricelist and that MedShield's rising value per delivery receipt (decision 031) was driven by **larger order baskets and product/buyer mix**, not broad list-price increases.
2. **Dual Planning Calendar — Fiscal Peaks vs. Rainy Seasons (SO3):** Across 2022–2025 full years, public medical procurement peaks in **March** (Q1 budget release) and **December** (year-end budget utilization) and dips in **April** and **July**. This independently reinforces **decision 017**: government hospital and LGU orders follow fiscal/tender cycles rather than monsoon disease peaks, so MedShield pairs its **disease- and weather-informed** wet-season calendar with a separate **public-procurement readiness calendar**.

## 3. Strategic Territory Expansion Roadmap (For Chapter 5)
- MedShield's 2026 recorded sales are heavily concentrated in **Quezon Province (98.1%)**, where the strict-medical public market is a fraction of neighboring provinces.
- **Region V (Bicol)** holds roughly one-third of CALABARZON's population (`6.06M` vs. `16.93M`), yet its public medical procurement is nearly 90% of CALABARZON's total.
- **Tier 1 High-Value Expansion Candidates:** **Camarines Sur**, **Batangas**, **Albay**, **Laguna**, and **Palawan** lead the 16-province scorecard in strict-medical public procurement volume, backed by strong hospital counts and multi-year award frequency.
- **Category Mix:** Medical Supplies & Laboratory Instruments represent over half of public medical procurement lines in CALABARZON and Bicol and roughly half in MIMAROPA—supporting continued commercial focus on both medicines and medical supplies while pursuing internal dated PO/tender pipeline capture (the primary lever for forecasting accuracy under `docs/FORECAST_DATA_REQUIREMENTS.md`).
