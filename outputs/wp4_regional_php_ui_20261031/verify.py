"""Independent stdlib reconciliation. Imports no application or model implementation."""
import csv,hashlib,json,math
from pathlib import Path
from decimal import Decimal
from datetime import datetime
from zoneinfo import ZoneInfo
P=Path(__file__).resolve().parent
SOURCE=P.parent/'wp4_territorial_research_20261031'
checks=0
def check(ok,message='reconciliation'):
 global checks
 checks+=1
 assert ok,message
def near(a,b):
 check(a is None and b is None or a is not None and b is not None and math.isclose(float(a),float(b),rel_tol=1e-10,abs_tol=1e-7))
def load(p):return json.loads(p.read_text(encoding='utf-8-sig'))
raw=(SOURCE/'run/results.json').read_bytes();run=json.loads(raw);d=load(P/'response.json');financial=load(P/'monthly.json')
check(hashlib.sha256(raw).hexdigest()==d['source']['artifact_sha256'])
check(hashlib.sha256((SOURCE/'run/registration.json').read_bytes()).hexdigest()==d['source']['registration_sha256'])
check(run['source']==financial['source']);check(all(d[k] is False for k in ['publication_approved','activation_allowed','operational_approval','financial_release_approved']))
check(load(P/'stage-receipt.json')['new_candidate_row_inserted'] is True)
retry=list(P.glob('stage-retry-*.json'));check(len(retry)==1);check(load(retry[0])['new_candidate_row_inserted'] is False)
check(load(P/'stage-verification.json')['new_candidate_row_inserted'] is False)
def month(s):return int(s[:4])*12+int(s[5:])-1
def period(m):return f'{m//12:04}-{m%12+1:02}'
calendar=[period(month('2020-01')+i) for i in range(81)]
for r in d['regions']:
 rows=[x for x in financial['months'] if x['region']==r['region'] and x['period'] in calendar]
 eligible=[x for x in rows if x['net_sales_php'] is not None and x['net_eligible_records']>0]
 check(r['missing_months']==[m for m in calendar if not any(x['period']==m for x in eligible)])
 check(r['observed_eligible_months']==len(eligible));check(r['unreviewed_records_in_window']==sum(x['unreviewed_records'] for x in rows))
 check(r['territorial_unit_forecast_eligible'] is False)
 if r['region']!='CALABARZON':check(r['points']==r['groups']==r['selections']==[])
cal=d['regions'][0];observed={r['period']:r for r in financial['months'] if r['region']=='CALABARZON' and r['period'] in calendar}
check(cal['points']==run['regions'][0]['predictions']);check(len(cal['points'])==1980)
seen=set()
for p in cal['points']:
 key=(p['stage'],p['lead_months'],p['model_id'],p['origin_period']);check(key not in seen);seen.add(key)
 check(month(p['target_period'])-month(p['origin_period'])==p['lead_months'])
 r=observed[p['target_period']];near(p['actual'],Decimal(r['net_sales_php']))
 check(p['target_source_records']==r['records']);check(p['target_unreviewed_source_records']==r['unreviewed_records'])
 history=[observed[m] for m in calendar if m<=p['origin_period']]
 check(p['training_window_unreviewed_records_in_current_snapshot']==sum(x['unreviewed_records'] for x in history))
 values=[Decimal(x['net_sales_php']) for x in history]
 scale=sum(abs(values[i]-values[i-12]) for i in range(12,len(values)))/Decimal(len(values)-12)
 near(p['mase_scale'],scale);check(p['mase_scale_lag_months']==12)
for g in cal['groups']:
 cases=[p for p in cal['points'] if all(p[k]==g[k] for k in ['stage','lead_months','model_id'])]
 valid=[p for p in cases if p['prediction'] is not None];n=len(valid)
 check(g['expected_cases']==len(cases));check(g['n']==n);check(g['complete']==(n==len(cases)))
 errors=[Decimal(str(p['prediction']))-Decimal(str(p['actual'])) for p in valid]
 absolute=sum(map(abs,errors));signed=sum(errors);total=sum(abs(Decimal(str(p['actual']))) for p in valid)
 near(g['mae'],absolute/n if n else None);near(g['bias'],signed/n if n else None)
 near(g['rmse'],math.sqrt(float(sum(e*e for e in errors)/n)) if n else None)
 near(g['wape'],absolute/total*100 if total else None);near(g['normalized_bias'],signed/total*100 if total else None)
 near(g['mase'],sum(abs(float(e))/p['mase_scale'] for e,p in zip(errors,valid))/n if n else None)
for selection in cal['selections']:
 groups=[g for g in cal['groups'] if g['stage']=='development' and g['lead_months']==selection['lead_months'] and g['complete']]
 last=next(g for g in groups if g['model_id']=='last_value');season=next(g for g in groups if g['model_id']=='seasonal_naive')
 eligible=sorted([g for g in groups if g['model_id'] not in ['last_value','seasonal_naive'] and g['mase']<1 and g['mae']<min(last['mae'],season['mae']) and abs(g['normalized_bias'])<=5],key=lambda g:(g['mae'],g['model_id']))
 check(selection['model_id']==(eligible[0]['model_id'] if eligible else 'seasonal_naive'));check(selection['publication_approved'] is False)
views=load(P/'compiled-final/cases.json');check(len(views)==198)
for view in views:
 with (P/'compiled-final'/view['filename']).open(encoding='utf-8-sig',newline='') as f:records=list(csv.DictReader(f))
 points=sorted([p for p in cal['points'] if p['stage']==view['stage'] and p['lead_months']==view['lead'] and p['model_id']==view['model']],key=lambda p:p['origin_period'])
 check(len(records)==len(points)==len(view['rows']))
 for record,p in zip(records,points):
  check(record['region']=='CALABARZON');check(record['stage']==p['stage']);check(record['model']==p['model_id']);check(int(record['lead_months'])==p['lead_months'])
  check(record['origin_month']==p['origin_period']);check(record['target_month']==p['target_period']);near(record['actual_php'],p['actual'])
  near(record['prediction_php'] or None,p['prediction']);near(record['prediction_minus_actual_php'] or None,None if p['prediction'] is None else p['prediction']-p['actual'])
  for k in ['target_source_records','target_unreviewed_source_records','training_window_unreviewed_records_in_current_snapshot']:check(int(record[k])==p[k])
  for k in d['source']:check(record[k]==str(d['source'][k]))
  check(all(record[k]=='false' for k in ['publication_approved','activation_allowed','operational_approval','financial_release_approved','territorial_unit_forecast_eligible']))
native=load(P/'native/views-current.json');check(len(native)==8)
for view in native:
 if view['region']!='CALABARZON':check(view['export_disabled'] and not view['rows'] and 'unavailable' in view['status']);continue
 check(not view['export_disabled']);check((P/'native'/view['filename']).read_bytes()==(P/'compiled-final'/view['filename']).read_bytes())
 cases=next(v for v in views if v['filename']==view['filename']);check(view['rows']==cases['rows']);check(view['metrics']==cases['metrics']);check(view['selection']==cases['selection'])
check((P/'native/narrow-inspected_extension-1-mean_6.csv').read_bytes()==(P/'compiled-final/inspected_extension-1-mean_6.csv').read_bytes())
bounds=load(P/'native/narrow-bounds.json');check(bounds['scroll_width']==bounds['client_width']);check(bounds['width']<bounds['actual_viewport'])
phone=load(P/'native/phone-bounds.json');check(phone['actual_viewport']==391);check(phone['client_width']==phone['scroll_width']);check(phone['cell_white_space']=='nowrap')
pending=load(P/'native/reload-current.json');check(pending['reload_disabled'] and pending['export_disabled'] and pending['rows']==0)
receipt={'status':'PASS_INDEPENDENT_REGIONAL_PHP_REVIEW','assertions':checks,'views':198,'points':1980,'native_states':8,'native_csv_downloads':7,'checked_at':datetime.now(ZoneInfo('Asia/Manila')).isoformat(),'numerical_tolerance':'absolute 1e-7 / relative 1e-10','imports_application_or_model_code':False,'native_role':'Admin only','narrow_css_viewports':[bounds['actual_viewport'],phone['actual_viewport']]}
print(json.dumps(receipt))
target=P/'independent-verification.json'
if target.exists():
 retained=load(target)
 assert {k:v for k,v in retained.items() if k!='checked_at'}=={k:v for k,v in receipt.items() if k!='checked_at'},'Retained verification differs; use a new evidence packet'
else:
 target.write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
