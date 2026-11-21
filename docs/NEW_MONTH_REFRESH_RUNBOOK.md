# New-month refresh runbook and analytical lineage

Last reviewed 21 November 2026. Applies to the analytical outputs added 17–21 November 2026 (area classification v2,
catalog v2 and units, ingredient segments, decompositions, quarterly range, early warning, external sources). Older
research candidates keep their own pinned evidence and are not rebuilt by this runbook.

## Why a refresh is needed

Every output below reads the **pinned itemized Gold release** (`original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0`,
sales through September 2026). When a new month is published as a new Gold release, outputs that store derived tables or
payloads keep describing the old release. They do not show wrong numbers: each gateway route checks its stored totals
against Gold and returns an explicit unavailable state when they no longer match (no substitute values). The steps below
rebuild them so they reconcile again.

## Lineage: from dashboard card to source

| Dashboard card (page) | Gateway route | Warehouse objects read | Built by | On a new Gold release |
|---|---|---|---|---|
| Next quarter's sales: a planning range (Forecast) | `GET /api/sales/quarterly-range` | Pinned itemized Gold fact (through the release reader) | Computed live in `backend/src/quarterlyRange.ts` | Recomputes after the release pin moves; fails closed if the registered backtest (8/11, 32.0% / 35.8%) no longer reproduces |
| Where sales are delivered (Area) | `GET /api/sales/area-classification` | `vw_itemized_area_classified_v2`, `reference_area_classification_v2`, Gold | SQL `databricks_updated_2/medshield_project/area_classification_v2_20261119.sql` (via `outputs/area_classification_20261118/run_v2.ts`); estimated-province columns by `outputs/business_line_location_20261120/load_warehouse.ts` | View follows Gold automatically once repointed; new area labels make the route fail closed until classified |
| Demand by active ingredient (Products) | `GET /api/sales/active-ingredients` | `vw_itemized_generic_v2`, Gold | Catalog chain (step 2) | New product labels appear as "no generic" until the catalog is rebuilt; totals still reconcile |
| How to plan each active ingredient (Products) | `GET /api/sales/ingredient-segments` | `reference_ingredient_segment_v1`, `_checks_v1`, `vw_itemized_generic_v2` | `outputs/ingredient_segments_20261120/` (pre-registered study; rules SHA `769d5506…`) | Fails closed (W2 total no longer matches). Re-running is a new period's segmentation (decision 024) |
| Why margin and sales changed (Sales diagnostics) | `GET /api/sales/decomposition` | `reference_decomposition_v1` (payload SHA bound in code), Gold, `reference_area_classification_v2` | `outputs/decomposition_20261120/` (`extract.ts` → `decompose.py` → `load_warehouse.ts`) | Fails closed (hash or totals). Rebuild in step 4 and update the bound hash |
| Rain and disease early warning (Area) | `GET /api/external/early-warning` | Silver DOH and NASA POWER monthly candidates, `ext_enso_oni_monthly` | `outputs/external_sources_20261118/` (downloads, `scripts/build.py`, `scripts/load_warehouse.ts`) | Independent of sales; refresh when new DOH/weather months are loaded (step 5) |
| Units, price per piece, standard products (workbook, warehouse) | — (warehouse and workbook) | `reference_generic_v2.standard_product_label`, `unit_status` | Catalog chain (step 2); decisions 023 and 025 | Rebuild in step 2 |

Studies whose results are frozen evidence (forecast tournaments, history window, untested models, PhilGEPS tests, unit
strength check thresholds) are **not** re-run on refresh; a new month is new data for a new pre-registered test.

## Refresh steps

Run from the repo root unless noted. Use the system Python (`C:\Python313\python.exe`, which has pandas and openpyxl); the
`.venv-predictive` environment is only for the forecasting studies. Never run `npm run build` while `next dev` is running.

1. **New Gold release.** Ingest the month through the Databricks upload pipeline (`databricks_updated_2/README.md`,
   `POST /api/sales/upload` returns 409 by design). Record the new release identity; repoint the views in steps 2–4 if the
   release table or version changes.
2. **Catalog v2 and units** (`outputs/catalog_standardization_20261119/`):
   ```
   python outputs/catalog_standardization_20261119/standardize.py
   python outputs/catalog_standardization_20261119/finalize_catalog.py names
   python outputs/catalog_standardization_20261119/billed_unit_v2.py
   python outputs/catalog_standardization_20261119/product_unit_breakdown.py
   python outputs/catalog_standardization_20261119/unit_strength_check.py
   python outputs/catalog_standardization_20261119/finalize_catalog.py units
   cd backend && npx tsx ../outputs/catalog_standardization_20261119/load_warehouse.ts
   ```
   The loader receipt must pass (one row per label, view rows equal Gold rows, eligible net equals Gold, apostrophe labels
   intact). Verified 21 November 2026: re-running the chain reproduces the committed files exactly. New labels without a
   generic stay "no generic" until reviewed; new research belongs in `research_top200.py`.
3. **Area classification.** If new area labels appear, add them to a new classification version (do not edit v2 in place),
   then rerun `outputs/area_classification_20261118/run_v2.ts` (or its successor). The area route fails closed on any
   unclassified label.
4. **Decompositions.** `cd backend && npx tsx ../outputs/decomposition_20261120/extract.ts`, then
   `python outputs/decomposition_20261120/decompose.py` and `npx tsx ../outputs/decomposition_20261120/load_warehouse.ts`.
   Put the new payload SHA from the loader output into `DECOMPOSITION_BINDING` in `backend/src/decompositionInsights.ts`
   and run `node --import tsx --test tests/decompositionInsights.test.ts`.
5. **External sources** (when new months exist): rerun `outputs/external_sources_20261118/scripts/build.py` and
   `scripts/load_warehouse.ts` there. Disease and weather stay planning context (decision 017).
6. **Ingredient segments** are a pre-registered period study (decision 024). Refreshing them is a new segmentation for the
   next window, registered before it runs.
7. **Check.** Backend: `node --import tsx --test tests/*.test.ts`. Live: `npx playwright test e2e/quarterly-range-live.spec.ts`
   with the E2E credentials in the environment. Open Forecast, Sales diagnostics, Products and Area; every card should show
   live data or an explicit unavailable state.
8. **Record** the refresh in `docs/CURRENT_STATE.md` (release, receipts, test counts).

## Databricks workspace copy

The scripts and SQL behind these outputs are mirrored to `/Workspace/medshield/medshield_project/analytics_20261121/` for
review in the workspace; the repository remains the source of truth.
