"""Independent Decimal/source, baseline, error/scale/selection/DM and CSV checks."""
from collections import defaultdict
import csv
from decimal import Decimal
import hashlib
import json
import math
from pathlib import Path
from scipy.stats import t as student

p=Path(__file__).resolve().parent;root=p.parent.parent
load=lambda path:json.loads(path.read_text(encoding='utf-8-sig'))
sha=lambda path:hashlib.sha256(path.read_bytes()).hexdigest()
f=load(p/'source/financial.json');r=load(p/'run/results.json');registration=load(p/'run/registration.json')
checks=0
def check(value):
    global checks
    assert value
    checks+=1
def near(a,b):
    check(a is None and b is None or a is not None and b is not None and math.isclose(float(a),float(b),abs_tol=1e-8,rel_tol=1e-10))
def month(s):
    y,m=map(int,s.split('-'));return y*12+m-1
def label(i):return f'{i//12:04d}-{i%12+1:02d}'
check(sha(p/'run/registration.json')==r['registration_sha256'])
check(r['source']==f['source']);check(r['warehouse_writes']==r['model_pointer_changes']==r['future_forecasts_generated']==0)
for name,digest in registration['code_sha256'].items():check(sha(root/name)==digest)
for name,digest in registration['source_sha256'].items():check(sha(p/'source'/name)==digest)
capture=load(p/'source/capture.json')
for name,digest in capture['code_sha256'].items():check(sha(root/'backend'/name)==digest)
check(capture['warehouse_writes']==0)
for name,digest in load(p/'checks.json')['code_sha256'].items():check(sha(root/name)==digest)
check(all(v['exit_code']==0 for v in load(p/'checks.json')['results']))
for field in ['records','net_eligible_records','margin_eligible_records','unreviewed_records']:
    check(sum(m[field] for m in f['months'])==f['company'][field])
for field in ['net_sales_php','gross_profit_php','margin_revenue_basis_php']:
    check(sum((Decimal(m[field]) for m in f['months'] if m[field] is not None),Decimal(0))==Decimal(f['company'][field]))
check(f['company']['records']==40171 and f['company']['net_eligible_records']==39286)
check(Decimal(f['company']['net_sales_php'])==Decimal('638015351.53'))
monthly={(m['region'],m['period']):m for m in f['months']}
start,end=month('2020-01'),month('2026-09')
for e in r['eligibility']:
    observed={month(m['period']):float(m['net_sales_php']) for m in f['months'] if m['region']==e['region'] and start<=month(m['period'])<=end and m['net_sales_php'] is not None}
    missing=[label(i) for i in range(start,end+1) if i not in observed]
    check(e['missing_months']==missing and e['observed_eligible_months']==len(observed))
    check(e['territorial_unit_forecast_eligible'] is False)
    check((e['status']=='eligible_financial_research')==(len(missing)==0))
check([region['region'] for region in r['regions']]==['CALABARZON'])
region=r['regions'][0];observed={month(m['period']):float(m['net_sales_php']) for m in f['months'] if m['region']=='CALABARZON' and start<=month(m['period'])<=end}
groups=defaultdict(list);seen=set()
for point in region['predictions']:
    check(point['region']=='CALABARZON' and point['unit']=='PHP' and point['series_id']=='confirmed_delivery_CALABARZON_itemized_PHP')
    origin,target=month(point['origin_period']),month(point['target_period']);lead=point['lead_months']
    check(target-origin==lead and lead in [1,3,6]);check(point['actual']==observed[target])
    key=(point['stage'],point['model_id'],origin,lead);check(key not in seen);seen.add(key)
    history=[observed[i] for i in range(start,origin+1)]
    scale=sum(abs(history[i]-history[i-12]) for i in range(12,len(history)))/(len(history)-12)
    near(point['mase_scale'],scale);check(point['mase_scale_lag_months']==12)
    baselines=dict(last_value=history[-1],mean_3=sum(history[-3:])/3,mean_6=sum(history[-6:])/6,seasonal_naive=observed[target-12])
    if point['model_id'] in baselines:near(point['prediction'],baselines[point['model_id']])
    if point['prediction'] is None:check(bool(point['missing_reason']))
    row=monthly[point['region'],point['target_period']]
    check(point['target_source_records']==row['records'] and point['target_unreviewed_source_records']==row['unreviewed_records'])
    check(point['training_window_unreviewed_records_in_current_snapshot']==sum(m['unreviewed_records'] for m in f['months'] if m['region']==point['region'] and start<=month(m['period'])<=origin))
    groups[point['stage'],lead,point['model_id']].append(point)
check(len(seen)==1980)
for report in region['reports']:
    points=sorted(groups[report['stage'],report['lead_months'],report['model_id']],key=lambda v:v['origin_period'])
    expected={'development':19,'retrospective_audit':7,'inspected_extension':4}[report['stage']]
    check(len(points)==expected and all(v['prediction'] is not None for v in points))
    check(report['common_keys']==[[v['series_id'],'net_sales',v['origin_period'],v['target_period'],v['lead_months']] for v in points])
    errors=[v['prediction']-v['actual'] for v in points];absolute=sum(map(abs,errors));signed=sum(errors);total=sum(abs(v['actual']) for v in points)
    check(report['common']['n']==expected)
    for key,value in dict(mae=absolute/expected,rmse=math.sqrt(sum(e*e for e in errors)/expected),bias=signed/expected,wape=absolute/total*100,normalized_bias=signed/total*100).items():near(report['common'][key],value)
    near(report['common_scaled_error']['mase'],sum(abs(e)/v['mase_scale'] for e,v in zip(errors,points))/expected)
    dm=report['dm_vs_seasonal_naive']
    if dm:
        n=len(points);lead=report['lead_months'];check(dm['n']==n)
        if n<=max(2,lead):check(dm['statistic'] is None and dm['p_value'] is None and bool(dm['reason']))
        else:
            seasonal={v['origin_period']:v for v in groups[report['stage'],lead,'seasonal_naive']}
            differences=[abs(v['prediction']-v['actual'])-abs(seasonal[v['origin_period']]['prediction']-v['actual']) for v in points]
            mean=sum(differences)/n;residuals=[d-mean for d in differences]
            hac=sum(x*x for x in residuals)/n
            hac+=sum(2*(1-lag/lead)*sum(residuals[i]*residuals[i-lag] for i in range(lag,n))/n for lag in range(1,lead))
            if hac<=0:check(dm['statistic'] is None and dm['p_value'] is None)
            else:
                statistic=mean/math.sqrt(hac/n)*math.sqrt((n+1-2*lead+lead*(lead-1)/n)/n)
                near(dm['statistic'],statistic);near(dm['p_value'],2*student.sf(abs(statistic),df=n-1))
for s in region['selections']:
    models={v['model_id']:v for v in region['reports'] if v['stage']=='development' and v['lead_months']==s['lead_months']}
    eligible=sorted((v['common']['mae'],m) for m,v in models.items() if m not in ('last_value','seasonal_naive') and v['common_scaled_error']['mase']<1
        and abs(v['common']['normalized_bias'])<=5 and v['common']['mae']<models['last_value']['common']['mae'] and v['common']['mae']<models['seasonal_naive']['common']['mae'])
    check(s['model_id']==(eligible[0][1] if eligible else 'seasonal_naive'));check(s['publication_approved'] is False)
def csvrows(name):
    with (p/name).open(encoding='utf-8-sig',newline='') as stream:return list(csv.DictReader(stream))
rows=csvrows('run/predictions.csv');check(len(rows)==1980)
for row,point in zip(rows,region['predictions']):
    check(all(row[k]==str(point[k]) for k in ['region','stage','model_id','origin_period','target_period','lead_months']))
    near(float(row['actual']),point['actual']);near(float(row['prediction']) if row['prediction'] else None,point['prediction'])
    check(row['unit']=='PHP' and row['model_publication_approved']=='False' and row['evidence_label']=='Forecast')
    check(row['registration_sha256']==r['registration_sha256'] and row['dataset_id']==f['source']['dataset_id'])
rows=csvrows('run/leaderboard.csv');check(len(rows)==len(region['reports']))
for row,report in zip(rows,region['reports']):
    for field in ['mae','rmse','wape','bias','normalized_bias']:near(float(row[field]),report['common'][field])
    near(float(row['mase']),report['common_scaled_error']['mase'])
for row in csvrows('coverage.csv'):
    original=monthly.get((row['region'],row['period']),{}).get('net_sales_php')
    check(row['status']==('recorded_eligible' if original is not None else 'unavailable'))
    check(row['net_sales_php']==(original if original is not None else ''))
gate=r['prospective_readiness'];check(gate['forecasts_issued']==0 and gate['model_pointer_changes']==0 and gate['backdating_allowed'] is False)
check(gate['actual_issue_month']=='2026-10' and gate['registered_first_issue_month']=='2026-11' and gate['window_open'] is False)
check(gate['actual_adapter_result']=='Unregistered issue month' and gate['adapter_queries_requested']==0)
check(gate['source_end']=='2026-09' and gate['required_history_end_for_first_issue']=='2026-10')
check(gate['source_approved_unit_records']==gate['source_forecast_eligible_records']==0)
for entry in load(p/'fixture-restoration.json')['files']:check(sha(root/entry['target'])==entry['sha256'])
print(json.dumps(dict(status='PASS_INDEPENDENT_TERRITORIAL_RESEARCH',checks=checks,regional_predictions=1980,complete_report_groups=len(region['reports']),
    forecast_unit='PHP',territorial_unit_forecasts=0,prospective_issued=0,model_publication_approved=False)))
