"""POST-HOC back-test (2 Dec 2026): does the governed area score (60% normalized net-sales scale + 40% active-period
coverage) rank next year's delivery areas better than last year's sales alone?

Input: ../business_line_location_20261120/mix.json (annual net sales by area label; Gold v2 extract, 20 Nov 2026).
Population: area labels with a confirmed province (decisions 021/022), as the score is described for supported labels.
Annual grain (the extract has no months), so coverage = share of the trailing 3 years with positive net sales, and
scale = trailing-3-year net / max across areas. Targets: full years 2020-2025 (2026 is partial, Jan-Sep).
Metrics per target year: Spearman rank correlation with next-year net sales, and top-5 overlap.
Comparators: last-year net (simple rule) and scale only (100/0). Descriptive; no rule was pre-registered.
Output: results.json
"""
import json
from collections import defaultdict
from pathlib import Path
H = Path(__file__).parent
rows = json.load(open(H.parent / 'business_line_location_20261120' / 'mix.json', encoding='utf-8'))
net = defaultdict(float); areas = set()
for r in rows:
    if not r['province']: continue
    areas.add(r['area_label']); net[(r['area_label'], int(r['y']))] += float(r['net'])
areas = sorted(areas)

def rank(v):
    o = sorted(range(len(v)), key=lambda i: v[i]); rk = [0.0] * len(v); i = 0
    while i < len(o):
        j = i
        while j + 1 < len(o) and v[o[j + 1]] == v[o[i]]: j += 1
        for k in range(i, j + 1): rk[o[k]] = (i + j) / 2
        i = j + 1
    return rk

def spearman(a, b):
    ra, rb = rank(a), rank(b); n = len(a); ma = sum(ra) / n; mb = sum(rb) / n
    c = sum((x - ma) * (y - mb) for x, y in zip(ra, rb)); va = sum((x - ma) ** 2 for x in ra) ** .5; vb = sum((y - mb) ** 2 for y in rb) ** .5
    return c / (va * vb) if va and vb else float('nan')

def top(v, k=5): return set(sorted(range(len(v)), key=lambda i: -v[i])[:k])

out = {'post_hoc': True, 'areas': len(areas), 'years': []}
for t in range(2020, 2026):
    pool = [a for a in areas if any(net[(a, y)] > 0 for y in range(t - 3, t))]
    trail = [sum(max(net[(a, y)], 0) for y in range(t - 3, t)) for a in pool]
    mx = max(trail) or 1
    cov = [sum(net[(a, y)] > 0 for y in range(t - 3, t)) / 3 for a in pool]
    rules = {'area_score_60_40': [.6 * s / mx + .4 * c for s, c in zip(trail, cov)],
             'scale_only': trail,
             'last_year_net': [net[(a, t - 1)] for a in pool]}
    actual = [net[(a, t)] for a in pool]
    out['years'].append({'target': t, 'n': len(pool), **{k: {'spearman': round(spearman(v, actual), 3),
                         'top5_hits': len(top(v) & top(actual))} for k, v in rules.items()}})
for k in ('area_score_60_40', 'scale_only', 'last_year_net'):
    ys = out['years']
    out.setdefault('summary', {})[k] = {'mean_spearman': round(sum(y[k]['spearman'] for y in ys) / len(ys), 3),
                                         'top5_hits': f"{sum(y[k]['top5_hits'] for y in ys)}/{5 * len(ys)}"}
json.dump(out, open(H / 'results.json', 'w'), indent=2); print(json.dumps(out, indent=1))
