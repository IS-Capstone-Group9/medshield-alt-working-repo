-- MedShield area data quality: proper-case area names — 29 November 2026 (decision 049)
-- Gold area labels stay as recorded (upper case; they are join keys). A new area_name column carries the proper,
-- human-readable name. GOVERNMENT, HOSPITAL and PHARMA are Quezon Province (decisions 021 and 047).
-- Run with outputs/area_quality_20261129/apply_area_names.ts (statements separated by ';;').
ALTER TABLE workspace.medshield_warehouse.reference_area_classification_v2 ADD COLUMNS (area_name STRING COMMENT 'Proper-case display name (decision 049)')
;;
UPDATE workspace.medshield_warehouse.reference_area_classification_v2 SET area_name = CASE area_label
  WHEN 'CAM SUR' THEN 'Camarines Sur' WHEN 'CAM NORTE' THEN 'Camarines Norte'
  WHEN 'LOWER CAVITE' THEN 'Lower Cavite (Cavite)' WHEN 'CAVITE' THEN 'Cavite' WHEN 'BATANGAS' THEN 'Batangas'
  WHEN 'QUEZON' THEN 'Quezon' WHEN 'LAGUNA' THEN 'Laguna' WHEN 'MARINDUQUE' THEN 'Marinduque' WHEN 'ALBAY' THEN 'Albay'
  WHEN 'MINDORO' THEN 'Mindoro (MIMAROPA)' WHEN 'BICOL' THEN 'Bicol (Region V)'
  WHEN 'EAST' THEN 'Eastern Quezon route' WHEN 'EASTERN' THEN 'Eastern Quezon route'
  WHEN 'GOVERNMENT' THEN 'Government accounts (Quezon)' WHEN 'HOSPITAL' THEN 'Hospital accounts (Quezon)'
  WHEN 'PHARMA' THEN 'Hospital pharmacy channel (Quezon)' WHEN 'ADMIN' THEN 'Office / house accounts'
  WHEN 'SUPPLIES' THEN 'Medical supplies and equipment line' WHEN 'SUPPLIES AND EQUIPMENT' THEN 'Medical supplies and equipment line'
  WHEN 'EQUIPMENT' THEN 'PPE and infection-control line'
  WHEN 'LOSSES' THEN 'Losses (internal adjustment)' WHEN 'PERSONAL' THEN 'Personal (internal adjustment)'
  ELSE INITCAP(LOWER(area_label)) END
;;
CREATE OR REPLACE VIEW workspace.medshield_warehouse.vw_itemized_area_classified_v2
  COMMENT 'Pinned corrected-category itemized Gold v2 (decision 065) with area classification v2 (decisions 021, 022, 047, 056) and proper-case area_name (decision 049).'
AS
SELECT f.source_record_id, f.data_source_year, f.date_delivered, YEAR(f.date_delivered) AS calendar_year,
  CAST(DATE_TRUNC('MONTH', f.date_delivered) AS DATE) AS month_start, f.dr_number, f.normalized_product, f.product_category,
  f.area AS area_label, c.standard_label, c.province, c.territory_id, c.region, c.buyer_type, c.geography_status,
  f.net_sales, f.gross_sales, f.discount_amount, f.acquisition_cost, f.gross_margin_amount,
  f.is_net_sales_technically_eligible, f.is_gross_margin_technically_eligible, c.area_name
FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_catalog_ece3e324e4fadfef_itemized_v2 VERSION AS OF 0 f
LEFT JOIN workspace.medshield_warehouse.reference_area_classification_v2 c ON c.area_label = f.area
