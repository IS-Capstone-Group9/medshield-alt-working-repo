"""POST-HOC diagnostic (written after viewing results; not a registered check): routine shortage of each policy at
shelf life 12, split by the ingredient's origin-local segment in the month before the shortage."""
import csv, json
from collections import defaultdict
import numpy as np
import run
cat = {x['product_label'].strip().upper(): x for x in csv.DictReader(open('../catalog_standardization_20261119/catalog_standardized_v2.csv', encoding='utf-8'))}
R = defaultdict(lambda: np.zeros(run.N)); L = defaultdict(lambda: np.zeros(run.N))
for x in csv.DictReader(open('../forecast_second_chance_20261118/cells.csv', encoding='utf-8')):
    c = cat.get(x['normalized_product'].strip().upper(), {})
    if x['period'] in run.IX and c.get('reporting_category') == 'medicine' and c.get('generic_inn', '').strip():
        (R if x['large'] == '0' else L)[c['generic_inn'].strip().lower()][run.IX[x['period']]] += float(x['net_php'])
out = {p: defaultdict(lambda: [0.0, 0.0]) for p in ('SINGLE', 'SEGMENT')}
for g in set(R) | set(L):
    r, l = np.maximum(R[g], 0), np.maximum(L[g], 0)
    S = {p: np.zeros(run.N) for p in out}; seg = {}
    for o in range(run.SIM0 - 1, run.N):
        s, pat, led = run.order_up_to(r, l, o); seg[o] = 'smooth/erratic' if pat in ('smooth', 'erratic') else 'intermittent/lumpy' if pat in ('intermittent', 'lumpy') else 'rare/none'
        for p in out: S[p][o] = s[p]
    for p in out:
        for x in run.simulate(r, l, S[p], 12, p != 'SEGMENT'):
            if x['m'] >= run.EVAL0: k = seg[x['m'] - 1]; out[p][k][0] += x['short_r']; out[p][k][1] += x['r']
res = {p: {k: {'routine_demand_php': v[1], 'shortage_php': v[0], 'fill_pct': 100 * (1 - v[0] / v[1]) if v[1] else None} for k, v in d.items()} for p, d in out.items()}
json.dump(res, open('diagnostic_post_hoc.json', 'w'), indent=1); print(json.dumps(res, indent=1))
