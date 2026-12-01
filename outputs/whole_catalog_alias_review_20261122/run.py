"""Produce a reversible, offline review crosswalk covering the full itemized catalog."""

from collections import Counter, defaultdict
import csv
from decimal import Decimal
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import unicodedata

HERE = Path(__file__).resolve().parent
OUTPUTS = HERE.parent
SNAPSHOT = OUTPUTS / 'forecast_second_chance_20261118'
CATALOG = OUTPUTS / 'catalog_standardization_20261119/catalog_standardized_v2.csv'
PILOT = OUTPUTS / 'presentation_alias_pilot_20261122/run.py'
CATALOG_SHA = 'af7ec7969dcd6b5975957b5e8129ee73dd070af12f8c2f304c6fec80df118c61'


def read(path):
    with path.open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def write(path, rows):
    with path.open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def key(prefix, *parts):
    serialized = json.dumps(parts, ensure_ascii=False, separators=(',', ':'))
    return f'{prefix}-{hashlib.sha256(serialized.encode()).hexdigest()[:20]}'


def clean(label):
    text = unicodedata.normalize('NFC', label).translate(str.maketrans({'–': '-', '—': '-', '’': "'", '‘': "'"}))
    text = ' '.join(text.split())
    text = re.sub(r'\s*([/()])\s*', r'\1', text)
    return re.sub(r'(?<=\d)\s+(?=(?:IU|MCG|MG|ML|MM|CM|KG|G|L|CC)\b)', '', text)


def pilot_candidates(catalog):
    spec = importlib.util.spec_from_file_location('alias_pilot', PILOT)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.candidates(catalog)


def assign(catalog, label_stats):
    assignment = {}
    by_format = defaultdict(list)
    for label, item in catalog.items():
        if label in label_stats:
            by_format[item['reporting_category'], clean(label)].append(label)
    for (brand, presentation), links in pilot_candidates(catalog).items():
        sold = sorted((label, basis) for label, basis in links if label in label_stats)
        if len(sold) > 1:
            group = key('BRAND', brand, presentation)
            for label, basis in sold:
                assert label not in assignment
                assignment[label] = (group, 'same_brand_candidate', basis)
    for (category, signature), labels in by_format.items():
        standards = {catalog[l]['standard_product_label'].strip().casefold() for l in labels} - {''}
        if len(labels) < 2 or any(l in assignment for l in labels) or len(standards) > 1:
            continue
        group = key('FORMAT', category, signature)
        for label in labels:
            assignment[label] = (group, 'format_candidate', 'same text after narrow formatting normalization')
    for label in label_stats:
        if label not in assignment:
            assignment[label] = (key('LABEL', label), 'separate_label', 'no supported alias applied by the screen')
    return assignment, by_format


def review_sets(catalog, label_stats, assignment, by_format):
    buckets = defaultdict(set)
    for label in label_stats:
        item = catalog[label]
        category = item['reporting_category']
        presentation = item['standard_product_label'].strip().casefold()
        if presentation:
            buckets['shared catalog presentation', category, presentation].add(label)
        # Preserve token multiplicity, punctuation, numbers and category even in this review-only queue.
        tokens = tuple(sorted(re.findall(r'\d+(?:\.\d+)?|[^\W\d_]+|[^\w\s]', clean(label))))
        if len(tokens) >= 3:
            buckets['same tokens in a different order or spacing', category, tokens].add(label)
        words = sorted(re.findall(r'[^\W\d_]+', clean(label)))
        numbers = tuple(re.findall(r'\d+(?:\.\d+)?', clean(label)))
        if len(words) >= 3 and numbers:
            # An extra descriptor or substitution can separate genuine products. Never link this bucket.
            signatures = {tuple(words)} | {tuple(words[:i] + words[i + 1:]) for i in range(len(words)) if len(words) >= 4}
            for signature in signatures:
                buckets['similar description and identical number sequence', category, (numbers, signature)].add(label)
    for (category, signature), labels in by_format.items():
        buckets['format overlap with conflicting or established evidence', category, signature].update(labels)
    output = []
    for (reason, category, candidate), labels in buckets.items():
        if reason == 'similar description and identical number sequence' and len(labels) > 12:
            continue
        count = len({assignment[label][0] for label in labels})
        if count <= 1:
            continue
        value = sum(label_stats[label]['net'] for label in labels)
        review_id = key('REVIEW', reason, category, candidate)
        for label in sorted(labels):
            output.append(dict(review_id=review_id, category=category, reason=reason, labels_in_set=len(labels),
                               proposed_keys_in_set=count, set_net_php=value, original_label=label,
                               analysis_key=assignment[label][0], label_net_php=label_stats[label]['net']))
    return sorted(output, key=lambda row: (-row['set_net_php'], row['review_id'], -row['label_net_php'], row['original_label']))


def run():
    path = SNAPSHOT / 'cells.csv'
    manifest = json.loads((SNAPSHOT / 'input_manifest.json').read_text(encoding='utf-8'))
    assert sha(path) == manifest['cells_sha256'] and sha(CATALOG) == CATALOG_SHA
    items = read(CATALOG)
    catalog = {x['product_label'].strip().upper(): x for x in items}
    assert len(catalog) == len(items)
    cells, seen = [], set()
    label_stats = defaultdict(lambda: dict(net=Decimal(0), lines=0, periods=set()))
    for row in read(path):
        label, period, flag = row['normalized_product'].strip().upper(), row['period'], row['large']
        cell = (label, period, flag)
        assert label in catalog and flag in ('0', '1') and cell not in seen
        seen.add(cell)
        net, lines = Decimal(row['net_php']), int(row['lines'])
        assert net.is_finite() and lines > 0
        cells.append((*cell, net, lines))
        stats = label_stats[label]
        stats['net'] += net
        stats['lines'] += lines
        stats['periods'].add(period)
    assert len(cells) == manifest['rows'] and sum(v['lines'] for v in label_stats.values()) == 39286
    assert sum(v['net'] for v in label_stats.values()) == Decimal(str(manifest['total_net_php']))
    assignment, formats = assign(catalog, label_stats)
    queue = review_sets(catalog, label_stats, assignment, formats)
    pending = {r['original_label'] for r in queue}
    members = defaultdict(list)
    for label, (group, _, _) in assignment.items():
        members[group].append(label)
    titles = {group: min(labels, key=lambda label: (-label_stats[label]['net'], label)) for group, labels in members.items()}

    links = []
    for label, (group, mode, basis) in sorted(assignment.items()):
        item = catalog[label]
        sales = label_stats[label]
        links.append(dict(original_label=label, category=item['reporting_category'], analysis_key=group,
                          representative_label=titles[group], group_size=len(members[group]), match_type=mode,
                          match_basis=basis, additional_review=label in pending,
                          catalog_presentation=item['standard_product_label'], catalog_evidence=item['generic_evidence_tier'],
                          catalog_unit_status=item['unit_status'], sales_lines=sales['lines'],
                          observed_months=len(sales['periods']), first_month=min(sales['periods']),
                          last_month=max(sales['periods']), net_php=sales['net']))
    write(HERE / 'product-crosswalk.csv', links)
    write(HERE / 'review-queue.csv', queue)

    history = defaultdict(lambda: [Decimal(0), 0])
    for label, period, flag, net, lines in cells:
        group = assignment[label][0]
        record = history[group, period, flag]
        record[0] += net
        record[1] += lines
    write(HERE / 'monthly-peso-sales.csv', [dict(analysis_key=group, representative_label=titles[group],
          category=catalog[titles[group]]['reporting_category'], period=period, large_document=flag,
          net_php=net, source_lines=lines) for (group, period, flag), (net, lines) in sorted(history.items())])

    counts = Counter(r['category'] for r in links)
    summary = {}
    for category in sorted(counts):
        rows = [r for r in links if r['category'] == category]
        summary[category] = dict(raw_labels=len(rows), analysis_keys=len({r['analysis_key'] for r in rows}),
                                 linked_labels=sum(r['group_size'] > 1 for r in rows),
                                 queued_labels=sum(r['additional_review'] for r in rows))
    recent = {l for l, v in label_stats.items() if max(v['periods']) >= '2026-01'}
    result = dict(source=manifest, catalog_sha256=CATALOG_SHA, raw_labels=len(links), analysis_keys=len(members),
                  raw_labels_2026=len(recent), analysis_keys_2026=len({assignment[l][0] for l in recent}),
                  linked_groups=sum(len(v) > 1 for v in members.values()),
                  linked_labels=sum(r['group_size'] > 1 for r in links),
                  match_types=dict(Counter(r['match_type']
                                           for r in links if r['group_size'] > 1 and titles[r['analysis_key']] == r['original_label'])),
                  review_sets=len({r['review_id'] for r in queue}), review_labels=len(pending),
                  no_catalog_presentation=sum(not r['catalog_presentation'].strip() for r in links),
                  categories=summary, monthly_rows=len(history), sku_approved=False)
    (HERE / 'results.json').write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    run()
