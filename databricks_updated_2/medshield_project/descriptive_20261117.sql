-- MedShield descriptive candidate objects — 17 November 2026
-- Schema: workspace.medshield_descriptive_20261117 (isolated; candidate; not business-approved).
-- Reads only: pinned original itemized Gold VERSION AS OF 0, original Bronze raw lines, the hash-pinned family and
-- therapeutic-category mapping tables, and Silver DOH monthly. Changes no existing object, pin or release.
-- Run in order with outputs/descriptive_databricks_20261117/run.ts (statements separated by lines of ';;').
-- Contracts are excluded (itemized scope); eligibility follows the gateway (is_net_sales_technically_eligible).

CREATE SCHEMA IF NOT EXISTS workspace.medshield_descriptive_20261117
  COMMENT 'Descriptive candidate objects 2026-11-17 from pinned original itemized Gold v0. Not business-approved.'
;;
CREATE OR REPLACE FUNCTION workspace.medshield_descriptive_20261117.inflate_b64(s STRING) RETURNS STRING
  LANGUAGE PYTHON DETERMINISTIC COMMENT 'Decode original Bronze payload_b64 (zlib + base64) to JSON text.'
AS $$
import base64, zlib
return None if s is None else zlib.decompress(base64.b64decode(s)).decode('utf-8')
$$
;;
-- Base: the same eligible itemized population the gateway reads, plus brand family and therapeutic category.
CREATE OR REPLACE VIEW workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0 AS
WITH fam AS (
  SELECT f.key AS normalized_product, f.value AS family
  FROM workspace.medshield_warehouse.reference_product_family_8b96ff67b9134688_candidate t
  LATERAL VIEW EXPLODE(FROM_JSON(GET_JSON_OBJECT(t.payload_json, '$.families'), 'map<string,string>')) f AS key, value
), cat AS (
  SELECT c.key AS family, c.value AS therapeutic_category
  FROM workspace.medshield_warehouse.reference_therapeutic_category_410dd95259ffd612_candidate t
  LATERAL VIEW EXPLODE(FROM_JSON(GET_JSON_OBJECT(t.payload_json, '$.categories'), 'map<string,string>')) c AS key, value
)
SELECT f.source_record_id, f.source_workbook, f.source_row_number, f.data_source_year, f.date_delivered,
  YEAR(f.date_delivered) AS calendar_year, CAST(DATE_TRUNC('MONTH', f.date_delivered) AS DATE) AS month_start,
  f.dr_number, COALESCE(NULLIF(UPPER(TRIM(f.area)), ''), 'UNLABELLED') AS area, f.normalized_product, f.product_key,
  COALESCE(NULLIF(f.product_category, ''), 'unclassified') AS product_category, f.category_status,
  fam.family, COALESCE(cat.therapeutic_category, 'NOT_CLASSIFIED') AS therapeutic_category,
  f.gross_sales, f.discount_amount, f.net_sales,
  CASE WHEN f.is_gross_margin_technically_eligible AND f.gross_margin_amount IS NOT NULL THEN f.net_sales END AS margin_net_sales,
  CASE WHEN f.is_gross_margin_technically_eligible AND f.gross_margin_amount IS NOT NULL THEN f.gross_margin_amount END AS gross_margin_amount
FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_itemized_candidates VERSION AS OF 0 f
LEFT JOIN fam ON fam.normalized_product = f.normalized_product
LEFT JOIN cat ON cat.family = fam.family
WHERE f.is_net_sales_technically_eligible
;;
-- 1. Prescriber (DOCTOR) field audit. Only the 2026 workbook has the column; the first run (17 Nov 2026) found it
--    blank on all but 14 of 3,338 eligible lines, so no prescriber analysis is possible. This view stores counts only,
--    never names. A value equal to a sold product label signals a column-shifted source row.
DROP VIEW IF EXISTS workspace.medshield_descriptive_20261117.vw_prescriber_summary_candidate
;;
DROP TABLE IF EXISTS workspace.medshield_descriptive_20261117.prescriber_line_candidate
;;
CREATE OR REPLACE VIEW workspace.medshield_descriptive_20261117.vw_prescriber_field_audit_candidate
  COMMENT 'Counts only: DOCTOR field coverage on eligible 2026-workbook lines. No names are exposed.'
AS
WITH raw AS (
  SELECT GET_JSON_OBJECT(j, '$.source_record_id') AS source_record_id, GET_JSON_OBJECT(j, '$.source_workbook') AS source_workbook,
    CAST(GET_JSON_OBJECT(j, '$.source_row_number') AS BIGINT) AS source_row_number, GET_JSON_OBJECT(j, '$.raw_csv_line') AS raw_csv_line
  FROM (SELECT workspace.medshield_descriptive_20261117.inflate_b64(payload_b64) AS j
        FROM workspace.medshield_original_bronze_20261026.original_fd95b9e3abab028c8e41_raw_lines)
  WHERE GET_JSON_OBJECT(j, '$.source_workbook') = 'medshield_data_2026.csv'
), parsed AS (
  SELECT *, FROM_CSV(raw_csv_line, 'mo STRING, d STRING, area STRING, dr STRING, delivered STRING, doctor STRING, product STRING') AS c FROM raw
)
, labels AS (SELECT DISTINCT UPPER(TRIM(normalized_product)) AS label FROM workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0)
SELECT COUNT(*) AS eligible_lines, SUM(e.net_sales) AS eligible_net_sales,
  SUM(CASE WHEN NULLIF(TRIM(p.c.doctor), '') IS NULL THEN 1 ELSE 0 END) AS blank_lines,
  SUM(CASE WHEN NULLIF(TRIM(p.c.doctor), '') IS NOT NULL AND l.label IS NULL THEN 1 ELSE 0 END) AS name_like_lines,
  SUM(CASE WHEN l.label IS NOT NULL THEN 1 ELSE 0 END) AS product_label_lines,
  COUNT(DISTINCT CASE WHEN l.label IS NULL THEN NULLIF(UPPER(TRIM(p.c.doctor)), '') END) AS distinct_name_like_values,
  100 * SUM(CASE WHEN NULLIF(TRIM(p.c.doctor), '') IS NOT NULL AND l.label IS NULL THEN e.net_sales ELSE 0 END) / NULLIF(SUM(e.net_sales), 0) AS name_like_net_share_pct,
  'insufficient_for_prescriber_analysis' AS conclusion
FROM parsed p
JOIN workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0 e ON e.source_record_id = p.source_record_id
LEFT JOIN labels l ON l.label = UPPER(TRIM(p.c.doctor))
;;
-- 2. Full product margin table: every source label, every year.
CREATE OR REPLACE VIEW workspace.medshield_descriptive_20261117.vw_product_margin_yearly_candidate AS
SELECT calendar_year, normalized_product, MAX(family) AS family, MAX(product_category) AS product_category,
  MAX(therapeutic_category) AS therapeutic_category, COUNT(*) AS lines, COUNT(DISTINCT dr_number) AS documents,
  COUNT(DISTINCT area) AS areas, SUM(net_sales) AS net_sales, SUM(margin_net_sales) AS margin_net_sales,
  SUM(gross_margin_amount) AS gross_margin, 100 * SUM(gross_margin_amount) / NULLIF(SUM(margin_net_sales), 0) AS margin_pct,
  100 * SUM(margin_net_sales) / NULLIF(SUM(net_sales), 0) AS margin_coverage_pct,
  RANK() OVER (PARTITION BY calendar_year ORDER BY SUM(net_sales) DESC) AS sales_rank_in_year
FROM workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0
GROUP BY calendar_year, normalized_product
;;
-- 3. Products by area: every area × product × year with share and rank inside the area-year.
CREATE OR REPLACE VIEW workspace.medshield_descriptive_20261117.vw_area_product_yearly_candidate AS
SELECT calendar_year, area, normalized_product, MAX(therapeutic_category) AS therapeutic_category,
  COUNT(*) AS lines, SUM(net_sales) AS net_sales,
  100 * SUM(gross_margin_amount) / NULLIF(SUM(margin_net_sales), 0) AS margin_pct,
  100 * SUM(net_sales) / NULLIF(SUM(SUM(net_sales)) OVER (PARTITION BY calendar_year, area), 0) AS share_of_area_pct,
  RANK() OVER (PARTITION BY calendar_year, area ORDER BY SUM(net_sales) DESC) AS rank_in_area
FROM workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0
GROUP BY calendar_year, area, normalized_product
;;
-- 4. Disease vs sales, side by side (description only; decision 017; earlier tests found no supported link).
--    DOH cases summed over CALABARZON, MIMAROPA and Bicol; company sales of the exposed therapeutic categories
--    (surge_preparedness_20261117 mapping). Months without sales records stay NULL, never zero.
CREATE OR REPLACE VIEW workspace.medshield_descriptive_20261117.vw_disease_sales_monthly_candidate AS
WITH exposure AS (
  SELECT * FROM VALUES
    ('Dengue','ANALGESIC_ANTIPYRETIC'), ('Dengue','CRITICAL_CARE'), ('Chikungunya','ANALGESIC_ANTIPYRETIC'),
    ('ILI','RESPIRATORY'), ('ILI','ANTIBACTERIAL'), ('SARI','RESPIRATORY'), ('SARI','ANTIBACTERIAL'), ('SARI','CRITICAL_CARE'),
    ('Typhoid','ANTIBACTERIAL'), ('Leptospirosis','ANTIBACTERIAL'), ('Diarrhoeal','ANTIPROTOZOAL'), ('Diarrhoeal','ANTIBACTERIAL')
  AS t(disease_group, therapeutic_category)
), doh AS (
  SELECT CAST(date AS DATE) AS month_start,
    CASE disease_name WHEN 'Dengue' THEN 'Dengue' WHEN 'Chikungunya' THEN 'Chikungunya' WHEN 'Influenza-like Illness' THEN 'ILI'
      WHEN 'Severe Acute Respiratory Infection' THEN 'SARI' WHEN 'Typhoid Fever' THEN 'Typhoid' WHEN 'Leptospirosis' THEN 'Leptospirosis'
      WHEN 'Acute Bloody Diarrhea' THEN 'Diarrhoeal' WHEN 'Rotavirus' THEN 'Diarrhoeal' WHEN 'Cholera' THEN 'Diarrhoeal' END AS disease_group,
    SUM(case_count) AS territory_cases
  FROM workspace.medshield_silver.external_restart_doh_monthly_candidate
  WHERE region IN ('REGION IV-A (CALABARZON)', 'MIMAROPA REGION', 'REGION IV-B (MIMAROPA)', 'REGION V (BICOL REGION)')
  GROUP BY 1, 2
), sales_months AS (SELECT DISTINCT month_start FROM workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0),
sales AS (
  SELECT month_start, therapeutic_category, SUM(net_sales) AS net_sales, COUNT(*) AS lines
  FROM workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0 GROUP BY 1, 2
)
SELECT d.month_start, d.disease_group, d.territory_cases, x.therapeutic_category,
  (sm.month_start IS NOT NULL) AS sales_month_recorded,
  CASE WHEN sm.month_start IS NULL THEN NULL ELSE COALESCE(s.net_sales, 0) END AS category_net_sales,
  CASE WHEN sm.month_start IS NULL THEN NULL ELSE COALESCE(s.lines, 0) END AS category_lines,
  'observed_side_by_side_not_causal' AS interpretation
FROM doh d
JOIN exposure x ON x.disease_group = d.disease_group
LEFT JOIN sales_months sm ON sm.month_start = d.month_start
LEFT JOIN sales s ON s.month_start = d.month_start AND s.therapeutic_category = x.therapeutic_category
WHERE d.disease_group IS NOT NULL
;;
-- 5. Sales catalog review 2017–2026: one row per source product label for client verification.
CREATE OR REPLACE VIEW workspace.medshield_descriptive_20261117.vw_product_catalog_review_candidate AS
WITH ar AS (
  SELECT normalized_product, area, ROW_NUMBER() OVER (PARTITION BY normalized_product ORDER BY SUM(net_sales) DESC) AS rk
  FROM workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0 GROUP BY 1, 2
)
SELECT e.normalized_product, MAX(e.product_key) AS product_key, MAX(e.family) AS family, MAX(e.product_category) AS product_category,
  MAX(e.category_status) AS category_status, MAX(e.therapeutic_category) AS therapeutic_category,
  MIN(e.date_delivered) AS first_sold, MAX(e.date_delivered) AS last_sold, COUNT(DISTINCT e.calendar_year) AS years_active,
  CONCAT_WS(',', SORT_ARRAY(COLLECT_SET(CAST(e.calendar_year AS STRING)))) AS years_list,
  COUNT(*) AS lines, COUNT(DISTINCT e.dr_number) AS documents, COUNT(DISTINCT e.area) AS areas,
  MAX(CASE WHEN ar.rk = 1 THEN ar.area END) AS main_area,
  SUM(e.net_sales) AS net_sales_2017_2026, 100 * SUM(e.gross_margin_amount) / NULLIF(SUM(e.margin_net_sales), 0) AS margin_pct,
  SUM(CASE WHEN e.calendar_year = 2017 THEN e.net_sales END) AS net_2017, SUM(CASE WHEN e.calendar_year = 2018 THEN e.net_sales END) AS net_2018,
  SUM(CASE WHEN e.calendar_year = 2019 THEN e.net_sales END) AS net_2019, SUM(CASE WHEN e.calendar_year = 2020 THEN e.net_sales END) AS net_2020,
  SUM(CASE WHEN e.calendar_year = 2021 THEN e.net_sales END) AS net_2021, SUM(CASE WHEN e.calendar_year = 2022 THEN e.net_sales END) AS net_2022,
  SUM(CASE WHEN e.calendar_year = 2023 THEN e.net_sales END) AS net_2023, SUM(CASE WHEN e.calendar_year = 2024 THEN e.net_sales END) AS net_2024,
  SUM(CASE WHEN e.calendar_year = 2025 THEN e.net_sales END) AS net_2025, SUM(CASE WHEN e.calendar_year = 2026 THEN e.net_sales END) AS net_2026,
  CASE WHEN MAX(e.calendar_year) = 2026 AND MIN(e.calendar_year) = 2026 THEN 'NEW_IN_2026'
       WHEN MAX(e.calendar_year) = 2026 THEN 'ACTIVE_2026' WHEN MAX(e.calendar_year) = 2025 THEN 'LAST_SOLD_2025'
       ELSE 'NOT_SOLD_SINCE_' || CAST(MAX(e.calendar_year) AS STRING) END AS activity_status,
  CASE WHEN MAX(e.family) IS NULL THEN 'NO_FAMILY' WHEN MAX(e.therapeutic_category) = 'NOT_CLASSIFIED' THEN 'FAMILY_ONLY' ELSE 'FAMILY_AND_CATEGORY' END AS mapping_status
FROM workspace.medshield_descriptive_20261117.vw_itemized_eligible_v0 e
LEFT JOIN ar ON ar.normalized_product = e.normalized_product AND ar.area = e.area
GROUP BY e.normalized_product
