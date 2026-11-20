"""Independent stdlib reconciliation; no project forecast/classification imports."""
from pathlib import Path
from decimal import Decimal,getcontext
from collections import defaultdict,Counter
import json,csv,math,hashlib,datetime
getcontext().prec=40
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parent;STUDY=OUT/'study'
checks=0
def check(name,ok):
 global checks
 checks+=1
 if not ok:raise AssertionError(name)
def d(v):return Decimal(str(v))
def close(a,b):return a is None and b is None or a is not None and b is not None and math.isclose(float(a),float(b),rel_tol=1e-10,abs_tol=1e-7)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def month(s):y,m=map(int,s.split('-'));return y*12+m-1
def med(x):
 x=sorted(x);n=len(x);return x[n//2] if n%2 else (x[n//2-1]+x[n//2])/2
reg=json.loads((STUDY/'registration.json').read_bytes());source=ROOT/'outputs/wp4_forecast_tournament_20261030/source.json';ref=ROOT/'outputs/wp4_new_tournament_20261030/results.json';protocol=ROOT/'outputs/original_abc_protocol_20261027/protocol.json';abcsource=ROOT/'outputs/original_so2_20261027/source.json'
for key,path in [('source',source),('reference',ref),('abc_protocol',protocol),('abc_source',abcsource)]:check('input-hash:'+key,sha(path)==reg['inputs'][key])
for path,h in reg['code'].items():check('code-hash:'+path,sha(ROOT/path)==h)
startup=json.loads((OUT/'startup.json').read_bytes())
for path,h in startup['hashes'].items():check('preserved:'+path,sha(ROOT/path)==h)
observed={month(r['month']):d(r['net_sales_php']) for r in json.loads(source.read_bytes())['monthly'] if r['month']>='2020-01'}
refdata=json.loads(ref.read_bytes());lookup={(p['stage'],p['model_id'],p['origin_period'],p['lead_months']):p for p in refdata['predictions']}
run=json.loads((STUDY/'forecast-results.json').read_bytes());configs={c['model_id']:c for c in reg['forecast_configs']};experts=['last_value','seasonal_naive','mean_3','mean_6','mean_12','median_6']
def predict(o,h,name):
 if name=='last_value':return observed[o]
 if name=='seasonal_naive':
  t=o+h
  while t>o:t-=12
  return observed[t]
 width=int(name.split('_')[-1]);v=[observed[k] for k in range(o-width+1,o+1)]
 return med(v) if name.startswith('median') else sum(v)/width
seen=set();groups=defaultdict(list)
check('forecast1260',len(run['points'])==1260)
for p in run['points']:
 key=(p['stage'],p['model_id'],p['origin_period'],p['lead_months']);o,h=month(p['origin_period']),p['lead_months'];check('unique:'+str(key),key not in seen);seen.add(key)
 check('target-calendar:'+str(key),month(p['target_period'])==o+h);check('actual:'+str(key),d(p['actual'])==observed[o+h]);groups[(p['stage'],h,p['model_id'])].append(p)
 if p['inherited']:
  check('reference:'+str(key),all(p[k]==v for k,v in lookup[key].items()));continue
 c=configs[p['model_id']];trace=p['trace'];inner=list(range(max(min(observed)+11,o-h-c['window']+1),o-h+1));check('inner-cutoff:'+str(key),trace['inner_origins']==inner and trace['inner_target_end']<=o)
 x=[[predict(i,h,e) for e in experts] for i in inner];y=[observed[i+h] for i in inner];current=[predict(o,h,e) for e in experts];losses=[sum(abs(row[i]-a) for row,a in zip(x,y))/len(inner) for i in range(6)]
 check('expert-schema',trace['experts']==experts)
 for a,b in zip(losses,trace['mean_absolute_errors']):check('inner-loss',close(a,b))
 for a,b in zip(current,trace['current_predictions']):check('current-expert',close(a,b))
 if c['method']=='bias':
  residual=med([a-row[3] for row,a in zip(x,y)]);cap=sum(abs(observed[k]) for k in range(o-5,o+1))/12;correction=max(-cap,min(cap,residual));expected=current[3]+correction
  check('bias-correction',close(correction,trace['correction']) and close(cap,trace['cap']))
 elif c['method']=='switch':
  i=min(range(6),key=lambda i:(losses[i],i));expected=current[i];check('switch-expert',trace['selected_expert']==experts[i])
 else:
  w=list(map(d,trace['weights']));check('convex-weights',len(w)==6 and min(w)>=d(-1e-8) and abs(sum(w)-1)<d(1e-8));expected=sum(v*t for v,t in zip(current,w));scale=d(trace['scale'])
  loss=sum(abs(sum(t*v for t,v in zip(w,row))-a)/scale for row,a in zip(x,y))/len(inner);anchor=[d(0),d(0),d(0),d(1),d(0),d(0)];objective=loss+d(c['penalty'])*sum(abs(v-a) for v,a in zip(w,anchor));check('ensemble-objective',close(objective,trace['objective']))
  pure=[losses[i]/scale+d(c['penalty'])*(0 if i==3 else 2) for i in range(6)];check('objective-vs-feasible-experts',objective<=min(pure)+d(1e-7))
 check('new-prediction:'+str(key),close(expected,p['prediction']))
reports={}
for row in run['reports']:
 key=(row['stage'],row['lead_months'],row['model_id']);p=groups[key];n=len(p);err=[d(q['prediction'])-d(q['actual']) for q in p];den=sum(abs(d(q['actual'])) for q in p)
 expected=dict(n=n,mae=sum(abs(e) for e in err)/n,rmse=(sum(e*e for e in err)/n).sqrt(),bias=sum(err)/n,wape=100*sum(abs(e) for e in err)/den,normalized_bias=100*sum(err)/den)
 for k,v in expected.items():check('forecast-score:'+str(key)+':'+k,close(v,row[k]))
 check('full-case-support',n=={'development':19,'retrospective_audit':7,'inspected_extension':4}[row['stage']]);reports[key]=row
check('126groups',len(reports)==126)
for selection in run['selections']:
 h=selection['lead_months'];baseline=reports[('development',h,'mean_6' if h==1 else 'seasonal_naive')];eligible=[r for (stage,lead,name),r in reports.items() if stage=='development' and lead==h and name in configs and r['mae']<=.95*baseline['mae'] and abs(r['normalized_bias'])<=abs(baseline['normalized_bias'])+1]
 selected=min(eligible,key=lambda r:(r['mae'],r['model_id'])) if eligible else baseline
 check('development-choice',selection['selected_model']==selected['model_id'] and selection['audit_used'] is False)
for row in csv.DictReader((STUDY/'forecast-metrics.csv').open(encoding='utf-8')):
 report=reports[(row['stage'],int(row['lead_months']),row['model_id'])]
 for k in ['n','mae','rmse','wape','bias','normalized_bias']:check('csv',close(row[k],report[k]))
for row in csv.DictReader((OUT/'selected-comparison.csv').open(encoding='utf-8')):
 h=int(row['lead_months']);selected=reports[(row['stage'],h,row['selected_model'])];base=reports[(row['stage'],h,row['reference'])]
 check('comparison-csv',close(row['selected_wape'],selected['wape']) and close(row['reference_wape'],base['wape']) and close(row['relative_mae_reduction_pct'],100*(1-selected['mae']/base['mae'])))
# Independently reconstruct all classifier confusion matrices and metrics,not library metrics.
a=json.loads((STUDY/'abc-results.json').read_bytes());p=json.loads(protocol.read_bytes());members={(r['product_key'],r['target_year']):r for r in p['records']};seen=set();classes=['A','B','C']
for case in a['cases']:
 k=(case['stage'],case['model_id'],case['product_key'],case['target_year']);check('abc-unique',k not in seen);seen.add(k);raw=members[(case['product_key'],case['target_year'])];check('abc-membership',raw['stage']==case['stage'] and raw['target_abc']==case['actual'] and raw['eligible_for_three_class_evaluation'])
 check('prior-feature-cutoff',raw['feature_year']==raw['target_year']-1)
 if case.get('raw_uncalibrated_probabilities') is not None:
  prob=case['raw_uncalibrated_probabilities'];check('class-probability',len(prob)==3 and min(prob)>=0 and max(prob)<=1 and abs(sum(prob)-1)<1e-5 and classes[max(range(3),key=lambda i:prob[i])]==case['predicted'])
for row in a['reports']:
 cases=[c for c in a['cases'] if c['stage']==row['stage'] and c['model_id']==row['model_id'] and (row['cohort']=='all' or c['cohort']==row['cohort'])];matrix=[[0]*3 for _ in classes]
 for case in cases:matrix[classes.index(case['actual'])][classes.index(case['predicted'])]+=1
 check('abc-confusion',matrix==row['confusion_matrix'] and len(cases)==row['samples']);f1s=[];recalls=[]
 for i,c in enumerate(classes):
  true=sum(matrix[i]);guesses=sum(r[i] for r in matrix);tp=matrix[i][i];f1=2*tp/(true+guesses) if true+guesses else None;recall=tp/true if true else None
  for name,value in [('support',true),('predicted',guesses),('precision',tp/guesses if guesses else None),('recall',recall),('f1',f1)]:check('abc-class-metric',close(row['per_class'][c][name],value))
  if f1 is not None:f1s.append(f1)
  if recall is not None:recalls.append(recall)
 check('abc-macro',close(row['macro_f1'],sum(f1s)/len(f1s) if f1s else None));check('abc-balanced',close(row['balanced_accuracy'],sum(recalls)/len(recalls) if recalls else None));check('abc-accuracy',close(row['accuracy'],sum(matrix[i][i] for i in range(3))/len(cases) if cases else None))
validation=[r for r in a['reports'] if r['stage']=='development_validation' and r['cohort']=='all'];baseline=max([r for r in validation if r['model_id'] in ['majority','prior_abc']],key=lambda r:(r['macro_f1'],r['model_id']=='prior_abc'));eligible=[r for r in validation if r['model_id'] not in ['majority','prior_abc'] and r['macro_f1']>=baseline['macro_f1']+.02 and r['per_class']['A']['recall']>=baseline['per_class']['A']['recall']];choice=min(eligible,key=lambda r:(-r['macro_f1'],r['model_id'])) if eligible else baseline;check('abc-choice',a['selection']['selected_model']==choice['model_id'] and a['selection']['test_used'] is False)
for result in [a,run]:
 for flag in ['publication_approved','operational_approval','untouched_test']:check('false-flags',result[flag] is False)
check('frozen-forecast-selection',json.loads((STUDY/'forecast-selection.json').read_bytes())==run['selections']);check('frozen-abc-selection',json.loads((STUDY/'abc-selection.json').read_bytes())==a['selection'])
summary=dict(time=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).isoformat(),checks=checks,failed=0,forecast_points=len(run['points']),forecast_reports=len(reports),abc_cases=len(a['cases']),abc_reports=len(a['reports']),historical_files_unchanged=True,scope='Independent stdlib source/cutoff/recipe/metric/cohort/CSV/selection checks;no operational/prospective acceptance.')
(OUT/'verification.json').write_text(json.dumps(summary,indent=2),encoding='utf-8');print(json.dumps(summary))
