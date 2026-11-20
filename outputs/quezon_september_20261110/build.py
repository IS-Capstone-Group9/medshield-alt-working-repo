"""Reconcile the September-only report against the prior area controls."""

import argparse
import csv
from decimal import Decimal
import json
from pathlib import Path

from outputs.quezon_analytics_20261110 import build as shared


OUT = Path(__file__).resolve().parent
PRIOR = OUT.parent / 'quezon_analytics_20261110' / 'capture.json'
YEARS = (2025, 2026)


def compare(capture, prior):
    require = shared.require
    require(capture['scope'] == dict(prior['scope'], months=[9])
            and capture['source'] == prior['source'], 'Unexpected September scope or source identity')
    month, products, deliveries = (
        shared.indexed(capture['rows'][grain], grain) for grain in ('month', 'product', 'delivery')
    )
    expected = {(year, f'{year}-09') for year in YEARS}
    require(set(month) == expected, 'Both September months must be present')
    require(all(day.startswith(f'{year}-09-') for year, (day, _) in deliveries), 'Delivery outside September')
    controls = {row['period']: row for row in prior['controls']}
    period_totals = {}
    for (year, period), value in month.items():
        require(value['net_eligible_records'] > 0, 'September has no eligible sales')
        for field in shared.CONTROL_FIELDS:
            expected_value = controls[period][field]
            expected_value = int(expected_value) if field in shared.COUNT_FIELDS else shared.amount(expected_value)
            require(value[field] == expected_value, f'September control differs at {period} {field}')
        for groups in (products, deliveries):
            require(shared.totals([row for (y, _), row in groups.items() if y == year]) == value,
                    f'September contributions differ in {period}')
        period_totals[year] = shared.summarized(value)

    product_rows = []
    for label in sorted({label for _, label in products}):
        base, target = (products.get((year, label), {}) for year in YEARS)
        a, b = base.get('net_sales_php'), target.get('net_sales_php')
        product_rows.append(dict(product_label=label, base_net_sales_php=a, target_net_sales_php=b,
                                 base_source_records=base.get('records', 0), target_source_records=target.get('records', 0),
                                 base_eligible_records=base.get('net_eligible_records', 0),
                                 target_eligible_records=target.get('net_eligible_records', 0),
                                 net_delta_php=shared.delta(a, b)))
    product_rows.sort(key=lambda row: (-abs(row['net_delta_php']), row['product_label']))
    delivery_rows = [
        dict(study_year=year, delivery_date=day, reference_key=key, reference_status='linked' if key else 'unlinked',
             **row, net_delta_php=(row['net_sales_php'] or shared.ZERO) * (1 if year == 2026 else -1))
        for (year, (day, key)), row in deliveries.items()
    ]
    delivery_rows.sort(key=lambda row: (-abs(row['net_delta_php']), row['delivery_date'], row['reference_key'] or ''))
    base_net, target_net = (period_totals[y]['net_sales_php'] for y in YEARS)
    delta = shared.delta(base_net, target_net)
    bridges = {}
    for name, rows in [('product-drivers', product_rows), ('delivery-drivers', delivery_rows)]:
        signed = [row['net_delta_php'] for row in rows]
        require(sum(signed) == delta, f'{name} signed change differs')
        bridges[name] = dict(positive_php=sum(n for n in signed if n > 0),
                             negative_php=sum(n for n in signed if n < 0), rows=len(rows))
    earlier = [shared.measures(row) for row in prior['rows']['month']
               if row['study_year'] == '2026' and row['month'] < '2026-09']
    base_margin, target_margin = (period_totals[y]['gross_margin_pct'] for y in YEARS)
    margin_change = target_margin - base_margin if base_margin is not None and target_margin is not None else None
    summary = dict(scope=capture['scope'], source=capture['source'], years=period_totals,
                   net_delta_php=delta, yoy_pct=shared.ratio(delta, base_net) if base_net > 0 else None,
                   gross_margin_change_pp=margin_change,
                   bridges=bridges, earlier_2026_warehouse_rows=shared.totals(earlier))
    monthly = [dict(period=f'{year}-09', **period_totals[year]) for year in YEARS]
    return summary, {'monthly': monthly, 'product-drivers': product_rows, 'delivery-drivers': delivery_rows}


def run(verify):
    capture_path = OUT / 'capture.json'
    capture = json.loads(capture_path.read_bytes())
    shared.require(shared.digest(PRIOR) == capture['prior_capture_sha256'], 'Prior verified capture changed')
    summary, partitions = compare(capture, json.loads(PRIOR.read_bytes()))
    summary['capture_sha256'] = shared.digest(capture_path)
    summary = json.loads(json.dumps(summary, default=str))
    summary_path = OUT / 'report.json'
    if not verify:
        shared.require(not any(path.exists() for path in (summary_path, *(OUT / f'{name}.csv' for name in partitions))),
                       'Output already exists')
    for name, rows in partitions.items():
        expected = shared.output_rows(rows)
        with (OUT / f'{name}.csv').open('r' if verify else 'x', newline='', encoding='utf-8') as stream:
            if verify:
                shared.require(list(csv.DictReader(stream)) == expected, f'{name} CSV differs')
            else:
                writer = csv.DictWriter(stream, list(expected[0]), lineterminator='\n')
                writer.writeheader()
                writer.writerows(expected)
    if verify:
        shared.require(json.loads(summary_path.read_bytes()) == summary, 'Report differs')
    else:
        with summary_path.open('x', encoding='utf-8', newline='\n') as stream:
            json.dump(summary, stream, indent=2)
            stream.write('\n')
    print(f"PASS September controls and exports, signed net delta {Decimal(summary['net_delta_php']):.2f} PHP")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify', action='store_true')
    run(parser.parse_args().verify)
