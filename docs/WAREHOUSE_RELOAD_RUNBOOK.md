# Warehouse reload runbook

For the IT team that refreshes the MedShield analytical warehouse after turnover. Frozen state: git tag
`defense-warehouse-20261129-verified` (the earlier `defense-warehouse-20261129` is the same warehouse before decision 052). Decisions referenced below are in [DECISIONS.md](DECISIONS.md).

The dashboard reads only through the gateway (`backend/`), and the gateway reads only from Databricks. Several
reference tables sit on top of the sales data and must be reloaded **in the order below**. If a step is skipped, the
affected dashboard panel shows "unavailable"; it never shows old or substitute numbers.

## Before you start

- Node 22 and Python 3.11 or later. Run `npm ci` in `backend/`.
- `backend/.env` holds the Databricks host, token and warehouse ID. Never commit it or put it in frontend code.
- Run every `npx tsx ...` command from `backend/`. Run every `python ...` command from the repository root.
- Each loader writes a receipt (`warehouse_receipt.json` or console output). Stop if a receipt says `"pass": false`.

## Order of steps

### 1. Load new sales into Gold

Follow [databricks_updated_2/README.md](../databricks_updated_2/README.md): sales files → Bronze → Silver → Gold.
`POST /api/sales/upload` deliberately refuses uploads (409); new data only enters through this pipeline.

**Re-pin the release (a code change).** The gateway is pinned to one Gold release. Update
`backend/src/itemizedPreviewBinding.ts` (`itemizedTable`, `datasetId`, `expectedNet` and the other checked values) to the
new release. Until then the gateway keeps serving the frozen release.

### 2. Area classification

Run these SQL files in this order (`databricks_updated_2/medshield_project/`):

| Order | File | What it does |
|---|---|---|
| 1 | `area_classification_20261118.sql` (run with `outputs/area_classification_20261118/run.ts`) | v1 table: province, region and buyer type per area label (decision 021) |
| 2 | `area_classification_v2_20261119.sql` (run with `run_v2.ts` in the same folder) | v2 table and view: business lines and route labels (decision 022) |
| 3 | `area_region_names_20261129.sql` | MIMAROPA written as Region IV-B (MIMAROPA) |
| 4 | `area_pharma_quezon_20261129.sql` | PHARMA is Quezon Province (decision 047) |
| 5 | `area_names_20261129.sql` | Proper-case `area_name` column (decision 049) |
| 6 | `area_region_confirmed_20261129.sql` | MINDORO = MIMAROPA, BICOL = Region V (decision 056) |

Steps 3–6 have runners in `outputs/area_quality_20261129/` (`apply_region_names.ts`, `apply_pharma_quezon.ts`,
`apply_area_names.ts`, `apply_region_confirmed.ts`).

**New area labels.** If the new sales contain an area label that is not in the table, the area panels fail on purpose
("Unclassified area labels"). Add the label to the CASE lists in steps 1, 2 and 5 with its province, region and proper name.

### 3. Product catalog

1. Add a row for every new product label to `outputs/catalog_standardization_20261119/catalog_standardized_v2.csv`
   (`reporting_category`, `generic_inn`, `atc_code`, `therapeutic_group`, `product_subcategory`, `business_category`,
   `business_subcategory`). Labels missing from the catalog are shown as "Not in catalog", never guessed.
2. Run `npx tsx ../outputs/catalog_standardization_20261119/load_warehouse.ts`. It rebuilds `reference_generic_v2` and
   `vw_itemized_generic_v2` and checks the view's rows and net sales against the live Gold release (no code edit needed).

The dashboard's Medical / Non-Medical filter reads this catalog (decision 050).

### 4. Ingredient segments

```
python -B -X utf8 outputs/ingredient_segments_20261120/run.py
npx tsx ../outputs/ingredient_segments_20261120/load_warehouse.ts
```

Its table must match live medicine sales; the receipt shows `table_w2_net` = `live_view_w2_net`. Its windows are fixed
(October 2022 – September 2026) and need a documented rules change to move forward.

### 5. Product planning (reduce, predict, forecast)

1. Refresh the monthly cells: `npx tsx ../outputs/forecast_second_chance_20261118/extract.ts`.
2. `python -B -X utf8 outputs/product_planning_20261129/run.py` (the latest month comes from the cells; windows move with it).
3. `npx tsx ../outputs/product_planning_20261129/load_warehouse.ts`.

### 6. Release manifest

The gateway compares several results against expected values stored in `release_manifest_v1` (Gold rows and net sales,
latest month, catalog category hash, watchlist replay counts; decision 054).

```
npx tsx ../outputs/release_manifest_20261129/build.ts                      # dry run: shows which values changed
npx tsx ../outputs/release_manifest_20261129/build.ts --approve "Your Name"  # writes the manifest
```

Read the dry-run differences first. A changed value means the data or catalog changed; approve only when that is
expected. Until the manifest matches, the watchlist panel shows "unavailable".

### 7. Data-quality checks

`npx tsx ../outputs/data_quality_20261129/run.ts` rebuilds `data_quality_checks_v1`. Read every `warn` row before
publishing; see [the check list](../outputs/data_quality_20261129/README.md).

### 8. Verify

```
npx tsx ../outputs/area_quality_20261129/smoke_readers.ts      # every dependent reader must print OK
node --import tsx --test tests/*.test.ts                        # gateway tests
```

Then sign in and open Overview, Sales Analysis, Products (Sales summary and Planning studies) and Sales by Area. Each
panel should show live data or an explicit "unavailable" message.

## What not to do

- Do not substitute local files, mock data or Supabase for any analytical number. Only audit logging may fall back
  locally.
- Do not edit the frozen Gold release in place; load a new release and re-pin it.
- Do not treat planning outputs (decision 048) as approvals. Catalog categories and the 23 brand identifications were
  verified by Adrian on the client side (decision 052); new labels you add need the same owner verification.
- Do not run `npm run build` in `frontend/` while `next dev` is running.
