-- Decision 055. Run in order against the approved historical dataset.
SELECT ASSERT_TRUE(COUNT(*) = 1 AND MIN(release_id) = '5df98130b9ec13ef', 'Warehouse release head differs')
FROM workspace.medshield_warehouse.release_pointer p
WHERE NOT EXISTS (SELECT 1 FROM workspace.medshield_warehouse.release_pointer q WHERE q.previous_release_id = p.release_id);

CREATE TABLE IF NOT EXISTS workspace.medshield_warehouse.release_5df98130b9ec13ef_gold_itemized_catalog_376bbbf1b147e4b2_v1
USING DELTA AS
SELECT * FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_itemized_v1 VERSION AS OF 0;

SELECT ASSERT_TRUE(COUNT(*) = 40171 AND COUNT(DISTINCT source_record_id) = 40171
  AND SUM(CAST(XXHASH64(*) AS DECIMAL(38,0))) = -249662016324025672296, 'Classification copy differs from approved Gold')
FROM workspace.medshield_warehouse.release_5df98130b9ec13ef_gold_itemized_catalog_376bbbf1b147e4b2_v1 VERSION AS OF 0;

SELECT ASSERT_TRUE(COUNT(*) = 40171 AND COUNT(DISTINCT f.source_record_id) = 40171
  AND COUNT_IF(NOT (f.product_category <=> c.reporting_category)) = 0, 'Catalog differs from approved Gold')
FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_itemized_v1 VERSION AS OF 0 f
LEFT JOIN workspace.medshield_warehouse.reference_generic_v2 c ON c.product_label = f.normalized_product;

ALTER VIEW workspace.medshield_warehouse.vw_itemized_area_classified_v2 AS
SELECT f.source_record_id, f.data_source_year, f.date_delivered, YEAR(f.date_delivered) AS calendar_year,
  CAST(DATE_TRUNC('MONTH', f.date_delivered) AS DATE) AS month_start, f.dr_number, f.normalized_product, f.product_category,
  f.area AS area_label, c.standard_label, c.province, c.territory_id, c.region, c.buyer_type, c.geography_status,
  f.net_sales, f.gross_sales, f.discount_amount, f.acquisition_cost, f.gross_margin_amount,
  f.is_net_sales_technically_eligible, f.is_gross_margin_technically_eligible, c.area_name
FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_itemized_v1 VERSION AS OF 0 f
LEFT JOIN workspace.medshield_warehouse.reference_area_classification_v2 c ON c.area_label = f.area;

SELECT ASSERT_TRUE(COUNT(*) = 40171 AND COUNT(DISTINCT source_record_id) = 40171
  AND SUM(net_sales) FILTER (WHERE is_net_sales_technically_eligible) = 638015351.530000
  AND COUNT_IF(NOT (product_category <=> catalog_reporting_category)) = 0, 'Area/catalog view controls differ')
FROM workspace.medshield_warehouse.vw_itemized_generic_v2;
