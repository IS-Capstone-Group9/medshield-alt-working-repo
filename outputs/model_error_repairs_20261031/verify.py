"""Independent stdlib checks; no model, metric, or selection implementation imports."""
from pathlib import Path
from decimal import Decimal, getcontext
import csv,hashlib,json,math,datetime
from collections import defaultdict
getcontext().prec=40
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parent
checks=[]
def check(name,ok):
 checks.append(name)
 if not ok:raise AssertionError(name)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def month(s):y,m=map(int,s.split('-'));return y*12+m-1
def dec(v):return Decimal(str(v))
def close(a,b):return a is None and b is None or a is not None and b is not None and math.isclose(float(a),float(b),abs_tol=1e-7,rel_tol=1e-10)
source_path=ROOT/'outputs/wp4_forecast_tournament_20261030/source.json';reference_path=ROOT/'outputs/wp4_new_tournament_20261030/results.json'
source=json.loads(source_path.read_bytes());ref=json.loads(reference_path.read_bytes());run=json.loads((OUT/'study/results.json').read_bytes());reg=json.loads((OUT/'study/registration.json').read_bytes())
check('registration-matches',run['registration']==reg)
check('source-hash',sha(source_path)==reg['source_sha256']==ref['source_sha256'])
check('reference-hash',sha(reference_path)==reg['reference_sha256'])
check('same-source',source['source_identity']==ref['source_identity']==run['source_identity'])
for name,h in reg['code_sha256'].items():check('code:'+name,sha(ROOT/name)==h)
startup=json.loads((OUT/'startup.json').read_bytes())
for name,h in startup['hashes'].items():check('preserved:'+name,sha(ROOT/name)==h)
series={month(r['month']):dec(r['net_sales_php']) for r in source['monthly'] if r['month']>='2020-01'}
points=run['predictions'];check('720-points',len(points)==720);check('60-successful-corrective-fits',len(run['fits'])==60 and all(f['converged'] and not f['reason'] for f in run['fits']))
index=lambda p:(p['stage'],p['model_id'],p['origin_period'],p['target_period'],p['lead_months'])
old={index(p):p for p in ref['predictions']};seen=set();groups=defaultdict(list)
for p in points:
 k=index(p);check('unique:'+str(k),k not in seen);seen.add(k)
 o,t=month(p['origin_period']),month(p['target_period']);check('calendar:'+str(k),t-o==p['lead_months']);check('actual:'+str(k),series[t]==dec(p['actual']))
 training=[series[m] for m in sorted(series) if m<=o];scale=sum(abs(training[i]-training[i-12]) for i in range(12,len(training)))/dec(len(training)-12)
 check('origin-scale:'+str(k),close(scale,p['mase_scale']))
 if p['prediction_origin']=='inherited_reference':check('inherited:'+str(k),all(p[key]==v for key,v in old[k].items()))
 groups[(p['stage'],p['lead_months'],p['model_id'])].append((p,scale))
reports={}
for report in run['reports']:
 k=(report['stage'],report['lead_months'],report['model_id']);rows=groups[k];n=len(rows)
 errors=[dec(p['prediction'])-dec(p['actual']) for p,s in rows];denom=sum(abs(dec(p['actual'])) for p,s in rows)
 expected=dict(n=n,mae=sum(abs(e) for e in errors)/n,bias=sum(errors)/n,rmse=(sum(e*e for e in errors)/n).sqrt(),wape=100*sum(abs(e) for e in errors)/denom,normalized_bias=100*sum(errors)/denom)
 mase=sum(abs(e)/s for e,(p,s) in zip(errors,rows))/n
 for f,value in expected.items():check('score:'+str(k)+':'+f,close(value,report['common'][f]))
 check('mase:'+str(k),close(mase,report['common_scaled_error']['mase']));reports[k]=report
for selected in run['research_selections']:
 lead=selected['lead_months'];candidates=[]
 for (stage,h,name),row in reports.items():
  if stage!='development' or h!=lead or name in ['last_value','seasonal_naive','ets_none','ets_damped']:continue
  m=row['common'];scale=row['common_scaled_error']['mase'];last=reports[('development',lead,'last_value')]['common']['mae'];season=reports[('development',lead,'seasonal_naive')]['common']['mae']
  if scale<1 and m['mae']<last and m['mae']<season and abs(m['normalized_bias'])<=5:candidates.append((m['mae'],name))
 expected=min(candidates)[1] if candidates else 'seasonal_naive';check('development-selection:'+str(lead),selected['model_id']==expected)
csvrows=list(csv.DictReader((OUT/'study/metrics.csv').open(encoding='utf-8')));check('csv-count',len(csvrows)==len(run['reports']))
for row in csvrows:
 report=reports[(row['stage'],int(row['lead_months']),row['model_id'])]
 for field in ['n','mae','wape','normalized_bias']:check('csv:'+str(row)+':'+field,close(row[field],report['common'][field]))
 check('csv-mase:'+str(row),close(row['mase'],report['common_scaled_error']['mase']))
for flag in ['publication_approved','operational_approval','historical_selection_changed','untouched_test','fresh_warehouse_query']:check('false:'+flag,run[flag] is False)
for name,h in json.loads((OUT/'evidence-inputs.json').read_bytes()).items():check('evidence-input:'+name,sha(ROOT/name)==h)
abc=json.loads((ROOT/'outputs/wp6_abc_classifier_evaluation_20261030/inherited/predictions.json').read_bytes())
for row in json.loads((OUT/'abc-evidence.json').read_bytes()):
 rows=[p for p in abc if p['stage']==row['stage'] and p['model_id']==row['model_id'] and (row['cohort']=='all' or p['cohort']==row['cohort'])]
 check('abc-count:'+str(row),len(rows)==row['n']);correct=sum(p['actual']==p['predicted'] for p in rows)
 check('abc-correct:'+str(row),correct==row['correct']);check('abc-accuracy:'+str(row),close(correct/len(rows) if rows else None,row['accuracy']))
for row in csv.DictReader((OUT/'before-after.csv').open(encoding='utf-8')):
 k=(row['stage'],int(row['lead_months']),row['recipe']);old=reports[k]['common']['wape'];new=reports[(k[0],k[1],k[2]+'_stable_v1')]['common']['wape']
 check('before-after:'+str(k),close(old,row['old_wape']) and close(new,row['corrected_wape']) and close(new-old,row['change_percentage_points']))
result=dict(checked_at=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).isoformat(),checks=len(checks),failed=0,predictions=len(points),fits=60,source_unchanged=True,historical_implementations_preserved=True,scope='Independent arithmetic/lineage/CSV and preserved-source checks; no fresh warehouse, publication or FINAL QA.')
(OUT/'verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8');print(json.dumps(result))
