"""Reconstruct family actuals and score forecasts using original rows and Decimal."""

from collections import defaultdict
import csv
from decimal import Decimal
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def read(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def month_index(s):
    year, month = map(int, s.split('-'))
    return 12 * year + month


def statistics(rows, field):
    errors = [Decimal(x[field]) - Decimal(x['actual_php']) for x in rows]
    net = sum(abs(Decimal(x['actual_php'])) for x in rows)
    absolute = sum(map(abs, errors))
    return dict(wape=100 * absolute / net if net else None, bias=100 * sum(errors) / net if net else None,
                mae=absolute / len(errors) if errors else None)


def near(value, expected):
    if expected is None:
        assert value is None
    else:
        assert abs(Decimal(str(value)) - expected) < Decimal('0.000001')


def verify():
    results = json.loads((HERE / 'results.json').read_text())
    names = set(results['families'])
    source = HERE.parent / 'forecast_second_chance_20261118/cells.csv'
    catalog = {r['product_label'].strip().upper(): r for r in read(HERE.parent / 'catalog_standardization_20261119/catalog_standardized_v2.csv')}
    crosswalk_rows = read(HERE.parent / 'whole_catalog_alias_review_20261122/product-crosswalk.csv')
    crosswalk = {r['original_label']: r['analysis_key'] for r in crosswalk_rows}
    titles = {r['analysis_key']: r['representative_label'] for r in crosswalk_rows}
    actuals = defaultdict(lambda: defaultdict(Decimal))
    observed = defaultdict(set)
    all_members = defaultdict(set)
    for row in read(source):
        label = row['normalized_product'].strip().upper()
        period = row['period']
        item = catalog[label]
        family = item['generic_inn'].strip().casefold()
        if item['reporting_category'] == 'medicine' and family in names and period >= '2020-01':
            component = crosswalk[label]
            all_members[family].add(component)
            if row['large'] == '0':
                month = month_index(period)
                actuals[family][month] += Decimal(row['net_php'])
                observed[family, component].add(month)
    membership = []
    for name in sorted(names):
        parts = results['families'][name]
        merged = [member for part in parts for member in part]
        assert len(merged) == len(set(merged)) and set(merged) == all_members[name]
        for i, part in enumerate(parts, 1):
            for member in part:
                membership.append(dict(family=name, component=i, analysis_key=member, representative_label=titles[member]))
        for period, expected in results['family_actual_peso'][name].items():
            assert Decimal(expected) == actuals[name][month_index(period)]
    count = 0
    output = []
    for prefix in ('', 'supplement-'):
        if prefix and not (HERE / 'supplement-results.json').exists():
            continue
        evidence = json.loads((HERE / f'{prefix}results.json').read_text())
        forecasts = defaultdict(list)
        identities = set()
        for row in read(HERE / ('supplement-cases.csv' if prefix else 'forecast-cases.csv')):
            family, t = row['family'], month_index(row['month'])
            identity = (row['model'], family, t)
            assert family in names and identity not in identities and month_index('2024-01') <= t <= month_index('2026-09')
            identities.add(identity)
            near(row['actual_php'], actuals[family][t])
            near(row['mean6_php'], sum(actuals[family][m] for m in range(t - 6, t)) / 6)
            strict = all(set(range(t - 6, t)) <= set().union(*(observed[family, p] for p in part)) for part in results['families'][family])
            assert (row['strict_history'] == 'True') == strict
            forecasts[row['model']].append(row)
        assert set(forecasts) == set(evidence['models'])
        for model, rows in forecasts.items():
            summary = evidence['models'][model]
            assert len(rows) == summary['expected'] == len(names) * 33
            pair = [r for r in rows if r['direct_php'] and r['rollup_php']]
            assert len(pair) == summary['paired']
            assert sum(r['strict_history'] == 'True' for r in pair) == summary['strict_paired']
            assert sum(bool(r['direct_php']) for r in rows) == summary['direct_available']
            assert sum(bool(r['rollup_php']) for r in rows) == summary['rollup_available']
            for key, field in [('direct', 'direct_php'), ('rollup', 'rollup_php'), ('mean6', 'mean6_php')]:
                for metric, value in statistics(pair, field).items():
                    near(summary[key][metric], value)
            if model in ('MEAN3', 'MEAN6', 'MEAN12', 'WMEAN6'):
                assert all(abs(Decimal(r['direct_php']) - Decimal(r['rollup_php'])) < Decimal('0.000001') for r in pair)
            for family in sorted(names):
                family_rows = [r for r in pair if r['family'] == family]
                output.append(dict(model=model, family=family, paired=len(family_rows),
                                   direct_wape=statistics(family_rows, 'direct_php')['wape'],
                                   rollup_wape=statistics(family_rows, 'rollup_php')['wape'],
                                   mean6_wape=statistics(family_rows, 'mean6_php')['wape']))
            count += len(rows)
    with (HERE / 'by-family-scores.csv').open('w', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(output[0]))
        writer.writeheader()
        writer.writerows(output)
    with (HERE / 'component-members.csv').open('w', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(membership[0]))
        writer.writeheader()
        writer.writerows(membership)
    print(f'Verified {len(names)} family ledgers, {count} forecast comparisons, paired denominators and linear identities.')


if __name__ == '__main__':
    verify()
