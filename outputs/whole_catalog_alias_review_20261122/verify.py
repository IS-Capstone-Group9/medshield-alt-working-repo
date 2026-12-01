"""Independent reconstruction and checks for the full catalog crosswalk."""

from collections import Counter, defaultdict
import csv
from decimal import Decimal
import json
from pathlib import Path

from run import clean

HERE = Path(__file__).resolve().parent


def records(path):
    with path.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def verify():
    assert clean('SYRINGE 5 ML') == clean('SYRINGE 5ML')
    assert clean('DRESSING 5 CM') != clean('DRESSING 50 CM')
    assert clean('VIAL .5 ML') != clean('VIAL 5 ML')
    assert clean('BOX OF 5') != clean('BOX OF 10')
    assert clean('DILUENT 5ML') != clean('W/O DILUENT 5ML')

    result = json.loads((HERE / 'results.json').read_text(encoding='utf-8'))
    crosswalk = records(HERE / 'product-crosswalk.csv')
    labels = {r['original_label']: r for r in crosswalk}
    assert len(labels) == len(crosswalk) == result['raw_labels'] == 5623
    assert labels['SPEEDA']['analysis_key'] == labels['SPEEDA 2.5IU/0.5ML']['analysis_key']
    groups = defaultdict(list)
    for row in crosswalk:
        groups[row['analysis_key']].append(row)
    assert len(groups) == result['analysis_keys']
    for group in groups.values():
        assert len({r['category'] for r in group}) == 1
        assert len({r['representative_label'] for r in group}) == 1
        assert all(int(r['group_size']) == len(group) for r in group)
        if group[0]['match_type'] == 'format_candidate':
            assert len({clean(r['original_label']) for r in group}) == 1
        if group[0]['match_type'] == 'same_brand_candidate':
            assert len({r['catalog_presentation'] for r in group}) == 1
    queue = records(HERE / 'review-queue.csv')
    assert all(r['analysis_key'] == labels[r['original_label']]['analysis_key'] for r in queue)
    assert len({r['original_label'] for r in queue}) == result['review_labels']
    assert len({r['review_id'] for r in queue}) == result['review_sets']
    assert {r['original_label'] for r in queue} == {r['original_label'] for r in crosswalk if r['additional_review'] == 'True'}

    sums = defaultdict(Decimal)
    counts = Counter()
    label_sums = defaultdict(Decimal)
    label_counts = Counter()
    for row in records(HERE.parent / 'forecast_second_chance_20261118/cells.csv'):
        label = row['normalized_product'].strip().upper()
        value, n = Decimal(row['net_php']), int(row['lines'])
        cell = (labels[label]['analysis_key'], row['period'], row['large'])
        sums[cell] += value
        counts[cell] += n
        label_sums[label] += value
        label_counts[label] += n
    for r in crosswalk:
        key = r['original_label']
        assert label_sums[key] == Decimal(r['net_php']) and label_counts[key] == int(r['sales_lines'])
    history = records(HERE / 'monthly-peso-sales.csv')
    assert len(history) == len(sums) == result['monthly_rows']
    for r in history:
        key = (r['analysis_key'], r['period'], r['large_document'])
        assert sums.pop(key) == Decimal(r['net_php']) and counts.pop(key) == int(r['source_lines'])
        assert r['category'] == groups[r['analysis_key']][0]['category']
    assert not sums and not counts and not result['sku_approved']
    assert sum(label_sums.values()) == Decimal('638015351.53') and sum(label_counts.values()) == 39286
    print(f"Reconciled {len(crosswalk)} labels, {len(groups)} analysis keys, {len(history)} monthly cells, and {result['review_sets']} review sets.")


if __name__ == '__main__':
    verify()
