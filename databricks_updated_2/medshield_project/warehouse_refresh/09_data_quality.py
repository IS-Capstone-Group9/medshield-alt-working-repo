# Databricks notebook source
"""Data-quality refresh (replaces outputs/data_quality_20261129/run.ts).

Rebuilds data_quality_checks_v1 from data_quality_checks_20261129.sql and fails the run when a check turns to 'warn'
without a recorded acceptance. Accepted warnings (decision 053): C01 and C02 (lines without net sales, already excluded
from figures) and C11 (medicine lines without a generic, listed for owner review). Run after 07_reference_catalog.
Input: raw SQL copy under SQL_DIR (uploaded by outputs/warehouse_refresh_20261130/deploy.ts).
"""
import json

SQL_FILE = '/Workspace/medshield/medshield_project/warehouse_refresh/sql/data_quality_checks_20261129.sql'
T = 'workspace.medshield_warehouse.data_quality_checks_v1'
ACCEPTED_WARNINGS = {'C01', 'C02', 'C11'}


def require(condition, message):
    if not condition:
        raise ValueError(message)


# COMMAND ----------

with open(SQL_FILE, encoding='utf-8') as f:
    sql = '\n'.join(line for line in f.read().splitlines() if not line.lstrip().startswith('--')).strip().rstrip(';')
spark.sql(sql)

rows = [r.asDict() for r in spark.sql(f"""SELECT check_id, status, records, share_of_abs_net_pct, share_of_rows_pct, description
                                         FROM {T} WHERE check_id LIKE 'C%' ORDER BY check_id""").collect()]
require(len(rows) >= 15, 'Data-quality table has fewer checks than expected')
by_status = {}
for r in rows:
    by_status[r['status']] = by_status.get(r['status'], 0) + 1
unaccepted = sorted(r['check_id'] for r in rows if r['status'] == 'warn' and r['check_id'] not in ACCEPTED_WARNINGS)
receipt = {'notebook': '09_data_quality', 'checks': len(rows), 'by_status': by_status,
           'warnings': [{k: (str(v) if k.startswith('share') else v) for k, v in r.items()} for r in rows if r['status'] == 'warn'],
           'unaccepted_warnings': unaccepted, 'pass': not unaccepted}
print(json.dumps(receipt, indent=1, default=str))
require(receipt['pass'], 'New data-quality warnings need review: ' + ', '.join(unaccepted))
dbutils.notebook.exit(json.dumps(receipt, default=str))
