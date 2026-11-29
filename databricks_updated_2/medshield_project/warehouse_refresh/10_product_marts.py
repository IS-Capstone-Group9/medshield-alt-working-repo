# Databricks notebook source
"""Product dimension, equivalent-product groups and business-category mart on Gold v1 (decisions 045, 055, 058).

Adds two derived tables; the release-bound marts (release_<id>_*) are not touched:
  dim_product_v1                     one row per Gold v1 product label with its catalog attributes and sales span
  mart_business_category_monthly_v1  calendar month x business category x subcategory: lines, labels, eligible net
                                     sales, supported gross margin, and the routine / large-order split
Large order = the delivery receipt's eligible net in that month is PHP 500,000 or more (the routine/large rule used by
the forecast studies). Checks: one dim row per Gold v1 label; mart totals equal Gold v1 eligible net sales for every
month and overall. Run after 07_reference_catalog.
"""
import json

W = 'workspace.medshield_warehouse'
GOLD_V1 = ('workspace.medshield_original_gold_20261026.'
           'original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_itemized_v1')
CATALOG = f'{W}.reference_generic_v2'
LARGE_ORDER_PHP = 500000


def require(condition, message):
    if not condition:
        raise ValueError(message)


def one(sql):
    rows = spark.sql(sql).collect()
    require(len(rows) == 1, 'Expected one row from: ' + sql[:80])
    return rows[0].asDict()


# COMMAND ----------

spark.sql(f"""CREATE OR REPLACE TABLE {W}.dim_product_v1
  COMMENT 'Product dimension on Gold v1 with catalog v2 attributes (decisions 043-046, 052, 055).' AS
  SELECT f.product_key, f.normalized_product AS product_label, f.product_category AS reporting_category,
    c.generic_inn, c.atc_code, c.atc_level1, c.atc_level3, c.therapeutic_group, c.product_subcategory,
    COALESCE(c.business_category, 'Not in catalog') AS business_category, c.business_subcategory,
    c.generic_evidence_tier, c.status AS catalog_status,
    c.equivalent_group_key, c.equivalent_group_name, CAST(c.equivalent_group_size AS INT) AS equivalent_group_size,
    CASE WHEN f.product_category = 'non_medical' THEN 'non_core' ELSE 'core_medical' END AS analysis_scope,
    MIN(f.date_delivered) AS first_sold, MAX(f.date_delivered) AS last_sold, COUNT(*) AS lines,
    SUM(CASE WHEN f.is_net_sales_technically_eligible THEN f.net_sales END) AS net_sales_eligible
  FROM {GOLD_V1} VERSION AS OF 0 f LEFT JOIN {CATALOG} c ON c.product_label = f.normalized_product
  GROUP BY f.product_key, f.normalized_product, f.product_category, c.generic_inn, c.atc_code, c.atc_level1, c.atc_level3,
    c.therapeutic_group, c.product_subcategory, c.business_category, c.business_subcategory, c.generic_evidence_tier, c.status,
    c.equivalent_group_key, c.equivalent_group_name, c.equivalent_group_size""")

# Analysis scope (decision 061): non-medical items stay in Gold and in revenue totals but are excluded from the core
# analytical view used for product, medicine and planning analysis. Unclassified items stay in the core (they may be medicines).
spark.sql(f"""CREATE OR REPLACE VIEW {W}.vw_itemized_core_medical_v1
  COMMENT 'Itemized Gold v1 without non-medical items (decision 061): the default view for product, medicine and planning analysis. Company revenue totals use vw_itemized_generic_v2.' AS
  SELECT * FROM {W}.vw_itemized_generic_v2 WHERE product_category <> 'non_medical'""")

# Approved estimates for unpriced lines (decision 062): the table is create-only; the adjusted view is re-created here
# because it sits on vw_itemized_generic_v2, which 07_reference_catalog rebuilds.
with open('/Workspace/medshield/medshield_project/warehouse_refresh/sql/approved_unpriced_estimates_20261130.sql', encoding='utf-8') as f:
    body = '\n'.join(line for line in f.read().splitlines() if not line.lstrip().startswith('--'))
for stmt in [p.strip() for p in body.split('\n;;') if p.strip()]:
    spark.sql(stmt)

# Equivalent-product groups (decision 058): same generic, strength and form; brands stay separate labels.
spark.sql(f"""CREATE OR REPLACE TABLE {W}.dim_equivalent_product_v1
  COMMENT 'Equivalent-product groups on Gold v1 (decision 058): same generic, strength and dosage form; every label kept.' AS
  SELECT equivalent_group_key, equivalent_group_name, FIRST(generic_inn) AS generic_inn, FIRST(therapeutic_group) AS therapeutic_group,
    MAX(equivalent_group_size) AS labels_in_catalog, COUNT(*) AS labels_sold,
    SUM(net_sales_eligible) AS net_sales_eligible, MIN(first_sold) AS first_sold, MAX(last_sold) AS last_sold,
    MAX_BY(product_label, COALESCE(net_sales_eligible, 0)) AS top_label
  FROM {W}.dim_product_v1 WHERE equivalent_group_key IS NOT NULL
  GROUP BY equivalent_group_key, equivalent_group_name""")

spark.sql(f"""CREATE OR REPLACE TABLE {W}.mart_business_category_monthly_v1
  COMMENT 'Monthly sales by business category and subcategory on Gold v1, with routine / large-order split (decisions 045, 055).' AS
  WITH f AS (
    SELECT g.*, CAST(DATE_TRUNC('MONTH', g.date_delivered) AS DATE) AS calendar_month,
      COALESCE(c.business_category, 'Not in catalog') AS business_category, COALESCE(c.business_subcategory, 'Not subdivided') AS business_subcategory
    FROM {GOLD_V1} VERSION AS OF 0 g LEFT JOIN {CATALOG} c ON c.product_label = g.normalized_product),
  receipts AS (
    SELECT calendar_month, dr_number, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales ELSE 0 END) AS receipt_net
    FROM f WHERE dr_number IS NOT NULL GROUP BY 1, 2)
  SELECT f.calendar_month, f.business_category, f.business_subcategory,
    COUNT(*) AS lines, COUNT(DISTINCT f.normalized_product) AS labels,
    SUM(CASE WHEN f.is_net_sales_technically_eligible THEN f.net_sales ELSE 0 END) AS net_sales,
    SUM(CASE WHEN f.is_gross_margin_technically_eligible THEN f.gross_margin_amount ELSE 0 END) AS gross_margin,
    SUM(CASE WHEN f.is_gross_margin_technically_eligible THEN f.net_sales ELSE 0 END) AS margin_eligible_net_sales,
    SUM(CASE WHEN f.is_net_sales_technically_eligible AND COALESCE(r.receipt_net, 0) < {LARGE_ORDER_PHP} THEN f.net_sales ELSE 0 END) AS routine_net_sales,
    SUM(CASE WHEN f.is_net_sales_technically_eligible AND r.receipt_net >= {LARGE_ORDER_PHP} THEN f.net_sales ELSE 0 END) AS large_order_net_sales
  FROM f LEFT JOIN receipts r ON r.calendar_month = f.calendar_month AND r.dr_number = f.dr_number
  GROUP BY 1, 2, 3""")

# COMMAND ----------

gold = one(f"""SELECT COUNT(DISTINCT normalized_product) AS labels, COUNT(DISTINCT product_key) AS keys,
                      SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS net FROM {GOLD_V1} VERSION AS OF 0""")
dim = one(f'SELECT COUNT(*) AS n, COUNT(DISTINCT product_label) AS d, SUM(net_sales_eligible) AS net FROM {W}.dim_product_v1')
mart = one(f"""SELECT SUM(net_sales) AS net, SUM(routine_net_sales) + SUM(large_order_net_sales) AS split_net,
                      COUNT(DISTINCT business_category) AS categories FROM {W}.mart_business_category_monthly_v1""")
bad_months = one(f"""SELECT COUNT(*) AS n FROM (
    SELECT CAST(DATE_TRUNC('MONTH', date_delivered) AS DATE) AS m, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales ELSE 0 END) AS g
    FROM {GOLD_V1} VERSION AS OF 0 GROUP BY 1) a
  FULL JOIN (SELECT calendar_month AS m, SUM(net_sales) AS s FROM {W}.mart_business_category_monthly_v1 GROUP BY 1) b USING (m)
  WHERE a.g IS NULL OR b.s IS NULL OR ROUND(a.g, 2) <> ROUND(b.s, 2)""")
eq = one(f"""SELECT COUNT(*) AS groups, COUNT_IF(labels_sold > 1) AS multi_sold, SUM(labels_sold) AS labels,
                    (SELECT SUM(net_sales_eligible) FROM {W}.dim_product_v1 WHERE equivalent_group_key IS NOT NULL) AS dim_net,
                    SUM(net_sales_eligible) AS net FROM {W}.dim_equivalent_product_v1""")
scope = one(f"""SELECT SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS core_net, COUNT(*) AS core_rows,
                        COUNT(DISTINCT normalized_product) AS core_labels FROM {W}.vw_itemized_core_medical_v1""")
noncore = one(f"""SELECT SUM(net_sales_eligible) AS net, COUNT(*) AS labels FROM {W}.dim_product_v1 WHERE analysis_scope = 'non_core'""")
shares = [r.asDict() for r in spark.sql(f"""SELECT business_category, ROUND(100 * SUM(net_sales) / SUM(SUM(net_sales)) OVER (), 2) AS share_pct
                                          FROM {W}.mart_business_category_monthly_v1 GROUP BY 1 ORDER BY 2 DESC""").collect()]
checks = {
    'one_dim_row_per_label': dim['n'] == dim['d'] == gold['labels'],
    'dim_net_equals_gold_v1': round(dim['net'], 2) == round(gold['net'], 2),
    'mart_net_equals_gold_v1': round(mart['net'], 2) == round(gold['net'], 2),
    'routine_plus_large_equals_net': round(mart['split_net'], 2) == round(mart['net'], 2),
    'every_month_reconciles': bad_months['n'] == 0,
    'equivalent_groups_equal_grouped_labels': round(eq['net'] or 0, 2) == round(eq['dim_net'] or 0, 2),
    'core_plus_non_core_equals_gold_v1': round((scope['core_net'] or 0) + (noncore['net'] or 0), 2) == round(gold['net'], 2),
}
receipt = {'notebook': '10_product_marts', 'gold_v1_labels': gold['labels'], 'gold_v1_product_keys': gold['keys'],
           'gold_v1_eligible_net': str(gold['net']), 'business_categories': mart['categories'],
           'business_category_shares_pct': {r['business_category']: float(r['share_pct']) for r in shares},
           'core_medical': {'rows': scope['core_rows'], 'labels': scope['core_labels'], 'eligible_net': str(scope['core_net']),
                            'share_pct': round(100 * float(scope['core_net']) / float(gold['net']), 2)},
           'non_core': {'labels': noncore['labels'], 'eligible_net': str(noncore['net'])},
           'equivalent_groups_sold': eq['groups'], 'equivalent_groups_with_several_labels_sold': eq['multi_sold'],
           'labels_in_sold_groups': eq['labels'], 'equivalent_group_net': str(eq['net']),
           'checks': checks, 'pass': all(checks.values())}
print(json.dumps(receipt, indent=1))
require(receipt['pass'], 'Product mart checks failed: ' + json.dumps(checks))
dbutils.notebook.exit(json.dumps(receipt))
