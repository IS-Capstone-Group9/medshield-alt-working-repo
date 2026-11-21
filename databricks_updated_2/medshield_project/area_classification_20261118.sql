-- MedShield area standardization and classification — 18 November 2026 (decision 021)
-- Creates, in workspace.medshield_warehouse:
--   reference_area_classification_v1      one row per recorded area label (22 itemized labels, 2017-2026)
--   vw_itemized_area_classified_v1        pinned itemized Gold v0 rows with standard label, province, region and buyer type
-- Changes no existing object, pin or release. Statements are separated by lines of ';;'
-- (run with outputs/area_classification_20261118/run.ts).
-- Basis: Gold area labels already standardize the raw spellings (verified against original Bronze raw lines on
-- 18 Nov 2026: capitalisation was the only variation). GOVERNMENT and HOSPITAL are Quezon Province for all years
-- (client confirmation to Adrian, 18 Nov 2026; supported by the client list: Quezon district hospitals, IPHO, LGU
-- Pagbilao, and Lucena/Candelaria hospitals). Labels without a stated place stay unresolved; nothing is guessed.

CREATE OR REPLACE TABLE workspace.medshield_warehouse.reference_area_classification_v1 (
  area_label STRING NOT NULL COMMENT 'Area label as stored in pinned itemized Gold (upper case)',
  standard_label STRING NOT NULL COMMENT 'Display label',
  province STRING COMMENT 'Philippine province, or NULL when unresolved',
  territory_id STRING COMMENT 'PH-PROVINCE-<NAME>, matching warehouse territory signals; NULL when unresolved',
  region STRING COMMENT 'Administrative region, or NULL when unresolved',
  buyer_type STRING NOT NULL COMMENT 'government | hospital | private_accounts | business_line | internal_adjustment | unresolved',
  geography_status STRING NOT NULL COMMENT 'client_confirmed | label_name | region_only | unresolved',
  basis STRING NOT NULL,
  decided_on DATE NOT NULL,
  decision STRING NOT NULL
) COMMENT 'Area standardization and classification v1 (decision 021). Candidate reference; client-confirmed rows are marked.'
;;
INSERT INTO workspace.medshield_warehouse.reference_area_classification_v1 VALUES
  ('GOVERNMENT', 'Government', 'Quezon', 'PH-PROVINCE-QUEZON', 'Region IV-A (CALABARZON)', 'government', 'client_confirmed', 'Client confirmation 2026-11-18 (all years); client list: Quezon district and municipal hospitals, IPHO, LGU Pagbilao', DATE'2026-11-18', '021'),
  ('HOSPITAL', 'Hospital', 'Quezon', 'PH-PROVINCE-QUEZON', 'Region IV-A (CALABARZON)', 'hospital', 'client_confirmed', 'Client confirmation 2026-11-18 (all years); client list: Lucena MMG, Peter Paul (Candelaria), Quezon Medical Center, Unihealth Quezon, Lucena United Doctors', DATE'2026-11-18', '021'),
  ('QUEZON', 'Quezon', 'Quezon', 'PH-PROVINCE-QUEZON', 'Region IV-A (CALABARZON)', 'private_accounts', 'label_name', 'Label is the province; client list A/R - Quezon accounts', DATE'2026-11-18', '021'),
  ('BATANGAS', 'Batangas', 'Batangas', 'PH-PROVINCE-BATANGAS', 'Region IV-A (CALABARZON)', 'private_accounts', 'label_name', 'Label is the province', DATE'2026-11-18', '021'),
  ('LAGUNA', 'Laguna', 'Laguna', 'PH-PROVINCE-LAGUNA', 'Region IV-A (CALABARZON)', 'private_accounts', 'label_name', 'Label is the province', DATE'2026-11-18', '021'),
  ('CAVITE', 'Cavite', 'Cavite', 'PH-PROVINCE-CAVITE', 'Region IV-A (CALABARZON)', 'private_accounts', 'label_name', 'Label is the province', DATE'2026-11-18', '021'),
  ('LOWER CAVITE', 'Lower Cavite', 'Cavite', 'PH-PROVINCE-CAVITE', 'Region IV-A (CALABARZON)', 'private_accounts', 'label_name', 'Part of Cavite province', DATE'2026-11-18', '021'),
  ('CAM NORTE', 'Camarines Norte', 'Camarines Norte', 'PH-PROVINCE-CAMARINES-NORTE', 'Region V (Bicol)', 'private_accounts', 'label_name', 'Label is the province', DATE'2026-11-18', '021'),
  ('CAM SUR', 'Camarines Sur', 'Camarines Sur', 'PH-PROVINCE-CAMARINES-SUR', 'Region V (Bicol)', 'private_accounts', 'label_name', 'Label is the province', DATE'2026-11-18', '021'),
  ('ALBAY', 'Albay', 'Albay', 'PH-PROVINCE-ALBAY', 'Region V (Bicol)', 'private_accounts', 'label_name', 'Label is the province', DATE'2026-11-18', '021'),
  ('MARINDUQUE', 'Marinduque', 'Marinduque', 'PH-PROVINCE-MARINDUQUE', 'MIMAROPA', 'private_accounts', 'label_name', 'Label is the province; includes the Provincial Government of Marinduque account', DATE'2026-11-18', '021'),
  ('MINDORO', 'Mindoro', NULL, NULL, 'MIMAROPA', 'private_accounts', 'region_only', 'Oriental or Occidental Mindoro not stated', DATE'2026-11-18', '021'),
  ('BICOL', 'Bicol', NULL, NULL, 'Region V (Bicol)', 'private_accounts', 'region_only', 'Region only (2019)', DATE'2026-11-18', '021'),
  ('EAST', 'East', NULL, NULL, NULL, 'unresolved', 'unresolved', 'Meaning not stated (2017 only); ask client', DATE'2026-11-18', '021'),
  ('EASTERN', 'Eastern', NULL, NULL, NULL, 'unresolved', 'unresolved', 'Meaning not stated (2017 only); ask client', DATE'2026-11-18', '021'),
  ('ADMIN', 'Admin', NULL, NULL, NULL, 'business_line', 'unresolved', 'Account or business line, place not stated; ask client', DATE'2026-11-18', '021'),
  ('EQUIPMENT', 'Equipment', NULL, NULL, NULL, 'business_line', 'unresolved', 'Business line, place not stated; ask client', DATE'2026-11-18', '021'),
  ('SUPPLIES', 'Supplies', NULL, NULL, NULL, 'business_line', 'unresolved', 'Business line, place not stated; ask client', DATE'2026-11-18', '021'),
  ('SUPPLIES AND EQUIPMENT', 'Supplies and equipment', NULL, NULL, NULL, 'business_line', 'unresolved', 'Business line, place not stated (2018); ask client', DATE'2026-11-18', '021'),
  ('PHARMA', 'Pharma', NULL, NULL, NULL, 'business_line', 'unresolved', 'Business line, place not stated; ask client', DATE'2026-11-18', '021'),
  ('LOSSES', 'Losses', NULL, NULL, NULL, 'internal_adjustment', 'unresolved', 'Internal adjustment; whether it is a sale is not confirmed', DATE'2026-11-18', '021'),
  ('PERSONAL', 'Personal', NULL, NULL, NULL, 'internal_adjustment', 'unresolved', 'Internal or staff purchase; whether it is a sale is not confirmed', DATE'2026-11-18', '021')
;;
CREATE OR REPLACE VIEW workspace.medshield_warehouse.vw_itemized_area_classified_v1
  COMMENT 'Pinned itemized Gold v0 with area standardization and classification v1 (decision 021). Every row keeps its label; unmapped labels fail the run check.'
AS
SELECT f.source_record_id, f.data_source_year, f.date_delivered, YEAR(f.date_delivered) AS calendar_year,
  CAST(DATE_TRUNC('MONTH', f.date_delivered) AS DATE) AS month_start, f.dr_number, f.normalized_product, f.product_category,
  f.area AS area_label, c.standard_label, c.province, c.territory_id, c.region, c.buyer_type, c.geography_status,
  f.net_sales, f.gross_sales, f.discount_amount, f.acquisition_cost, f.gross_margin_amount,
  f.is_net_sales_technically_eligible, f.is_gross_margin_technically_eligible
FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0 f
LEFT JOIN workspace.medshield_warehouse.reference_area_classification_v1 c ON c.area_label = f.area
