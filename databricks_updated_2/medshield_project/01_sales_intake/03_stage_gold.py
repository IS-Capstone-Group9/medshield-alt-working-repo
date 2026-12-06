# Databricks notebook source
"""Upload pipeline stage: gold. Build candidate fact, dimensions, mart and the gateway report.

Runs ONE stage for ONE immutable submission and writes only to the isolated
<catalog>.medshield_intake schema. It never changes serving tables, release pins or
the pinned original/historical Gold objects. Parameters: ingestion_id, volume, candidate_schema.
Shared modules live as workspace FILES under /Workspace/medshield/lib: warehouse_pipeline.py, warehouse_runners.py,
controlled_sales_intake.py and original_source_20261026/silver_parser_20261026.py (copy of the reviewed Silver parser).
"""
import sys

sys.path.insert(0, "/Workspace/medshield/lib")

# COMMAND ----------

import warehouse_runners

if "dbutils" in globals() and "spark" in globals():
    warehouse_runners.run_stage(spark, dbutils, "gold")
