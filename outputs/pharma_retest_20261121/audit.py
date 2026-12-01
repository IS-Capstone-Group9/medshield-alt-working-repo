"""Reconcile cutoff, order-size and buyer groups, and refresh the alias coverage check."""
from collections import defaultdict
from decimal import Decimal
import importlib.util
import json
from pathlib import Path
import shutil

HERE = Path(__file__).resolve().parent
OUTPUTS = HERE.parent
PILOT = OUTPUTS / 'pharma_scope_pilot_20261121'


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, file)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def run():
    pilot = load('run', PILOT / 'run.py')
    source, catalog, grouped, _ = pilot.load_sales()
    capture = json.loads((OUTPUTS / 'routine_error_diagnosis_20261118/capture.json').read_text(encoding='utf-8'))
    assert all(capture['source'][key] == source[key] for key in ('dataset_id', 'fact_version'))
    buyers = defaultdict(lambda: defaultdict(Decimal))
    for row in capture['rows']['cells']:
        category = catalog[row['product_label'].strip().upper()]
        if category in pilot.CATEGORIES and row['large'] == '0':
            buyer = row['buyer_label'] if row['buyer_label'] in ('GOVERNMENT', 'HOSPITAL') else 'OTHER_RECORDED'
            buyers[category, row['period']][buyer] += Decimal(row['net_php'])
    calendar = []
    for category in pilot.CATEGORIES:
        for month in pilot.ASSESSMENT:
            routine = grouped[category, 'routine'][month]
            all_itemized = grouped[category, 'all_itemized'][month]
            assert sum(buyers[category, month].values()) == routine
            calendar.append(dict(month=month, category=category, routine_php=str(routine), all_itemized_php=str(all_itemized),
                                 large_php=str(all_itemized - routine), buyer_php={k: str(v) for k, v in buyers[category, month].items()}))
    (HERE / 'coverage-and-buyers.json').write_text(json.dumps({'dataset_id': source['dataset_id'],
         'company_itemized_coverage_context_pct': {'2024': 48.5, '2025': 47.7, '2026_through_september': 98.5},
         'coverage_context_source': 'outputs/transformation_round2_20261121/README.md',
         'months': calendar}, indent=2) + '\n', encoding='utf-8')
    import sys
    sys.modules['run'] = pilot
    pilot.HERE = HERE
    shutil.copyfile(PILOT / 'shortlist.csv', HERE / 'shortlist.csv')
    sensitivity = load('pilot_alias', PILOT / 'alias_sensitivity.py')
    sensitivity.run_sensitivity()
    print(f'{len(calendar)} category-months reconcile across linked buyer and product aggregates.')


if __name__ == '__main__':
    run()
