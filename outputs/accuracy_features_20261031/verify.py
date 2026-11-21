"""Independent stdlib source/as-of feature/metric verification; no project imports."""
from pathlib import Path
from collections import defaultdict,Counter
from decimal import Decimal,getcontext
import json,math,hashlib,csv,datetime
getcontext().prec=40
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parent;S=OUT/'study';count=0
def check(name,ok):
 global count
 count+=1
 if not ok:raise AssertionError(name)
def d(v):return Decimal(str(v))
def close(a,b):return a is None and b is None or a is not None and b is not None and math.isclose(float(a),float(b),rel_tol=1e-10,abs_tol=1e-7)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def month(s):y,m=map(int,s.split('-'));return y*12+m-1
def median(v):
 v=sorted(v);n=len(v);return v[n//2] if n%2 else (v[n//2-1]+v[n//2])/2
reg=json.loads((S/'registration.json').read_bytes());paths=dict(source=ROOT/'outputs/wp4_forecast_tournament_20261030/source.json',reference=ROOT/'outputs/wp4_new_tournament_20261030/results.json',abc_protocol=ROOT/'outputs/original_abc_protocol_20261027/protocol.json',abc_source=ROOT/'outputs/original_so2_20261027/source.json')
for k,p in paths.items():check('input:'+k,sha(p)==reg['inputs'][k])
for k,h in reg['code'].items():check('code:'+k,sha(ROOT/k)==h)
startup=json.loads((OUT/'startup.json').read_bytes())
for k,h in startup['hashes'].items():check('preserved:'+k,sha(ROOT/k)==h)
source=json.loads(paths['source'].read_bytes());reference=json.loads(paths['reference'].read_bytes());activity={month(r['month']):dict(net=d(r['net_sales_php']),records=d(r['source_records']),eligible=d(r['net_eligible_records'])) for r in source['monthly'] if r['month']>='2020-01'}
def feature(o):
 rows=[activity[p] for p in range(o-11,o+1)];net=[r['net'] for r in rows];scale=sum(abs(v) for v in net)/12 or d(1);cs=sum(r['records'] for r in rows)/12;angle=2*math.pi*((o+1)%12)/12
 values=[net[-lag]/scale for lag in [1,2,3,6,12]]+[sum(net[-w:])/w/scale for w in [3,6,12]]+[median(net[-6:])/scale,(sum(net[-3:])-sum(net[-6:-3]))/3/scale,d(math.sin(angle)),d(math.cos(angle)),d(math.sin(2*angle)),d(math.cos(2*angle))]+[rows[-lag]['records']/cs for lag in [1,2,3]]+[rows[-1]['eligible']/rows[-1]['records'],net[-1]/rows[-1]['records']/scale*cs]
 return values,scale
cache={}
f=json.loads((S/'forecast-results.json').read_bytes());seen=set();groups=defaultdict(list);old={(p['stage'],p['model_id'],p['origin_period']):p for p in reference['predictions'] if p['lead_months']==1}
check('300forecastcases',len(f['points'])==300)
for p in f['points']:
 k=(p['stage'],p['model_id'],p['origin_period']);o=month(p['origin_period']);check('unique-forecast',k not in seen);seen.add(k);check('calendar-lead',month(p['target_period'])==o+1);check('actual-source',d(p['actual'])==activity[o+1]['net']);groups[(p['stage'],p['model_id'])].append(p)
 if p['inherited']:check('inherited',all(p[key]==v for key,v in old[k].items()));continue
 trace=p['trace'];origins=list(range(min(activity)+11,o));check('training-cutoff',trace['training_feature_origins']==origins and trace['last_training_target']==o and trace['examples']==len(origins))
 if o not in cache:
  values,scale=feature(o);x=[feature(i)[0] for i in origins];centers=[sum(row[i] for row in x)/len(x) for i in range(19)];spreads=[(sum((row[i]-centers[i])**2 for row in x)/len(x)).sqrt() or d(1) for i in range(19)];cache[o]=(values,scale,centers,spreads)
 values,scale,centers,spreads=cache[o];check('feature-scale',close(scale,trace['current_scale']))
 for name,a,b in [('current',values,trace['current_features']),('center',centers,trace['center']),('spread',spreads,trace['spread'])]:
  for expected,actual in zip(a,b):check('forecast-feature:'+name,close(expected,actual))
reports={}
for r in f['reports']:
 rows=groups[(r['stage'],r['model_id'])];n=len(rows);e=[d(p['prediction'])-d(p['actual']) for p in rows];den=sum(abs(d(p['actual'])) for p in rows);expected=dict(n=n,mae=sum(abs(v) for v in e)/n,rmse=(sum(v*v for v in e)/n).sqrt(),bias=sum(e)/n,wape=100*sum(abs(v) for v in e)/den,normalized_bias=100*sum(e)/den)
 for name,value in expected.items():check('forecast-metric:'+name,close(value,r[name]))
 reports[(r['stage'],r['model_id'])]=r
validation=[r for r in f['reports'] if r['stage']=='development'];base=min([r for r in validation if r['model_id'] in ['last_value','seasonal_naive','mean_3','mean_6']],key=lambda r:(r['mae'],r['model_id']));eligible=[r for r in validation if r['model_id'] not in ['last_value','seasonal_naive','mean_3','mean_6'] and r['mae']<=.95*base['mae'] and abs(r['normalized_bias'])<=5];choice=min(eligible,key=lambda r:(r['mae'],r['model_id'])) if eligible else next(r for r in validation if r['model_id']=='mean_6');check('forecast-choice',choice['model_id']==f['selection']['selected_model'] and f['selection']['test_used'] is False)
# Rebuild annual source aggregates and prior portfolio positions independently.
raw=json.loads(paths['abc_source'].read_bytes());annual={};labels={};months=defaultdict(set)
for row in raw['queries']['comparison_months']['rows']:months[(int(row['month'][:4]),row['product_key'])].add(row['month'])
for row in raw['queries']['product_years']['rows']:
 year,key=int(row['year']),row['product_key'];labels[key]=row['normalized_product'];a=annual.setdefault((year,key),dict(positive=d(0),negative=d(0),months=0))
 a['positive']+=d(row['positive_revenue'] or 0);a['negative']+=d(row['negative_revenue'] or 0);a['months']=len(months[(year,key)]) if year>=2025 else int(row['active_record_months'])
positions={}
for year in sorted({y for y,k in annual}):
 keys=sorted([k for y,k in annual if y==year and annual[(y,k)]['positive']>0],key=lambda k:(-annual[(year,k)]['positive'],labels[k]));total=sum(annual[(year,k)]['positive'] for k in keys);before=d(0)
 for rank,k in enumerate(keys):positions[(year,k)]=(annual[(year,k)]['positive']/total,before/total,d(rank)/len(keys));before+=annual[(year,k)]['positive']
protocol=json.loads(paths['abc_protocol'].read_bytes());members={(r['product_key'],r['target_year']):r for r in protocol['records']};receipts=json.loads((S/'feature-receipts.json').read_bytes());featurelookup={}
for receipt in receipts:
 k=(receipt['product_key'],receipt['target_year']);r=members[k];year=r['feature_year'];key=r['product_key'];check('feature-year',year==r['target_year']-1 and receipt['feature_cutoff']==f'{year}-12-31');v=receipt['features'];pos=positions.get((year,key));prevpos=positions.get((year-1,key));a,b=annual.get((year,key)),annual.get((year-1,key));expected={name:float(value) if value is not None else None for name,value in r['features'].items()}
 expected.update({f'prior_class_{c}':int(r['prior_abc_baseline']==c) for c in ['A','B','C']});expected['prior_class_unknown']=int(r['prior_abc_baseline'] not in ['A','B','C'])
 expected.update(prior_share=pos[0] if pos else None,prior_cumulative_before=pos[1] if pos else None,prior_rank_fraction=pos[2] if pos else None,distance_to_80=pos[1]-d('.8') if pos else None,distance_to_95=pos[1]-d('.95') if pos else None,observed_years_last3=sum((y,key) in annual for y in range(year-2,year+1)),positive_growth_symmetric=(a['positive']-b['positive'])/(a['positive']+b['positive']) if a and b and a['positive']+b['positive']>0 else None,share_change=pos[0]-prevpos[0] if pos and prevpos else None,observed_month_change=a['months']-b['months'] if a and b else None,return_fraction=-a['negative']/a['positive'] if a and a['positive']>0 else None)
 check('feature-schema',set(v)==set(expected))
 for name,value in expected.items():check('portfolio-feature:'+name,close(value,v[name]))
 featurelookup[k]=receipt
# Training-only transformer medians,means,spreads (same training population for all6 models).
a=json.loads((S/'abc-results.json').read_bytes());train=[r for r in receipts if r['stage']=='development_train'];fields=list(train[0]['features']);medians=[median([d(r['features'][field]) for r in train if r['features'][field] is not None]) for field in fields];x=[[d(r['features'][field]) if r['features'][field] is not None else medians[i] for i,field in enumerate(fields)]+[d(int(r['features'][field] is None)) for field in fields] for r in train];center=[sum(row[i] for row in x)/len(x) for i in range(40)];spread=[(sum((row[i]-center[i])**2 for row in x)/len(x)).sqrt() or d(1) for i in range(40)]
for model,processor in a['processors'].items():
 if model=='selected_refit':continue
 check('training-transform-schema',processor['fields']==fields and processor['rows']==len(train))
 for expected,actual in zip(medians,processor['medians']):check('training-median',close(expected,actual))
 for expected,actual in zip(center,processor['center']):check('training-center',close(expected,actual))
 for expected,actual in zip(spread,processor['spread']):check('training-spread',close(expected,actual))
seen=set();classes=['A','B','C']
for case in a['cases']:
 k=(case['stage'],case['model_id'],case['product_key'],case['target_year']);check('abc-unique',k not in seen);seen.add(k);raw=members[(case['product_key'],case['target_year'])];check('abc-target',raw['target_abc']==case['actual'] and raw['stage']==case['stage'])
 prob=case.get('raw_uncalibrated_probabilities')
 if prob is not None:check('abc-probabilities',len(prob)==3 and min(prob)>=0 and max(prob)<=1 and abs(sum(prob)-1)<1e-5 and classes[max(range(3),key=lambda i:prob[i])]==case['predicted'])
for row in a['reports']:
 cases=[c for c in a['cases'] if c['stage']==row['stage'] and c['model_id']==row['model_id'] and (row['cohort']=='all' or c['cohort']==row['cohort'])];matrix=[[0]*3 for _ in classes]
 for c in cases:matrix[classes.index(c['actual'])][classes.index(c['predicted'])]+=1
 check('abc-confusion',matrix==row['confusion_matrix'] and len(cases)==row['samples']);f1s=[];recalls=[]
 for i,c in enumerate(classes):
  support=sum(matrix[i]);guesses=sum(r[i] for r in matrix);tp=matrix[i][i];f1=2*tp/(support+guesses) if support+guesses else None;recall=tp/support if support else None
  for name,value in [('support',support),('predicted',guesses),('precision',tp/guesses if guesses else None),('recall',recall),('f1',f1)]:check('abc-class',close(row['per_class'][c][name],value))
  if f1 is not None:f1s.append(f1)
  if recall is not None:recalls.append(recall)
 check('abc-f1',close(row['macro_f1'],sum(f1s)/len(f1s) if f1s else None));check('abc-accuracy',close(row['accuracy'],sum(matrix[i][i] for i in range(3))/len(cases) if cases else None));check('abc-balanced',close(row['balanced_accuracy'],sum(recalls)/len(recalls) if recalls else None))
val=[r for r in a['reports'] if r['stage']=='development_validation' and r['cohort']=='all'];baseline=max([r for r in val if r['model_id'] in ['majority','prior_abc']],key=lambda r:(r['macro_f1'],r['model_id']=='prior_abc'));eligible=[r for r in val if r['model_id'] not in ['majority','prior_abc'] and r['macro_f1']>=baseline['macro_f1']+.02 and r['per_class']['A']['recall']>=baseline['per_class']['A']['recall']];chosen=min(eligible,key=lambda r:(-r['macro_f1'],r['model_id'])) if eligible else baseline;check('abc-choice',chosen['model_id']==a['selection']['selected_model'] and a['selection']['test_used'] is False)
collisions=defaultdict(list)
for r in receipts:
 if r['stage']=='development_validation':collisions[json.dumps(r['features'],sort_keys=True)].append(members[(r['product_key'],r['target_year'])]['target_abc'])
ceiling=sum(max(Counter(v).values()) for v in collisions.values());diag=json.loads((OUT/'feature-collisions.json').read_bytes());check('collision-bound',ceiling==diag['maximum_correct_for_deterministic_identical_feature_predictions_on_this_sample'] and sum(map(len,collisions.values()))==diag['n'])
for result in [a,f]:
 for flag in ['publication_approved','operational_approval','untouched_test']:check('false-flags',result[flag] is False)
check('frozen-forecast-choice',json.loads((S/'forecast-selection.json').read_bytes())==f['selection']);check('frozen-abc-choice',json.loads((S/'abc-selection.json').read_bytes())==a['selection'])
for row in csv.DictReader((OUT/'forecast-metrics.csv').open(encoding='utf-8')):
 report=reports[(row['stage'],row['model_id'])]
 for field in ['n','mae','rmse','wape','bias','normalized_bias']:check('forecast-csv',close(row[field],report[field]))
for row in csv.DictReader((OUT/'abc-all-metrics.csv').open(encoding='utf-8')):
 report=next(r for r in a['reports'] if r['stage']==row['stage'] and r['model_id']==row['model_id'] and r['cohort']=='all')
 for field in ['samples','accuracy','macro_f1','balanced_accuracy']:check('abc-csv',close(row[field],report[field]))
 check('abc-csv-a-recall',close(row['a_recall'],report['per_class']['A']['recall']))
component_source=json.loads(paths['abc_source'].read_bytes());component_index={}
for row in component_source['queries']['company_months']['rows']:
 parsed=datetime.date.fromisoformat(row['month']);check('component-calendar-day',parsed.day==1);label=parsed.strftime('%Y-%m');check('component-unique-month',label not in component_index);component_index[label]=row
matched=0
for row in source['monthly']:
 if row['month']<'2020-01':continue
 other=component_index[row['month']];check('component-net-source-parity',d(other['revenue'])==d(row['net_sales_php']));check('component-signed-conservation',d(other['positive_revenue'])+d(other['negative_revenue'])==d(other['revenue']));matched+=1
readiness=json.loads((OUT/'next-input-readiness.json').read_bytes());check('component-readiness-only',readiness['matched_months']==matched==81 and not readiness['missing_months'] and readiness['net_mismatches']==readiness['component_failures']==0)
summary=dict(time=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).isoformat(),checks=count,failed=0,forecast_points=len(f['points']),forecast_groups=len(f['reports']),abc_cases=len(a['cases']),abc_groups=len(a['reports']),feature_receipts=len(receipts),historical_files_unchanged=True,scope='Independent source/as-of feature/transform/metric/confusion/CSV/selection checks,not operational or prospective acceptance.')
(OUT/'verification.json').write_text(json.dumps(summary,indent=2),encoding='utf-8');print(json.dumps(summary))
