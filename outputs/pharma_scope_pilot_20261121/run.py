"""Retrospective one-month-ahead forecast pilot using the frozen PROTOCOL.md."""

import csv
import hashlib
import json
import random
import sys
from collections import defaultdict
from decimal import Decimal
from pathlib import Path
from statistics import fmean

HERE = Path(__file__).resolve().parent
OUTPUTS = HERE.parent
CAPTURE = OUTPUTS / 'forecast_second_chance_20261118'
CATALOG = OUTPUTS / 'catalog_standardization_20261119/catalog_standardized_v2.csv'
CATALOG_SHA = 'af7ec7969dcd6b5975957b5e8129ee73dd070af12f8c2f304c6fec80df118c61'
PROTOCOL_SHA = 'c820955575855d69426232853ab20f10d959ab5e68c789c053e62405e60f6b39'
CATEGORIES = ('medicine', 'medical_supply')
METHODS = ('last_value', 'seasonal_naive_12', 'mean_3', 'mean_6', 'ses_0_30')
CALENDAR = tuple(f'{year}-{month:02}' for year in range(2020, 2027)
                 for month in range(1, 13) if (year, month) <= (2026, 9))
ASSESSMENT = CALENDAR[48:]
BLOCK_LENGTH = 3


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_csv(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def load_sales():
    manifest = json.loads((CAPTURE / 'input_manifest.json').read_text(encoding='utf-8'))
    source = CAPTURE / 'cells.csv'
    if sha256(source) != manifest['cells_sha256'] or sha256(CATALOG) != CATALOG_SHA:
        raise ValueError('Pinned source or catalog checksum differs')
    catalog_rows = read_csv(CATALOG)
    category_by_label = {row['product_label'].strip().upper(): row['reporting_category']
                         for row in catalog_rows}
    if len(category_by_label) != len(catalog_rows):
        raise ValueError('Catalog keys must be unique')

    keys = set()
    category_amounts = defaultdict(lambda: defaultdict(Decimal))
    label_amounts = defaultdict(lambda: defaultdict(Decimal))
    total = Decimal(0)
    line_count = 0
    for row in read_csv(source):
        month, label, flag = row['period'], row['normalized_product'].strip().upper(), row['large']
        key = (month, label, flag)
        if key in keys or flag not in {'0', '1'}:
            raise ValueError('Source cell key or order size flag is invalid')
        keys.add(key)
        category = category_by_label[label]
        amount = Decimal(row['net_php'])
        if not amount.is_finite():
            raise ValueError('Expected finite signed net sales')
        total += amount
        line_count += int(row['lines'])
        if category in CATEGORIES and month in CALENDAR:
            category_amounts[category, 'all_itemized'][month] += amount
            if flag == '0':
                category_amounts[category, 'routine'][month] += amount
                label_amounts[label][month] += amount

    if (manifest['fact_version'] != 0 or len(keys) != manifest['rows'] or line_count != 39286
            or total != Decimal(str(manifest['total_net_php']))):
        raise ValueError('Source identity or financial controls did not reconcile')
    return manifest, category_by_label, category_amounts, label_amounts


def forecasts(history):
    consecutive = []
    for value in reversed(history):
        if value is None:
            break
        consecutive.append(value)
    smooth = None
    if len(consecutive) >= 6:
        ordered = list(reversed(consecutive))
        smooth = ordered[0]
        for value in ordered[1:]:
            smooth = 0.3 * value + 0.7 * smooth
    return {
        'last_value': history[-1],
        'seasonal_naive_12': history[-12],
        'mean_3': fmean(consecutive[:3]) if len(consecutive) >= 3 else None,
        'mean_6': fmean(consecutive[:6]) if len(consecutive) >= 6 else None,
        'ses_0_30': smooth,
    }


def build_cases(scope, category, order_scope, product, observed):
    series = [float(observed[month]) if month in observed else None for month in CALENDAR]
    cases = []
    for index, month in enumerate(ASSESSMENT, start=48):
        actual = series[index]
        predicted = forecasts(series[:index])
        status = 'matched' if None not in predicted.values() else 'incomplete_history'
        if actual is None:
            status = 'no_actual'
        cases.append(dict(scope=scope, category=category, order_scope=order_scope, product=product,
                          month=month, status=status, actual=actual, **predicted))
    return cases


def score(rows, method):
    matched = [row for row in rows if row['status'] == 'matched']
    errors = [row[method] - row['actual'] for row in matched]
    denominator = sum(abs(row['actual']) for row in matched)
    absolute_error = sum(map(abs, errors))
    return {
        'wape': 100 * absolute_error / denominator if denominator else None,
        'bias': 100 * sum(errors) / denominator if denominator else None,
        'mae': absolute_error / len(errors) if errors else None,
        'cases': len(errors),
        'expected': len(rows),
    }


def paired_interval(differences):
    blocks = [sum(differences[i:i + BLOCK_LENGTH])
              for i in range(len(differences) - BLOCK_LENGTH + 1)]
    rng = random.Random(20261117)
    replicates = sorted(sum(blocks[rng.randint(0, len(blocks) - 1)] for _ in range(11)) / len(differences)
                        for _ in range(2000))

    def quantile(probability):
        position = (len(replicates) - 1) * probability
        index = int(position)
        return replicates[index] + (position - index) * (replicates[index + 1] - replicates[index])

    return [quantile(0.0125), quantile(0.9875)]


def summarize_scope(rows, use_guard=False):
    metrics = {method: score(rows, method) for method in METHODS}
    guards = {}
    if use_guard and metrics['mean_6']['cases'] == len(ASSESSMENT):
        for method in METHODS:
            if method == 'mean_6':
                continue
            differences = [abs(row[method] - row['actual']) - abs(row['mean_6'] - row['actual'])
                           for row in rows]
            interval = paired_interval(differences)
            halves = [sum(differences[:16]), sum(differences[16:])]
            bias = metrics[method]['bias']
            guards[method] = dict(interval=interval, halves=halves, **{
                'pass': interval[1] < 0 and bias is not None and abs(bias) <= 5 and max(halves) < 0,
            })
    return {
        'metrics': metrics,
        'guards': guards,
        'sensitivity_2026': {method: score([row for row in rows if row['month'] >= '2026-01'], method)
                             for method in METHODS},
        'status_counts': {status: sum(row['status'] == status for row in rows)
                          for status in ('matched', 'no_actual', 'incomplete_history')},
    }


def run():
    if sha256(HERE / 'PROTOCOL.md') != PROTOCOL_SHA:
        raise ValueError('Frozen protocol checksum differs')
    manifest, category_by_label, category_amounts, label_amounts = load_sales()
    shortlist_file = HERE / 'shortlist.csv'
    shortlist = read_csv(shortlist_file)
    product_keys = {row['normalized_product'] for row in shortlist}
    if len(product_keys) != len(shortlist) or any(
        category_by_label[row['normalized_product']] != row['category'] for row in shortlist
    ):
        raise ValueError('Shortlist has duplicate labels or category conflicts')

    category_summaries = {}
    cases = []
    for category in CATEGORIES:
        for order_scope in ('routine', 'all_itemized'):
            rows = build_cases('category', category, order_scope, '', category_amounts[category, order_scope])
            category_summaries[f'{category}:{order_scope}'] = summarize_scope(rows, use_guard=True)
            cases.extend(rows)

    labels_by_category = {category: [] for category in CATEGORIES}
    label_summaries = []
    for row in shortlist:
        category, label = row['category'], row['normalized_product']
        rows = build_cases('shortlist', category, 'routine', label, label_amounts[label])
        labels_by_category[category].extend(rows)
        label_summaries.append(dict(shortlist=row, **summarize_scope(rows)))
        cases.extend(rows)

    with (HERE / 'monthly_cases.csv').open('w', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(cases[0]))
        writer.writeheader()
        writer.writerows(cases)
    results = {
        'source': manifest,
        'catalog_sha256': CATALOG_SHA,
        'protocol_sha256': PROTOCOL_SHA,
        'shortlist_sha256': sha256(shortlist_file),
        'python': sys.version.split()[0],
        'assessment': list(ASSESSMENT),
        'status': 'retrospective',
        'forecast_approved': False,
        'stock_policy_approved': False,
        'category_scopes': category_summaries,
        'shortlist_scopes': {category: summarize_scope(rows) for category, rows in labels_by_category.items()},
        'shortlist_labels': label_summaries,
    }
    (HERE / 'results.json').write_text(json.dumps(results, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Wrote {len(cases)} forecast cases across {len(category_summaries)} cohorts and {len(shortlist)} labels.')


if __name__ == '__main__':
    run()
