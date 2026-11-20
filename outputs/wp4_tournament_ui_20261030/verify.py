"""Independent retained-prediction, fresh Gold, metrics and actual export reconciliation."""
from collections import defaultdict
import csv
from decimal import Decimal
import hashlib
import json
import math
from pathlib import Path

p=Path(__file__).resolve().parent
root=p.parent.parent
load=lambda path:json.loads(path.read_text(encoding='utf-8-sig'))
sha=lambda path:hashlib.sha256(path.read_bytes()).hexdigest()
d=load(p/'staging/response.json'); monthly=load(p/'staging/monthly.json')
raw=load(root/'outputs/wp4_new_tournament_20261030/results.json')
registration=root/'outputs/wp4_new_tournament_20261030/registration.json'
checks=0
def check(value):
    global checks
    assert value
    checks+=1
def near(a,b,tolerance=1e-8):
    check(a is None and b is None or a is not None and b is not None and math.isclose(float(a),float(b),rel_tol=1e-10,abs_tol=tolerance))
def month(s):
    y,m=map(int,s.split('-'));return y*12+m-1
check(sha(registration)==d['source']['registration_sha256'])
check(sha(root/'outputs/wp4_new_tournament_20261030/results.json')==d['source']['artifact_sha256'])
check(d['points']==raw['predictions'])
check(d['selections']==raw['selections'])
for flag in ['publication_approved','activation_allowed','financial_release_approved','operational_approval']:
    check(d[flag] is False)
for s in ['stage-plan.json','stage-receipt.json','stage-verification.json']:
    r=load(p/'staging'/s);check(r['artifact_sha256']==d['source']['artifact_sha256']);check(r['model_pointer_modified'] is False)
check(load(p/'staging/stage-receipt.json')['new_candidate_row_inserted'] is True)
retries=list((p/'staging').glob('stage-retry-*.json'));check(len(retries)==1)
check(load(retries[0])['new_candidate_row_inserted'] is False)
check(load(p/'staging/stage-verification.json')['new_candidate_row_inserted'] is False)
canonical=[]
for r in monthly:
    canonical.append([r['month'],r['source_records'],r['net_eligible_records'],*[str(Decimal(r[k]).quantize(Decimal('.000001'))) for k in ['net_sales_php','supported_gross_profit_php','matching_margin_revenue_php']]])
check(len(canonical)==107)
check(hashlib.sha256(json.dumps(canonical,separators=(',',':')).encode()).hexdigest()==d['source']['monthly_sha256'])
observed={month(r['month']):float(r['net_sales_php']) for r in monthly}
groups=defaultdict(list);seen=set()
for point in d['points']:
    key=(point['stage'],point['lead_months'],point['model_id'],point['origin_period'])
    check(key not in seen);seen.add(key)
    check(month(point['target_period'])-month(point['origin_period'])==point['lead_months'])
    check(point['actual']==observed[month(point['target_period'])])
    history=[observed[i] for i in range(month('2020-01'),month(point['origin_period'])+1)]
    scale=sum(abs(history[i]-history[i-12]) for i in range(12,len(history)))/(len(history)-12)
    near(point['mase_scale'],scale);check(point['mase_scale_lag_months']==12)
    groups[key[:3]].append(point)
for g in d['groups']:
    rows=groups[g['stage'],g['lead_months'],g['model_id']]
    valid=[r for r in rows if r['prediction'] is not None]
    errors=[r['prediction']-r['actual'] for r in valid];n=len(valid)
    absolute=sum(map(abs,errors));signed=sum(errors);denom=sum(abs(r['actual']) for r in valid)
    check(g['expected_cases']==len(rows));check(g['n']==n);check(g['complete']==(n==len(rows)))
    for field,expected in dict(mae=absolute/n if n else None,rmse=math.sqrt(sum(e*e for e in errors)/n) if n else None,
        bias=signed/n if n else None,wape=absolute/denom*100 if denom else None,normalized_bias=signed/denom*100 if denom else None,
        mase=sum(abs(r['prediction']-r['actual'])/r['mase_scale'] for r in valid)/n if n else None).items():near(g[field],expected)
for selection in d['selections']:
    g={v['model_id']:v for v in d['groups'] if v['stage']=='development' and v['lead_months']==selection['lead_months'] and v['complete']}
    eligible=sorted((v['mae'],name) for name,v in g.items() if name not in ('last_value','seasonal_naive') and v['mase']<1
        and abs(v['normalized_bias'])<=5 and v['mae']<g['last_value']['mae'] and v['mae']<g['seasonal_naive']['mae'])
    check(selection['model_id']==(eligible[0][1] if eligible else 'seasonal_naive'))
    check(selection['publication_approved'] is False)

def exports(directory,casefile):
    cases=load(directory/casefile)
    for case in cases:
        filename=case.get('filename',case['name']+'.csv' if 'name' in case else '')
        with (directory/filename).open(encoding='utf-8-sig',newline='') as stream:records=list(csv.DictReader(stream))
        points=sorted(groups[case['stage'],case['lead'],case['model']],key=lambda r:r['target_period'])
        check(len(records)==len(points)==len(case['rows']))
        for record,point,display in zip(records,points,case['rows']):
            check(record['stage']==point['stage'] and record['model']==point['model_id'])
            check(record['origin_month']==point['origin_period'] and record['target_month']==point['target_period'])
            check(display[:3]==[point['origin_period'],point['target_period'],str(point['lead_months'])])
            near(float(record['actual_php']),point['actual']);near(float(display[3].replace(',','')),point['actual'],.0051)
            if point['prediction'] is None:
                check(record['prediction_php']==record['prediction_minus_actual_php']=='');check(display[4]=='Unavailable');check(bool(record['missing_reason']))
            else:
                near(float(record['prediction_php']),point['prediction']);near(float(record['prediction_minus_actual_php']),point['prediction']-point['actual'])
                near(float(display[4].replace(',','')),point['prediction'],.0051)
            for field in ['publication_approved','activation_allowed','operational_approval','financial_release_approved']:check(record[field]=='false')
            for field in ['dataset_id','fact_table','input_sha256','monthly_sha256','artifact_sha256','registration_sha256','storage_id']:check(record[field]==str(d['source'][field]))
            check(record['contracts_excluded']=='true' and record['unit']=='PHP' and record['buyers']=='all')
        if 'chart' in case:
            check(case['chart']['datasets'][0]['data']==[r['actual'] for r in points]);check(case['chart']['datasets'][1]['data']==[r['prediction'] for r in points])
    return len(cases)
compiled=exports(p/'compiled-final','cases.json')
native=exports(p/'native-final','cases.json')
check(compiled==198);check(native>=4)
session=load(p/'native-final/session.json')
check(session['export_disabled_during_reload'] is True and session['export_recovered'] is True)
print(json.dumps(dict(status='PASS_INDEPENDENT_GOLD_TOURNAMENT_AND_EXPORTS',checks=checks,points=len(d['points']),groups=len(d['groups']),compiled_views=compiled,native_views=native,
    model_fits_this_turn=0,publication_approved=False,full_native_release_qa=False)))
