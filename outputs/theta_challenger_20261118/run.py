"""Freeze one Theta specification before fitting; preserve the single historical attempt."""
import argparse,csv,hashlib,inspect,json,math,platform,random,subprocess
from datetime import datetime,timezone
from importlib.metadata import version
from pathlib import Path
from services.analytics_service.predictive.theta_challenger import fit_one,score

HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
FILES=['PROTOCOL.md','run.py','verify.py','capture.json','order-feasibility.json']
EXTERNAL=['services/analytics_service/predictive/theta_challenger.py','services/tests/test_theta_challenger.py',
 'backend/scripts/capture-theta-challenger.ts']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def save(name,value):
    with (HERE/name).open('x',encoding='utf8') as f:json.dump(value,f,indent=2,ensure_ascii=False,allow_nan=False);f.write('\n')
def identity():
    from statsmodels.tsa.forecasting.theta import ThetaModel
    return {'files':{str(p.relative_to(ROOT)).replace('\\','/'):sha(p) for p in [*[HERE/n for n in FILES],*[ROOT/n for n in EXTERNAL]]},
      'python':platform.python_version(),'packages':{n:version(n) for n in ['numpy','scipy','pandas','statsmodels']},
      'theta_library_sha256':sha(Path(inspect.getfile(ThetaModel)))}
def quantile(a,p):
    s=sorted(a);x=(len(s)-1)*p;i=int(x);return s[i]+(x-i)*(s[min(i+1,len(s)-1)]-s[i])
def summarize(points):
    common=[r for r in points if r['actual'] is not None and r['theta'] is not None and r['mean_6'] is not None]
    diff=[abs(r['theta']-r['actual'])-abs(r['mean_6']-r['actual']) for r in common]
    rng=random.Random(20261118);means=[]
    if diff:
        for _ in range(2000):
            sample=[]
            while len(sample)<len(diff):
                start=rng.randrange(len(diff));sample.extend(diff[start:start+6])
            means.append(sum(sample[:len(diff)])/len(diff))
    ci=[quantile(means,.05),quantile(means,.95)] if means else None
    candidate=score(common,'theta');reference=score(common,'mean_6');mid=len(common)//2
    checks={'complete_coverage':len(common)==len(points),'bootstrap_below_zero':ci is not None and ci[1]<0,
      'bias_within_5pct':candidate['bias_pct'] is not None and abs(candidate['bias_pct'])<=5,
      'better_in_both_halves':bool(diff) and sum(diff[:mid])<0 and sum(diff[mid:])<0}
    return dict(theta=candidate,mean_6_common=reference,mean_6_all=score(points,'mean_6'),expected=len(points),common_cases=len(common),
      bootstrap_90pct_mean_abs_diff_php=ci,checks=checks,numeric_guard_met=all(checks.values()),months_theta_better=sum(d<0 for d in diff),
      relative_wape_reduction_pct=(reference['wape_pct']-candidate['wape_pct'])/reference['wape_pct']*100 if reference['wape_pct'] else None,
      half_abs_error_differences_php=[sum(diff[:mid]),sum(diff[mid:])],unavailable=[r['period'] for r in points if r not in common])
def execute():
    frozen=json.loads((HERE/'registration.json').read_text(encoding='utf8'))
    assert sha(HERE/'registration.json')==(HERE/'registration.sha256').read_text().strip()
    assert frozen['identity']==identity(),'Frozen files or environment changed'
    assert not (HERE/'attempt.json').exists() and not (HERE/'results.json').exists(),'Retain the completed/failed attempt'
    save('attempt.json',{'started_at':datetime.now(timezone.utc).isoformat(),'registration_sha256':sha(HERE/'registration.json')})
    source=json.loads((HERE/'capture.json').read_text(encoding='utf8'));history=source['history'];points=[]
    byperiod={r['period']:i for i,r in enumerate(history)}
    for reference in source['reference_points']:
        index=byperiod[reference['period']];prefix=[r['actual'] for r in history[:index]]
        trace=fit_one(prefix) if reference['actual'] is not None else {'prediction':None,'reason':'Target month not recorded','warnings':[]}
        points.append(dict(period=reference['period'],origin_period=reference['origin_period'],lead_months=1,stage=reference['stage'],
          actual=reference['actual'],mean_6=reference['mean_6'],theta=trace['prediction'],fit=trace))
    value={'schema_version':'theta_challenger_v1','status':'exploratory_historical_only','source':source['source'],
      'registration_sha256':sha(HERE/'registration.json'),'scope':source['policy']['target'],'history':history,'points':points,
      'summaries':{s:summarize([r for r in points if r['stage']==s]) for s in ['development','retrospective']},
      'specification':{'theta':2,'seasonal':False,'lead_months':1,'min_contiguous_history':24,'fit_method':'OLS drift plus SES; use_mle=False'},
      'prospective':{'status':'PENDING','eligible_unseen_months':0,'required_months':12,'after':'2026-09'},
      'forecast_approved':False,'activation_allowed':False,'procurement_approved':False,'generated_at':datetime.now(timezone.utc).isoformat()}
    save('results.json',value)
    with (HERE/'predictions.csv').open('x',newline='',encoding='utf8') as f:
        fields=['period','origin_period','stage','lead_months','actual','theta','mean_6','theta_abs_error','mean6_abs_error','unavailable_reason','dataset_id','fact_version','registration_sha256','activation_allowed']
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader()
        for r in points:w.writerow({**{k:r[k] for k in fields[:7]},'theta_abs_error':abs(r['theta']-r['actual']) if r['theta'] is not None and r['actual'] is not None else None,
          'mean6_abs_error':abs(r['mean_6']-r['actual']) if r['mean_6'] is not None and r['actual'] is not None else None,
          'unavailable_reason':r['fit']['reason'],'dataset_id':source['source']['dataset_id'],'fact_version':source['source']['fact_version'],
          'registration_sha256':value['registration_sha256'],'activation_allowed':False})
    save('completion.json',{'results_sha256':sha(HERE/'results.json'),'predictions_sha256':sha(HERE/'predictions.csv')})
    print(json.dumps(value['summaries'],indent=2))
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('action',choices=['freeze','run']);a=parser.parse_args()
    if a.action=='freeze':
        save('registration.json',{'registered_at':datetime.now(timezone.utc).isoformat(),'identity':identity(),
          'revision':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'new_specifications':1,
          'future_confirmation':'First 12 eligible unseen accepted target months after September 2026; same frozen candidate and exploratory numerical guard; no activation authority.'})
        (HERE/'registration.sha256').write_text(sha(HERE/'registration.json')+'\n')
        print('Frozen one Theta candidate before historical fitting')
    else:execute()
