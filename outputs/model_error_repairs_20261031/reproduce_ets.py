import json,warnings
from pathlib import Path
from services.analytics_service.predictive.models import forecast
series={p:100+(p%12)*10+p*.6+((p*7)%5)*3 for p in range(60)}
rows=[]
for damped in [False,True]:
 for magnitude in [1,1000000]:
  cfg=dict(model_id='ets_damped' if damped else 'ets_none',family='ets',damped=damped)
  with warnings.catch_warnings(record=True) as caught:
   warnings.simplefilter('always');values,reason=forecast({p:v*magnitude for p,v in series.items()},59,[1,3,6],cfg)
  rows.append(dict(damped=damped,magnitude=magnitude,restored={k:v/magnitude for k,v in values.items()},reason=reason,warnings=[str(w.message) for w in caught]))
Path(__file__).with_name('before-reproduction.json').write_text(json.dumps(rows,indent=2),encoding='utf-8')
print(json.dumps(rows))
