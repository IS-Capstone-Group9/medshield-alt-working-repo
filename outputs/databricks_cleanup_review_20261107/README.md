# Databricks cleanup review — 7 November 2026

**Scope:** read-only. Workspace `dbc-470e400f-fa68`: 287 workspace objects, 178 tables and views, 3 volumes (248 files), 3 Jobs. Each object was checked against gateway runtime code and settings, operator scripts, pipeline code, offline services, canonical docs, the older Databricks folders and generated evidence, then against view dependencies and the files actually recorded in Bronze. **Nothing was deleted or changed.**

## Keep: in use

| Group | Objects | Size |
|---|---|---|
| Read by the dashboard gateway (named in code, built from settings, or under a used view) | 39 | 43.9 MB |
| Pipeline, warehouse, intake, operator scripts or lineage of the official fact | 106 | 168.9 MB |
| Jobs `medshield-upload-pipeline`, `medshield-promote-release`, `medshield-seed-warehouse` | 3 | — |
| All 19 DOH disease CSVs and 57 PAGASA station files (all loaded into Bronze) | 76 | ~380 MB |
| Category/classification release packages, reference CSVs, the 10 sales CSVs | — | ~36 MB |

The `medshield_gold_source_20261022` chain looks old, but stays: the gateway's research path pins version 20 of its fact and reads the `truth_48a447f8…`, `financial_0b178092…` and `so1_1d8d4083…` releases.

## Safe to remove: unreferenced, nothing depends on them

| Object | Size | Why |
|---|---|---|
| `medshield_original_bronze_20261026.original_45dce18a7ab4d3b2311a_{raw_lines,receipt,source_files}` | 23.4 MB | Earlier original-source batch, superseded by `fd95b9e3…`; referenced nowhere |
| `medshield_original_evidence_20261025.intake_chunks_9d3fa6a247a81bd9` | 23.4 MB | Intake staging chunks; the rest of that schema stays |
| `medshield_bronze.sales_raw_lines`, `sales_raw_lines_v2`; `medshield_silver.sales_staging`, `sales_clean_candidate`, `sales_analysis_ready_candidate`, `sales_analysis_ready_pre_snapshot_candidate` | 19.9 MB | September–October generation, replaced by `sales_restart_*` and the original chain |
| `medshield_audit.sales_duplicate_exclusions_candidate`, `sales_duplicate_manual_review_candidate`, `sales_quarantine_candidate`, `sales_snapshot_reconciliation_candidate`; `medshield_gold.bridge_sales_quality_rule`, `dim_quality_rule`, `mart_sales_monthly_candidate`, `mart_sales_yearly_candidate`, `fact_sales_candidate` | 6.7 MB | Same generation; only read by the two views below |
| Views `vw_dashboard_exclusions_yearly_candidate`, `vw_dashboard_quality_rules_yearly_candidate` | — | Unreferenced; read only the tables above |
| `medshield_project/product_catalog 2026-10-09 02:47:18.py` | 12 KB | Dated copy, same size as `product_catalog.py` |
| Synthetic test releases `acc946d4…`, `ef462b5c…`, `16fbf691…` (16 tables) | <1 MB | My test releases, superseded by the seed; pointer history stays |

Total about 74 MB. Drop them as one set, so no view is left pointing at a missing table.

## Needs your decision

| Object | Size | Question |
|---|---|---|
| `mart_sales_area_yearly_candidate`, `mart_sales_product_yearly_candidate` and views `vw_dashboard_area_yearly_candidate`, `vw_dashboard_product_yearly_candidate` | 0.8 MB | Old generation, but 4 operator scripts still read these views (`audit-databricks-product-grain`, `extract-databricks-areas`, `prepare-catalog-publication`, `review-analytical-warehouse`). Retire the scripts too, or keep both |
| Workspace `DOH_datasources` and `PAGASA_datasources` folders | ~390 MB | 146 of 151 files are duplicates of the copies in volume `medshield_bronze.raw_files/external_restart`. One copy is enough; the volume is what Bronze recorded |
| DOH Excel files: daily-breakdown request (19.2 MB) and weekly reported cases 2021–2025 (3.6 MB) | 22.8 MB | Never loaded. Keep as source documents or remove |
| Volume `medshield_bronze.raw_files/sales/` (9 files) | — | Older upload copy of the sales CSVs; `sales_restart/` (27 files) is the archive of the pinned chain and stays |
| PAGASA stations outside your three regions | ~6 MB | 57 stations loaded nationwide; only 4 are proposed for your territories (Sangley Point, Daet, Ambulong, Tayabas), plus Alabat as an alternative |
| Databricks dashboard `MedShield Sales Analytics — Candidate` | — | A Databricks-side dashboard, separate from the Next.js app. Keep only if someone uses it |
| Synthetic test submissions in `medshield_intake.raw/submissions/` and their candidate rows | 6 MB | Test evidence; rows live in shared insert-only tables, so leaving them is simplest |
| Personal folders of four team members under `/Workspace/Users` | — | Not project content; leave to their owners |

## Limits

Name-based matching was corrected where it was wrong: all 19 DOH files and 57 PAGASA files turned out to be in use. A table only reached through code that builds names at runtime, or from a notebook outside the repository, could still be missed. A dropped managed table can normally be restored with `UNDROP` for 7 days; deleted volume files cannot.

## Executed — 7 November 2026 (approved by Adrian)

- Databricks dashboard checked first: it reads only kept `sales_restart_*` objects, so nothing was held back.
- Dropped 37 of 37 (2 views, then 35 tables), with no failures. `SHOW TABLES DROPPED` lists all 37 as recoverable with `UNDROP` for the retention window.
- Deleted `product_catalog 2026-10-09 02:47:18.py` after confirming it was byte-identical to `product_catalog.py`.
- Volume `raw_files/sales/`: deleted 7 copies (2018–2022, 2024, 2025) that were byte-identical to the current CSVs. Kept 2017 and 2023 because the download was interrupted, so identity was not proven. 2026 was not in that folder.
- All 39 gateway objects were readable before and after; no new breakage.
