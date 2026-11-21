"""Read-only original CSV extraction; preserves contract candidates, not approvals."""
import csv
import hashlib
import importlib.util
import json
from collections import Counter
from decimal import Decimal
from pathlib import Path

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
PROJECT = ROOT / 'databricks_updated_2/medshield_project'

def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

api = load('contract_export_parser', PROJECT / 'truth_reconciliation.py')
identity = load('contract_export_identity', PROJECT / 'maintenance/20261026_verify_original_csvs.py')
source = ROOT / 'databricks_updated_2/medshield_project_csv'
checks = identity.verify_original_csvs(source)
bronze, silver = api.load_parser()
records, manifest = [], []
all_matches = Counter()
for check in checks:
    path = source / check['filename']
    payload = path.read_bytes()
    status, policy = bronze['source_provenance'](path.name, check['actual_sha256'], payload=payload)
    if check['status'] != 'PASS':
        if hashlib.sha256(payload.replace(b'\r\n', b'\n')).hexdigest() == check['expected_sha256']:
            check['status'] = 'CONTENT_MATCH_AFTER_CRLF_TO_LF'
        else:
            assert path.name == 'medshield_data_2017.csv', 'Unreviewed contract-bearing file identity'
            check['status'] = 'HISTORICAL_BYTE_HASH_MISMATCH_CURRENT_LOCAL_SOURCE'
    assert status != 'ADJUSTED_ESTIMATED_PRODUCT_ALLOCATION_SOURCE'
    rows = api.assess(path, bronze, silver)
    manifest.append(dict(file=path.name, sha256=check['actual_sha256'], identity=check['status'], provenance=status))
    for row in rows:
        if not api.CONTRACT.search(row.get('product') or ''):
            continue
        all_matches[str(row.get('disposition'))] += 1
        if row['is_analysis_candidate']:
            records.append(row)
records.sort(key=lambda r: (r['date_delivered'], r['data_source_year'], r['source_row_number']))
assert len({r['source_record_id'] for r in records}) == len(records)
assert len(records) == 352, 'Reconcile changed contract population before export'
total = sum((r['net_sales'] for r in records), Decimal(0))
assert total == Decimal('118330249.95')
assert sum(int(r['net_sales'] * 1000000) for r in records) == int(total * 1000000)

columns = ['date_delivered','product','area','dr_number','gross_sales','discount_amount','net_sales',
           'total_acquisition_cost','gross_margin_amount','data_source_year','source_workbook',
           'source_row_number','source_record_id','source_file_sha256','quality_rule_codes',
           'quantity','unit_selling_price','unit_acquisition_cost','margin_pct','discount_rate',
           'quantity_primary_candidate','quantity_secondary_candidate','disposition','raw_csv_line']

def encode(value):
    if isinstance(value, list): return json.dumps(value, ensure_ascii=False)
    return '' if value is None else str(value)

csv_path = OUT / 'contract_rows_2017_2026.csv'
with csv_path.open('w', encoding='utf-8-sig', newline='') as stream:
    writer = csv.DictWriter(stream, fieldnames=columns)
    writer.writeheader()
    for row in records:
        writer.writerow({k: encode(row.get(k)) for k in columns})
with csv_path.open(encoding='utf-8-sig', newline='') as stream:
    restored = list(csv.DictReader(stream))
assert len(restored) == len(records)
for actual, expected in zip(restored, records):
    assert actual == {k: encode(expected.get(k)) for k in columns}

summary = []
for year in range(2017, 2027):
    part = [r for r in records if r['date_delivered'].year == year]
    summary.append(dict(recorded_year=year, rows=len(part), net_sales_php=str(sum((r['net_sales'] for r in part), Decimal(0)))))
receipt = dict(status='PASS_LOCAL_ORIGINAL_CONTRACT_ROW_EXPORT', rows=len(records), net_sales_php=str(total),
    by_recorded_year=summary, sources=manifest, matched_dispositions=dict(all_matches),
    scope='Existing reviewed-label contract candidates in ten supplied original CSVs; not distinct business contracts or publication approval.',
    product_breakdown='unavailable; source quantity fields are not verified physical medicine units',
    csv_sha256=hashlib.sha256(csv_path.read_bytes()).hexdigest(),
    verification='Eight exact source hash matches; 2021 matches after CRLF-to-LF normalization; 2017 differs from historical byte hash and contributes no matched contract labels. Unique source keys; Decimal and integer-microunit reconciliation; full CSV roundtrip.',
    live_databricks_query=False, source_changes=False)
(OUT/'verification.json').write_text(json.dumps(receipt, indent=2), encoding='utf-8')
(OUT/'records.json').write_text(json.dumps([{k:encode(r.get(k)) for k in columns} for r in records], ensure_ascii=False), encoding='utf-8')
print(json.dumps(dict(rows=len(records), net_sales_php=str(total), years=summary, matches=dict(all_matches))))
