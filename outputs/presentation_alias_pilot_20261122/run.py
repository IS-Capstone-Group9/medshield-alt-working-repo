"""Conservative, reproducible peso forecast comparison for catalog aliases."""

from collections import defaultdict
import csv
from decimal import Decimal
import hashlib
import json
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
OUTPUTS = HERE.parent
SOURCE = OUTPUTS / 'forecast_second_chance_20261118/cells.csv'
CATALOG = OUTPUTS / 'catalog_standardization_20261119/catalog_standardized_v2.csv'
CATALOG_SHA = 'af7ec7969dcd6b5975957b5e8129ee73dd070af12f8c2f304c6fec80df118c61'
MONTHS = [f'{y}-{m:02d}' for y in range(2020, 2027) for m in range(1, 13) if (y, m) <= (2026, 9)]
STRONG = 'registry: FDA brand and strength'
LEAD = 'registry: FDA brand lead'
SUFFIXES = {'injection': {'IV', 'IM', 'INJECTION', 'INJ', 'IV/IM', 'IM/IV'},
            'tablet': {'TAB', 'TABLET'}, 'capsule': {'CAP', 'CAPSULE'}}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def export(path, rows):
    with path.open('w', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def candidates(catalog):
    labels = defaultdict(list)
    by_brand = defaultdict(set)
    for label, item in catalog.items():
        brand = re.match(r'[A-Z][A-Z-]{2,}\b', label)
        standard = item['standard_product_label'].strip()
        if item['reporting_category'] != 'medicine' or not brand or not standard:
            continue
        parts = standard.split(' | ')
        if len(parts) != 3 or not all(parts):
            continue
        key = (brand[0], standard)
        by_brand[brand[0]].add(standard)
        labels[key].append((label, item, parts[1].upper(), parts[2].lower()))

    groups = {}
    for (brand, presentation), entries in labels.items():
        matched = []
        for label, item, strength, form in entries:
            evidence = item['generic_evidence_tier']
            if not item['generic_inn'] or form == 'form not stated':
                continue
            if label == brand and evidence in (LEAD, STRONG) and len(by_brand[brand]) == 1:
                matched.append((label, 'unique catalog brand shorthand'))
            elif evidence == STRONG:
                prefix = f'{brand} {strength}'
                if label == prefix or (label.startswith(prefix + ' ') and label[len(prefix) + 1:] in SUFFIXES.get(form, set())):
                    matched.append((label, 'FDA brand and explicit matching strength'))
        if len(matched) >= 2 and any(reason.startswith('FDA') for _, reason in matched):
            groups[brand, presentation] = sorted(matched)
    return groups


def average(history, index, window):
    months = MONTHS[index - window:index]
    if all(month in history for month in months):
        return sum(history[month] for month in months) / window
    return None


def score(pairs, key):
    errors = [r[key] - r['actual'] for r in pairs]
    base = sum(abs(r['actual']) for r in pairs)
    return dict(wape=float(100 * sum(map(abs, errors)) / base) if base else None,
                bias=float(100 * sum(errors) / base) if base else None,
                mae=float(sum(map(abs, errors)) / len(errors)) if errors else None)


def summarize(rows):
    joint = [r for r in rows if all(r[k] is not None for k in ('actual', 'dominant', 'pooled'))]
    actual = [r for r in rows if r['actual'] is not None]
    return dict(planned=len(rows), actual=len(actual),
                dominant_available=sum(r['dominant'] is not None for r in actual),
                pooled_available=sum(r['pooled'] is not None for r in actual), paired=len(joint),
                strict_available=sum(r['strict'] is not None for r in actual),
                dominant=score(joint, 'dominant'), pooled=score(joint, 'pooled'))


def run():
    source = json.loads((SOURCE.parent / 'input_manifest.json').read_text(encoding='utf-8'))
    assert sha(SOURCE) == source['cells_sha256'] and sha(CATALOG) == CATALOG_SHA
    catalog_rows = read(CATALOG)
    catalog = {x['product_label'].strip().upper(): x for x in catalog_rows}
    assert len(catalog) == len(catalog_rows)
    streams = defaultdict(lambda: defaultdict(Decimal))
    training = defaultdict(Decimal)
    total = Decimal(0)
    lines = 0
    rows = read(SOURCE)
    keys = set()
    for row in rows:
        label, month, flag = row['normalized_product'].strip().upper(), row['period'], row['large']
        assert label in catalog and flag in {'0', '1'} and (label, month, flag) not in keys
        keys.add((label, month, flag))
        value = Decimal(row['net_php'])
        total += value
        lines += int(row['lines'])
        streams[label, 'all'][month] += value
        if flag == '0':
            streams[label, 'routine'][month] += value
        if '2020-01' <= month <= '2023-12':
            training[label] += value
    assert len(rows) == source['rows'] and lines == 39286 and total == Decimal(str(source['total_net_php']))
    matched = candidates(catalog)
    ranking = sorted(matched, key=lambda k: (-sum(training[label] for label, _ in matched[k]), k))
    selected = [k for k in ranking if any(training[label] > 0 for label, _ in matched[k])][:12]
    speeda = [k for k in matched if k[0] == 'SPEEDA']
    assert len(speeda) == 1
    if speeda[0] not in selected:
        selected.append(speeda[0])

    decisions, evidence = [], []
    for key in selected:
        brand, presentation = key
        group = matched[key]
        dominant = min((label for label, _ in group), key=lambda label: (-training[label], label))
        for label, reason in group:
            decisions.append(dict(brand=brand, presentation=presentation, original_label=label,
                                  catalog_evidence=catalog[label]['generic_evidence_tier'], match_basis=reason,
                                  development_sales_php=training[label], dominant=label == dominant))
        for stream in ('routine', 'all'):
            histories = [streams[label, stream] for label, _ in group]
            pooled = defaultdict(Decimal)
            for history in histories:
                for period, value in history.items():
                    pooled[period] += value
            assert sum(pooled.values()) == sum(sum(h.values()) for h in histories)
            for i, month in enumerate(MONTHS[48:], 48):
                for window in (6, 3):
                    parts = [average(h, i, window) for h in histories]
                    combined = average(pooled, i, window)
                    strict = sum(parts) if None not in parts else None
                    if strict is not None:
                        assert abs(strict - combined) < Decimal('0.00000001')
                    evidence.append(dict(brand=brand, presentation=presentation, stream=stream, window=window,
                                         month=month, actual=pooled.get(month), dominant=average(streams[dominant, stream], i, window),
                                         pooled=combined, strict=strict))
    export(HERE / 'alias-review.csv', decisions)
    export(HERE / 'monthly-cases.csv', evidence)
    summary = {f'{stream}_{w}': summarize([r for r in evidence if r['stream'] == stream and r['window'] == w])
               for stream in ('routine', 'all') for w in (6, 3)}
    results = dict(source=source, catalog_sha=CATALOG_SHA, protocol_sha=sha(HERE / 'PROTOCOL.md'),
                   groups=len(selected), candidate_groups=len(matched), labels=len(decisions),
                   summaries=summary, sales_only=True, forecast_approved=False)
    (HERE / 'results.json').write_text(json.dumps(results, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(results, indent=2))


if __name__ == '__main__':
    run()
