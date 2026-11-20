"""Explicit offline reconstruction, never a dashboard/provider fallback."""
from collections import defaultdict
from datetime import datetime, timezone
from decimal import Decimal
import hashlib
import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open('x', encoding='utf-8') as handle:
        json.dump(value, handle, indent=2, ensure_ascii=False, allow_nan=False)
        handle.write('\n')


def main():
    project = ROOT / 'databricks_updated_2/medshield_project'
    parser = project / 'original_source_20261026/01_original_sales_bronze_20261026.py'
    acceptance = project.parent / 'category_releases/category_b160d6aad4376d64/category_acceptance.json'
    source_path = ROOT / 'outputs/wp4_forecast_tournament_20261030/source.json'
    spec = importlib.util.spec_from_file_location('offline_original_layers', parser)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    bundle = module.original_bundle(project.parent / 'medshield_project_csv')
    assessed = module.assess_bundle(bundle['raw'])
    accepted = json.loads(acceptance.read_bytes())
    gold = module.gold_candidates(assessed, accepted, bundle['files'])['itemized']
    source = json.loads(source_path.read_bytes())
    expected = {r['month'][:7]: r for r in source['monthly'] if '2020-01' <= r['month'][:7] <= '2026-09'}
    aggregated = defaultdict(lambda: dict(records=0, eligible_records=0, net=Decimal(0)))
    for row in gold:
        month = str(row['date_delivered'])[:7]
        if month not in expected:
            continue
        key = month, row['product_category']
        aggregate = aggregated[key]
        aggregate['records'] += 1
        if row['is_net_sales_technically_eligible']:
            aggregate['eligible_records'] += 1
            aggregate['net'] += Decimal(str(row['net_sales']))
    checks = []
    for month, control in sorted(expected.items()):
        rows = [v for (m, _), v in aggregated.items() if m == month]
        assert rows, 'Missing company month'
        assert sum(v['records'] for v in rows) == int(control['source_records']), 'Monthly record mismatch'
        assert sum(v['eligible_records'] for v in rows) == int(control['net_eligible_records']), 'Monthly eligibility mismatch'
        assert sum((v['net'] for v in rows), Decimal(0)) == Decimal(str(control['net_sales_php'])), 'Monthly financial mismatch'
        checks.append(month)
    hashes = {str(p.relative_to(ROOT)).replace('\\', '/'): sha(p) for p in [parser, acceptance, source_path, Path(__file__)]}
    for row in bundle['files']:
        p = project.parent / 'medshield_project_csv' / row['source_workbook']
        hashes[p.relative_to(ROOT).as_posix()] = sha(p)
    rows = [dict(month=m, product_category=c, records=v['records'], eligible_records=v['eligible_records'],
                 net_sales_php=format(v['net'], 'f') if v['eligible_records'] else None)
            for (m,c),v in sorted(aggregated.items())]
    assert len(checks) == 81
    result = dict(schema_version=1, source='offline_original_layer_reconstruction_reconciled_to_retained_gold',
        generated_at=datetime.now(timezone.utc).isoformat(), fresh_warehouse_query=False,
        live_attempt=dict(status='failed', http_status=400, code='BAD_REQUEST', warehouse_writes=0),
        source_identity=source['source_identity'], input_sha256=hashes,
        accepted_category_manifest_sha256=sha(acceptance), category_mapping_vintage='retrospective_current',
        historical_vintage_verified=False, monthly_conservation=dict(months=81, amount_checks=81,
            record_count_checks=81, eligibility_checks=81, mismatches=0), rows=rows,
        contracts_excluded=True, publication_approved=False, operational_approval=False)
    write(HERE / 'source/categories-offline.json', result)
    fields = sorted({k for r in assessed for k in r})
    write(HERE / 'input-readiness.json', dict(checked_at=result['generated_at'],
        scope='Local original CSVs, reviewed original parser, accepted category package and retained SO2/company Gold schemas; not an exhaustive external-source attestation',
        inspected_source_fields=fields,
        order_timing=dict(status='UNAVAILABLE_IN_INSPECTED_INPUTS', confirmed_order_history=False,
            contract_schedule_history=False, historical_available_at=False,
            reason='Recorded delivery dates are outcomes; no verified pre-issue order, contract-schedule or availability history was found in these inputs. Restricted contract itemization is not requested.'),
        category_history=dict(status='READY_FOR_RETROSPECTIVE_RESEARCH', categories=sorted({r['product_category'] for r in rows}),
            historical_catalog_vintage_verified=False, reconciliation=result['monthly_conservation']),
        input_sha256=hashes, raw_records_exported=False))
    print(json.dumps(dict(status='OFFLINE_CATEGORY_CONSERVATION_PASS', months=81, category_months=len(rows), checks=243)))


if __name__ == '__main__':
    main()
