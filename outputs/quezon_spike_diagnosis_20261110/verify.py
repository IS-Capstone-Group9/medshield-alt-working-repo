"""Check the attached bar labels, both chart datasets, and new audit evidence."""

import csv
from collections import defaultdict
from copy import deepcopy
from decimal import Decimal as D
from fractions import Fraction
import json
from pathlib import Path
import re

from outputs.quezon_analytics_20261110.build import digest
from outputs.quezon_spike_diagnosis_20261110.build import analyse


OUT = Path(__file__).resolve().parent
ARCHIVED = OUT.parent / 'quezon_analytics_20261110'
ACTIVE = OUT.parent / 'quezon_september_20261110'
VIZ = Path('C:/Users/Adrian/.codex/visualizations/2026/11/07/01a1b5e7-3c7d-72e2-85e7-9dece981ce66')
ATTACHMENT = Path('C:/Users/Adrian/AppData/Local/Temp/codex-clipboard-591fb866-4bcd-4974-9bf1-de3789c28748.png')
BAR_LABELS = (
    ('607503.10', '442097.75'), ('218289.00', '288172.40'), ('202090.11', '291139.30'),
    ('261612.50', '180590.70'), ('314790.40', '248519.75'), ('195431.00', '1930021.72'),
    ('473729.10', '305399.70'), ('286911.00', '278629.80'), ('309424.00', '212303.09'),
)
MEASURES = ('net_sales_php', 'gross_profit_php', 'margin_revenue_basis_php',
            'records', 'net_eligible_records', 'margin_eligible_records', 'unreviewed_records')
CHART_FIELDS = ('net_sales_php', 'gross_profit_php', 'gross_margin_pct',
                'net_eligible_records', 'margin_eligible_records')


def csv_rows(directory, name):
    with (directory / f'{name}.csv').open(newline='', encoding='utf-8') as stream:
        return list(csv.DictReader(stream))


def inline(html, key):
    value = re.search(r'const ' + key + r' = (\[.*?\]);', html, re.S).group(1)
    return json.loads(re.sub(r',\s*]', ']', value), parse_float=D)


def verify_chart(path, receipt, directory, months):
    assert digest(path) == receipt
    html = path.read_text(encoding='utf-8')
    assert inline(html, 'months') == months
    for key, file, label in (
        ('products', 'product-drivers', lambda r: r['product_label']),
        ('deliveries', 'delivery-drivers', lambda r: r['delivery_date'] + ' · ' + r['reference_key'][:12]),
    ):
        rows = csv_rows(directory, file)
        selected = [r for r in rows if D(r['net_delta_php']) > 0][:4] + [r for r in rows if D(r['net_delta_php']) < 0][:4]
        assert inline(html, key) == [[label(r), D(r['net_delta_php'])] for r in selected]
    return 10 * len(months) + 16


def check():
    report = json.loads((OUT / 'audit.json').read_bytes())
    capture = json.loads((OUT / 'capture.json').read_bytes())
    prior = json.loads((ARCHIVED / 'capture.json').read_bytes())
    earlier = csv_rows(ARCHIVED, 'monthly')
    current = csv_rows(ACTIVE, 'monthly')
    assert [tuple(D(r[f'{side}_net_sales_php']) for side in ('base', 'target')) for r in earlier] == [
        tuple(map(D, row)) for row in BAR_LABELS
    ]
    old_receipt = json.loads((ARCHIVED / 'verification.json').read_bytes())
    new_receipt = json.loads((ACTIVE / 'verification.json').read_bytes())
    chart_values = verify_chart(
        VIZ / 'quezon-sales-drivers-january-september-historical.html', old_receipt['chart']['sha256'], ARCHIVED,
        [[r['month'], *(D(r[f'{side}_{field}']) for field in CHART_FIELDS for side in ('base', 'target'))] for r in earlier],
    )
    chart_values += verify_chart(
        VIZ / 'quezon-sales-drivers.html', new_receipt['chart']['sha256'], ACTIVE,
        [['09', *(D(row[field]) for field in CHART_FIELDS for row in current)]],
    )

    months = defaultdict(list)
    for row in capture['rows']['detail']:
        months[row['month']].append(row)
    assert len(months) == 18
    cells = 0
    exports = {name: csv_rows(OUT, name) for name in ('month-audit', 'month-product-drivers', 'month-delivery-drivers')}
    for item, old, output in zip(report['months'], earlier, exports['month-audit'], strict=True):
        month = item['month']
        assert old['month'] == output['month'] == month
        total = {}
        for year, side in [(2025, 'base'), (2026, 'target')]:
            part = months[f'{year}-{month}']
            total[year] = {field: sum(Fraction(r[field] or '0') for r in part) for field in MEASURES}
            for field, value in total[year].items():
                assert Fraction(old[f'{side}_{field}']) == value == Fraction(output[f'{side}_{field}'])
                cells += 1
            margin = total[year]['gross_profit_php'] / total[year]['margin_revenue_basis_php'] * 100
            actual = D(margin.numerator) / D(margin.denominator)
            assert D(old[f'{side}_gross_margin_pct']) == D(output[f'{side}_gross_margin_pct']) == actual.quantize(D('.000001'))
            cells += 1
        base, target = total.values()
        delta = target['net_sales_php'] - base['net_sales_php']
        assert delta == Fraction(output['net_delta_php'])
        for name in ('month-product-drivers', 'month-delivery-drivers'):
            assert sum(Fraction(r['net_delta_php']) for r in exports[name] if r['month'] == month) == delta
            cells += 1
        rate = base['gross_profit_php'] / base['margin_revenue_basis_php']
        basis_effect = (target['margin_revenue_basis_php'] - base['margin_revenue_basis_php']) * rate
        rate_effect = target['gross_profit_php'] - target['margin_revenue_basis_php'] * rate
        for name, value in [('basis_effect_php', basis_effect), ('rate_effect_php', rate_effect)]:
            assert D(output[name]) == (D(value.numerator) / D(value.denominator)).quantize(D('.01'))
            cells += 1

    probes = {
        'duplicate detail': (lambda c: c['rows']['detail'].append(c['rows']['detail'][0]), 'Duplicate detail'),
        'wrong month': (lambda c: c['rows']['detail'][0].update(month='2026-11'), 'Invalid detail period'),
        'missing detail': (lambda c: c['rows']['detail'].pop(), 'groups differ'),
        'missing provenance': (lambda c: c['rows']['provenance'].pop(), 'Source-file counts differ'),
    }
    for name, (alter, expected) in probes.items():
        modified = deepcopy(capture)
        alter(modified)
        try:
            analyse(modified, prior)
        except ValueError as exc:
            assert expected in str(exc), (name, str(exc))
        else:
            raise AssertionError(name)
    return dict(status='pass', attached_bar_values=18, attachment_sha256=digest(ATTACHMENT) if ATTACHMENT.is_file() else None,
                checked_months=9, independent_money_count_and_rate_checks=cells,
                existing_chart_numeric_marks=chart_values, failure_probes=list(probes))


if __name__ == '__main__':
    print(json.dumps(check(), indent=2))
