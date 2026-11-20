import hashlib, json
from collections import defaultdict
from pathlib import Path
from services.analytics_service import rolling_accuracy as ra
OUT = Path(__file__).parent
SRC = OUT.parents[1] / 'outputs/local_data_model_validation_20261105/source-area.json'
res = json.loads((OUT / 'results.json').read_text())
d = json.loads(SRC.read_text(encoding='utf-8'))
by = defaultdict(dict)
for r in d['area_months']:
    if r['net_eligible_records'] > 0: by[r['area']][r['period']] = float(r['net_sales_php'])
comp = defaultdict(float)
for a in by.values():
    for p, v in a.items(): comp[p] += v
S = {'company': ra.contiguous_run(dict(comp), '2026-09'), **{k: ra.contiguous_run(by[k], '2026-09') for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}}
t = {k: dict(S[k]) for k in ('BATANGAS', 'HOSPITAL', 'QUEZON')}
S['three_area_sum'] = [(p, sum(t[k][p] for k in t)) for p, _ in S['HOSPITAL'] if all(p in t[k] for k in t)]
methods = {'A_percentile': lambda c, m: ra.interval_coverage(c, m, 0.8),
           'B_conformal_all': lambda c, m: ra.conformal_coverage(c, m, 0.8),
           'C_conformal_last24': lambda c, m: ra.conformal_coverage(c, m, 0.8, window=24),
           'D_conformal_90': lambda c, m: ra.conformal_coverage(c, m, 0.9)}
out = {'addendum_sha256': hashlib.sha256((OUT / 'PREREGISTRATION_ADDENDUM_INTERVALS.md').read_bytes()).hexdigest(), 'cells': {}, 'summary': {}}
for name, s in S.items():
    for lead in (1, 3, 6):
        ref = res['series'][name]['leads'][str(lead)]['reference']
        cases = ra.rolling_cases(s, lead)
        out['cells'][f'{name}_L{lead}'] = {k: f(cases, ref) for k, f in methods.items()}
for k in methods:
    cov = [c[k]['coverage'] for c in out['cells'].values()]
    wid = [c[k]['mean_relative_width'] for c in out['cells'].values()]
    mean = sum(cov) / 15
    within = sum(0.7 <= x <= 0.9 for x in cov)
    ok = (0.75 <= mean <= 0.85) and within >= 12
    out['summary'][k] = {'mean_coverage': mean, 'min': min(cov), 'max': max(cov), 'cells_70_90': within, 'mean_width': sum(wid) / 15, 'meets_rule': ok}
(OUT / 'intervals.json').write_text(json.dumps(out, indent=1), encoding='utf-8')
for k, v in out['summary'].items(): print(k, {a: (round(b, 3) if isinstance(b, float) else b) for a, b in v.items()})
