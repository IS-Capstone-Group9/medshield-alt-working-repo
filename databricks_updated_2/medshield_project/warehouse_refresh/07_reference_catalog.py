# Databricks notebook source
"""Catalog reference refresh (replaces outputs/catalog_standardization_20261119/load_warehouse.ts).

Loads the reviewed catalog CSV into reference_generic_v2 (all columns as strings, no SQL literals, so quotes in labels
are safe), rebuilds vw_itemized_generic_v2 on the area view, and checks against reviewed-category Gold v1: one row per
label, every Gold v1 label present, the view equal to Gold v1 in rows and eligible net sales, and the view's category
equal to the catalog's. Decisions 043-046, 050, 052, 055. Run after 08_reference_area.
Input: CATALOG_CSV (uploaded by outputs/warehouse_refresh_20261130/deploy.ts).
"""
import hashlib
import json

import pandas as pd
from pyspark.sql.types import StringType, StructField, StructType

CATALOG_CSV = '/Workspace/medshield/medshield_project/warehouse_refresh/data/catalog_standardized_v2.csv'
W = 'workspace.medshield_warehouse'
T = f'{W}.reference_generic_v2'
GOLD_V1 = ('workspace.medshield_original_gold_20261026.'
           'original_fd95b9e3abab028c8e41_catalog_ece3e324e4fadfef_itemized_v2')
VIEW_COLUMNS = ('generic_inn', 'atc_code', 'atc_level1', 'atc_level3', 'strength_from_label', 'dosage_form_from_label',
                'generic_evidence_tier', 'billed_unit_estimate', 'items_per_billed_unit_latest', 'confidence_latest',
                'standard_product_label', 'unit_status')
EXTRA_COLUMNS = ('therapeutic_group', 'product_subcategory', 'business_category', 'business_subcategory')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def one(sql):
    rows = spark.sql(sql).collect()
    require(len(rows) == 1, 'Expected one row from: ' + sql[:80])
    return rows[0].asDict()


# COMMAND ----------

with open(CATALOG_CSV, 'rb') as f:
    raw = f.read()
catalog = pd.read_csv(CATALOG_CSV, dtype=str, keep_default_na=False, encoding='utf-8')
require(len(catalog) > 0, 'Catalog CSV is empty')
require(catalog['product_label'].is_unique, 'Duplicate product labels in the catalog')
require(set(VIEW_COLUMNS + EXTRA_COLUMNS + ('product_label', 'reporting_category')) <= set(catalog.columns), 'Catalog columns missing')
known = {'medicine', 'medical_supply', 'medical_equipment', 'non_medical', 'unclassified'}
require(set(catalog['reporting_category']) <= known, 'Unknown reporting_category in the catalog')
# Empty strings become NULL (as the earlier loader did); an explicit all-string schema avoids type inference.
schema = StructType([StructField(c, StringType(), True) for c in catalog.columns])
records = [tuple(None if v == '' else v for v in row) for row in catalog.itertuples(index=False, name=None)]
frame = spark.createDataFrame(records, schema)
(frame.write.mode('overwrite').option('overwriteSchema', 'true')
      .option('comment', 'Catalog v2: reviewed categories, generics, ATC and business categories (decisions 043-046, 052).')
      .saveAsTable(T))
# classify_itemized_20261129 pins catalog Delta version 272 of this table: keep its history readable (decision 055).
spark.sql(f"""ALTER TABLE {T} SET TBLPROPERTIES ('delta.logRetentionDuration' = 'interval 3650 days',
                                             'delta.deletedFileRetentionDuration' = 'interval 3650 days')""")

# COMMAND ----------

select_cols = ', '.join(f'g.{c}' for c in VIEW_COLUMNS)
extra_cols = ', '.join(f'g.{c}' for c in EXTRA_COLUMNS)
spark.sql(f"""CREATE OR REPLACE VIEW {W}.vw_itemized_generic_v2
  COMMENT 'Itemized Gold v1 with area classification v2 and catalog v2 (candidates; billed unit estimated from price).' AS
  SELECT v.*, {select_cols}, g.reporting_category AS catalog_reporting_category, {extra_cols}
  FROM {W}.vw_itemized_area_classified_v2 v LEFT JOIN {T} g ON g.product_label = v.normalized_product""")

# COMMAND ----------

table = one(f'SELECT COUNT(*) AS n, COUNT(DISTINCT product_label) AS d FROM {T}')
gold = one(f"""SELECT COUNT(*) AS n, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS net,
                      COUNT(DISTINCT normalized_product) AS labels FROM {GOLD_V1} VERSION AS OF 0""")
missing = one(f"""SELECT COUNT(DISTINCT f.normalized_product) AS n FROM {GOLD_V1} VERSION AS OF 0 f
                  LEFT JOIN {T} g ON g.product_label = f.normalized_product WHERE g.product_label IS NULL""")
view = one(f"""SELECT COUNT(*) AS n, COUNT(DISTINCT source_record_id) AS u,
                      SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS net,
                      COUNT_IF(NOT (product_category <=> catalog_reporting_category)) AS category_mismatch,
                      ROUND(100 * SUM(CASE WHEN is_net_sales_technically_eligible AND generic_inn IS NOT NULL THEN net_sales END)
                            / SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END), 1) AS generic_pct,
                      ROUND(100 * SUM(CASE WHEN is_net_sales_technically_eligible AND atc_code IS NOT NULL THEN net_sales END)
                            / SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END), 1) AS atc_pct
               FROM {W}.vw_itemized_generic_v2""")
checks = {
    'table_rows_equal_csv': table['n'] == len(catalog) == table['d'],
    'every_gold_label_in_catalog': missing['n'] == 0,
    'view_rows_equal_gold': view['n'] == gold['n'] == view['u'],
    'view_net_equals_gold': view['net'] == gold['net'],
    'view_category_equals_catalog': view['category_mismatch'] == 0,
    # Gold v2 stores the categories of this frozen mapping (decision 065); the catalog must agree with it.
    'catalog_matches_gold_v2_mapping': one(f"""SELECT COUNT(*) AS n FROM {T} g FULL JOIN {W}.reference_catalog_mapping_ece3e324e4fadfef m
        ON m.product_label = g.product_label WHERE m.product_label IS NULL OR g.product_label IS NULL OR NOT (m.reporting_category <=> g.reporting_category)""")['n'] == 0,
}
receipt = {'notebook': '07_reference_catalog', 'catalog_sha256': hashlib.sha256(raw).hexdigest(), 'catalog_rows': table['n'],
           'gold_v1_rows': gold['n'], 'gold_v1_labels': gold['labels'], 'gold_v1_eligible_net': str(gold['net']),
           'net_share_with_generic_pct': float(view['generic_pct']), 'net_share_with_atc_pct': float(view['atc_pct']),
           'checks': checks, 'pass': all(checks.values())}
print(json.dumps(receipt, indent=1))
require(receipt['pass'], 'Catalog reference checks failed: ' + json.dumps(checks))
dbutils.notebook.exit(json.dumps(receipt))
