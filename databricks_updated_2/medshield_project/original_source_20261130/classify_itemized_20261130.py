# Databricks notebook source
"""Classification release v2 (decision 065): apply the corrected catalog categories (decision 064) to the frozen
itemized source as a Silver → Gold candidate. Same verified logic as classify_itemized_20261129 (decision 055); only
the pinned mapping and controls differ. The mapping is a frozen snapshot table (version 0), not a live-catalog version."""

import base64
import hashlib
import json
import zlib
from decimal import Decimal

DATASET_ID = 'e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10'
BASE_BATCH = 'original_fd95b9e3abab028c8e41'
SILVER_SCHEMA = 'workspace.medshield_original_silver_20261026'
GOLD_SCHEMA = 'workspace.medshield_original_gold_20261026'
BASE_SILVER = f'{SILVER_SCHEMA}.{BASE_BATCH}_assessed_rows'
BASE_GOLD = f'{GOLD_SCHEMA}.{BASE_BATCH}_itemized_candidates'
CATALOG = 'workspace.medshield_warehouse.reference_catalog_mapping_ece3e324e4fadfef'
CATALOG_VERSION = 0
MAPPING_SHA256 = 'ece3e324e4fadfef3ee40487cd44b92018e1d0ca1eb293ca5ebf507acf22e000'
RELEASE = f'{BASE_BATCH}_catalog_{MAPPING_SHA256[:16]}'
CLASSIFIED_SILVER = f'{SILVER_SCHEMA}.{RELEASE}_classified'
CANDIDATE_GOLD = f'{GOLD_SCHEMA}.{RELEASE}_itemized_v2'
EXPECTED_ROWS = 40171
EXPECTED_ELIGIBLE = 39286
EXPECTED_NET = Decimal('638015351.530000')
EXPECTED_MIX = {
    'Medical': Decimal('603455719.330000'),
    'Non-Medical': Decimal('31932342.360000'),
    'Unclassified': Decimal('2627289.840000'),
}
KNOWN_CATEGORIES = {'medicine', 'medical_supply', 'medical_equipment', 'non_medical', 'unclassified'}
SILVER_FIELDS = (
    'source_record_id', 'dataset_id', 'normalized_product', 'product_category',
    'assessed_payload_sha256', 'catalog_mapping_sha256',
)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def sha256(value):
    return hashlib.sha256(value).hexdigest()


def reviewed_categories(rows):
    mapping = {}
    for row in rows:
        label, category = row['product_label'], row['reporting_category']
        require(label and label not in mapping, 'Blank or duplicate catalog label')
        require(category in KNOWN_CATEGORIES, 'Missing or unsupported catalog category')
        mapping[label] = category
    digests = sorted(sha256(f'{label}\x1f{category}'.encode()) for label, category in mapping.items())
    require(len(mapping) == 5717 and sha256(''.join(digests).encode()) == MAPPING_SHA256,
            'Reviewed catalog mapping identity changed')
    return mapping


def classify_assessed(row, mapping):
    decoder = zlib.decompressobj()
    payload = decoder.decompress(base64.b64decode(row['payload_b64'], validate=True), 1024 * 1024 + 1)
    require(decoder.eof and not decoder.unused_data and len(payload) <= 1024 * 1024,
            'Malformed or oversized assessed evidence')
    require(sha256(payload) == row['payload_sha256'], 'Assessed evidence checksum mismatch')
    assessed = json.loads(payload)
    require(row['dataset_id'] == assessed['dataset_id'] == DATASET_ID and
            row['record_id'] == assessed['source_record_id'] and assessed['is_analysis_candidate'] is True,
            'Assessed evidence identity or disposition mismatch')
    label = ' '.join((assessed['product'] or '').split()).upper()
    require(label == row['normalized_product'] and sha256(label.encode()) == row['product_key'],
            'Assessed label differs from the frozen itemized product key')
    require(label in mapping, 'Itemized product has no reviewed catalog category')
    return (row['record_id'], DATASET_ID, label, mapping[label], row['payload_sha256'], MAPPING_SHA256)


def snapshot(spark_session, table, version=0):
    return spark_session.read.option('versionAsOf', version).table(table)


def require_same_frame(actual, expected, message):
    actual_types = [(field.name, field.dataType) for field in actual.schema.fields]
    expected_types = [(field.name, field.dataType) for field in expected.schema.fields]
    require(actual_types == expected_types, message + ' (schema)')
    require(not actual.exceptAll(expected).limit(1).count() and
            not expected.exceptAll(actual).limit(1).count(), message + ' (rows)')


def create_or_verify(spark_session, table, frame):
    # Fixed targets only. Concurrent retries verify the same snapshot after creation.
    require(table in {CLASSIFIED_SILVER, CANDIDATE_GOLD}, 'Unrecognized candidate target')
    temp_view = '_medshield_classification_candidate_write'
    frame.createOrReplaceTempView(temp_view)
    try:
        spark_session.sql(f'CREATE TABLE IF NOT EXISTS {table} USING DELTA AS SELECT * FROM {temp_view}')
    finally:
        spark_session.catalog.dropTempView(temp_view)
    require(spark_session.sql(f'DESCRIBE HISTORY {table} LIMIT 1').first()['version'] == 0,
            'Candidate table has been modified since creation')
    saved = snapshot(spark_session, table)
    require_same_frame(saved, frame, 'Candidate readback differs')
    return saved


def run_silver(spark_session):
    from pyspark.sql import functions as F

    catalog = snapshot(spark_session, CATALOG, CATALOG_VERSION).select('product_label', 'reporting_category')
    mapping = reviewed_categories(catalog.collect())
    # Gold v0 supplies scope and independent key controls for this historical migration.
    scope = snapshot(spark_session, BASE_GOLD).select('source_record_id', 'normalized_product', 'product_key')
    assessed = snapshot(spark_session, BASE_SILVER)
    itemized = assessed.join(scope, assessed.record_id == scope.source_record_id, 'inner').select(
        'record_id', 'dataset_id', 'payload_sha256', 'payload_b64', 'normalized_product', 'product_key',
    )
    rows = [classify_assessed(row, mapping) for row in itemized.toLocalIterator()]
    require(len(rows) == EXPECTED_ROWS and len({row[0] for row in rows}) == EXPECTED_ROWS,
            'Classified Silver must cover every itemized record exactly once')
    frame = spark_session.createDataFrame(rows, ', '.join(f'{name} string' for name in SILVER_FIELDS))
    require_same_frame(frame.select('source_record_id'), scope.select('source_record_id'),
                       'Silver source-record scope differs from frozen Gold')
    saved = create_or_verify(spark_session, CLASSIFIED_SILVER, frame)
    return {'table': CLASSIFIED_SILVER, 'version': 0, 'records': saved.count(),
            'labels': saved.agg(F.countDistinct('normalized_product')).first()[0],
            'catalog_table': CATALOG, 'catalog_version': CATALOG_VERSION, 'mapping_sha256': MAPPING_SHA256}


def run_gold(spark_session):
    from pyspark.sql import functions as F

    base = snapshot(spark_session, BASE_GOLD)
    require(spark_session.sql(f'DESCRIBE HISTORY {CLASSIFIED_SILVER} LIMIT 1').first()['version'] == 0,
            'Classified Silver has been modified since creation')
    silver = snapshot(spark_session, CLASSIFIED_SILVER)
    catalog = snapshot(spark_session, CATALOG, CATALOG_VERSION).select(
        F.col('product_label').alias('normalized_product'), F.col('reporting_category').alias('product_category'),
    )
    reviewed_categories(catalog.selectExpr('normalized_product AS product_label',
                                           'product_category AS reporting_category').collect())
    invalid_silver = silver.where(~(F.col('dataset_id').eqNullSafe(F.lit(DATASET_ID)) &
                                    F.col('catalog_mapping_sha256').eqNullSafe(F.lit(MAPPING_SHA256))))
    require(not invalid_silver.limit(1).count(), 'Classified Silver identity mismatch')
    catalog_keys = base.select('source_record_id', 'normalized_product').join(catalog, 'normalized_product')
    require_same_frame(silver.select('source_record_id', 'normalized_product', 'product_category'),
                       catalog_keys.select('source_record_id', 'normalized_product', 'product_category'),
                       'Silver categories differ from the reviewed mapping and frozen scope')

    joined = base.alias('base').join(silver.alias('silver'), ['source_record_id', 'normalized_product'])
    frame = joined.select(*(F.col('silver.product_category') if name == 'product_category' else F.col(f'base.{name}')
                            for name in base.columns))
    stable_fields = [name for name in base.columns if name != 'product_category']
    require_same_frame(frame.select(*stable_fields), base.select(*stable_fields), 'Non-category Gold data changed')
    require_same_frame(frame.limit(0), base.limit(0), 'Gold column names, order or types changed')

    eligible = frame.where('is_net_sales_technically_eligible')
    controls = eligible.agg(F.count('*'), F.sum('net_sales')).first()
    require(frame.count() == EXPECTED_ROWS and tuple(controls) == (EXPECTED_ELIGIBLE, EXPECTED_NET),
            'Gold row or eligible PHP controls differ')
    bucket = (F.when(F.col('product_category') == 'non_medical', 'Non-Medical')
              .when(F.col('product_category') == 'unclassified', 'Unclassified').otherwise('Medical'))
    mix = dict(eligible.groupBy(bucket.alias('bucket')).agg(F.sum('net_sales')).collect())
    require(mix == EXPECTED_MIX, 'Gold category mix differs from the decision 064 corrected categories')
    saved = create_or_verify(spark_session, CANDIDATE_GOLD, frame)
    changed = saved.alias('new').join(base.alias('old'), 'source_record_id').where(
        ~F.col('new.product_category').eqNullSafe(F.col('old.product_category')),
    ).count()
    return {'table': CANDIDATE_GOLD, 'version': 0, 'records': EXPECTED_ROWS,
            'eligible_records': EXPECTED_ELIGIBLE, 'eligible_net_php': str(EXPECTED_NET),
            'category_net_php': {name: str(value) for name, value in sorted(mix.items())},
            'changed_category_records': changed, 'compared_non_category_fields': len(stable_fields),
            'silver_table': CLASSIFIED_SILVER, 'base_gold_table': BASE_GOLD, 'base_version': 0,
            'mapping_sha256': MAPPING_SHA256, 'status': 'PASS_CANDIDATE'}


# COMMAND ----------

if 'spark' in globals() and 'dbutils' in globals():
    dbutils.widgets.dropdown('layer', 'silver', ['silver', 'gold'])
    layer = dbutils.widgets.get('layer')
    require(layer in {'silver', 'gold'}, 'Unsupported layer')
    result = (run_silver if layer == 'silver' else run_gold)(spark)
    print(json.dumps(result, sort_keys=True))
    dbutils.notebook.exit(json.dumps(result, sort_keys=True))
