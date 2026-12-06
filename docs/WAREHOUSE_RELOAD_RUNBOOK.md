# Warehouse reload runbook

For the IT team that refreshes the MedShield analytical warehouse after turnover. Frozen state: git tag
`defense-warehouse-20261129-verified` (the earlier `defense-warehouse-20261129` is the same warehouse before decision
052). Decisions referenced below are in [DECISIONS.md](DECISIONS.md).

The dashboard reads only through the gateway (`backend/`), and the gateway reads only from Databricks. The warehouse
layer sits on top of the sales data and is rebuilt **by one Databricks job, in order**. If a step fails, the job stops
and the affected dashboard panel shows "unavailable"; it never shows old or substitute numbers.

## Layers

| Layer | Objects | Changed by a refresh? |
|---|---|---|
| Bronze → Silver → Gold v0 | `medshield_original_*_20261026` schemas, `original_fd95b9e3abab028c8e41_*` | No. Frozen provenance for the frozen studies |
| Gold v1 (first reviewed categories) | `…_catalog_376bbbf1b147e4b2_classified`, `…_catalog_376bbbf1b147e4b2_itemized_v1` | No. Kept as the decision-055 release; no longer served |
| **Gold v2 (corrected categories, served)** | `…_catalog_ece3e324e4fadfef_classified` (Silver), `…_catalog_ece3e324e4fadfef_itemized_v2` (Gold), mapping `reference_catalog_mapping_ece3e324e4fadfef` | No. Created once (decision 065); the job only verifies them. Gateway setting `DATABRICKS_ITEMIZED_CLASSIFICATION=catalog_ece3e324e4fadfef` |
| Warehouse references and views | `reference_area_classification_v1/_v2`, `reference_generic_v2`, `vw_itemized_area_classified_v2`, `vw_itemized_generic_v2` | Yes, rebuilt on Gold v2 |
| Warehouse marts and checks | `dim_product_v1`, `mart_business_category_monthly_v1`, `data_quality_checks_v1` | Yes |

## The job: `medshield-warehouse-refresh`

Definition: [databricks_updated_2/jobs/medshield_warehouse_refresh.job.json](../databricks_updated_2/jobs/medshield_warehouse_refresh.job.json)
(job ID 1086024686425733 in the current workspace). Notebooks:
[03_warehouse_refresh/](../databricks_updated_2/medshield_project/03_warehouse_refresh/README.md), remote `/Workspace/medshield/03_warehouse_refresh/` (decision 073).

| Task | Notebook | Does | Stops when |
|---|---|---|---|
| 1 `classify_silver_v2` | `03_warehouse_refresh/01_classify_itemized_v2` (`layer=silver`) | Verifies classified Silver v2 against the frozen mapping | Silver v2 drifted or the mapping changed |
| 2 `classify_gold_v2` | same (`layer=gold`) | Verifies Gold v2: 40,171 rows, ₱638,015,351.53, corrected category mix, only `product_category` differs from v0 | Any of those differ |
| 3 `reference_area` | `03_warehouse_refresh/02_reference_area` | Runs the six area SQL files in order (decisions 021, 022, 047, 049, 056); the area view reads Gold v2 | A Gold label is unclassified, a name is all capitals, or the view differs from Gold v2 |
| 4 `reference_catalog` | `03_warehouse_refresh/03_reference_catalog` | Loads the reviewed catalog CSV into `reference_generic_v2`; rebuilds the generic view | Duplicate or missing labels, the view differs from Gold v2, or the catalog differs from the Gold v2 mapping |
| 5 `product_marts` | `03_warehouse_refresh/04_product_marts` | Builds `dim_product_v1`, `dim_equivalent_product_v1`, `mart_business_category_monthly_v1` and the medical-scope view | Totals differ from Gold v2 in any month |
| 6 `dq_followups` | `03_warehouse_refresh/05_dq_followups` | Builds the unpriced-receipt, unit-of-measure and brand-lookup tables (decision 059) | Unpriced lines differ from Gold v2 |
| 7 `data_quality` | `03_warehouse_refresh/06_data_quality` | Builds `data_quality_checks_v1` | A new warning appears beyond the accepted C01, C02, C11 (decision 053) |

Each notebook ends with a JSON receipt (Workflows → the run → task output).

## Refresh the frozen dataset (references, catalog or area changes)

1. Edit the input in the repository:
   - **Product labels:** `outputs/catalog_standardization_20261119/catalog_standardized_v2.csv` (`reporting_category`,
     `generic_inn`, `atc_code`, `therapeutic_group`, `product_subcategory`, `business_category`, `business_subcategory`).
     Labels missing from the catalog are shown as "Not in catalog", never guessed. New labels need owner verification
     (decision 052).
   - **Area labels:** add a new label to the CASE lists in `area_classification_20261118.sql`,
     `area_classification_v2_20261119.sql` and `area_names_20261129.sql` with its province, region and proper name.
2. From `backend/`, upload the notebooks and inputs: `npx tsx ../scripts/ops/warehouse-deploy.ts --upload`.
3. Run the job: Databricks → Workflows → `medshield-warehouse-refresh` → Run now, or
   `npx tsx ../scripts/ops/warehouse-create-job.ts` (updates the job definition and runs it).
4. Read the `data_quality` task output. Every `warn` needs a reason before publishing; see
   [the check list](../outputs/data_quality_20261129/README.md).

A catalog **category** change also changes what Gold should contain. Gold releases are create-only, so a category change
needs a new classification release: freeze a new mapping table, copy `original_source_20261130/classify_itemized_20261130.py`
with the new mapping hash and control totals, run it, publish the warehouse copy (`publish_classification_v2.sql` pattern)
and register the release in `backend/src/itemizedPreviewBinding.ts` (decision 065).

## Load a new dataset (new months of sales — post-turnover `warehouse_head` mode)

1. Run the clean-clone preflight check from `backend/`: `npx tsx ../scripts/ops/turnover-preflight.ts`.
2. Upload the new monthly CSV (e.g., October–November 2026) through **Data Sources** (`POST /api/sales/ingestions`,
   which triggers `medshield-upload-pipeline` Bronze → Silver → Gold). `POST /api/sales/upload` deliberately refuses
   uploads (`409`).
3. Promote the reviewed candidate via `medshield-promote-release` (`mode=plan`, then `mode=apply` with the exact
   `approved_plan_sha256`). This atomically writes `release_<release_id>_fact_sales_line` and advances
   `workspace.medshield_warehouse.release_pointer`.
4. To serve newly promoted releases automatically **without editing source code pins**, set
   `DATABRICKS_ITEMIZED_SOURCE=warehouse_head` in `backend/.env` and restart the gateway. In this mode:
   - The gateway resolves the unique head of `workspace.medshield_warehouse.release_pointer`, verifies exact row count
     and `net_sales` parity against `release_<release_id>_fact_sales_line` (failing closed on any mismatch), and serves
     the new months across Overview, Sales Analysis, Sales Records, Monthly Estimates, Quarterly Range, and Receipt Forecast.
   - Registered historical backtests (`2024Q1–2026Q3` and `2024-01–2026-09`) continue to verify on their registered
     window. A partial quarter's actuals may update the monthly estimate while the pre-quarter peso range keeps its original input months.
   - Compose forwards `DATABRICKS_ITEMIZED_CLASSIFICATION` for the frozen Gold or pinned warehouse modes. In dynamic mode the promoted fact and its release pointer identify the serving source. The gateway reads the promoted fact at Delta version 0.
   - Leave `DATABRICKS_ITEMIZED_SOURCE=gold` (or `warehouse`) whenever you need the frozen September 2026 defense baseline.
5. Run `python -X utf8 scripts/score_frozen_forecasts.py` once October–December 2026 actuals are exported to score the
   29 frozen defense-cutoff targets prospectively.

## After the job: hand-over to the gateway team

These tables are built by local scripts that use gateway code, so they are outside the warehouse job:

| Step | Command (from `backend/` unless noted) | Check |
|---|---|---|
| Ingredient segments | `python -B -X utf8 outputs/ingredient_segments_20261120/run.py` (repo root), then `npx tsx ../outputs/ingredient_segments_20261120/load_warehouse.ts` | Receipt `table_w2_net` = `live_view_w2_net`; windows are pre-registered (October 2022 – September 2026) |
| Product planning | `npx tsx ../outputs/forecast_second_chance_20261118/extract.ts`, `python -B -X utf8 outputs/product_planning_20261129/run.py` (repo root), `npx tsx ../outputs/product_planning_20261129/load_warehouse.ts` | Receipt `pass: true` |
| Release manifest (decision 054) | `npx tsx ../outputs/release_manifest_20261129/build.ts` (dry run), then `--approve "Your Name"` | Approve only expected differences |
| Gateway release pin | Use `DATABRICKS_ITEMIZED_SOURCE=warehouse_head` (automatic) or update `backend/src/itemizedPreviewBinding.ts` (frozen pin) | Deliberate, reviewed change |
| Verify | `npx tsx ../scripts/ops/smoke-readers.ts` and the gateway tests | Every reader prints OK (exits 0) |

## What not to do

- Do not substitute local files, mock data or Supabase for any analytical number. Only audit logging may fall back
  locally.
- Do not edit Gold v0 or Gold v1 in place; create a new release and re-pin it.
- Do not run the old local loaders (`outputs/area_*` runners, `outputs/catalog_standardization_20261119/load_warehouse.ts`,
  `outputs/data_quality_20261129/run.ts`); the job replaces them.
- Do not lower the retention on `reference_generic_v2`: the Gold v1 notebook reads its Delta version 272. Gold v2 reads its own frozen mapping table instead.
- Do not treat planning outputs (decision 048) as approvals.
- Do not run `npm run build` in `frontend/` while `next dev` is running.
