# Databricks notebook source
"""Area reference refresh (replaces the local outputs/area_* runners).

Runs the area SQL files in their required order, then checks the result against reviewed-category Gold v1:
every Gold v1 area label is classified, every label has a proper-case name, and the area view reads Gold v1 with the
same rows and eligible net sales. Decisions 021, 022, 047, 049, 055, 056.
Inputs: raw copies of the SQL files under SQL_DIR (uploaded by outputs/warehouse_refresh_20261130/deploy.ts).
"""
import json

SQL_DIR = '/Workspace/medshield/medshield_project/warehouse_refresh/sql'
SQL_FILES = [
    'area_classification_20261118.sql',      # v1 table and view (decision 021)
    'area_classification_v2_20261119.sql',   # v2 table: business lines and routes (decision 022)
    'area_region_names_20261129.sql',        # Region IV-B (MIMAROPA) naming
    'area_pharma_quezon_20261129.sql',       # PHARMA is Quezon (decision 047)
    'area_names_20261129.sql',               # proper-case area_name; area view on Gold v1 (decisions 049, 055)
    'area_region_confirmed_20261129.sql',    # MINDORO = MIMAROPA, BICOL = Region V (decision 056)
]
W = 'workspace.medshield_warehouse'
GOLD_V1 = ('workspace.medshield_original_gold_20261026.'
           'original_fd95b9e3abab028c8e41_catalog_376bbbf1b147e4b2_itemized_v1')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def statements(text):
    """Split on lines of ';;' when present (multi-statement files), else one statement; drop '--' comment lines."""
    body = '\n'.join(line for line in text.splitlines() if not line.lstrip().startswith('--'))
    parts = [p.strip() for p in body.split('\n;;') if p.strip()] if '\n;;' in body else [body.strip()]
    return [p.rstrip(';').strip() for p in parts if p.strip()]


def one(sql):
    rows = spark.sql(sql).collect()
    require(len(rows) == 1, 'Expected one row from: ' + sql[:80])
    return rows[0].asDict()


# COMMAND ----------

ran = []
for name in SQL_FILES:
    with open(f'{SQL_DIR}/{name}', encoding='utf-8') as f:
        for stmt in statements(f.read()):
            try:
                spark.sql(stmt)
            except Exception as exc:  # area_names adds a column that exists after the first run
                if 'ADD COLUMNS' in stmt.upper() and ('already exists' in str(exc).lower() or 'FIELD_ALREADY_EXISTS' in str(exc).upper() or 'COLUMN_ALREADY_EXISTS' in str(exc).upper()):
                    continue
                raise
            ran.append(name)
print('statements run:', len(ran))

# COMMAND ----------

gold = one(f"""SELECT COUNT(*) AS n, SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS net
               FROM {GOLD_V1} VERSION AS OF 0""")
view = one(f"""SELECT COUNT(*) AS n, COUNT(DISTINCT source_record_id) AS u,
                      SUM(CASE WHEN is_net_sales_technically_eligible THEN net_sales END) AS net,
                      COUNT_IF(standard_label IS NULL) AS unmapped, COUNT_IF(area_name IS NULL) AS unnamed
               FROM {W}.vw_itemized_area_classified_v2""")
labels = one(f"""SELECT COUNT(*) AS n, COUNT_IF(area_name IS NULL OR area_name = UPPER(area_name)) AS bad
                 FROM {W}.reference_area_classification_v2""")
gold_labels = one(f"""SELECT COUNT(DISTINCT f.area) AS n, COUNT(DISTINCT CASE WHEN c.area_label IS NULL THEN f.area END) AS missing
                      FROM {GOLD_V1} VERSION AS OF 0 f
                      LEFT JOIN {W}.reference_area_classification_v2 c ON c.area_label = f.area""")
source = ' '.join(r[0] for r in spark.sql(f'SHOW CREATE TABLE {W}.vw_itemized_area_classified_v2').collect())

checks = {
    'view_reads_gold_v1': 'catalog_376bbbf1b147e4b2_itemized_v1' in source,
    'view_rows_equal_gold_v1': view['n'] == gold['n'] == view['u'],
    'view_net_equals_gold_v1': view['net'] == gold['net'],
    'no_unmapped_rows': view['unmapped'] == 0 and view['unnamed'] == 0,
    'every_gold_label_classified': gold_labels['missing'] == 0,
    'names_proper_case': labels['bad'] == 0,
}
receipt = {'notebook': '08_reference_area', 'gold_v1_rows': gold['n'], 'gold_v1_eligible_net': str(gold['net']),
           'area_labels': labels['n'], 'gold_area_labels': gold_labels['n'], 'checks': checks, 'pass': all(checks.values())}
print(json.dumps(receipt, indent=1))
require(receipt['pass'], 'Area reference checks failed: ' + json.dumps(checks))
dbutils.notebook.exit(json.dumps(receipt))
