"""Independent Decimal/stdlib source, origin, Theta arithmetic and paired-score check.

Does not import the runner, model adapter, numpy or statsmodels. Forecast reconstruction
uses retained fitted alpha with independent OLS and SES recursion, not a second optimizer.
"""
import csv,hashlib,json,math,random
from decimal import Decimal as D
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
count=0
def check(v):
    global count
    count+=1;assert v,count
def close(a,b,tol='0.01'):check(abs(D(str(a))-D(str(b)))<=D(tol))
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def main():
    reg=json.loads((HERE/'registration.json').read_text());check(sha(HERE/'registration.json')==(HERE/'registration.sha256').read_text().strip())
    for name,h in reg['identity']['files'].items():check(sha(ROOT/name)==h)
    cap=json.loads((HERE/'capture.json').read_text());out=json.loads((HERE/'results.json').read_text());history=cap['history'];raw={r['period']:r for r in cap['rows']}
    check(cap['source']['current_gold_validated'] and cap['source']['fact_version']==0)
    check(len(raw)==107 and max(raw)=='2026-09' and len(history)==117)
    for r in history:
        source=raw.get(r['period']);recorded=bool(source and int(source['lines'])>=50)
        check(r['recorded']==recorded)
        if recorded:close(r['actual'],source['routine_php'])
        else:check(r['actual'] is None)
    old=json.loads((ROOT/'outputs/seasonal_naive_comparison_20261118/live-evidence.json').read_text())
    check(cap['source']['history_sha256']==old['source']['history_sha256'])
    check(len(out['points'])==57 and out['activation_allowed'] is False)
    byperiod={r['period']:i for i,r in enumerate(history)}
    csvrows=list(csv.DictReader((HERE/'predictions.csv').open()))
    for row,export in zip(out['points'],csvrows):
        index=byperiod[row['period']];prefix=[r['actual'] for r in history[:index]]
        recent=[D(str(v)) for v in prefix if v is not None][-6:]
        close(sum(recent)/6,row['mean_6'])
        check(row['actual']==history[index]['actual'])
        year,month=map(int,row['period'].split('-'));origin=f'{year if month>1 else year-1:04d}-{month-1 if month>1 else 12:02d}'
        check(row['origin_period']==origin and row['lead_months']==1)
        fit=row['fit'];check(fit['training_sha256']==hashlib.sha256(json.dumps(prefix,allow_nan=False).encode()).hexdigest())
        tail=[]
        for value in prefix:
            if value is None:tail=[]
            else:tail.append(D(str(value)))
        check(len(tail)==fit['training_contiguous_months'] and len(tail)>=24)
        check(history[index-len(tail)]['period']=='2020-01')
        if row['theta'] is not None:
            n=len(tail);scale=D(str(fit['scale']));alpha=D(str(fit['alpha']));check(0<alpha<=1)
            scaled=[v/scale for v in tail];mean_x=D(n-1)/2;mean_y=sum(scaled)/n
            slope=sum((D(i)-mean_x)*(v-mean_y) for i,v in enumerate(scaled))/sum((D(i)-mean_x)**2 for i in range(n))
            close(slope,fit['b0_scaled'],'0.00000001')
            level=scaled[0]
            for value in scaled:level=alpha*value+(1-alpha)*level
            close(level,fit['ses_scaled'],'0.00000001')
            pred=(level+slope/2*(1-(1-alpha)**n)/alpha)*scale
            close(pred,row['theta'])
        check(export['period']==row['period'] and export['activation_allowed']=='False')
        close(export['mean_6'],row['mean_6'])
        if row['theta'] is not None:close(export['theta'],row['theta'])
        else:check(export['theta']=='')
    check(len(csvrows)==57)
    for stage in ['development','retrospective']:
        rows=[r for r in out['points'] if r['stage']==stage];common=[r for r in rows if r['theta'] is not None and r['actual'] is not None]
        summary=out['summaries'][stage];check(summary['expected']==len(rows) and summary['common_cases']==len(common))
        for key,label in [('theta','theta'),('mean_6','mean_6_common')]:
            errors=[D(str(r[key]))-D(str(r['actual'])) for r in common];den=sum(abs(D(str(r['actual']))) for r in common)
            close(100*sum(map(abs,errors))/den,summary[label]['wape_pct'],'0.00000001')
            close(100*sum(errors)/den,summary[label]['bias_pct'],'0.00000001')
            close(sum(map(abs,errors))/len(errors),summary[label]['mae_php'])
            close((sum(e*e for e in errors)/len(errors)).sqrt(),summary[label]['rmse_php'])
        diff=[abs(r['theta']-r['actual'])-abs(r['mean_6']-r['actual']) for r in common];rng=random.Random(20261118);boot=[]
        for _ in range(2000):
            sample=[]
            while len(sample)<len(diff):
                start=rng.randrange(len(diff));sample+=diff[start:min(start+6,len(diff))]
            boot.append(sum(sample[:len(diff)])/len(diff))
        boot.sort()
        def percentile(p):
            q=(len(boot)-1)*p;i=math.floor(q);return boot[i]*(1-(q-i))+boot[min(i+1,len(boot)-1)]*(q-i)
        for value,wanted in zip(summary['bootstrap_90pct_mean_abs_diff_php'],[percentile(.05),percentile(.95)]):close(value,wanted)
        mid=len(diff)//2;bias=summary['theta']['bias_pct']
        expected=[len(common)==len(rows),percentile(.95)<0,abs(bias)<=5,sum(diff[:mid])<0 and sum(diff[mid:])<0]
        check(list(summary['checks'].values())==expected and summary['numeric_guard_met']==all(expected))
        close(summary['mean_6_common']['wape_pct'],old['summaries'][stage]['mean_6_common']['wape'],'0.00000001')
    sealed=json.loads((HERE/'completion.json').read_text());check(sealed['results_sha256']==sha(HERE/'results.json') and sealed['predictions_sha256']==sha(HERE/'predictions.csv'))
    receipt={'status':'PASS','assertions':count,'results_sha256':sha(HERE/'results.json'),
      'scope':'Fresh Gold controls, origin/calendar/reference, independent Decimal OLS/SES/Theta arithmetic, errors/bootstrap/guards/CSV. No independent alpha optimization or historical entry-vintage verification.',
      'new_unseen_months':0,'forecast_approved':False}
    (HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n');print(json.dumps(receipt))
if __name__=='__main__':main()
