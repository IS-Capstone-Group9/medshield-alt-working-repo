"""Independent decimal controls and preservation; all later data are synthetic."""
import hashlib
import json
import sys
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'services'))
from analytics_service import company_php_forward as f
from analytics_service import company_php_snapshot as s

out = Path(__file__).parent
startup = json.loads((out / 'startup.json').read_bytes())
checks = 0
for name, sha in startup['hashes'].items():
    assert hashlib.sha256((ROOT / name).read_bytes()).hexdigest() == sha, name
    checks += 1
design = json.loads((ROOT / 'outputs/company_php_forward_20261031/protocol.json').read_bytes())
f.validate_design(design)
checks += 1
identity = dict(dataset_id='1' * 64, policy_version='original_source_layers_v1_candidate_only',
                source_table='fixture.gold.synthetic_itemized_candidates', delta_version=7,
                receipt_sha256='2' * 64)
request = s.plan(identity, '2026-10')
rows = []
for i in range(82):
    rows.append(dict(row_kind='monthly', month=f'{2020 + i // 12:04d}-{i % 12 + 1:02d}',
                     dataset_id_min='1' * 64, dataset_id_max='1' * 64,
                     policy_min=identity['policy_version'], policy_max=identity['policy_version'],
                     source_records='2', net_eligible_records='1', unreviewed_source_records='1',
                     undated_records='0', invalid_identity_records='0',
                     source_data_status_json='["reviewed","unreviewed"]',
                     net_sales_php='-2.500000' if i == 1 else '0.125000',
                     positive_sales_php='0.000000' if i == 1 else '0.125000',
                     negative_sales_php='-2.500000' if i == 1 else '0.000000'))
control = dict(rows[0], row_kind='control', month=None, source_records='164',
               net_eligible_records='82', unreviewed_source_records='82',
               net_sales_php='7.625000', positive_sales_php='10.125000', negative_sales_php='-2.500000')
raw = f.encoded([control] + rows)
receipt = dict(schema_version=1, source_identity=identity, query_sha256=request['query_sha256'],
               export_sha256=f.digest(raw), verification_status='SYNTHETIC_FIXTURE',
               extracted_at='2026-11-01T01:00:00+08:00', verified_at='2026-11-01T02:00:00+08:00')
snapshot = s.build_snapshot(request, raw, f.encoded(receipt), '2026-11-01T03:00:00+08:00', fixture=True)
for row, original in zip(snapshot['monthly'], rows):
    for name in s.DECIMALS:
        assert row[name] == original[name]
        checks += 1
assert sum(Decimal(r['net_sales_php']) for r in snapshot['monthly']) == Decimal('7.625')
checks += 1
issue = f.build_issue(design, f.encoded(snapshot), '2026-11-01T03:00:00+08:00', fixture=True)
f.validate_issue(design, issue)
for row in issue['predictions']:
    assert row['prediction'] == .125
    checks += 1
source = json.loads(f.BASE.read_bytes())
months = [r['month'] for r in source['monthly'] if r['month'] >= '2020-01']
assert len(months) == 81 and max(months) == '2026-09'
checks += 1
for name in ['services/analytics_service/company_php_snapshot.py', 'services/tests/test_company_php_snapshot.py']:
    assert all(line == line.rstrip() for line in (ROOT / name).read_text().splitlines())
    checks += 1
result = dict(status='PASS', independent_checks=checks, preserved_files=len(startup['hashes']),
              synthetic_fixture_only=True, fixture_months=82, fixture_net_php='7.625000',
              fixture_positive_php='10.125000', fixture_negative_php='-2.500000',
              available_preserved_history_end='2026-09', first_issue_required_history_end='2026-10',
              real_warehouse_extraction_executed=False, real_issue_created=False, real_accuracy_measured=False,
              code_sha256={name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest() for name in
                           ['services/analytics_service/company_php_snapshot.py',
                            'services/tests/test_company_php_snapshot.py']})
(out / 'verification.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
print(json.dumps(result))
