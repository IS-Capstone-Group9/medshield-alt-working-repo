"""Post-hoc sensitivity using candidate presentation aliases of the frozen anchors."""

import json
from collections import defaultdict
from decimal import Decimal

from run import CATALOG, CATALOG_SHA, HERE, build_cases, load_sales, read_csv, sha256, summarize_scope


def run_sensitivity():
    source, _, _, sales_by_label = load_sales()
    catalog = {row['product_label'].strip().upper(): row for row in read_csv(CATALOG)}
    shortlist_file = HERE / 'shortlist.csv'
    anchors = read_csv(shortlist_file)
    mapped = defaultdict(list)
    unmapped = defaultdict(int)
    for row in anchors:
        category, label = row['category'], row['normalized_product']
        group = catalog[label]['standard_product_label'].strip().upper()
        if group:
            mapped[category, group].append(label)
        else:
            unmapped[category] += 1

    members = defaultdict(list)
    for label, row in catalog.items():
        key = (row['reporting_category'], row['standard_product_label'].strip().upper())
        if key in mapped:
            members[key].append(label)

    by_category = defaultdict(list)
    groups = []
    for (category, group), labels in sorted(members.items()):
        observed = defaultdict(Decimal)
        for label in labels:
            for month, amount in sales_by_label[label].items():
                observed[month] += amount
        rows = build_cases('mapped_shortlist', category, 'routine', group, observed)
        by_category[category].extend(rows)
        groups.append(dict(category=category, presentation=group, anchors=mapped[category, group],
                           catalog_members=len(labels), **summarize_scope(rows)))

    results = {
        'status': 'post_hoc_retrospective_sensitivity',
        'forecast_approved': False,
        'source': source,
        'catalog_sha256': CATALOG_SHA,
        'shortlist_sha256': sha256(shortlist_file),
        'unmapped_anchors': dict(unmapped),
        'mapped_scopes': {category: summarize_scope(rows) for category, rows in by_category.items()},
        'mapped_groups': groups,
    }
    (HERE / 'mapped_medicine_results.json').write_text(
        json.dumps(results, ensure_ascii=False, indent=2) + '\n', encoding='utf-8'
    )
    for category, scope in results['mapped_scopes'].items():
        reference = scope['metrics']['mean_6']
        print(f"{category}: {reference['cases']}/{reference['expected']} group-months.")


if __name__ == '__main__':
    run_sensitivity()
