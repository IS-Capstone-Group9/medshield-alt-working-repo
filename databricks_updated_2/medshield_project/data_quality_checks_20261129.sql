-- MedShield data-quality checks v1 — 29 November 2026 (decision 053)
-- Recomputed on every load from corrected-category Gold v2 (decision 065) plus the reference tables. One row per check (and per Gold rule code).
-- status: pass = within threshold; warn = above threshold, needs review; info = descriptive, no threshold.
-- Shares use absolute net sales of all Gold itemized rows as the denominator. Run with outputs/data_quality_20261129/run.ts.
CREATE OR REPLACE TABLE workspace.medshield_warehouse.data_quality_checks_v1
  COMMENT 'Data-quality checks v1 (decision 053): completeness, validity, uniqueness, consistency, coverage and timeliness of Gold itemized sales and reference tables.'
AS
WITH g AS (
  SELECT f.*, cat.reporting_category, cat.generic_inn, a.province, a.region, a.area_name
  FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_catalog_ece3e324e4fadfef_itemized_v2 VERSION AS OF 0 f
  LEFT JOIN workspace.medshield_warehouse.reference_generic_v2 cat ON cat.product_label = f.normalized_product
  LEFT JOIN workspace.medshield_warehouse.reference_area_classification_v2 a ON a.area_label = f.area
),
tot AS (SELECT COUNT(*) AS n, SUM(ABS(COALESCE(net_sales, 0))) AS absnet, MAX(dataset_id) AS dataset_id FROM g),
dups AS (
  SELECT SUM(c - 1) AS extra, SUM((c - 1) * ABS(net)) AS net FROM (
    SELECT COUNT(*) AS c, MAX(COALESCE(net_sales, 0)) AS net FROM g
    GROUP BY dr_number, date_delivered, normalized_product, area, net_sales, recorded_quantity HAVING COUNT(*) > 1)
),
price AS (
  SELECT normalized_product, net_sales / recorded_quantity AS unit_price, net_sales FROM g
  WHERE recorded_quantity > 0 AND net_sales > 0
),
price_med AS (SELECT normalized_product, PERCENTILE_APPROX(unit_price, 0.5) AS med, COUNT(*) AS k FROM price GROUP BY 1),
price_out AS (
  SELECT COUNT(*) AS n, SUM(p.net_sales) AS net FROM price p JOIN price_med m USING (normalized_product)
  WHERE m.k >= 5 AND (p.unit_price > 10 * m.med OR p.unit_price < m.med / 10)
),
monthly AS (
  SELECT DATE_TRUNC('MONTH', date_delivered) AS m, SUM(net_sales) AS net FROM g
  WHERE is_net_sales_technically_eligible GROUP BY 1
),
low_months AS (
  SELECT COUNT(*) AS n, CONCAT_WS(', ', COLLECT_LIST(DATE_FORMAT(m, 'yyyy-MM'))) AS months FROM (
    SELECT m, net, PERCENTILE_APPROX(net, 0.5) OVER (ORDER BY m ROWS BETWEEN 12 PRECEDING AND 1 PRECEDING) AS med12 FROM monthly)
  WHERE med12 IS NOT NULL AND net < 0.25 * med12
),
codes AS (
  SELECT code, COUNT(*) AS n, SUM(ABS(COALESCE(net_sales, 0))) AS net
  FROM (SELECT net_sales, EXPLODE(FROM_JSON(quality_rule_codes_json, 'array<string>')) AS code FROM g) GROUP BY code
),
checks AS (
  SELECT 'C01' AS check_id, 'completeness' AS dimension, 'Rows not eligible for net sales' AS description,
    COUNT_IF(NOT is_net_sales_technically_eligible) AS records, SUM(CASE WHEN NOT is_net_sales_technically_eligible THEN ABS(COALESCE(net_sales, 0)) END) AS net_php,
    2.0 AS threshold_pct, 'Excluded from net-sales figures by the Gold eligibility rules' AS note FROM g
  UNION ALL SELECT 'C02', 'completeness', 'Lines with missing net sales', COUNT_IF(net_sales IS NULL), 0, 2.0, 'Missing values stay unknown; never zero-filled' FROM g
  UNION ALL SELECT 'C03', 'completeness', 'Lines with missing DR number', COUNT_IF(dr_number IS NULL OR TRIM(dr_number) = ''), SUM(CASE WHEN dr_number IS NULL OR TRIM(dr_number) = '' THEN ABS(COALESCE(net_sales, 0)) END), 0.5, 'Delivery receipt identifies the order' FROM g
  UNION ALL SELECT 'C04', 'validity', 'Negative net sales (returns or adjustments)', COUNT_IF(net_sales < 0), SUM(CASE WHEN net_sales < 0 THEN ABS(net_sales) END), NULL, 'Kept as signed values; returns are real business events' FROM g
  UNION ALL SELECT 'C05', 'validity', 'Zero net sales with a recorded quantity', COUNT_IF(net_sales = 0 AND recorded_quantity <> 0), 0, NULL, 'Free goods or entry errors' FROM g
  UNION ALL SELECT 'C06', 'validity', 'Delivery dates before 2017 or after today', COUNT_IF(date_delivered < DATE'2017-01-01' OR date_delivered > current_date() OR date_delivered IS NULL),
    SUM(CASE WHEN date_delivered < DATE'2017-01-01' OR date_delivered > current_date() OR date_delivered IS NULL THEN ABS(COALESCE(net_sales, 0)) END), 0.0, 'Future or pre-2017 dates are entry errors' FROM g
  UNION ALL SELECT 'C07', 'validity', 'Unit price more than 10x above or below the product median', (SELECT n FROM price_out), (SELECT net FROM price_out), 1.0, 'Products with at least 5 priced lines; flags pack-size or entry errors'
  UNION ALL SELECT 'C08', 'uniqueness', 'Possible duplicate lines (same DR, date, product, area, amount and quantity)', (SELECT extra FROM dups), (SELECT net FROM dups), 0.5, 'Extra copies beyond the first; may be genuine repeated lines'
  UNION ALL SELECT 'C09', 'coverage', 'Product labels not in the catalog', COUNT_IF(reporting_category IS NULL), SUM(CASE WHEN reporting_category IS NULL THEN ABS(COALESCE(net_sales, 0)) END), 0.5, 'Shown as Not in catalog; never guessed' FROM g
  UNION ALL SELECT 'C10', 'coverage', 'Catalog category unclassified', COUNT_IF(reporting_category = 'unclassified'), SUM(CASE WHEN reporting_category = 'unclassified' THEN ABS(COALESCE(net_sales, 0)) END), 2.0, 'Decisions 043-046 and 052' FROM g
  UNION ALL SELECT 'C11', 'coverage', 'Medicine lines without an identified generic', COUNT_IF(reporting_category = 'medicine' AND (generic_inn IS NULL OR TRIM(generic_inn) = '')),
    SUM(CASE WHEN reporting_category = 'medicine' AND (generic_inn IS NULL OR TRIM(generic_inn) = '') THEN ABS(COALESCE(net_sales, 0)) END), 5.0, 'brand_lookup_sheet.csv lists them for owner review' FROM g
  UNION ALL SELECT 'C12', 'coverage', 'Area labels not in the area reference', COUNT_IF(area_name IS NULL), SUM(CASE WHEN area_name IS NULL THEN ABS(COALESCE(net_sales, 0)) END), 0.0, 'Every Gold area label must be classified' FROM g
  UNION ALL SELECT 'C13', 'coverage', 'Lines without a known region', COUNT_IF(region IS NULL), SUM(CASE WHEN region IS NULL THEN ABS(COALESCE(net_sales, 0)) END), NULL, 'Business lines and internal adjustments have no place (decisions 022, 051)' FROM g
  UNION ALL SELECT 'C14', 'consistency', 'Rows from unreviewed source exports', COUNT_IF(source_data_status = 'UNREVIEWED_SOURCE_EXPORT'), SUM(CASE WHEN source_data_status = 'UNREVIEWED_SOURCE_EXPORT' THEN ABS(COALESCE(net_sales, 0)) END), NULL, 'Recent exports not yet reconciled to an original workbook' FROM g
  UNION ALL SELECT 'C15', 'timeliness', 'Months with net sales under 25% of the trailing 12-month median', (SELECT n FROM low_months), NULL, NULL, (SELECT CONCAT('Possible incomplete itemization: ', COALESCE(months, 'none')) FROM low_months)
)
SELECT c.check_id, c.dimension, c.description, CAST(c.records AS BIGINT) AS records, CAST(ROUND(COALESCE(c.net_php, 0), 2) AS DECIMAL(24,2)) AS net_php,
  CAST(ROUND(100 * COALESCE(c.net_php, 0) / t.absnet, 3) AS DOUBLE) AS share_of_abs_net_pct,
  CAST(ROUND(100 * COALESCE(c.records, 0) / t.n, 3) AS DOUBLE) AS share_of_rows_pct, c.threshold_pct,
  -- Status uses the larger of the value share and the row share, so missing amounts cannot pass as zero pesos.
  CASE WHEN c.threshold_pct IS NULL THEN 'info'
    WHEN c.threshold_pct = 0 THEN CASE WHEN COALESCE(c.records, 0) = 0 THEN 'pass' ELSE 'warn' END
    WHEN GREATEST(100 * COALESCE(c.net_php, 0) / t.absnet, 100 * COALESCE(c.records, 0) / t.n) <= c.threshold_pct THEN 'pass' ELSE 'warn' END AS status,
  c.note, t.n AS gold_rows, t.dataset_id, current_timestamp() AS computed_at
FROM checks c CROSS JOIN tot t
UNION ALL
SELECT CONCAT('R:', k.code), 'gold_rule_code', CONCAT('Gold rule code ', k.code), k.n, CAST(ROUND(k.net, 2) AS DECIMAL(24,2)),
  CAST(ROUND(100 * k.net / t.absnet, 3) AS DOUBLE), CAST(ROUND(100 * k.n / t.n, 3) AS DOUBLE), NULL, 'info', 'Flag recorded by the Gold build on each affected line', t.n, t.dataset_id, current_timestamp()
FROM codes k CROSS JOIN tot t
