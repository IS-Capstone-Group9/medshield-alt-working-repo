"""Read back point scores, source totals, historical tests, and association coverage."""
import csv
from decimal import Decimal
import hashlib
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent


def load(name):
    return json.loads((HERE / name).read_text(encoding='utf-8'), parse_float=Decimal)


def check():
    data = load('coverage-and-buyers.json')
    association = load('association.json')['tests']
    assert len(data['months']) == 66 and len(association) == 128
    assert len({(x['end_year'], x['disease'], x['category'], x['geography'], x['lag']) for x in association}) == 128
    ranked = sorted((r for r in association if r['p'] is not None), key=lambda row: row['p'])
    floor = Decimal(0)
    for i, row in enumerate(ranked):
        floor = min(Decimal(1), max(floor, row['p'] * (128 - i)))
        assert abs(floor - row['holm']) < Decimal('1e-12') and row['n'] >= 18
    with (HERE.parent / 'pharma_scope_pilot_20261121/monthly_cases.csv').open(encoding='utf-8', newline='') as stream:
        prior = {(r['category'], r['order_scope'], r['month']): Decimal(r['actual'])
                 for r in csv.DictReader(stream) if r['scope'] == 'category'}
    count = 0
    for cat in ('medicine', 'medical_supply'):
        for stream in ('routine', 'all_itemized'):
            forecast = load(f'{cat}_{stream}.json')
            assert not forecast['approved'] and forecast['source']['dataset_id'] == data['dataset_id']
            months = [m for m in forecast['actual'] if m >= '2024-01']
            assert len(months) == 33
            for m in months:
                assert forecast['actual'][m] == prior[cat, stream, m]
            for model, row in forecast['models'].items():
                point = forecast['forecast'][model]
                assert len(point) == 57
                cases = [m for m in months if point.get(m) is not None]
                assert row['assessment']['cases'] == len(cases)
                if not cases:
                    assert row['assessment']['wape'] is None
                    continue
                diffs = [point[m] - forecast['actual'][m] for m in cases]
                den = sum(abs(forecast['actual'][m]) for m in cases)
                abs_errors = sum(map(abs, diffs))
                for metric, value in [('wape', 100 * abs_errors / den), ('bias', 100 * sum(diffs) / den),
                                      ('mae_php', abs_errors / len(cases))]:
                    assert abs(value - row['assessment'][metric]) < Decimal('0.000001'), (cat, stream, model, metric)
                if 'interval_php' in row:
                    assert row['historical_pass'] == (row['interval_php'][1] < 0 and abs(row['assessment']['bias']) <= 5
                                                      and max(row['half_difference_php']) < 0)
                count += 1
    original_alias = HERE.parent / 'pharma_scope_pilot_20261121/mapped_medicine_results.json'
    assert (HERE / 'mapped_medicine_results.json').read_bytes() == original_alias.read_bytes()
    checked_replays = 0
    for file in ('replay-receipts.json', 'supplemental-replays.json', 'pd3-receipts.json'):
        if not (HERE / file).exists():
            continue
        for receipt in load(file):
            if receipt['fresh_sha256']:
                digest = hashlib.sha256((HERE / receipt['result']).read_bytes()).hexdigest()
                assert digest == receipt['fresh_sha256']
                if not receipt['exact']:
                    fresh = HERE / receipt['result']
                    original = HERE.parent / receipt['job'].split('__')[0] / fresh.name
                    compare_archive(load(fresh), load(original))
                checked_replays += 1
    print(f'Verified 132 actuals, {count} scored forecast settings, {len(ranked)} association p-values, alias replay, and {checked_replays} historical artifacts.')


def compare_archive(a, b):
    runtime_metadata = {'revision', 'elapsed_seconds', 'created_at', 'generated_at', 'captured_at'}
    if isinstance(a, dict) and isinstance(b, dict):
        assert a.keys() - runtime_metadata == b.keys() - runtime_metadata
        for key in a.keys() - runtime_metadata:
            compare_archive(a[key], b[key])
    elif isinstance(a, list) and isinstance(b, list):
        assert len(a) == len(b)
        for x, y in zip(a, b):
            compare_archive(x, y)
    elif type(a) in (Decimal, int) and type(b) in (Decimal, int):
        assert math.isclose(a, b, rel_tol=1e-10, abs_tol=1e-6)
    else:
        assert a == b, (a, b)


if __name__ == '__main__':
    check()
