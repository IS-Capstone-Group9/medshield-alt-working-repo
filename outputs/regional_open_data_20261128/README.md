# Regional Open Data Packet — Regions IV-A, IV-B, and V (28 November 2026)

Extracted and downloaded open datasets for all **16 provinces** across **Region IV-A (CALABARZON)**, **Region IV-B (MIMAROPA)**, and **Region V (Bicol)**.

> **Analytical & Governance Boundary:** These are **external public proxy/context datasets** for market sizing, price-inflation context, facility density, and disease-/weather-informed planning (decisions 012, 016, 017, 033). They are **not** MedShield sales, verified SKU unit demand, or approved forecast inputs. Supplier names are stripped from PhilGEPS extracts and procuring entities are coded (`REG-PE-####`; lookup stored only in git-ignored `data/medshield/raw/philgeps/regional_pe_code_key.local.json`) per decisions 026 and 036.

## Delivered Files

| File | Source | Period | Rows | Description |
|---|---|---|---|---|
| `philgeps_regions_4a_4b_5_awards.csv` | Local PhilGEPS quarterly exports (`data/medshield/raw/philgeps/`, 23 files: 2021–2026 Q3) | 2022 Q1–2026 Q3 (bid dates 2022-01-01 to 2026-09-27; award dates 2020-03-18 to 2029-12-28) | 79,581 line items (44,374 unique awards; 1,084 coded PEs; ₱47.80B item budget) | Deduplicated Drugs & Medicines + Medical Supplies line items across all 16 provinces; supplier names dropped. *Data quality note:* 2022 Q1–Q4 files shipped headerless (handled via standard 46-column schema), and PhilGEPS's official 2021 Q1–Q4 download links currently serve 2024 Q4 data (deduplicated). |
| `philgeps_monthly_province_summary.csv` | Derived from `philgeps_regions_4a_4b_5_awards.csv` | 2020-09 to 2026-12 | Monthly aggregates by region, province, date basis | Counts of line items, unique awards, drugs vs. supplies lines, item budget PHP, contract amount PHP |
| `philgeps_extract_summary.json` | Extraction receipt | 2023 Q1–2026 Q3 | Summary JSON | Per-file and per-province totals and deduplication counts |
| `psa_population_regions_4a_4b_5.csv` | PSA OpenSTAT PXWeb API (`1A/PO_2024/0211A6DAPG0.px`) | 2010, 2015, 2020, 2024 Censuses | 49 rows | Total population for Regions IV-A, IV-B, V, provinces, and HUCs (Quezon City excluded) |
| `psa_medicines_health_cpi_regions_4a_4b_5_2021_2026.csv` | PSA OpenSTAT PXWeb API (`2M/PI/CPI/2018NEW/0012M4ACP22.px`) | Jan 2021–Oct 2026 (monthly) | 11,250 rows (22 geolocations) | Monthly CPI (`2018=100`) for All Items, Health (`06`), Medicines & Health Products (`06.1`), Medicines (`06.1.1`), Medicines/Vaccines/Pharma (`06.1.1.1`), Medical Products (`06.1.2`), Medical Diagnostic Products (`06.1.2.1`) |
| `hdx_adm2_facilities_regions_4a_4b_5_2026.csv` | HDX Philippines Risk Assessment Indicators (`PHL_ADM2_facilities.csv`, updated 2026-10-14) | Oct 2026 snapshot | 16 provinces | Province-level hospital and primary healthcare facility counts (matched via 7-char PSGC) |
| `hdx_doh_health_facilities_by_municipality_regions_4a_4b_5.csv` | HDX Philippines Pre-Disaster Indicators (DOH facility types by municipality) | Jan 2021 baseline | 485 municipality-by-ownership rows (26 columns) | Breakdown by facility type (Hospitals, RHUs, BHS, Birthing Homes, ABTCs, Infirmaries, etc.) and public/private ownership |

## Upstream Portal Limitations Observed (28 November 2026)

1. **DOH DPRI (`https://dpri.doh.gov.ph/index`):** Checked in built-in browser; the origin web server is currently down (**HTTP 521 — Web server is down** via Cloudflare). Retry once DOH brings the server back online, or obtain the 2024/2025 DPRI via `dpri@doh.gov.ph`.
2. **PhilGEPS 2021 Quarterly CSVs:** All 8 official 2021–2022 CSVs were downloaded from `https://philgeps.gov.ph/CmsHomePages/open-data#datasets` ("Data as of November 14, 2026"). The four **2022** files (headerless) added **+18,416 deduplicated line items (+₱10.87B)** covering `2022-01-01` through `2022-12-31`. However, PhilGEPS's official **2021 Q1–Q4** download links currently point to 2024 Q4 files on Google Drive (verified by inspecting published/award dates in all 4 files), so true 2021 PhilGEPS rows are not available from the official quarterly CSV links right now (community consolidated archives such as `data.bettergov.ph` Parquet/JSON dumps can be checked separately if 2021 is required).

## Scripts
- `extract_philgeps_regions.py`
- `pull_psa_and_hdx.py`
- `process_hdx_facilities.py`
