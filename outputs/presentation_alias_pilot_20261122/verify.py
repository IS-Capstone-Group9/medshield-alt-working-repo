"""Independently reconstruct every exported case from the retained itemized rows."""

import csv
from collections import Counter, defaultdict
from decimal import Decimal
from fractions import Fraction
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def read(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def index(month):
    year, value = map(int, month.split('-'))
    return 12 * year + value


def trailing(mapping, target, window):
    available = [mapping[m] for m in range(target - window, target) if m in mapping]
    return sum(available) / window if len(available) == window else None


def same(saved, expected):
    if expected is None:
        assert saved == ''
    else:
        assert abs(Fraction(saved) - expected) < Fraction(1, 10**12)


def verify():
    aliases = read(HERE / 'alias-review.csv')
    labels = {r['original_label']: r for r in aliases}
    assert len(labels) == len(aliases)
    groups = defaultdict(list)
    for r in aliases:
        groups[r['brand'], r['presentation']].append(r['original_label'])
    assert {r['original_label'] for r in aliases if r['brand'] == 'SPEEDA'} == {'SPEEDA', 'SPEEDA 2.5IU/0.5ML'}
    for group, members in groups.items():
        assert len(members) >= 2 and any(labels[label]['match_basis'].startswith('FDA') for label in members), group
    raw = defaultdict(lambda: defaultdict(Fraction))
    merged = defaultdict(lambda: defaultdict(Fraction))
    train = defaultdict(Fraction)
    for r in read(HERE.parent / 'forecast_second_chance_20261118/cells.csv'):
        label = r['normalized_product'].strip().upper()
        if label not in labels:
            continue
        a = labels[label]
        month, value = index(r['period']), Fraction(r['net_php'])
        if '2020-01' <= r['period'] <= '2023-12':
            train[label] += value
        for stream in (['all', 'routine'] if r['large'] == '0' else ['all']):
            raw[stream, label][month] += value
            merged[stream, a['brand'], a['presentation']][month] += value
    for members in groups.values():
        winner = min(members, key=lambda label: (-train[label], label))
        assert [label for label in members if labels[label]['dominant'] == 'True'] == [winner]
    seen = set()
    counts = defaultdict(Counter)
    paired = defaultdict(list)
    for r in read(HERE / 'monthly-cases.csv'):
        stream, group, month, window = r['stream'], (r['brand'], r['presentation']), index(r['month']), int(r['window'])
        key = (stream, window, group, month)
        assert key not in seen and index('2024-01') <= month <= index('2026-09')
        seen.add(key)
        history = merged[stream, *group]
        dominant = next(label for label in groups[group] if labels[label]['dominant'] == 'True')
        actual = history.get(month)
        pool, lead = trailing(history, month, window), trailing(raw[stream, dominant], month, window)
        split = [trailing(raw[stream, label], month, window) for label in groups[group]]
        strict = sum(split) if None not in split else None
        for field, expected in [('actual', actual), ('pooled', pool), ('dominant', lead), ('strict', strict)]:
            same(r[field], expected)
        key = f'{stream}_{window}'
        counts[key]['planned'] += 1
        if actual is not None:
            counts[key]['actual'] += 1
            counts[key]['pooled_available'] += pool is not None
            counts[key]['dominant_available'] += lead is not None
            counts[key]['strict_available'] += strict is not None
            if pool is not None and lead is not None:
                counts[key]['paired'] += 1
                paired[key].append((actual, lead, pool))
    results = json.loads((HERE / 'results.json').read_text(encoding='utf-8'))
    assert len(seen) == len(groups) * 33 * 4
    for key, summary in results['summaries'].items():
        assert all(summary[field] == counts[key][field] for field in ('planned', 'actual', 'dominant_available', 'pooled_available', 'paired', 'strict_available'))
        for name, position in [('dominant', 1), ('pooled', 2)]:
            observations = paired[key]
            if not observations:
                assert summary[name]['wape'] is None
                continue
            error = [row[position] - row[0] for row in observations]
            scale = sum(abs(row[0]) for row in observations)
            metrics = dict(wape=100 * sum(map(abs, error)) / scale, bias=100 * sum(error) / scale, mae=sum(map(abs, error)) / len(error))
            assert all(abs(Decimal(summary[name][m]) - Decimal(v.numerator) / Decimal(v.denominator)) < Decimal('0.000001') for m, v in metrics.items())
    print(f'Verified {len(labels)} labels, {len(groups)} groups, {len(seen)} forecast cases and their pooled scores.')


if __name__ == '__main__':
    verify()
