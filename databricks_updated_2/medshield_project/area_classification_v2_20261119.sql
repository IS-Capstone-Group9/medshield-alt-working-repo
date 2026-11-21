-- MedShield area classification v2 — 19 November 2026 (decision 022)
-- Adds the meanings of the business-line and route labels confirmed by Adrian on 19 Nov 2026 to v1 (decision 021).
-- v1 objects are unchanged. Run with outputs/area_classification_20261118/run_v2.ts (statements separated by ';;').

CREATE OR REPLACE TABLE workspace.medshield_warehouse.reference_area_classification_v2
  COMMENT 'Area classification v2 (decisions 021 and 022). v1 kept unchanged.'
AS SELECT * FROM workspace.medshield_warehouse.reference_area_classification_v1
;;
UPDATE workspace.medshield_warehouse.reference_area_classification_v2 SET
  standard_label = CASE area_label
    WHEN 'ADMIN' THEN 'Office / house accounts' WHEN 'EQUIPMENT' THEN 'PPE and infection control line'
    WHEN 'SUPPLIES' THEN 'Medical supplies and equipment line' WHEN 'SUPPLIES AND EQUIPMENT' THEN 'Medical supplies and equipment line'
    WHEN 'PHARMA' THEN 'Hospital pharmacy channel' WHEN 'EAST' THEN 'Eastern Quezon route' WHEN 'EASTERN' THEN 'Eastern Quezon route' END,
  buyer_type = CASE area_label
    WHEN 'ADMIN' THEN 'house_accounts' WHEN 'EQUIPMENT' THEN 'business_line_ppe' WHEN 'SUPPLIES' THEN 'business_line_supplies'
    WHEN 'SUPPLIES AND EQUIPMENT' THEN 'business_line_supplies' WHEN 'PHARMA' THEN 'hospital_pharmacy' ELSE 'private_accounts' END,
  province = CASE WHEN area_label IN ('EAST', 'EASTERN') THEN 'Quezon' ELSE NULL END,
  territory_id = CASE WHEN area_label IN ('EAST', 'EASTERN') THEN 'PH-PROVINCE-QUEZON' ELSE NULL END,
  region = CASE WHEN area_label IN ('EAST', 'EASTERN') THEN 'Region IV-A (CALABARZON)' ELSE NULL END,
  geography_status = CASE WHEN area_label IN ('EAST', 'EASTERN') THEN 'user_confirmed' ELSE 'meaning_confirmed_place_unstated' END,
  basis = CASE area_label
    WHEN 'ADMIN' THEN 'Confirmed by Adrian 2026-11-19: orders taken by the office (drugstores, clinics, walk-ins); 761 mostly branded retail medicines and vitamins; delivery place not stated'
    WHEN 'EQUIPMENT' THEN 'Confirmed by Adrian 2026-11-19: pandemic-era PPE and infection-control line (masks, alcohol, PPE sets, gowns, gloves), 2018-2023; place not stated'
    WHEN 'SUPPLIES' THEN 'Confirmed by Adrian 2026-11-19: medical supplies and equipment line (drains, tapes, tubes, Dopplers, repairs); place not stated'
    WHEN 'SUPPLIES AND EQUIPMENT' THEN 'Confirmed by Adrian 2026-11-19: 2018 name of the supplies and equipment line (diagnostics, monitors, cannulas); place not stated'
    WHEN 'PHARMA' THEN 'Confirmed by Adrian 2026-11-19: hospital pharmacy channel (injectable ampoules); place not stated'
    ELSE 'Confirmed by Adrian 2026-11-19: 2017 sales route in eastern Quezon (raw 2017 export also has EASTERN QUEZON entries)' END,
  decided_on = DATE'2026-11-19', decision = '022'
WHERE area_label IN ('ADMIN', 'EQUIPMENT', 'SUPPLIES', 'SUPPLIES AND EQUIPMENT', 'PHARMA', 'EAST', 'EASTERN')
;;
CREATE OR REPLACE VIEW workspace.medshield_warehouse.vw_itemized_area_classified_v2
  COMMENT 'Pinned itemized Gold v0 with area classification v2 (decisions 021 and 022).'
AS
SELECT f.source_record_id, f.data_source_year, f.date_delivered, YEAR(f.date_delivered) AS calendar_year,
  CAST(DATE_TRUNC('MONTH', f.date_delivered) AS DATE) AS month_start, f.dr_number, f.normalized_product, f.product_category,
  f.area AS area_label, c.standard_label, c.province, c.territory_id, c.region, c.buyer_type, c.geography_status,
  f.net_sales, f.gross_sales, f.discount_amount, f.acquisition_cost, f.gross_margin_amount,
  f.is_net_sales_technically_eligible, f.is_gross_margin_technically_eligible
FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0 f
LEFT JOIN workspace.medshield_warehouse.reference_area_classification_v2 c ON c.area_label = f.area
