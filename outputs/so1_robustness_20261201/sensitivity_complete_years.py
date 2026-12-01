"""POST-HOC sensitivity (written after run.py showed R1 = FALSE): R1 calendar test on complete years 2020-01..2025-12 only,
to check whether the partial 2026 year (no Oct-Dec) drives the >= 1M result. Same statistic, null, draws and seed.
Run from repo root:  python -X utf8 outputs/so1_robustness_20261201/sensitivity_complete_years.py"""
import runpy, io, contextlib, random
from collections import defaultdict
buf=io.StringIO()
with contextlib.redirect_stdout(buf): g=runpy.run_path("outputs/so1_robustness_20261201/run.py")
out={}
import json
doc=g['doc']; cal=g['cal_stat']
months=[f'{y}-{m:02d}' for y in range(2020,2026) for m in range(1,13)]
for T in (250_000,500_000,1_000_000):
    L=defaultdict(float)
    for (ym,_),v in doc.items():
        if v>=T and ym<'2026': L[ym]+=v
    vals={k:L[k] for k in months}; obs=cal(vals); rng=random.Random(20261115); byy=defaultdict(list); ge=0
    for k in months: byy[k[:4]].append(k)
    for _ in range(5000):
        p={}
        for ks in byy.values():
            v=[vals[k] for k in ks]; rng.shuffle(v); p.update(zip(ks,v))
        if cal(p)>=obs: ge+=1
    out[T]=round((ge+1)/5001,4)
json.dump(dict(window='2020-01..2025-12', calendar_p_by_threshold=out), open('outputs/so1_robustness_20261201/results_complete_years.json','w'), indent=1); print(out)
