"""Build the matched Quezon report from a validated Gold capture."""

import argparse
import csv
from datetime import date
from decimal import Decimal
import hashlib
import json
from pathlib import Path
import re


OUT = Path(__file__).resolve().parent
YEARS = (2025, 2026)
MONTHS = tuple(f'{month:02d}' for month in range(1, 10))
COUNT_FIELDS = ('records', 'net_eligible_records', 'margin_eligible_records', 'unreviewed_records', 'negative_net_records')
AMOUNT_FIELDS = ('net_sales_php', 'gross_profit_php', 'margin_revenue_basis_php', 'positive_net_php', 'negative_net_php')
FIELDS = COUNT_FIELDS + AMOUNT_FIELDS
CONTROL_FIELDS = FIELDS[:4] + AMOUNT_FIELDS[:3]
ZERO = Decimal(0)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def amount(value):
    if value is None:
        return None
    require(isinstance(value, str) and re.fullmatch(r'-?\d+(\.\d{1,6})?', value), 'Invalid Gold amount')
    return Decimal(value)


def measures(row):
    values = {field: int(row[field]) for field in COUNT_FIELDS}
    values.update({field: amount(row[field]) for field in AMOUNT_FIELDS})
    net_count, margin_count = values['net_eligible_records'], values['margin_eligible_records']
    require(int(row['invalid_records']) == 0 and 0 <= margin_count <= net_count <= values['records']
            and 0 <= values['unreviewed_records'] <= values['records']
            and 0 <= values['negative_net_records'] <= net_count and values['records'] > 0,
            'Invalid Gold eligibility or identity')
    require((values['net_sales_php'] is not None) == (net_count > 0), 'Missing sales must stay blank')
    require(all((values[field] is not None) == (margin_count > 0) for field in AMOUNT_FIELDS[1:3]),
            'Unsupported margin pairs must stay blank')
    positive, negative = values['positive_net_php'], values['negative_net_php']
    require(positive is not None and positive >= 0 and negative is not None and negative <= 0
            and positive + negative == (values['net_sales_php'] or ZERO), 'Signed net does not reconcile')
    return values


def indexed(rows, grain):
    groups = {}
    for row in rows:
        year = int(row['study_year'])
        require(year in YEARS, 'Unexpected study year')
        if grain == 'month':
            label = row['month']
            require(label in [f'{year}-{month}' for month in MONTHS], 'Unexpected month')
        elif grain == 'product':
            label = row['product_label']
            require(isinstance(label, str) and bool(label.strip()), 'Invalid recorded product label')
        else:
            day, key = row['delivery_date'], row['reference_key']
            actual_date = date.fromisoformat(day)
            require(actual_date.year == year and actual_date.month <= 9 and
                    (key is None or re.fullmatch(r'[0-9a-f]{64}', key)), 'Invalid anonymized delivery group')
            label = (day, key)
        require((year, label) not in groups, f'Duplicate {grain} aggregate')
        groups[year, label] = measures(row)
    return groups


def totals(rows):
    return {field: sum(values) if (values := [row[field] for row in rows if row[field] is not None])
            else (0 if field in COUNT_FIELDS else None) for field in FIELDS}


def delta(base, target):
    return (target or ZERO) - (base or ZERO)


def ratio(numerator, denominator):
    return (100 * numerator / denominator).quantize(Decimal('.000001')) if numerator is not None and denominator else None


def summarized(row):
    return dict(row, held_records=row['records'] - row['net_eligible_records'],
                gross_margin_pct=ratio(row['gross_profit_php'], row['margin_revenue_basis_php']))


def match_controls(capture, months):
    expected_periods = {f'{year}-{month}' for year in YEARS for month in MONTHS}
    controls = {row['period']: row for row in capture['controls']}
    require(len(capture['controls']) == len(controls) and set(controls) == expected_periods
            and {period for _, period in months} == expected_periods, 'Missing or duplicate observed month')
    for (_, period), value in months.items():
        control = controls[period]
        require(control['area'] == 'QUEZON' and control['region'] == 'CALABARZON', 'Area control changed')
        require(value['net_eligible_records'] > 0, 'Required matched month has no eligible sales')
        for field in CONTROL_FIELDS:
            expected = int(control[field]) if field in COUNT_FIELDS else amount(control[field])
            require(value[field] == expected, f'Gold differs from the validated area reader at {period} {field}')


def compare(capture):
    require(capture['scope'] == dict(area='QUEZON', years=list(YEARS), months=list(range(1, 10)),
                                      contracts_excluded=True, unit='PHP') and capture['source']['fact_version'] == 0,
            'Unexpected scope or Delta version')
    months, products, deliveries = (indexed(capture['rows'][grain], grain) for grain in ('month', 'product', 'delivery'))
    match_controls(capture, months)
    annual = {year: totals([row for (y, _), row in months.items() if y == year]) for year in YEARS}
    for groups in (products, deliveries):
        for year in YEARS:
            require(totals([row for (y, _), row in groups.items() if y == year]) == annual[year],
                    'A contribution dimension differs from the matched year control')
    for (year, period), monthly in months.items():
        linked = [row for (y, (day, _)), row in deliveries.items() if y == year and day[:7] == period]
        require(totals(linked) == monthly, f'Delivery breakdown differs from month {period}')

    monthly_rows = []
    for month in MONTHS:
        base_period, target_period = f'2025-{month}', f'2026-{month}'
        base, target = (summarized(months[year, period]) for year, period in zip(YEARS, (base_period, target_period)))
        change = delta(base['net_sales_php'], target['net_sales_php'])
        monthly_rows.append(dict(
            month=month, base_period=base_period, target_period=target_period,
            **{f'{side}_{key}': value for side, row in [('base', base), ('target', target)] for key, value in row.items()},
            net_delta_php=change, yoy_pct=ratio(change, base['net_sales_php']) if base['net_sales_php'] > 0 else None,
        ))

    product_rows = []
    for label in sorted({key for _, key in products}):
        base, target = (products.get((year, label), {}) for year in YEARS)
        base_net, target_net = base.get('net_sales_php'), target.get('net_sales_php')
        product_rows.append(dict(
            product_label=label, base_net_sales_php=base_net, target_net_sales_php=target_net,
            base_source_records=base.get('records', 0), target_source_records=target.get('records', 0),
            base_eligible_records=base.get('net_eligible_records', 0), target_eligible_records=target.get('net_eligible_records', 0),
            net_delta_php=delta(base_net, target_net),
        ))
    product_rows.sort(key=lambda row: (-abs(row['net_delta_php']), row['product_label']))

    delivery_rows = [
        dict(study_year=year, delivery_date=day, reference_key=key, reference_status='linked' if key else 'unlinked',
             **row, net_delta_php=(row['net_sales_php'] or ZERO) * (1 if year == 2026 else -1))
        for (year, (day, key)), row in deliveries.items()
    ]
    delivery_rows.sort(key=lambda row: (-abs(row['net_delta_php']), row['delivery_date'], row['reference_key'] or ''))
    change = delta(annual[2025]['net_sales_php'], annual[2026]['net_sales_php'])
    partitions = {'monthly': monthly_rows, 'product-drivers': product_rows, 'delivery-drivers': delivery_rows}
    bridges = {}
    for name, rows in partitions.items():
        positive = sum(row['net_delta_php'] for row in rows if row['net_delta_php'] > 0)
        negative = sum(row['net_delta_php'] for row in rows if row['net_delta_php'] < 0)
        require(positive + negative == change, f'{name} signed bridge differs')
        bridges[name] = dict(positive_php=positive, negative_php=negative, delta_php=change, rows=len(rows))
    summary = dict(
        scope=capture['scope'], source=capture['source'], years={year: summarized(row) for year, row in annual.items()},
        net_delta_php=change, yoy_pct=ratio(change, annual[2025]['net_sales_php']), bridges=bridges,
    )
    return summary, partitions


def csv_value(key, value):
    if value is None:
        return ''
    if key == 'product_label' and value.lstrip().startswith(('=', '+', '-', '@')):
        return "'" + value
    return str(value)


def output_rows(rows):
    return [{key: csv_value(key, value) for key, value in row.items()} for row in rows]


def run(verify):
    capture_path = OUT / 'capture.json'
    summary, partitions = compare(json.loads(capture_path.read_bytes()))
    summary['capture_sha256'] = digest(capture_path)
    summary = json.loads(json.dumps(summary, default=str))
    paths = {name: OUT / f'{name}.csv' for name in partitions}
    summary_path = OUT / 'report.json'
    if verify:
        require(json.loads(summary_path.read_bytes()) == summary, 'Report differs from reconciled source')
    else:
        require(not any(path.exists() for path in (*paths.values(), summary_path)), 'Output already exists')
    for name, rows in partitions.items():
        expected = output_rows(rows)
        with paths[name].open('r' if verify else 'x', newline='', encoding='utf-8') as stream:
            if verify:
                require(list(csv.DictReader(stream)) == expected, f'{name} CSV differs from the report')
            else:
                writer = csv.DictWriter(stream, list(expected[0]), lineterminator='\n')
                writer.writeheader()
                writer.writerows(expected)
    if not verify:
        with summary_path.open('x', encoding='utf-8', newline='\n') as stream:
            json.dump(summary, stream, indent=2)
            stream.write('\n')
    print('PASS matched source and signed bridges', {name: len(rows) for name, rows in partitions.items()})


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify', action='store_true', help='Recheck the existing CSVs and report against the capture')
    run(parser.parse_args().verify)
