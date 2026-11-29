-- Decision 065. Publish classification release v2 (mapping ece3e324e4fadfef) for the approved historical dataset.
-- Same steps as original_source_20261129/publish_classification.sql (decision 055). Statements separated by ';;'.
SELECT ASSERT_TRUE(COUNT(*) = 1 AND MIN(release_id) = '5df98130b9ec13ef', 'Warehouse release head differs')
FROM workspace.medshield_warehouse.release_pointer p
WHERE NOT EXISTS (SELECT 1 FROM workspace.medshield_warehouse.release_pointer q WHERE q.previous_release_id = p.release_id)
;;
CREATE TABLE IF NOT EXISTS workspace.medshield_warehouse.release_5df98130b9ec13ef_gold_itemized_catalog_ece3e324e4fadfef_v2
USING DELTA AS
SELECT * FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_catalog_ece3e324e4fadfef_itemized_v2 VERSION AS OF 0
;;
SELECT ASSERT_TRUE(COUNT(*) = 40171 AND COUNT(DISTINCT f.source_record_id) = 40171
  AND COUNT_IF(NOT (f.product_category <=> m.reporting_category)) = 0, 'Mapping differs from approved Gold v2')
FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_catalog_ece3e324e4fadfef_itemized_v2 VERSION AS OF 0 f
LEFT JOIN workspace.medshield_warehouse.reference_catalog_mapping_ece3e324e4fadfef m ON m.product_label = f.normalized_product
