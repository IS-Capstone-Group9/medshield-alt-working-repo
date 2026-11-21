"""Independent stdlib source,component,calendar,forecast and score verification."""
from pathlib import Path
from decimal import Decimal,getcontext
from collections import defaultdict
from datetime import date
import csv,json,hashlib,math,datetime
getcontext().prec=40
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).resolve().parent;S=OUT/'study';count=0
def check(name,ok):
 global count
 count+=1
 if not ok:raise AssertionError(name)
def d(v):return Decimal(str(v))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def month(s):y,m=map(int,s.split('-'));return y*12+m-1
def close(a,b):return a is None and b is None or a is not None and b is not None and math.isclose(float(a),float(b),rel_tol=1e-10,abs_tol=1e-7)
def median(v):
 v=sorted(v);n=len(v);return v[n//2] if n%2 else (v[n//2-1]+v[n//2])/2
reg=json.loads((S/'registration.json').read_bytes());paths=dict(source=ROOT/'outputs/wp4_forecast_tournament_20261030/source.json',components=ROOT/'outputs/original_so2_20261027/source.json',reference=ROOT/'outputs/wp4_new_tournament_20261030/results.json')
for name,path in paths.items():check('input:'+name,sha(path)==reg['inputs'][name])
for path,h in reg['code'].items():check('code:'+path,sha(ROOT/path)==h)
startup=json.loads((OUT/'startup.json').read_bytes())
for path,h in startup['hashes'].items():check('preserved:'+path,sha(ROOT/path)==h)
net=json.loads(paths['source'].read_bytes());components=json.loads(paths['components'].read_bytes());reference=json.loads(paths['reference'].read_bytes());check('dataset',components['release']['dataset_id']==net['source_identity']['dataset_id']==reference['source_identity']['dataset_id']);series={}
all_component_months=set()
for row in components['queries']['company_months']['rows']:
 dt=date.fromisoformat(row['month']);check('first-day',dt.day==1);p=month(dt.strftime('%Y-%m'));check('unique-component-month',p not in all_component_months);all_component_months.add(p);positive,negative,value=[d(row[name]) for name in ['positive_revenue','negative_revenue','revenue']];check('component-signs',positive>=0 and negative<=0);check('component-conservation',positive+negative==value)
 if p>=month('2020-01'):series[p]=dict(positive=positive,negative=negative,net=value)
check('81-months',len(series)==81 and sorted(series)==list(range(min(series),max(series)+1)))
for row in net['monthly']:
 p=month(row['month'])
 if p>=month('2020-01'):check('source-net-parity',d(row['net_sales_php'])==series[p]['net'])
readback=json.loads((S/'source-components.json').read_bytes());check('readback81',len(readback)==81)
for row in readback:
 for field in ['positive','negative','net']:check('source-readback',close(row[field],series[month(row['period'])][field]))
result=json.loads((S/'results.json').read_bytes());configs={c['model_id']:c for c in reg['configs']};old={(p['stage'],p['model_id'],p['origin_period']):p for p in reference['predictions'] if p['lead_months']==1};seen=set();groups=defaultdict(list);control=0
check('480points',len(result['points'])==480)
for p in result['points']:
 k=(p['stage'],p['model_id'],p['origin_period']);o=month(p['origin_period']);check('unique-point',k not in seen);seen.add(k);check('lead1',month(p['target_period'])-o==p['lead_months']==1);check('actual',d(p['actual'])==series[o+1]['net']);groups[(p['stage'],p['model_id'])].append(p)
 if p['inherited']:check('inherited',all(p[field]==value for field,value in old[k].items()));continue
 cfg=configs[p['model_id']];pw,nw=cfg['positive_window'],cfg['negative_window'];pp=list(range(o-pw+1,o+1));np=list(range(o-nw+1,o+1));positive=[series[m]['positive'] for m in pp];negative=[series[m]['negative'] for m in np];pv=median(positive) if cfg['positive_method']=='median' else sum(positive)/pw;nv=sum(negative)/nw;trace=p['trace'];check('origin-cutoff',trace['positive_periods']==pp and trace['negative_periods']==np and max(pp+np)<=o);check('positive-prediction',close(pv,trace['positive_prediction']));check('negative-prediction',close(nv,trace['negative_prediction']));check('signed-prediction',close(pv+nv,p['prediction']))
 if cfg['positive_method']=='mean' and pw==nw:check('direct-mean-control',close(p['prediction'],sum(series[m]['net'] for m in pp)/pw) and trace['equivalent_direct_mean']==pw);control+=1
check('90algebraic-controls',control==90)
reports={}
for r in result['reports']:
 rows=groups[(r['stage'],r['model_id'])];n=len(rows);errors=[d(p['prediction'])-d(p['actual']) for p in rows];den=sum(abs(d(p['actual'])) for p in rows);scores=dict(n=n,mae=sum(abs(v) for v in errors)/n,rmse=(sum(v*v for v in errors)/n).sqrt(),bias=sum(errors)/n,wape=100*sum(abs(v) for v in errors)/den,normalized_bias=100*sum(errors)/den)
 for k,v in scores.items():check('metric:'+k,close(v,r[k]))
 check('expected-support',n=={'development':19,'retrospective_audit':7,'inspected_extension':4}[r['stage']]);reports[(r['stage'],r['model_id'])]=r
check('48groups',len(reports)==48)
dev=[r for r in result['reports'] if r['stage']=='development'];base=min([r for r in dev if r['model_id'] in reg['baseline_ids']],key=lambda r:(r['mae'],r['model_id']));eligible=[r for r in dev if r['model_id'] not in reg['baseline_ids'] and r['n']==base['n'] and r['mae']<=.95*base['mae'] and abs(r['normalized_bias'])<=5];chosen=min(eligible,key=lambda r:(r['mae'],r['model_id'])) if eligible else next(r for r in dev if r['model_id']=='mean_6');check('development-choice',result['selection']['selected_model']==chosen['model_id'] and result['selection']['test_used'] is False);check('selection-frozen',json.loads((S/'selection.json').read_bytes())==result['selection'])
for row in csv.DictReader((S/'metrics.csv').open(encoding='utf-8')):
 r=reports[(row['stage'],row['model_id'])]
 for k in ['n','mae','rmse','wape','bias','normalized_bias']:check('csv',close(row[k],r[k]))
profile=result['component_profile'];totals={f:sum(r[f] for r in series.values()) for f in ['positive','negative','net']}
for k,v in totals.items():check('profile-totals',close(v,profile['totals'][k]))
check('profile-ratio',close(abs(totals['negative'])/totals['positive'],profile['absolute_correction_share_of_positive']))
diag=json.loads((OUT/'diagnostics.json').read_bytes());worst=max(series,key=lambda p:abs(series[p]['negative'])/series[p]['positive'] if series[p]['positive'] else 0);check('worst-month-ratio',month(diag['maximum_observed_correction_share_month'])==worst and close(diag['maximum_observed_correction_share'],abs(series[worst]['negative'])/series[worst]['positive']))
for row in diag['comparisons']:
 b=reports[(row['stage'],'mean_6')];r=reports[(row['stage'],row['model_id'])];check('comparison',close(row['candidate_wape'],r['wape']) and close(row['baseline_wape'],b['wape']) and close(row['relative_mae_reduction_pct'],100*(1-r['mae']/b['mae'])))
for flag in ['publication_approved','operational_approval','untouched_test']:check('false-flags',result[flag] is False)
summary=dict(time=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).isoformat(),checks=count,failed=0,forecast_points=480,score_groups=48,algebraic_control_points=control,source_months=81,historical_files_unchanged=True,scope='Independent source/sign/calendar/component/prediction/score/selection/CSV/preservation arithmetic;no operational or prospective acceptance.')
(OUT/'verification.json').write_text(json.dumps(summary,indent=2),encoding='utf-8');print(json.dumps(summary))
