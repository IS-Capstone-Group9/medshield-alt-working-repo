# Databricks notebook source
"""Product dimension, equivalent-product groups and business-category mart on Gold v1 (decisions 045, 055, 058, 064).

Every Gold v1 line is kept: the corporation sells non-medical goods too, so they are revenue and stay in the warehouse
(decision 064 reverses decision 063's removal). Categories come from the catalog's corrected_category and business
taxonomy v2 (outputs/business_taxonomy_20261130), not from Gold's stored October category; reporting_category in the
catalog still equals Gold v1 for the gateway's checks.

Builds:
  dim_product_v1                     one row per Gold v1 label: corrected category, analysis scope, business category,
                                     catalog attributes and sales span
  vw_itemized_core_medical_v1        medical-scope lines (corrected category medicine, supply or equipment, plus
                                     unclassified that may be medicines) for product, medicine and planning analysis
  dim_equivalent_product_v1          equivalent-product groups (same generic, strength, form)
  mart_business_category_monthly_v1  every line: month x scope x business category x subcategory, routine / large split
Large order = the delivery receipt's eligible net in that month is PHP 500,000 or more. Checks: one dim row per Gold v1
label; dim, mart and medical + non-medical equal Gold v1 in total and every month. Run after 07_reference_catalog.
"""
import json

W = 'workspace.medshield_warehouse'
GOLD_V1 = ('workspace.medshield_original_gold_20261026.'
           'original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_itemized_v1')
CATALOG = f'{W}.reference_generic_v2'
LARGE_ORDER_PHP = 500000
MEDICAL = "('medicine', 'medical_supply', 'medical_equipment')"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def one(sql):
    rows = spark.sql(sql).collect()
    require(len(rows) == 1, 'Expected one row from: ' + sql[:80])
    return rows[0].asDict()


# COMMAND ----------

# Decision 063's removal objects are superseded.
spark.sql(f'DROP TABLE IF EXISTS {W}.excluded_non_medical_products_v1')
spark.sql(f'DROP TABLE IF EXISTS {W}.ref_scope_medical_overrides_v1')

spark.sql(f"""CREATE OR REPLACE TEMP VIEW scoped AS
  SELECT g.*, CAST(DATE_TRUNC('MONTH', g.date_delivered) AS DATE) AS calendar_month,
    COALESCE(c.corrected_category, g.product_category) AS corrected_category,
    CASE WHEN COALESCE(c.corrected_category, g.product_category) IN {MEDICAL} THEN 'medical'
         WHEN COALESCE(c.corrected_category, g.product_category) = 'non_medical' THEN 'non_medical'
         WHEN c.business_category = 'Not a product (record label)' THEN 'not_a_product'
         ELSE 'unclassified' END AS analysis_scope,
    COALESCE(c.business_category, 'Unclassified') AS business_category,
    COALESCE(c.business_subcategory, 'Not subdivided') AS business_subcategory
  FROM {GOLD_V1} VERSION AS OF 0 g LEFT JOIN {CATALOG} c ON c.product_label = g.normalized_product""")

spark.sql(f"""CREATE OR REPLACE TABLE {W}.dim_product_v1
  COMMENT 'Product dimension on Gold v1 with corrected categories and business taxonomy v2 (decisions 043-046, 052, 055, 058, 064).' AS
  SELECT s.product_key, s.normalized_product AS product_label, s.corrected_category AS reporting_category,
    s.product_category AS gold_category, c.category_correction_reason, s.analysis_scope, s.business_category, s.business_subcategory,
    c.generic_inn, c.atc_code, c.atc_level1, c.atc_level3, c.therapeutic_group, c.product_subcategory,
    c.generic_evidence_tier, c.status AS catalog_status,
    c.equivalent_group_key, c.equivalent_group_name, CAST(c.equivalent_group_size AS INT) AS equivalent_group_size,
    MIN(s.date_delivered) AS first_sold, MAX(s.date_delivered) AS last_sold, COUNT(*) AS lines,
    SUM(CASE WHEN s.is_net_sales_technically_eligible THEN s.net_sales END) AS net_sales_eligible
  FROM scoped s LEFT JOIN {CATALOG} c ON c.product_label = s.normalized_product
  GROUP BY s.product_key, s.normalized_product, s.corrected_category, s.product_category, c.category_correction_reason, s.analysis_scope,
    s.business_category, s.business_subcategory, c.generic_inn, c.atc_code, c.atc_level1, c.atc_level3, c.therapeutic_group,
    c.product_subcategory, c.generic_evidence_tier, c.status, c.equivalent_group_key, c.equivalent_group_name, c.equivalent_group_size""")

spark.sql(f"""CREATE OR REPLACE VIEW {W}.vw_itemized_core_medical_v1
  COMMENT 'Medical-scope itemized Gold v1 (decision 064): corrected category medicine, medical supply or medical equipment, plus unclassified items that may be medicines. Company revenue totals use vw_itemized_generic_v2.' AS
  SELECT v.* FROM {W}.vw_itemized_generic_v2 v LEFT JOIN {CATALOG} c ON c.product_label = v.normalized_product
  WHERE COALESCE(c.corrected_category, v.product_category) IN {MEDICAL}
     OR (COALESCE(c.corrected_category, v.product_category) = 'unclassified' AND COALESCE(c.business_category, '') <> 'Not a product (record label)')""")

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
  COMMENT 'Monthly sales by analysis scope, business category and subcategory on Gold v1 (decisions 045, 055, 064), with routine / large-order split.' AS
  WITH receipts AS (
    SELECT calendar_month, dr_number, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales ELSE 0 END) AS receipt_net
    FROM scoped WHERE dr_number IS NOT NULL GROUP BY 1, 2)
  SELECT f.calendar_month, f.analysis_scope, f.business_category, f.business_subcategory,
    COUNT(*) AS lines, COUNT(DISTINCT f.normalized_product) AS labels,
    SUM(CASE WHEN f.is_net_sales_technically_eligible THEN f.net_sales ELSE 0 END) AS net_sales,
    SUM(CASE WHEN f.is_gross_margin_technically_eligible THEN f.gross_margin_amount ELSE 0 END) AS gross_margin,
    SUM(CASE WHEN f.is_gross_margin_technically_eligible THEN f.net_sales ELSE 0 END) AS margin_eligible_net_sales,
    SUM(CASE WHEN f.is_net_sales_technically_eligible AND COALESCE(r.receipt_net, 0) < {LARGE_ORDER_PHP} THEN f.net_sales ELSE 0 END) AS routine_net_sales,
    SUM(CASE WHEN f.is_net_sales_technically_eligible AND r.receipt_net >= {LARGE_ORDER_PHP} THEN f.net_sales ELSE 0 END) AS large_order_net_sales
  FROM scoped f LEFT JOIN receipts r ON r.calendar_month = f.calendar_month AND r.dr_number = f.dr_number
  GROUP BY 1, 2, 3, 4""")

# COMMAND ----------

gold = one(f"""SELECT COUNT(DISTINCT normalized_product) AS labels, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS net
               FROM {GOLD_V1} VERSION AS OF 0""")
dim = one(f'SELECT COUNT(*) AS n, COUNT(DISTINCT product_label) AS d, SUM(net_sales_eligible) AS net FROM {W}.dim_product_v1')
mart = one(f"""SELECT SUM(net_sales) AS net, SUM(routine_net_sales) + SUM(large_order_net_sales) AS split_net,
                      COUNT(DISTINCT business_category) AS categories FROM {W}.mart_business_category_monthly_v1""")
core = one(f"""SELECT SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS net FROM {W}.vw_itemized_core_medical_v1""")
by_scope = {r['analysis_scope']: r.asDict() for r in spark.sql(f"""SELECT analysis_scope, COUNT(*) AS labels, SUM(net_sales_eligible) AS net
                                                                 FROM {W}.dim_product_v1 GROUP BY 1""").collect()}
bad_months = one(f"""SELECT COUNT(*) AS n FROM (
    SELECT calendar_month AS m, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales ELSE 0 END) AS g FROM scoped GROUP BY 1) a
  FULL JOIN (SELECT calendar_month AS m, SUM(net_sales) AS s FROM {W}.mart_business_category_monthly_v1 GROUP BY 1) b USING (m)
  WHERE a.g IS NULL OR b.s IS NULL OR ROUND(a.g, 2) <> ROUND(b.s, 2)""")
eq = one(f"""SELECT COUNT(*) AS groups, (SELECT SUM(net_sales_eligible) FROM {W}.dim_product_v1 WHERE equivalent_group_key IS NOT NULL) AS dim_net,
                    SUM(net_sales_eligible) AS net FROM {W}.dim_equivalent_product_v1""")
shares = [r.asDict() for r in spark.sql(f"""SELECT analysis_scope, business_category, ROUND(100 * SUM(net_sales) / SUM(SUM(net_sales)) OVER (), 2) AS share_pct,
                                                  ROUND(SUM(net_sales), 2) AS net FROM {W}.mart_business_category_monthly_v1 GROUP BY 1, 2 ORDER BY 4 DESC""").collect()]
medical_like = sum(float(by_scope[k]['net'] or 0) for k in ('medical', 'unclassified') if k in by_scope)
checks = {
    'one_dim_row_per_gold_label': dim['n'] == dim['d'] == gold['labels'],
    'dim_net_equals_gold_v1': round(dim['net'], 2) == round(gold['net'], 2),
    'mart_net_equals_gold_v1': round(mart['net'], 2) == round(gold['net'], 2),
    'every_month_reconciles': bad_months['n'] == 0,
    'routine_plus_large_equals_net': round(mart['split_net'], 2) == round(mart['net'], 2),
    'core_view_equals_medical_plus_unclassified': round(float(core['net']), 2) == round(medical_like, 2),
    'equivalent_groups_equal_grouped_labels': round(eq['net'] or 0, 2) == round(eq['dim_net'] or 0, 2),
}
receipt = {'notebook': '10_product_marts', 'gold_v1_labels': gold['labels'], 'gold_v1_eligible_net': str(gold['net']),
           'by_scope': {k: {'labels': v['labels'], 'eligible_net': str(v['net'])} for k, v in by_scope.items()},
           'core_view_eligible_net': str(core['net']), 'business_categories': mart['categories'],
           'business_category_shares_pct': {f"{r['analysis_scope']}: {r['business_category']}": float(r['share_pct']) for r in shares},
           'checks': checks, 'pass': all(checks.values())}
print(json.dumps(receipt, indent=1))
require(receipt['pass'], 'Product mart checks failed: ' + json.dumps(checks))
dbutils.notebook.exit(json.dumps(receipt))
