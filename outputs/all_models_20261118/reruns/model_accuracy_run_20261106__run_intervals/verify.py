"""Independent pure-Python recomputation (no numpy, no rolling_accuracy import) of reference and candidate WAPE/bias."""
import json
from collections import defaultdict
from pathlib import Path
OUT = Path(__file__).parent
d = json.loads((OUT.parents[1] / 'outputs/local_data_model_validation_20261105/source-area.json').read_text(encoding='utf-8'))
res = json.loads((OUT / 'results.json').read_text())
by = defaultdict(float)
for r in d['area_months']:
    if r['net_eligible_records'] > 0: by[r['period']] += float(r['net_sales_php'])
months = sorted(p for p in by if p >= '2020-01')
vals = [by[m] for m in months]
assert len(months) == 81
def mean(x): return sum(x) / len(x)
def median6(h):
    s = sorted(h[-6:]); return (s[2] + s[3]) / 2
checks = 0; bad = []
for lead in (1, 3, 6):
    for name, f in (('mean_3', lambda h: mean(h[-3:])), ('mean_6', lambda h: mean(h[-6:])), ('median_6', median6)):
        act, pr = [], []
        for o in range(23, len(vals) - lead):
            # complete-case rule of the study also needs 12 months for winsor/seasonal: origins start at index 23 so all exist
            act.append(vals[o + lead]); pr.append(f(vals[:o + 1]))
        w = sum(abs(p - a) for p, a in zip(pr, act)) / sum(abs(a) for a in act)
        b = sum(p - a for p, a in zip(pr, act)) / sum(abs(a) for a in act)
        m = res['series']['company']['leads'][str(lead)]['models'][name]
        ok = abs(w - m['wape']) < 1e-10 and abs(b - m['bias']) < 1e-10
        # study drops cases where bias_mean_6 etc incomplete -> all complete here
        checks += 2
        if not ok: bad.append((lead, name, w, m['wape']))
print('checks', checks, 'mismatches', bad)
json.dump({'checks': checks, 'mismatches': len(bad), 'detail': bad}, open(OUT / 'verification.json', 'w'), indent=1)
