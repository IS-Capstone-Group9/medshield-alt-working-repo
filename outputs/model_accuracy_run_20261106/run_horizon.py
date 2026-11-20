import json
from collections import defaultdict
from pathlib import Path
from services.analytics_service import rolling_accuracy as ra
OUT = Path(__file__).parent
d = json.loads((OUT.parents[1] / 'outputs/local_data_model_validation_20261105/source-area.json').read_text(encoding='utf-8'))
by = defaultdict(dict)
for r in d['area_months']:
    if r['net_eligible_records'] > 0: by[r['area']][r['period']] = float(r['net_sales_php'])
comp = defaultdict(float)
for a in by.values():
    for p, v in a.items(): comp[p] += v
S = {'company': ra.contiguous_run(dict(comp), '2026-09'), **{k: ra.contiguous_run(by[k], '2026-09') for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}}
res = {}
for name, s in S.items():
    v = [x for _, x in s]
    for h in (3, 6, 12):
        cases = []
        for o in range(23, len(v) - h):
            act = sum(v[o + 1:o + 1 + h])
            ts = sum(v[o + 1 - h:o + 1])
            ly = sum(v[o + 1 - 12:o + 1 - 12 + h])
            cases.append((act, {'trailing_sum': ts, 'same_window_last_year': ly, 'blend': (ts + ly) / 2}))
        row = {'cases': len(cases)}
        for m in ('trailing_sum', 'same_window_last_year', 'blend'):
            a = [c[0] for c in cases]; p = [c[1][m] for c in cases]
            ape = [abs(x - y) / abs(x) for x, y in zip(a, p) if x]
            row[m] = {'wape': ra.wape(a, p), 'bias': ra.norm_bias(a, p), 'within10': sum(e <= .10 for e in ape) / len(ape), 'within15': sum(e <= .15 for e in ape) / len(ape)}
            row[m]['reachable'] = bool(row[m]['wape'] <= .15 and abs(row[m]['bias']) <= .05)
        res[f'{name}_h{h}'] = row
(OUT / 'horizon_results.json').write_text(json.dumps(res, indent=1), encoding='utf-8')
for k, r in res.items():
    b = min(('trailing_sum', 'same_window_last_year', 'blend'), key=lambda m: r[m]['wape'])
    print(f"{k:14s} n={r['cases']:3d} best={b:22s} WAPE={r[b]['wape']:.3f} bias={r[b]['bias']:+.3f} <=10%:{r[b]['within10']:.2f} <=15%:{r[b]['within15']:.2f} reachable={r[b]['reachable']}")
