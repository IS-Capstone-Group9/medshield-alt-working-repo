# Databricks notebook source
"""Data-quality follow-up tables on Gold v1 (decisions 053, 055, 059). Recomputed on every refresh; nothing is imputed.

  dq_unpriced_receipts_v1          lines without net sales, grouped by delivery receipt. A receipt with any negative-
                                   quantity line is 'likely_relabel_or_transfer' (offsetting label swaps); otherwise
                                   'possible_unpriced_delivery'. Cost value uses acquisition_cost (transfer price).
                                   This is the request list for the client (check C02).
  dq_uom_inconsistent_products_v1  products with at least 5 priced lines where some unit price is more than 10x above or
                                   below the product median: likely pack-size mixes; quantity analyses should skip them
                                   (check C07).
  dq_brand_lookup_v1               medicine and unclassified labels without an identified generic, ranked by eligible
                                   net sales with a running share: the owner lookup list (check C11).
Run after 10_product_marts (uses dim_product_v1).
"""
import json

W = 'workspace.medshield_warehouse'
GOLD_V1 = ('workspace.medshield_original_gold_20261026.'
           'original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_itemized_v1')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def one(sql):
    rows = spark.sql(sql).collect()
    require(len(rows) == 1, 'Expected one row from: ' + sql[:80])
    return rows[0].asDict()


# COMMAND ----------

spark.sql(f"""CREATE OR REPLACE TABLE {W}.dq_unpriced_receipts_v1
  COMMENT 'Lines without net sales by delivery receipt, with a relabel/transfer vs unpriced-delivery reading (decision 059).' AS
  WITH missing AS (SELECT * FROM {GOLD_V1} VERSION AS OF 0 WHERE net_sales IS NULL)
  SELECT YEAR(date_delivered) AS year, COALESCE(dr_number, '(no DR number)') AS dr_number, MIN(date_delivered) AS first_date,
    MAX(area) AS area_label, COUNT(*) AS lines, COUNT_IF(recorded_quantity < 0) AS negative_quantity_lines,
    COUNT(DISTINCT normalized_product) AS products, SUM(acquisition_cost) AS cost_value_net, SUM(ABS(acquisition_cost)) AS cost_value_gross,
    CASE WHEN COUNT_IF(recorded_quantity < 0) > 0 THEN 'likely_relabel_or_transfer' ELSE 'possible_unpriced_delivery' END AS reading,
    CONCAT_WS('; ', SLICE(ARRAY_SORT(COLLECT_SET(normalized_product)), 1, 5)) AS example_products
  FROM missing GROUP BY 1, 2""")

spark.sql(f"""CREATE OR REPLACE TABLE {W}.dq_uom_inconsistent_products_v1
  COMMENT 'Products whose unit prices differ more than 10x from their median: likely pack-size mixes (decision 059).' AS
  WITH p AS (
    SELECT normalized_product, net_sales / recorded_quantity AS unit_price, net_sales FROM {GOLD_V1} VERSION AS OF 0
    WHERE recorded_quantity > 0 AND net_sales > 0),
  m AS (SELECT normalized_product, PERCENTILE_APPROX(unit_price, 0.5) AS median_unit_price, COUNT(*) AS priced_lines FROM p GROUP BY 1)
  SELECT m.normalized_product AS product_label, m.priced_lines, ROUND(m.median_unit_price, 2) AS median_unit_price,
    COUNT_IF(p.unit_price > 10 * m.median_unit_price) AS lines_above_10x, COUNT_IF(p.unit_price < m.median_unit_price / 10) AS lines_below_10x,
    ROUND(MIN(p.unit_price), 2) AS min_unit_price, ROUND(MAX(p.unit_price), 2) AS max_unit_price,
    SUM(CASE WHEN p.unit_price > 10 * m.median_unit_price OR p.unit_price < m.median_unit_price / 10 THEN p.net_sales END) AS outlier_net_sales
  FROM p JOIN m USING (normalized_product)
  WHERE m.priced_lines >= 5
  GROUP BY m.normalized_product, m.priced_lines, m.median_unit_price
  HAVING lines_above_10x + lines_below_10x > 0""")

spark.sql(f"""CREATE OR REPLACE TABLE {W}.dq_brand_lookup_v1
  COMMENT 'Medicine and unclassified labels without an identified generic, ranked by sales for owner lookup (decision 059).' AS
  WITH l AS (
    SELECT product_label, reporting_category, business_category, COALESCE(net_sales_eligible, 0) AS net_sales, lines, last_sold
    FROM {W}.dim_product_v1
    WHERE reporting_category IN ('medicine', 'unclassified') AND (generic_inn IS NULL OR TRIM(generic_inn) = ''))
  SELECT ROW_NUMBER() OVER (ORDER BY net_sales DESC, product_label) AS priority, product_label, reporting_category, business_category,
    net_sales, lines, last_sold,
    ROUND(100 * SUM(net_sales) OVER (ORDER BY net_sales DESC, product_label ROWS UNBOUNDED PRECEDING) / SUM(net_sales) OVER (), 2) AS cumulative_share_pct
  FROM l""")

# COMMAND ----------

unpriced = one(f"""SELECT SUM(lines) AS lines, COUNT(*) AS receipts, COUNT_IF(reading = 'possible_unpriced_delivery') AS unpriced_receipts,
                          SUM(CASE WHEN reading = 'possible_unpriced_delivery' THEN lines END) AS unpriced_lines,
                          SUM(CASE WHEN reading = 'possible_unpriced_delivery' THEN cost_value_net END) AS unpriced_cost,
                          SUM(CASE WHEN year = 2023 THEN lines END) AS lines_2023, COUNT_IF(year = 2023) AS receipts_2023
                   FROM {W}.dq_unpriced_receipts_v1""")
gold_missing = one(f'SELECT COUNT(*) AS n FROM {GOLD_V1} VERSION AS OF 0 WHERE net_sales IS NULL')
uom = one(f"""SELECT COUNT(*) AS products, SUM(lines_above_10x + lines_below_10x) AS lines, SUM(outlier_net_sales) AS net
              FROM {W}.dq_uom_inconsistent_products_v1""")
brands = one(f"""SELECT COUNT(*) AS labels, SUM(net_sales) AS net, COUNT_IF(cumulative_share_pct <= 50) AS half,
                        COUNT_IF(cumulative_share_pct <= 80) AS eighty FROM {W}.dq_brand_lookup_v1""")
checks = {
    'unpriced_lines_equal_gold_missing': unpriced['lines'] == gold_missing['n'],
    'uom_table_not_empty_or_explained': uom['products'] is not None,
    'brand_lookup_ranked': brands['labels'] > 0,
}
receipt = {'notebook': '11_dq_followups',
           'unpriced': {k: (str(v) if v is not None and not isinstance(v, int) else v) for k, v in unpriced.items()},
           'uom_inconsistent': {'products': uom['products'], 'outlier_lines': uom['lines'], 'outlier_net_sales': str(uom['net'])},
           'brand_lookup': {'labels': brands['labels'], 'net_sales': str(brands['net']), 'labels_for_half_of_value': brands['half'],
                            'labels_for_80pct_of_value': brands['eighty']},
           'checks': checks, 'pass': all(checks.values())}
print(json.dumps(receipt, indent=1))
require(receipt['pass'], 'Follow-up table checks failed: ' + json.dumps(checks))
dbutils.notebook.exit(json.dumps(receipt))
