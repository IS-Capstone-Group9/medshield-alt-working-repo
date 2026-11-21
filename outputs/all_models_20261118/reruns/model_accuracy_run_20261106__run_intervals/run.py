import hashlib, json
from collections import defaultdict
from pathlib import Path
import numpy as np
from services.analytics_service import rolling_accuracy as ra

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'outputs/local_data_model_validation_20261105/source-area.json'
OUT = Path(__file__).parent
d = json.loads(SRC.read_text(encoding='utf-8'))
by = defaultdict(dict)
for r in d['area_months']:
    if r['net_eligible_records'] > 0:
        by[r['area']][r['period']] = float(r['net_sales_php'])
company = defaultdict(float)
for a in by.values():
    for p, v in a.items():
        company[p] += v
END = '2026-09'
series = {'company': ra.contiguous_run(dict(company), END), **{k: ra.contiguous_run(by[k], END) for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}}
common = [p for p, _ in series['HOSPITAL'] if all(p in dict(series[k]) for k in ('BATANGAS', 'QUEZON'))]
three = {k: dict(series[k]) for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}
series['three_area_sum'] = [(p, sum(three[k][p] for k in three)) for p in common]
result = {'preregistration_sha256': hashlib.sha256((OUT/'PREREGISTRATION.md').read_bytes()).hexdigest(),
          'source_sha256': hashlib.sha256(SRC.read_bytes()).hexdigest(), 'series': {}, 'bottom_up': {}}
cache = {}
for name, s in series.items():
    result['series'][name] = {'start': s[0][0], 'end': s[-1][0], 'months': len(s), 'leads': {}}
    for lead in (1, 3, 6):
        cases = ra.rolling_cases(s, lead)
        cache[(name, lead)] = cases
        ev = ra.evaluate(cases)
        ev['interval_80_mean_6'] = ra.interval_coverage(cases, 'mean_6')
        ev['interval_80_reference'] = ra.interval_coverage(cases, ev['reference'])
        result['series'][name]['leads'][str(lead)] = ev
# bottom-up: sum of per-area forecasts vs direct forecast of summed series, same model, same cases
for lead in (1, 3, 6):
    direct = cache[('three_area_sum', lead)]
    areas = {k: {c['target']: c for c in cache[(k, lead)]} for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}
    rows = {}
    for m in ra.COMPARATORS:
        act, dp, bu = [], [], []
        for c in direct:
            parts = [areas[k].get(c['target']) for k in areas]
            if any(p is None or p['pred'][m] is None for p in parts) or c['pred'][m] is None:
                continue
            act.append(c['actual']); dp.append(c['pred'][m]); bu.append(sum(p['pred'][m] for p in parts))
        rows[m] = {'cases': len(act), 'direct_wape': ra.wape(act, dp), 'bottom_up_wape': ra.wape(act, bu),
                   'ci95_bu_minus_direct': ra.block_bootstrap_diff(act, bu, dp)}
    result['bottom_up'][str(lead)] = rows
(OUT / 'results.json').write_text(json.dumps(result, indent=1), encoding='utf-8')
print('series', {k: (v['start'], v['months']) for k, v in result['series'].items()})
for name, sv in result['series'].items():
    for lead, ev in sv['leads'].items():
        m = ev['models']; ref = ev['reference']
        best = min(m, key=lambda n: m[n]['wape'])
        wins = [n for n in m if m[n]['wins']]
        print(f"{name:15s} L{lead} n={ev['cases']:3d} ref={ref}:{m[ref]['wape']:.3f} best={best}:{m[best]['wape']:.3f} wins={wins} cov80={ev['interval_80_reference'] and round(ev['interval_80_reference']['coverage'],2)}")
