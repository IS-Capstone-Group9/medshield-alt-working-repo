"""Reconcile recorded Quezon month and driver evidence without changing source data."""

import argparse
from collections import defaultdict
import csv
from datetime import date
from decimal import Decimal
import json
from pathlib import Path
import re
from statistics import quantiles

from outputs.quezon_analytics_20261110 import build as shared


OUT = Path(__file__).resolve().parent
PRIOR = OUT.parent / 'quezon_analytics_20261110' / 'capture.json'
YEARS = (2025, 2026)
CENT = Decimal('.01')
SALES_CHANGE = Decimal('50000')
MARGIN_CHANGE = Decimal('5')
MARGIN_SUPPORT = Decimal('90')
require = shared.require


def grouped(rows, key):
    buckets = defaultdict(list)
    for row in rows:
        buckets[key(row)].append(row)
    return {label: shared.totals(group) for label, group in buckets.items()}


def detail_rows(capture):
    seen = set()
    rows = []
    for row in capture['rows']['detail']:
        year, period, day, label, key = (int(row['study_year']), row['month'], row['delivery_date'],
                                          row['product_label'], row['reference_key'])
        require(year in YEARS and day[:7] == period and date.fromisoformat(day).year == year
                and date.fromisoformat(day).month in range(1, 10), 'Invalid detail period')
        require(isinstance(label, str) and label.strip() and
                (key is None or re.fullmatch(r'[0-9a-f]{64}', key)), 'Invalid product or reference key')
        identity = (period, day, label, key)
        require(identity not in seen, 'Duplicate detail group')
        seen.add(identity)
        rows.append(dict(year=year, period=period, delivery_date=day, product_label=label, reference_key=key,
                         **shared.measures(row)))
    return rows


def reconcile(capture, prior, rows):
    require(capture['source'] == prior['source'] and capture['scope'] == prior['scope'], 'Source or scope changed')
    definitions = (
        ('month', lambda row: (row['year'], row['period'])),
        ('product', lambda row: (row['year'], row['product_label'])),
        ('delivery', lambda row: (row['year'], (row['delivery_date'], row['reference_key']))),
    )
    controls = {}
    for grain, key in definitions:
        actual = grouped(rows, key)
        require(actual == shared.indexed(prior['rows'][grain], grain), f'{grain} groups differ from verified capture')
        controls[grain] = actual
    return controls


def provenance(capture, months):
    seen = set()
    rows = []
    for row in capture['rows']['provenance']:
        year, month = int(row['study_year']), row['month']
        file_id, status = row['source_file_sha256'], row['source_data_status']
        key = year, month, file_id, status
        require(key not in seen and (year, month) in months
                and file_id and re.fullmatch(r'[0-9a-f]{64}', file_id), 'Invalid source provenance group')
        seen.add(key)
        rows.append(dict(year=year, period=month, file_sha256=file_id, status=status, **shared.measures(row)))
    require(grouped(rows, lambda row: (row['year'], row['period'])) == months, 'Source-file counts differ from months')
    early = [r for r in rows if r['year'] == 2026 and r['period'] < '2026-09']
    september = [r for r in rows if r['period'] == '2026-09']
    return dict(groups=rows, earlier_2026=shared.totals(early), september_2026=shared.totals(september),
                early_and_september_file_hashes=sorted({r['file_sha256'] for r in early} &
                                                       {r['file_sha256'] for r in september}))


def top_day(rows, net):
    days = grouped(rows, lambda row: row['delivery_date'])
    day = max(sorted(days), key=lambda key: days[key]['net_sales_php'] or shared.ZERO)
    values = days[day]
    refs = {r['reference_key'] for r in rows if r['delivery_date'] == day and r['reference_key'] is not None}
    return dict(date=day, net_php=values['net_sales_php'], share_pct=shared.ratio(values['net_sales_php'], net),
                records=values['records'], linked_references=len(refs),
                margin_unsupported_records=values['net_eligible_records'] - values['margin_eligible_records'],
                margin_unsupported_net_php=shared.delta(values['margin_revenue_basis_php'], values['net_sales_php']))


def financial_bridge(base, target, products):
    base_basis, target_basis = (row['margin_revenue_basis_php'] for row in (base, target))
    require(base_basis and base_basis > 0 and target_basis and target_basis > 0, 'Missing positive paired basis')
    base_rate = base['gross_profit_php'] / base_basis
    basis = (target_basis - base_basis) * base_rate
    rate = target['gross_profit_php'] - target_basis * base_rate
    delta = target['gross_profit_php'] - base['gross_profit_php']
    require(abs(basis + rate - delta) <= Decimal('.000001'), 'Paired gross profit bridge differs')
    labels = [(label, (row['gross_profit_php'] or shared.ZERO)
               - (row['margin_revenue_basis_php'] or shared.ZERO) * base_rate) for label, row in products.items()]
    require(abs(sum(value for _, value in labels) - rate) <= Decimal('.000001'), 'Product rate contribution differs')
    worst = sorted(labels, key=lambda pair: (pair[1], pair[0]))[:3]
    return dict(gross_profit_delta_php=delta, basis_effect_php=basis.quantize(CENT), rate_effect_php=rate.quantize(CENT),
                largest_negative_target_rate_contributions=[
                    dict(product_label=label, effect_php=value.quantize(CENT)) for label, value in worst if value < 0
                ])


def upper_fence(values):
    lower, _, upper = quantiles(values, n=4, method='inclusive')
    return upper + Decimal('1.5') * (upper - lower)


def analyse(capture, prior):
    rows = detail_rows(capture)
    controls = reconcile(capture, prior, rows)
    lineages = provenance(capture, controls['month'])
    fences = {year: upper_fence([value['net_sales_php'] for (y, _), value in controls['month'].items() if y == year])
              for year in YEARS}
    report, month_export, product_export, delivery_export = [], [], [], []
    for month in shared.MONTHS:
        base, target = [shared.summarized(controls['month'][year, f'{year}-{month}']) for year in YEARS]
        parts = {year: [row for row in rows if row['period'] == f'{year}-{month}'] for year in YEARS}
        by_product = {year: grouped(parts[year], lambda row: row['product_label']) for year in YEARS}
        labels = set(by_product[2025]) | set(by_product[2026])
        product_drivers = []
        for label in sorted(labels):
            a, b = (by_product[year].get(label, {}) for year in YEARS)
            x, y = a.get('net_sales_php'), b.get('net_sales_php')
            product_drivers.append(dict(month=month, product_label=label, base_net_php=x, target_net_php=y,
                                        base_records=a.get('records', 0), target_records=b.get('records', 0),
                                        net_delta_php=shared.delta(x, y)))
        product_drivers.sort(key=lambda row: (-abs(row['net_delta_php']), row['product_label']))
        delivery_drivers = [
            dict(month=month, study_year=year, delivery_date=day, reference_key=key, **value,
                 net_delta_php=(value['net_sales_php'] or shared.ZERO) * (1 if year == 2026 else -1))
            for year in YEARS for (day, key), value in grouped(parts[year], lambda row: (row['delivery_date'], row['reference_key'])).items()
        ]
        delivery_drivers.sort(key=lambda row: (-abs(row['net_delta_php']), row['delivery_date'], row['reference_key'] or ''))
        net = target['net_sales_php'] - base['net_sales_php']
        require(sum(row['net_delta_php'] for row in product_drivers) == net
                and sum(row['net_delta_php'] for row in delivery_drivers) == net, 'Signed month contributions differ')
        margin = target['gross_margin_pct'] - base['gross_margin_pct']
        base_support = shared.ratio(base['margin_revenue_basis_php'], base['net_sales_php'])
        target_support = shared.ratio(target['margin_revenue_basis_php'], target['net_sales_php'])
        flags = [label for label, condition in (
            ('2025 high sales level', base['net_sales_php'] > fences[2025]),
            ('2026 high sales level', target['net_sales_php'] > fences[2026]),
            ('material net change', abs(net) >= SALES_CHANGE),
            ('material margin change', abs(margin) >= MARGIN_CHANGE),
            ('low paired revenue support', min(base_support, target_support) < MARGIN_SUPPORT),
        ) if condition]
        scope = 'confirmed September collection' if month == '09' else 'warehouse-only comparison'
        bridge = financial_bridge(base, target, by_product[2026])
        peak_base, peak_target = (top_day(parts[year], row['net_sales_php']) for year, row in zip(YEARS, (base, target)))
        headline = dict(month=month, scope=scope, net_delta_php=net, yoy_pct=shared.ratio(net, base['net_sales_php']),
                        gross_margin_change_pp=margin, base_paired_revenue_support_pct=base_support,
                        target_paired_revenue_support_pct=target_support, flags=' | '.join(flags),
                        base_top_date=peak_base['date'], target_top_date=peak_target['date'],
                        target_top_date_net_php=peak_target['net_php'], target_top_date_share_pct=peak_target['share_pct'],
                        shared_exact_labels=len(set(by_product[2025]) & set(by_product[2026])))
        report.append(dict(headline, base=base, target=target, base_top_day=peak_base, target_top_day=peak_target,
                           gross_profit_bridge=bridge,
                           top_product_increases=[r for r in product_drivers if r['net_delta_php'] > 0][:3],
                           top_product_decreases=[r for r in product_drivers if r['net_delta_php'] < 0][:3]))
        month_export.append(dict(
            headline,
            **{f'{side}_{field}': value for side, result in [('base', base), ('target', target)] for field, value in result.items()},
            **{name: value for name, value in bridge.items() if name.endswith('_php')},
        ))
        product_export.extend(product_drivers)
        delivery_export.extend(delivery_drivers)
    return dict(source=capture['source'], screens=dict(
        high_sales_level_fences_php=fences, minimum_abs_net_change_php=SALES_CHANGE,
        minimum_abs_gross_margin_change_pp=MARGIN_CHANGE, minimum_paired_revenue_support_pct=MARGIN_SUPPORT,
    ), months=report, provenance=lineages), {
        'month-audit': month_export, 'month-product-drivers': product_export, 'month-delivery-drivers': delivery_export,
    }


def run(verify):
    source = OUT / 'capture.json'
    capture = json.loads(source.read_bytes())
    require(capture['prior_capture_sha256'] == shared.digest(PRIOR), 'Prior capture changed')
    summary, exports = analyse(capture, json.loads(PRIOR.read_bytes()))
    summary = json.loads(json.dumps(dict(summary, capture_sha256=shared.digest(source)), default=str))
    report_path = OUT / 'audit.json'
    paths = {name: OUT / f'{name}.csv' for name in exports}
    if verify:
        require(json.loads(report_path.read_bytes()) == summary, 'Audit summary differs')
    else:
        require(not any(path.exists() for path in (*paths.values(), report_path)), 'Audit already exists')
    for name, rows in exports.items():
        expected = shared.output_rows(rows)
        with paths[name].open('r' if verify else 'x', encoding='utf-8', newline='') as stream:
            if verify:
                require(list(csv.DictReader(stream)) == expected, f'{name} differs')
            else:
                writer = csv.DictWriter(stream, list(expected[0]), lineterminator='\n')
                writer.writeheader()
                writer.writerows(expected)
    if not verify:
        with report_path.open('x', encoding='utf-8', newline='\n') as stream:
            json.dump(summary, stream, indent=2)
            stream.write('\n')
    print('PASS nine audited months and all signed exports', {name: len(rows) for name, rows in exports.items()})


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify', action='store_true')
    run(parser.parse_args().verify)
