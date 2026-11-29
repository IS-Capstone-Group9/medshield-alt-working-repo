-- MedShield approved estimates for unpriced delivery lines — 30 November 2026 (decision 062)
-- Adrian approved the cost-based suggestions ("good" and "fair") from outputs/client_requests_20261130/
-- unpriced_receipt_lines_prefilled.csv: lines on 'possible_unpriced_delivery' receipts with a recorded non-zero cost.
-- estimated net sales = line cost x the product's median net/cost ratio over its priced sales when it has at least 3,
-- otherwise x the company-wide median ratio. Lines without cost (CHECK UNIT) and lines with no basis are not included.
-- The table is create-only: rerunning verifies it and never recomputes approved values. Gold v1 is not modified.
-- Statements are separated by lines of ';;'.
CREATE TABLE IF NOT EXISTS workspace.medshield_warehouse.adj_unpriced_estimates_v1
  COMMENT 'Approved estimated net sales for unpriced delivery lines (decision 062). Derived values, kept separate from recorded sales.'
AS
WITH g AS (SELECT * FROM workspace.medshield_original_gold_20261026.original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_itemized_v1 VERSION AS OF 0),
r AS (SELECT dr_number, year FROM workspace.medshield_warehouse.dq_unpriced_receipts_v1 WHERE reading = 'possible_unpriced_delivery'),
miss AS (SELECT g.* FROM g JOIN r ON r.dr_number = COALESCE(g.dr_number, '(no DR number)') AND r.year = YEAR(g.date_delivered)
         WHERE g.net_sales IS NULL AND g.acquisition_cost IS NOT NULL AND g.acquisition_cost <> 0),
ratio AS (SELECT normalized_product, PERCENTILE_APPROX(net_sales / acquisition_cost, 0.5) AS mk, COUNT(*) AS k
          FROM g WHERE net_sales > 0 AND acquisition_cost > 0 GROUP BY 1),
company AS (SELECT PERCENTILE_APPROX(net_sales / acquisition_cost, 0.5) AS mk FROM g WHERE net_sales > 0 AND acquisition_cost > 0)
SELECT m.source_record_id, m.dr_number, m.date_delivered, m.area, m.normalized_product, m.recorded_quantity, m.acquisition_cost,
  CASE WHEN ra.k >= 3 THEN ra.mk ELSE c.mk END AS price_cost_ratio,
  CASE WHEN ra.k >= 3 THEN 'product_ratio' ELSE 'company_ratio' END AS ratio_basis,
  COALESCE(ra.k, 0) AS ratio_priced_sales,
  CAST(ROUND(m.acquisition_cost * CASE WHEN ra.k >= 3 THEN ra.mk ELSE c.mk END, 2) AS DECIMAL(24,6)) AS estimated_net_sales,
  'approved_estimate' AS evidence, 'Adrian' AS approved_by, DATE'2026-11-30' AS approved_on, '062' AS decision
FROM miss m LEFT JOIN ratio ra USING (normalized_product) CROSS JOIN company c
;;
CREATE OR REPLACE VIEW workspace.medshield_warehouse.vw_itemized_generic_adjusted_v1
  COMMENT 'Itemized Gold v1 with approved estimates for unpriced lines (decision 062). net_sales_basis separates recorded sales from approved estimates; default views stay recorded-only.'
AS
SELECT v.*, COALESCE(v.net_sales, a.estimated_net_sales) AS net_sales_adjusted,
  CASE WHEN v.net_sales IS NOT NULL THEN 'recorded' WHEN a.estimated_net_sales IS NOT NULL THEN 'approved_estimate' ELSE 'missing' END AS net_sales_basis,
  (v.is_net_sales_technically_eligible OR a.estimated_net_sales IS NOT NULL) AS is_net_sales_eligible_with_estimates
FROM workspace.medshield_warehouse.vw_itemized_generic_v2 v
LEFT JOIN workspace.medshield_warehouse.adj_unpriced_estimates_v1 a ON a.source_record_id = v.source_record_id
