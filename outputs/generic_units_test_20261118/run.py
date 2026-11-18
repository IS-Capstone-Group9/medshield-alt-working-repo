"""Units per generic (renamed labels merged) — rules fixed before the first run (18 November 2026).

Why a new test is legitimate: test B of ../forecast_second_chance_20261118 forecast units per raw product label and failed
because 7 of 10 selected labels stopped appearing in 2024-2026 under the same name (products continued under other labels).
The candidate generic-name mapping (../generic_mapping_20261118/generic_mapping_v1.csv, from the Sales Catalog Review) now
lets renamed labels be merged. This is the same test B with one change: series are summed by generic_key, not by label.

Everything else is imported unchanged from ../forecast_second_chance_20261118/run.py: input cells.csv (2017-01..2026-09,
recorded months >= 50 lines, missing months skipped), the models (REF mean_6, SN seasonal naive, SAR SARIMA (0,1,1)(0,1,1,12),
RID Ridge, HGB HistGradientBoosting; fixed specifications and fallbacks), lead-1 expanding-window evaluation with development
target months 2022-01..2023-12 (reported only) and test target months 2024-01..2026-09, negative quantity predictions set
to 0, and the standard win rule against REF (90% moving-block bootstrap of the per-month summed |error| difference below 0,
|normalized bias| <= 5%, lower total absolute error in both halves).

Series: recorded quantity per generic_key per month, all lines (routine and big-order), summing every label mapped to that
generic. Selection uses data up to 2023-12 only: the top 40 generic keys by positive net PHP in 2020-01..2023-12; keep a key
when (i) it has sales in at least 24 of those 48 months and (ii) its yearly price per recorded unit (net / quantity, years
2020-2023 with sales) varies by at most 1.5x (max/min), so the merged series is likely in one consistent unit.
Labels without a generic candidate are not used. Units remain recorded quantities; their billed unit is not verified.
"""
import csv
import hashlib
import importlib.util
import json
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
spec = importlib.util.spec_from_file_location('sc', O / 'forecast_second_chance_20261118' / 'run.py')
sc = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sc)
sc.HERE = O / 'forecast_second_chance_20261118'


def generic_series():
    mapping = {r['product_label']: r['generic_key'] for r in csv.DictReader(open(O / 'generic_mapping_20261118' / 'generic_mapping_v1.csv', encoding='utf-8')) if r['generic_key']}
    recorded, _, net, qty, active = sc.load()
    gnet, gqty, gact, members = defaultdict(lambda: np.zeros(sc.N)), defaultdict(lambda: np.zeros(sc.N)), defaultdict(lambda: np.zeros(sc.N, dtype=bool)), defaultdict(list)
    for label in net:
        g = mapping.get(label)
        if not g:
            continue
        gnet[g] += net[label]
        gqty[g] += qty[label]
        gact[g] |= active[label]
        members[g].append(label)
    return recorded, gnet, gqty, gact, members


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    recorded, gnet, gqty, gact, members = generic_series()
    keep, top = sc.select_products(gnet, gqty, gact)
    nan_if_missing = lambda arr: np.where(recorded, arr, np.nan)
    res = sc.evaluate({g: nan_if_missing(gqty[g]) for g in keep}, recorded, clip_zero=True) if keep else {'note': 'no generic met the selection rule'}
    lo, hi = sc.IDX['2024-01'], sc.IDX['2026-09'] + 1
    still = {g: {'labels_merged': len(members[g]), 'units_2020_2023': float(gqty[g][sc.IDX['2020-01']:sc.IDX['2023-12'] + 1].sum()),
                 'units_2024_2026': float(gqty[g][lo:hi].sum()), 'active_months_2024_2026': int(gact[g][lo:hi].sum())} for g in keep}
    out = {'rules_sha256': RULES_SHA, 'selected_generics': keep, 'top40_considered': top, 'continuity': still, 'result': res, 'forecast_approved': False}
    (HERE / 'results.json').write_text(json.dumps(out, indent=2, default=float) + '\n', encoding='utf-8')
    print('selected:', keep)
    for g, v in still.items():
        print(f"  {g[:38]:38} labels {v['labels_merged']:3d}  units 20-23 {v['units_2020_2023']:9.0f}  units 24-26 {v['units_2024_2026']:9.0f}  active 24-26 {v['active_months_2024_2026']}")
    if keep:
        print('REF', {k: round(v, 1) for k, v in res['REF']['test'].items()})
        for m in sc.MODELS:
            print(m, {k: round(v, 1) for k, v in res[m]['test'].items()}, res[m]['checks'], 'PASS' if res[m]['passed'] else 'fail')
