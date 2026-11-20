"""Independent source/feature/metric checks and no-refit fixed-parameter filtering.

Uses Decimal/datetime for controls and metrics; statsmodels only reconstructs
forecasts from stored parameters. No independent optimizer or Kalman implementation.
"""
import csv,hashlib,json,math,random,warnings
from datetime import date
from decimal import Decimal as D
from pathlib import Path
import numpy as np
from statsmodels.tsa.statespace.sarimax import SARIMAX
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1];checks=0
def check(v):
    global checks
    checks+=1;assert v,checks
def close(a,b,tol='0.01'):check(abs(D(str(a))-D(str(b)))<=D(tol))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def weekdays(period):
    y,m=map(int,period.split('-'));d=date(y,m,1);n=0
    while d.month==m:
        n+=d.weekday()<5;d=date.fromordinal(d.toordinal()+1)
    return n
def main():
    reg=json.loads((HERE/'registration.json').read_text());check(sha(HERE/'registration.json')==(HERE/'registration.sha256').read_text().strip())
    for p,h in reg['identity']['files'].items():check(sha(ROOT/p)==h)
    cap=json.loads((HERE/'capture.json').read_text());out=json.loads((HERE/'results.json').read_text());raw={r['period']:r for r in cap['rows']};history=cap['history']
    check(len(raw)==107 and len(history)==117 and max(raw)=='2026-09')
    old=json.loads((ROOT/'outputs/sarima_comparison_20261118/payload.json').read_text());oldpoints={r['period']:r for r in old['points']}
    for h in history:
        source=raw.get(h['period']);recorded=bool(source and int(source['lines'])>=50);check(h['recorded']==recorded)
        if recorded:close(h['actual'],source['routine_php'])
        else:check(h['actual'] is None)
    check(len(history)==len(old['history']))
    for h,wanted in zip(history,old['history']):
        check(h['period']==wanted['period'] and (h['actual'] is None)==(wanted['actual'] is None))
        if h['actual'] is not None:close(h['actual'],wanted['actual'])
    check(out['activation_allowed'] is False and out['specification']['order_aware'] is False)
    legacy_drift=[]
    index={h['period']:i for i,h in enumerate(history)};exports=list(csv.DictReader((HERE/'predictions.csv').open()))
    check(len(out['points'])==57 and len(exports)==57)
    for r,export in zip(out['points'],exports):
        i=index[r['period']];prefix=[h['actual'] for h in history[:i]];periods=[h['period'] for h in history[:i]]
        check(r['origin_period']==history[i-1]['period'] and r['lead_months']==1 and r['actual']==history[i]['actual'])
        observed=[D(str(v)) for v in prefix if v is not None];close(sum(observed[-6:])/6,r['mean_6'])
        mean=sum(observed)/len(observed);scale=(sum((v-mean)**2 for v in observed)/len(observed)).sqrt()
        if scale==0:scale=max(map(abs,observed)) or D(1)
        for field,key,has_x in [('fit','sarimax',True),('control_fit','sarima_control',False)]:
            fit=r[field];check(fit['training_sha256']==hashlib.sha256(json.dumps(prefix,allow_nan=False).encode()).hexdigest())
            check(fit['training_calendar_months']==len(prefix) and fit['training_recorded_months']==len(observed))
            close(fit['scale'],scale)
            check(fit['prediction']==r[key] and fit['calendar_exog']==has_x)
            x=[[(weekdays(p)-22)/2] for p in periods] if has_x else None
            future=[[(weekdays(r['period'])-22)/2]] if has_x else None
            if has_x:
                check(fit['target_weekdays']==weekdays(r['period']))
                check(fit['training_exog_sha256']==hashlib.sha256(json.dumps(x).encode()).hexdigest())
            if r[key] is not None:
                check(fit['converged'] and fit['reason'] is None and all(p is not None and math.isfinite(p) for p in fit['parameters']))
                y=np.asarray([np.nan if v is None else v for v in prefix])/fit['scale']
                with warnings.catch_warnings():
                    warnings.simplefilter('ignore')
                    filtered=SARIMAX(y,exog=np.asarray(x) if has_x else None,order=(0,1,1),seasonal_order=(0,1,1,12),trend='n',
                      enforce_stationarity=True,enforce_invertibility=True,simple_differencing=False).filter(np.asarray(fit['parameters']),cov_type='none')
                    pred=float(np.asarray(filtered.forecast(1,exog=np.asarray(future) if has_x else None))[0])*fit['scale']
                close(pred,r[key]);close(filtered.llf,fit['log_likelihood'],'0.000001')
            else:check(bool(fit['reason']))
        if r['sarima_control'] is not None and oldpoints[r['period']]['sarima'] is not None:
            legacy_drift.append({'period':r['period'],'absolute_prediction_difference_php':abs(r['sarima_control']-oldpoints[r['period']]['sarima'])})
        check(export['period']==r['period'] and export['activation_allowed']=='False')
        for key in ['actual','mean_6','sarimax','sarima_control']:
            if r[key] is None:check(export[key]=='')
            else:close(export[key],r[key])
    def metrics(rows,key,wanted):
        valid=[r for r in rows if r['actual'] is not None and r[key] is not None];check(wanted['cases']==len(valid))
        if not valid:check(wanted['wape_pct'] is None);return
        errors=[D(str(r[key]))-D(str(r['actual'])) for r in valid];den=sum(abs(D(str(r['actual']))) for r in valid)
        if den:
            close(100*sum(map(abs,errors))/den,wanted['wape_pct'],'0.00000001');close(100*sum(errors)/den,wanted['bias_pct'],'0.00000001')
        close(sum(map(abs,errors))/len(errors),wanted['mae_php']);close((sum(e*e for e in errors)/len(errors)).sqrt(),wanted['rmse_php'])
    for stage,summary in out['summaries'].items():
        rows=[r for r in out['points'] if r['stage']==stage];common=[r for r in rows if r['sarimax'] is not None and r['actual'] is not None and r['mean_6'] is not None]
        check(summary['expected']==len(rows) and summary['common_cases']==len(common))
        metrics(common,'sarimax',summary['sarimax']);metrics(common,'mean_6',summary['mean_6_common']);metrics(rows,'mean_6',summary['mean_6_all']);metrics(rows,'sarima_control',summary['sarima_control_all'])
        paired=[r for r in common if r['sarima_control'] is not None];check(len(paired)==summary['x_no_x_common']['cases'])
        metrics(paired,'sarimax',summary['x_no_x_common']['sarimax']);metrics(paired,'sarima_control',summary['x_no_x_common']['sarima_control'])
        diff=[abs(r['sarimax']-r['actual'])-abs(r['mean_6']-r['actual']) for r in common]
        if diff:
            rng=random.Random(20261118);means=[]
            for _ in range(2000):
                sample=[]
                while len(sample)<len(diff):
                    start=rng.randrange(len(diff));sample+=diff[start:min(start+6,len(diff))]
                means.append(sum(sample[:len(diff)])/len(diff))
            means.sort()
            def pct(p):
                at=(len(means)-1)*p;i=math.floor(at);return means[i]*(1-(at-i))+means[min(i+1,len(means)-1)]*(at-i)
            close(pct(.05),summary['bootstrap_90pct_mean_abs_diff_php'][0]);close(pct(.95),summary['bootstrap_90pct_mean_abs_diff_php'][1])
            mid=len(diff)//2;expected=[len(common)==len(rows),pct(.95)<0,abs(summary['sarimax']['bias_pct'])<=5,sum(diff[:mid])<0 and sum(diff[mid:])<0]
            check(list(summary['checks'].values())==expected and summary['numeric_guard_met']==all(expected))
    seal=json.loads((HERE/'completion.json').read_text());check(seal['results_sha256']==sha(HERE/'results.json') and seal['predictions_sha256']==sha(HERE/'predictions.csv'))
    receipt={'status':'PASS_CURRENT_EXPERIMENT_WITH_PRIOR_CONTROL_NUMERIC_DRIFT','assertions':checks,
      'prior_control_reproduction':{'status':'NOT_IDENTICAL_TO_CENT','cases_over_cent':sum(r['absolute_prediction_difference_php']>.01 for r in legacy_drift),'max_difference_php':max(r['absolute_prediction_difference_php'] for r in legacy_drift),'detail':legacy_drift},'results_sha256':sha(HERE/'results.json'),
      'scope':'Independent source/calendar/Decimal metrics/bootstrap/CSV; trusted-engine fixed-parameter filtering without refitting. No independent optimizer/Kalman algorithm or historical entry-vintage validation.',
      'forecast_approved':False}
    (HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n');print(json.dumps(receipt))
if __name__=='__main__':main()
