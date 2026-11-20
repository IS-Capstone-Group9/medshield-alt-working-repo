# Prescriptive Unit & Trade-Price Cost Reference — 17 November 2026

## Scope and Reconciliation

This artifact reconciles the **65 A-class product families** prescribed in [outputs/o4_prescriptive_policy_20261113/prescription_2026_09.csv](../o4_prescriptive_policy_20261113/prescription_2026_09.csv) and the **top 100 positive-revenue products** in the `2025-10` to `2026-09` planning window against:
1. The pinned Gold itemized sales history (`2020-01` to `2026-09`, `39,286` net-sales-eligible itemized records totaling `₱638,015,351.53`, including `35,781` margin-eligible records with paired `CP` and `TP/UNIT` acquisition costs).
2. The 17 November 2026 catalog, price-list, and unit-validation evidence in [outputs/sales_catalog_review_20261117](../sales_catalog_review_20261117/README.md).

## Key Results

1. **Per-Family Acquisition Cost (`TP`) Coverage (`65 / 65` A-class families):**
   - Every one of the 65 A-class families has margin-eligible records with positive acquisition cost (`total_trade_price` / `acquisition_cost`), allowing `GET /api/sales/prescriptive-policy` and the **Stock estimates** tab (`#stockPolicy`) to report each family's actual historical **cost share** (`SUM(acquisition_cost) / SUM(net_sales)` over margin-eligible records), **safety stock at Trade Price (`safety_stock_cost_php`)**, and **order-up-to stock at Trade Price (`order_up_to_cost_php`)**.
2. **Tiered Unit & Pack Reference Coverage (`61 / 65` A-class families):**
   - **Tier 1 (`confirmed_scope`, 1 family):** `BUPIRIGHT` (`1 ampoule/box` confirmed in `HOSPITAL` scope, `₱620.00` modal `CP`).
   - **Tier 2a (`catalog_single_container`, 6 families):** `ZINACARE`, `CORSIN`, `ANTIZOAL`, `HAIXONE`, `OPREX`, `ZEFTACARE` (`Box of 1's` in the 2026 MedShield Price List, where container price equals box price).
   - **Tier 2b (`catalog_multi_container`, 7 families):** `EPIX`, `LAZICARE`, `HYTRIX`, `CORPILYN`, `PHYTOBAS`, `TAZACIN`, `RAXIDINE` (`Box of 10's` in the 2026 MedShield Price List).
   - **Tier 3 (`historical_modal_cp`, 47 families):** Repeated formula-verified selling price modes (`Qty × CP ≈ Gross` within `₱0.02`) from [unit_evidence_labels.csv](../sales_catalog_review_20261117/unit_evidence_labels.csv).
   - **Unresolved (`4` families):** `AMINOSTERIL`, `COVID 19 RAPID ANTIGEN TEST KIT`, `DEXTROSE`, `IV CANNULA` remain peso-value-only until packaging/invoice confirmation is supplied.
3. **Shortlist Scenario Reference (`100` products):**
   - Provides 12-month (`2025-10` to `2026-09`) `monthly_recorded_qty`, `median_tp_php`, `median_cp_php`, `assumed_units_per_pack`, and `assumed_pack_cost_php` for the `Recorded Qty & trade price (candidate)` preset (`#chipScenarioSource`) and seasonal surge-buffer bridge (`#surgePrepApplyScenario`).

## Governance & Guardrails

- All reference unit equivalents and scenario presets remain **candidate / derived assumptions** (`procurement_approved: false`).
- All 85 scenario input fields on **Build a scenario** (`#planningScenarioPanel`) remain blank on initial load; presets populate blank fields only when explicitly clicked by the user and keep `#planAcknowledged` unchecked until reviewed.

## Reproduction

Run from the repository root:
```bash
python -X utf8 outputs/prescriptive_unit_cost_reference_20261117/build_reference.py
```
