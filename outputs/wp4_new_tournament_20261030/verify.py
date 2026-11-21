"""Independent scale/error arithmetic for the newly executed research tournament."""
from collections import defaultdict
import hashlib
import json
from pathlib import Path
from statistics import mean

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
registration=json.loads((HERE/'registration.json').read_bytes())
result=json.loads((HERE/'results.json').read_bytes())
source_path=ROOT/'outputs/wp4_forecast_tournament_20261030/source.json'
assert hashlib.sha256(source_path.read_bytes()).hexdigest()==registration['source_sha256']
for name,expected in registration['code_sha256'].items():
    assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==expected,name
source=json.loads(source_path.read_bytes())
def index(period):
    year,number=map(int,period.split('-'));return year*12+number-1
observed={index(r['month']):float(r['net_sales_php']) for r in source['monthly'] if r['net_sales_php'] is not None}
groups=defaultdict(list);checks=0
assert len(result['predictions'])==1980
for p in result['predictions']:
    assert index(p['target_period'])-index(p['origin_period'])==p['lead_months']
    assert p['actual']==observed[index(p['target_period'])]
    values=[observed[i] for i in range(index('2020-01'),index(p['origin_period'])+1)]
    scale=mean(abs(values[i]-values[i-12]) for i in range(12,len(values)))
    assert abs(scale-p['mase_scale'])<1e-8
    checks+=3;groups[(p['stage'],p['lead_months'],p['model_id'])].append(p)
for report in result['reports']:
    points=groups[(report['stage'],report['lead_months'],report['model_id'])]
    assert all(p['prediction'] is not None for p in points)
    errors=[p['prediction']-p['actual'] for p in points]
    assert abs(mean(map(abs,errors))-report['common']['mae'])<1e-8
    assert abs(mean(abs(e)/p['mase_scale'] for e,p in zip(errors,points))-report['common_scaled_error']['mase'])<1e-10
    checks+=3
for selection in result['selections']:
    reports={r['model_id']:r for r in result['reports'] if r['stage']=='development' and r['lead_months']==selection['lead_months']}
    contenders=[(r['common']['mae'],name) for name,r in reports.items() if name not in ('last_value','seasonal_naive') and
                r['common_scaled_error']['mase']<1 and abs(r['common']['normalized_bias'])<=5 and
                r['common']['mae']<reports['last_value']['common']['mae'] and r['common']['mae']<reports['seasonal_naive']['common']['mae']]
    assert selection['model_id']==(min(contenders)[1] if contenders else 'seasonal_naive')
    assert selection['publication_approved'] is False
    checks+=2
assert result['publication_approved'] is False
receipt=dict(status='PASS_INDEPENDENT_NEW_TOURNAMENT_ARITHMETIC',checks=checks,predictions=1980,
             publication_approved=False,source='retained_Gold_capture_no_fresh_query')
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
print(json.dumps(receipt))
