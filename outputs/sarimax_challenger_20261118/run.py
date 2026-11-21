"""Freeze/run one calendar-only SARIMAX challenger; no parameter search or activation."""
import argparse,csv,hashlib,inspect,json,platform,random,subprocess
from datetime import datetime,timezone
from importlib.metadata import version
from pathlib import Path
from services.analytics_service.predictive.sarimax_challenger import fit_one
from services.analytics_service.predictive.theta_challenger import score

HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
LOCAL=['PROTOCOL.md','capture.json','run.py','verify.py']
FILES=['services/analytics_service/predictive/sarimax_challenger.py','services/analytics_service/predictive/theta_challenger.py',
 'services/tests/test_sarimax_challenger.py','backend/scripts/capture-sarimax-challenger.ts',
 'outputs/theta_challenger_20261118/order-feasibility.json','outputs/sarima_comparison_20261118/payload.json']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def save(name,data):
    with (HERE/name).open('x',encoding='utf8') as f:json.dump(data,f,indent=2,allow_nan=False,ensure_ascii=False);f.write('\n')
def identity():
    from statsmodels.tsa.statespace.sarimax import SARIMAX
    return {'files':{p.relative_to(ROOT).as_posix():sha(p) for p in [*[HERE/n for n in LOCAL],*[ROOT/n for n in FILES]]},
      'python':platform.python_version(),'packages':{n:version(n) for n in ['numpy','scipy','pandas','statsmodels']},
      'sarimax_library_sha256':sha(Path(inspect.getfile(SARIMAX)))}
def quantile(values,p):
    s=sorted(values);x=(len(s)-1)*p;i=int(x);return s[i]+(x-i)*(s[min(i+1,len(s)-1)]-s[i])
def summarize(rows):
    common=[r for r in rows if r['actual'] is not None and r['sarimax'] is not None and r['mean_6'] is not None]
    diff=[abs(r['sarimax']-r['actual'])-abs(r['mean_6']-r['actual']) for r in common];means=[];rng=random.Random(20261118)
    if diff:
        for _ in range(2000):
            sample=[]
            while len(sample)<len(diff):
                i=rng.randrange(len(diff));sample.extend(diff[i:i+6])
            means.append(sum(sample[:len(diff)])/len(diff))
    ci=[quantile(means,.05),quantile(means,.95)] if means else None
    cand=score(common,'sarimax');ref=score(common,'mean_6');mid=len(diff)//2
    checks={'complete_coverage':len(common)==len(rows),'bootstrap_below_zero':ci is not None and ci[1]<0,
      'bias_within_5pct':cand['bias_pct'] is not None and abs(cand['bias_pct'])<=5,
      'better_in_both_halves':bool(diff) and sum(diff[:mid])<0 and sum(diff[mid:])<0}
    paired=[r for r in common if r['sarima_control'] is not None]
    return {'sarimax':cand,'mean_6_common':ref,'mean_6_all':score(rows,'mean_6'),'sarima_control_all':score(rows,'sarima_control'),
      'x_no_x_common':{'cases':len(paired),'sarimax':score(paired,'sarimax'),'sarima_control':score(paired,'sarima_control')},
      'expected':len(rows),'common_cases':len(common),'bootstrap_90pct_mean_abs_diff_php':ci,'checks':checks,'numeric_guard_met':all(checks.values()),
      'months_sarimax_better':sum(d<0 for d in diff),'half_abs_error_differences_php':[sum(diff[:mid]),sum(diff[mid:])],
      'relative_wape_reduction_pct':100*(ref['wape_pct']-cand['wape_pct'])/ref['wape_pct'] if ref['wape_pct'] else None,
      'unavailable':[r['period'] for r in rows if r not in common]}
def execute():
    reg=json.loads((HERE/'registration.json').read_text());assert sha(HERE/'registration.json')==(HERE/'registration.sha256').read_text().strip()
    assert reg['identity']==identity(),'Frozen input/code/environment drift'
    assert not (HERE/'attempt.json').exists() and not (HERE/'results.json').exists(),'Retain the completed/failed attempt'
    save('attempt.json',{'started_at':datetime.now(timezone.utc).isoformat(),'registration_sha256':sha(HERE/'registration.json')})
    cap=json.loads((HERE/'capture.json').read_text());history=cap['history'];index={r['period']:i for i,r in enumerate(history)};points=[]
    for ref in cap['reference_points']:
        i=index[ref['period']];prefix=[r['actual'] for r in history[:i]];periods=[r['period'] for r in history[:i]]
        candidate=fit_one(prefix,periods,ref['period'],True);control=fit_one(prefix,periods,ref['period'],False)
        row={k:ref[k] for k in ['period','origin_period','stage','lead_months','actual','mean_6']}
        row.update(sarimax=candidate['prediction'],sarima_control=control['prediction'],fit=candidate,control_fit=control);points.append(row)
        print(ref['period'],'available' if candidate['prediction'] is not None else candidate['reason'],flush=True)
    value={'schema_version':'sarimax_calendar_challenger_v1','status':'exploratory_historical_only','source':cap['source'],'history':history,'points':points,
      'registration_sha256':sha(HERE/'registration.json'),'scope':cap['scope'],
      'specification':{'order':[0,1,1],'seasonal_order':[0,1,1,12],'exog':'(Monday-Friday calendar weekdays - 22) / 2','lead_months':1,'order_aware':False},
      'summaries':{s:summarize([r for r in points if r['stage']==s]) for s in ['development','retrospective']},
      'prospective':{'eligible_unseen_months':0,'status':'PENDING'},'forecast_approved':False,'activation_allowed':False,'procurement_approved':False}
    save('results.json',value)
    with (HERE/'predictions.csv').open('x',newline='',encoding='utf8') as f:
        fields=['period','origin_period','stage','lead_months','actual','sarimax','sarima_control','mean_6','target_weekdays','sarimax_abs_error','mean6_abs_error','unavailable_reason','dataset_id','fact_version','registration_sha256','activation_allowed']
        w=csv.DictWriter(f,fieldnames=fields);w.writeheader()
        for r in points:w.writerow({**{k:r[k] for k in fields[:8]},'target_weekdays':r['fit']['target_weekdays'],
          'sarimax_abs_error':abs(r['sarimax']-r['actual']) if r['sarimax'] is not None and r['actual'] is not None else None,
          'mean6_abs_error':abs(r['mean_6']-r['actual']) if r['mean_6'] is not None and r['actual'] is not None else None,'unavailable_reason':r['fit']['reason'],
          'dataset_id':cap['source']['dataset_id'],'fact_version':cap['source']['fact_version'],
          'registration_sha256':value['registration_sha256'],'activation_allowed':False})
    save('completion.json',{'results_sha256':sha(HERE/'results.json'),'predictions_sha256':sha(HERE/'predictions.csv')})
    print(json.dumps(value['summaries'],indent=2))
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('action',choices=['freeze','run']);args=p.parse_args()
    if args.action=='freeze':
        save('registration.json',{'registered_at':datetime.now(timezone.utc).isoformat(),'identity':identity(),
          'revision':subprocess.check_output(['git','rev-parse','HEAD'],text=True).strip(),'new_candidate_specifications':1,'control_specifications':1,
          'rationale':'User requested SARIMAX; add one known calendar regressor to the frozen safer seasonal structure. No order/disease/weather signal or tuning search.'})
        (HERE/'registration.sha256').write_text(sha(HERE/'registration.json')+'\n');print('Frozen one calendar-only SARIMAX plus no-X reproduction control')
    else:execute()
