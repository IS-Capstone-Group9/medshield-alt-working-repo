# Warehouse refresh notebooks

Databricks notebooks that rebuild the analytical-warehouse references and checks on reviewed-category Gold v1
(decision 055). They replace the local runners in `outputs/area_*`, `outputs/catalog_standardization_20261119/load_warehouse.ts`
and `outputs/data_quality_20261129/run.ts`, which remain only for history.

| Order | Notebook | Builds | Fails when |
|---|---|---|---|
| 1 | `02_reference_area` | `reference_area_classification_v1/_v2`, `vw_itemized_area_classified_v2` (six area SQL files in order) | the view does not read Gold v1, rows or net sales differ from Gold v1, a Gold label is unclassified, or a name is all capitals |
| 2 | `03_reference_catalog` | `reference_generic_v2`, `vw_itemized_generic_v2` | duplicate labels, a Gold v1 label missing from the catalog, the view differs from Gold v1, or the view's category differs from the catalog |
| 3 | `04_product_marts` | `dim_product_v1` (one row per Gold v1 label with catalog attributes), `mart_business_category_monthly_v1` (month × business category × subcategory, routine / large-order split) | a dim row is missing or duplicated, or the mart differs from Gold v1 in any month |
| 4 | `05_dq_followups` | `dq_unpriced_receipts_v1`, `dq_uom_inconsistent_products_v1`, `dq_brand_lookup_v1` (decision 059) | unpriced lines differ from Gold v1's missing-net lines |
| 5 | `06_data_quality` | `data_quality_checks_v1` | a check turns to `warn` other than the accepted C01, C02 and C11 (decision 053) |

Inputs are uploaded as raw files to `/Workspace/medshield/03_warehouse_refresh/` (`sql/` and `data/`). The job runs
`01_classify_itemized_v2` (decision 065) before these five. Notebooks were renumbered in run order on 4 December 2026
(decision 073); the run history below uses the old names `07_`–`11_`.
Each notebook ends with a JSON receipt.

## Deploy and run

From `backend/`: `npx tsx ../scripts/ops/warehouse-deploy.ts` uploads the notebooks, SQL and catalog CSV,
runs the five tasks in order on serverless compute and writes a receipt (default `tmp/warehouse_deploy_receipt.json`).
Add `--upload` to upload without running.

First run: 30 November 2026, run 918408827550772, all three tasks passed. Results matched the previous local loads:
5,717 catalog rows (200 labels with apostrophes intact), 22 area labels, area and generic views on Gold v1 with 40,171
rows and ₱638,015,351.53, and data quality at 7 pass, 3 accepted warnings, 5 info.

Second run with `10_product_marts`: 5,693 product rows; mart equals Gold v1 in every month; business-category shares
match the dashboard (Medicines 59.40%, Hospital & surgical supplies 10.87%, Vaccines & biologics 10.79%).

Follow-up tables (run 945885360563462): 884 unpriced lines on 122 receipts, 112 of them (220 lines, ₱0.93M at cost)
possible unpriced deliveries; 215 products with unit-of-measure mixes (370 lines, ₱6.11M); 805 labels without a generic
(₱23.63M), 45 of which cover half the value.
