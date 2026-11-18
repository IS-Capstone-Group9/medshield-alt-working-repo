# Descriptive candidate objects in Databricks — 17 November 2026

SQL: [descriptive_20261117.sql](../../databricks_updated_2/medshield_project/descriptive_20261117.sql).
Runner and checks: [run.ts](run.ts) (`cd backend && npx tsx ../outputs/descriptive_databricks_20261117/run.ts`, add
`--verify-only` to skip applying). Result: [receipt.json](receipt.json), all 8 checks passed.

The same SQL file was uploaded on 17 November 2026 to `/Workspace/medshield/medshield_project/descriptive_20261117.sql`
(workspace file, no overwrite; readback bytes identical to the local file).

Schema `workspace.medshield_descriptive_20261117` is new and isolated. Every object reads the pinned original itemized
Gold at `VERSION AS OF 0` (same eligible rows as the gateway, contracts excluded), the hash-pinned family and
therapeutic-category mapping tables, original Bronze raw lines and Silver DOH monthly. No existing table, pin, release
or gateway reader changed. Candidate evidence only: no business, forecast or procurement approval.

| Object | What it answers | Check |
|---|---|---|
| `vw_itemized_eligible_v0` | Base: eligible lines with family and therapeutic category | Equals fact net per year (₱638,015,351.53, 2017–2026) |
| `vw_product_margin_yearly_candidate` | Margin, coverage and sales rank for every product label, every year | Equals fact per year |
| `vw_area_product_yearly_candidate` | Products by area: share of area and rank, every year | Equals fact per year |
| `vw_product_catalog_review_candidate` | Catalog review 2017–2026: one row per label with first/last sold, yearly sales, margin, main area, activity and mapping status | Equals fact total; 5,623 labels |
| `vw_disease_sales_monthly_candidate` | DOH cases (CALABARZON + MIMAROPA + Bicol) beside sales of the exposed therapeutic categories, monthly | Unrecorded sales months stay NULL; Dengue 2021–2025 = 221,241 vs 221,425 in the weekly-source surge study |
| `vw_prescriber_field_audit_candidate` | Whether the 2026 DOCTOR field can support prescriber analysis (counts only) | Covers all 3,338 eligible 2026-workbook lines |
| `inflate_b64` (function) | Decodes original Bronze payloads | — |

## Findings

- **Prescriber analysis is not possible.** DOCTOR is blank on 3,324 of 3,338 eligible 2026 lines. Ten lines carry two
  person names (0.04% of net); four carry a product name, which suggests column-shifted source rows worth checking
  with the client. A first run briefly created a name-level table; it was dropped in the same session and no names
  are stored now.
- **Catalog:** 5,623 source labels. Only about 580 have a therapeutic category (the mapping covers the top 200 families);
  1,133 labels are new in 2026. Labels for one product still vary (for example `SPEEDA` and `SPEEDA 2.5IU/0.5ML`),
  so label counts overstate distinct products until the product master is approved.
- **Products by area (2026):** Government is led by SPEEDA (22% of the area) and SHARJVAX; Hospital by SEROALBUMIN (15%)
  and CEFOXITIN (25% margin); Batangas by ENHAMOX.
- **Disease vs sales:** month-by-month co-movement in 2021–2025 is weak (correlation −0.13 to 0.30, unadjusted),
  consistent with the earlier 0-of-64 test. Read the view as context beside sales, not as a driver (decision 017).

DOH Silver covers 2017–September 2026, wider than the local 2021–2025 workbooks; the surge study used the latter.
