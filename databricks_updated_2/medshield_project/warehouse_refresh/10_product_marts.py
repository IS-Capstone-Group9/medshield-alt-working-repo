# Databricks notebook source
"""Medical-only product dimension, equivalent-product groups and business-category mart on Gold v1
(decisions 045, 055, 058, 061, 063).

Scope (decision 063): items with catalog category non_medical are removed from the analytical warehouse. Adrian noted
that many of them (TVs, tents, aircon, meals, shirts) are company purchases rather than pharma sales. Items on the
medical override list (scope_medical_overrides.csv: vitamins, ECG paper, disinfectants, BP devices wrongly categorised
non-medical) stay in. Removed items are kept only in the audit table excluded_non_medical_products_v1, so totals still
reconcile to Gold v1; Gold itself is not modified. Unclassified items stay in (they may be medicines).

Builds:
  ref_scope_medical_overrides_v1     labels kept as medical despite a non-medical catalog category
  dim_product_v1                     one row per in-scope Gold v1 product label with catalog attributes and sales span
  excluded_non_medical_products_v1   one row per removed label (audit and reconciliation)
  vw_itemized_core_medical_v1        in-scope itemized lines (the analysis view)
  dim_equivalent_product_v1          equivalent-product groups (same generic, strength, form)
  mart_business_category_monthly_v1  in-scope month x business category x subcategory, routine / large-order split
Large order = the delivery receipt's eligible net in that month is PHP 500,000 or more, computed on all lines of the
receipt. Checks: in-scope + removed equals Gold v1 in labels, in total and in every month. Run after 07_reference_catalog.
"""
import json

import pandas as pd
from pyspark.sql.types import StringType, StructField, StructType

W = 'workspace.medshield_warehouse'
GOLD_V1 = ('workspace.medshield_original_gold_20261026.'
           'original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_itemized_v1')
CATALOG = f'{W}.reference_generic_v2'
OVERRIDES_CSV = '/Workspace/medshield/medshield_project/warehouse_refresh/data/scope_medical_overrides.csv'
OVERRIDES = f'{W}.ref_scope_medical_overrides_v1'
LARGE_ORDER_PHP = 500000


def require(condition, message):
    if not condition:
        raise ValueError(message)


def one(sql):
    rows = spark.sql(sql).collect()
    require(len(rows) == 1, 'Expected one row from: ' + sql[:80])
    return rows[0].asDict()


# COMMAND ----------

overrides = pd.read_csv(OVERRIDES_CSV, dtype=str, keep_default_na=False, encoding='utf-8')
require(overrides['product_label'].is_unique, 'Duplicate labels in the medical override list')
schema = StructType([StructField(c, StringType(), True) for c in overrides.columns])
(spark.createDataFrame([tuple(r) for r in overrides.itertuples(index=False, name=None)], schema)
      .write.mode('overwrite').option('overwriteSchema', 'true').saveAsTable(OVERRIDES))
missing = one(f"""SELECT COUNT(*) AS n FROM {OVERRIDES} o LEFT JOIN (SELECT DISTINCT normalized_product FROM {GOLD_V1} VERSION AS OF 0) g
                  ON g.normalized_product = o.product_label WHERE g.normalized_product IS NULL""")
require(missing['n'] == 0, 'Override labels missing from Gold v1')

# Line-level scope shared by every table below.
spark.sql(f"""CREATE OR REPLACE TEMP VIEW scoped AS
  SELECT g.*, CAST(DATE_TRUNC('MONTH', g.date_delivered) AS DATE) AS calendar_month,
    CASE WHEN g.product_category = 'non_medical' AND o.product_label IS NULL THEN 'removed_non_medical' ELSE 'in_scope' END AS analysis_scope,
    CASE WHEN o.product_label IS NOT NULL THEN 'medical_override' ELSE 'catalog_category' END AS scope_basis,
    COALESCE(o.business_category, c.business_category, 'Not in catalog') AS business_category,
    COALESCE(CASE WHEN o.product_label IS NOT NULL THEN o.business_category END, c.business_subcategory, 'Not subdivided') AS business_subcategory,
    c.product_subcategory AS catalog_subcategory
  FROM {GOLD_V1} VERSION AS OF 0 g
  LEFT JOIN {CATALOG} c ON c.product_label = g.normalized_product
  LEFT JOIN {OVERRIDES} o ON o.product_label = g.normalized_product""")

# COMMAND ----------

spark.sql(f"""CREATE OR REPLACE TABLE {W}.dim_product_v1
  COMMENT 'Medical-scope product dimension on Gold v1 with catalog v2 attributes (decisions 043-046, 052, 055, 058, 063). Non-medical items are in excluded_non_medical_products_v1.' AS
  SELECT s.product_key, s.normalized_product AS product_label,
    CASE WHEN s.scope_basis = 'medical_override' THEN o.medical_category ELSE s.product_category END AS reporting_category,
    s.product_category AS gold_category, s.scope_basis,
    c.generic_inn, c.atc_code, c.atc_level1, c.atc_level3, c.therapeutic_group, c.product_subcategory,
    s.business_category, s.business_subcategory, c.generic_evidence_tier, c.status AS catalog_status,
    c.equivalent_group_key, c.equivalent_group_name, CAST(c.equivalent_group_size AS INT) AS equivalent_group_size,
    MIN(s.date_delivered) AS first_sold, MAX(s.date_delivered) AS last_sold, COUNT(*) AS lines,
    SUM(CASE WHEN s.is_net_sales_technically_eligible THEN s.net_sales END) AS net_sales_eligible
  FROM scoped s LEFT JOIN {CATALOG} c ON c.product_label = s.normalized_product
  LEFT JOIN {OVERRIDES} o ON o.product_label = s.normalized_product
  WHERE s.analysis_scope = 'in_scope'
  GROUP BY s.product_key, s.normalized_product, s.product_category, s.scope_basis, o.medical_category, c.generic_inn, c.atc_code,
    c.atc_level1, c.atc_level3, c.therapeutic_group, c.product_subcategory, s.business_category, s.business_subcategory,
    c.generic_evidence_tier, c.status, c.equivalent_group_key, c.equivalent_group_name, c.equivalent_group_size""")

spark.sql(f"""CREATE OR REPLACE TABLE {W}.excluded_non_medical_products_v1
  COMMENT 'Non-medical items removed from the analytical warehouse (decision 063): audit and reconciliation only. Many are company purchases rather than pharma sales.' AS
  SELECT product_key, normalized_product AS product_label, COALESCE(catalog_subcategory, 'Other non-medical') AS subcategory,
    MIN(date_delivered) AS first_sold, MAX(date_delivered) AS last_sold, COUNT(*) AS lines,
    SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS net_sales_eligible
  FROM scoped WHERE analysis_scope = 'removed_non_medical'
  GROUP BY product_key, normalized_product, catalog_subcategory""")

spark.sql(f"""CREATE OR REPLACE VIEW {W}.vw_itemized_core_medical_v1
  COMMENT 'In-scope itemized Gold v1 (decision 063): non-medical items removed, medical overrides kept. The view for product, medicine and planning analysis.' AS
  SELECT v.* FROM {W}.vw_itemized_generic_v2 v LEFT JOIN {OVERRIDES} o ON o.product_label = v.normalized_product
  WHERE v.product_category <> 'non_medical' OR o.product_label IS NOT NULL""")

# Approved estimates for unpriced lines (decision 062): the table is create-only; the adjusted view is re-created here
# because it sits on vw_itemized_generic_v2, which 07_reference_catalog rebuilds.
with open('/Workspace/medshield/medshield_project/warehouse_refresh/sql/approved_unpriced_estimates_20261130.sql', encoding='utf-8') as f:
    body = '\n'.join(line for line in f.read().splitlines() if not line.lstrip().startswith('--'))
for stmt in [p.strip() for p in body.split('\n;;') if p.strip()]:
    spark.sql(stmt)

spark.sql(f"""CREATE OR REPLACE TABLE {W}.dim_equivalent_product_v1
  COMMENT 'Equivalent-product groups on Gold v1 (decision 058): same generic, strength and dosage form; every label kept.' AS
  SELECT equivalent_group_key, equivalent_group_name, FIRST(generic_inn) AS generic_inn, FIRST(therapeutic_group) AS therapeutic_group,
    MAX(equivalent_group_size) AS labels_in_catalog, COUNT(*) AS labels_sold,
    SUM(net_sales_eligible) AS net_sales_eligible, MIN(first_sold) AS first_sold, MAX(last_sold) AS last_sold,
    MAX_BY(product_label, COALESCE(net_sales_eligible, 0)) AS top_label
  FROM {W}.dim_product_v1 WHERE equivalent_group_key IS NOT NULL
  GROUP BY equivalent_group_key, equivalent_group_name""")

spark.sql(f"""CREATE OR REPLACE TABLE {W}.mart_business_category_monthly_v1
  COMMENT 'In-scope monthly sales by business category and subcategory on Gold v1 (decisions 045, 055, 063), with routine / large-order split.' AS
  WITH receipts AS (
    SELECT calendar_month, dr_number, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales ELSE 0 END) AS receipt_net
    FROM scoped WHERE dr_number IS NOT NULL GROUP BY 1, 2)
  SELECT f.calendar_month, f.business_category, f.business_subcategory,
    COUNT(*) AS lines, COUNT(DISTINCT f.normalized_product) AS labels,
    SUM(CASE WHEN f.is_net_sales_technically_eligible THEN f.net_sales ELSE 0 END) AS net_sales,
    SUM(CASE WHEN f.is_gross_margin_technically_eligible THEN f.gross_margin_amount ELSE 0 END) AS gross_margin,
    SUM(CASE WHEN f.is_gross_margin_technically_eligible THEN f.net_sales ELSE 0 END) AS margin_eligible_net_sales,
    SUM(CASE WHEN f.is_net_sales_technically_eligible AND COALESCE(r.receipt_net, 0) < {LARGE_ORDER_PHP} THEN f.net_sales ELSE 0 END) AS routine_net_sales,
    SUM(CASE WHEN f.is_net_sales_technically_eligible AND r.receipt_net >= {LARGE_ORDER_PHP} THEN f.net_sales ELSE 0 END) AS large_order_net_sales
  FROM scoped f LEFT JOIN receipts r ON r.calendar_month = f.calendar_month AND r.dr_number = f.dr_number
  WHERE f.analysis_scope = 'in_scope'
  GROUP BY 1, 2, 3""")

# COMMAND ----------

gold = one(f"""SELECT COUNT(DISTINCT normalized_product) AS labels, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS net
               FROM {GOLD_V1} VERSION AS OF 0""")
dim = one(f'SELECT COUNT(*) AS n, COUNT(DISTINCT product_label) AS d, SUM(net_sales_eligible) AS net, COUNT_IF(scope_basis = \'medical_override\') AS overrides FROM {W}.dim_product_v1')
removed = one(f'SELECT COUNT(*) AS n, SUM(net_sales_eligible) AS net FROM {W}.excluded_non_medical_products_v1')
core = one(f"""SELECT SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS net, COUNT(*) AS rows,
                      COUNT_IF(product_category = 'non_medical') AS override_rows FROM {W}.vw_itemized_core_medical_v1""")
mart = one(f"""SELECT SUM(net_sales) AS net, SUM(routine_net_sales) + SUM(large_order_net_sales) AS split_net,
                      COUNT(DISTINCT business_category) AS categories FROM {W}.mart_business_category_monthly_v1""")
bad_months = one(f"""SELECT COUNT(*) AS n FROM (
    SELECT calendar_month AS m, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales ELSE 0 END) AS g FROM scoped GROUP BY 1) a
  LEFT JOIN (SELECT calendar_month AS m, SUM(net_sales) AS s FROM {W}.mart_business_category_monthly_v1 GROUP BY 1) b USING (m)
  LEFT JOIN (SELECT calendar_month AS m, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales ELSE 0 END) AS x
             FROM scoped WHERE analysis_scope = 'removed_non_medical' GROUP BY 1) c USING (m)
  WHERE ROUND(a.g, 2) <> ROUND(COALESCE(b.s, 0) + COALESCE(c.x, 0), 2)""")
eq = one(f"""SELECT COUNT(*) AS groups, COUNT_IF(labels_sold > 1) AS multi_sold, SUM(labels_sold) AS labels,
                    (SELECT SUM(net_sales_eligible) FROM {W}.dim_product_v1 WHERE equivalent_group_key IS NOT NULL) AS dim_net,
                    SUM(net_sales_eligible) AS net FROM {W}.dim_equivalent_product_v1""")
shares = [r.asDict() for r in spark.sql(f"""SELECT business_category, ROUND(100 * SUM(net_sales) / SUM(SUM(net_sales)) OVER (), 2) AS share_pct
                                          FROM {W}.mart_business_category_monthly_v1 GROUP BY 1 ORDER BY 2 DESC""").collect()]
checks = {
    'labels_in_scope_plus_removed_equal_gold_v1': dim['n'] + removed['n'] == gold['labels'] and dim['n'] == dim['d'],
    'net_in_scope_plus_removed_equals_gold_v1': round(dim['net'] + removed['net'], 2) == round(gold['net'], 2),
    'core_view_equals_dim': round(core['net'], 2) == round(dim['net'], 2),
    'mart_equals_dim': round(mart['net'], 2) == round(dim['net'], 2),
    'routine_plus_large_equals_net': round(mart['split_net'], 2) == round(mart['net'], 2),
    'every_month_reconciles_with_removed': bad_months['n'] == 0,
    'all_overrides_applied': dim['overrides'] == len(overrides),
    'equivalent_groups_equal_grouped_labels': round(eq['net'] or 0, 2) == round(eq['dim_net'] or 0, 2),
}
receipt = {'notebook': '10_product_marts', 'gold_v1_labels': gold['labels'], 'gold_v1_eligible_net': str(gold['net']),
           'in_scope': {'labels': dim['n'], 'eligible_net': str(dim['net']), 'share_pct': round(100 * float(dim['net']) / float(gold['net']), 2),
                        'medical_overrides': dim['overrides'], 'core_view_rows': core['rows']},
           'removed_non_medical': {'labels': removed['n'], 'eligible_net': str(removed['net'])},
           'business_categories': mart['categories'],
           'business_category_shares_pct': {r['business_category']: float(r['share_pct']) for r in shares},
           'equivalent_groups_sold': eq['groups'], 'equivalent_groups_with_several_labels_sold': eq['multi_sold'],
           'checks': checks, 'pass': all(checks.values())}
print(json.dumps(receipt, indent=1))
require(receipt['pass'], 'Product mart checks failed: ' + json.dumps(checks))
dbutils.notebook.exit(json.dumps(receipt))
