"""Independent source/base/cache/calibration/metric reconstruction with stdlib Decimal."""
from collections import defaultdict
from datetime import datetime,timezone
from decimal import Decimal
import csv
import hashlib
import json
import math
from pathlib import Path
from statistics import median

ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
checks=0


def check(condition,label):
    global checks
    checks+=1
    if not condition:raise AssertionError(label)


def close(a,b,label):
    check((a is None and b is None) if a is None or b is None else math.isclose(float(a),float(b),rel_tol=1e-9,abs_tol=1e-5),label)


def month(s):return int(s[:4])*12+int(s[5:7])-1


def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()


def main():
    spec=json.loads((HERE/'study/registration.json').read_bytes())['specification']
    result=json.loads((HERE/'study/results.json').read_bytes())
    cache=json.loads((HERE/'study/cache.json').read_bytes())
    panel=json.loads((ROOT/'outputs/product_occurrence_20261101/source.json').read_bytes())
    source=json.loads((ROOT/'outputs/wp4_forecast_tournament_20261030/source.json').read_bytes())
    for part in ('inputs','code'):
        for path,digest in spec[part].items():check(sha(ROOT/path)==digest,'registered identity '+path)
    for path,digest in panel['input_sha256'].items():check(sha(ROOT/path)==digest,'source input identity')
    check(panel['source_identity']==source['source_identity']==result['source_identity'],'same source')
    company={month(r['month']):Decimal(str(r['net_sales_php'])) for r in source['monthly'] if r['month'][:7]>='2020-01'}
    controls={month(r['month']):r for r in panel['company_controls']}
    products={k:{month(p):Decimal(v) for p,v in s.items()} for k,s in panel['products'].items()}
    sums=defaultdict(Decimal)
    for series in products.values():
        for p,v in series.items():check(v>=0,'nonnegative source component');sums[p]+=v
    for p,v in company.items():
        check(sums[p]==Decimal(controls[p]['positive_php']),'exact positive partition')
        check(sums[p]+Decimal(controls[p]['negative_php'])==v,'exact signed net partition')
    # Recompute every cached base from product source, not from saved outer scores.
    states=0;first=min(company)
    check([r['origin'] for r in cache]==list(range(first+11,max(company))),'all monthly cache origins')
    for row in cache:
        origin=row['origin'];check(row['target']==origin+1,'cache one-month lead')
        known={k:s for k,s in products.items() if min(s)<=origin}
        check(row['known_labels']==len(known),'origin-only vocabulary')
        total=Decimal(0)
        for series in known.values():
            size=Decimal(0);prob=Decimal(0);started=False
            for p in range(first,origin+1):
                value=series.get(p,Decimal(0))
                if not started:
                    if value:
                        size=value;prob=Decimal(1)/Decimal(p-first+1);started=True
                else:
                    prob=Decimal('.9')*prob+Decimal('.1')*int(value>0)
                    if value:size=Decimal('.7')*size+Decimal('.3')*value
            total+=prob*size;states+=1
        negative=sum(Decimal(controls[p]['negative_php']) for p in range(origin-5,origin+1))/6
        close(row['positive_prediction'],total,'cache positive forecast')
        close(row['negative_prediction'],negative,'cache negative forecast')
        close(row['prediction'],total+negative,'cache base forecast')
        close(row['actual'],company[origin+1],'cache target actual')
    cache_index={r['origin']:r for r in cache}
    for point in result['points']:
        origin,target=month(point['origin_period']),month(point['target_period'])
        check(target==origin+1,'outer calendar lead');close(point['actual'],company[target],'outer actual')
        check(point['failure'] is None,'complete prediction')
        name=point['model_id']
        if name in spec['baselines']:
            predictions=dict(last_value=company[origin],seasonal_naive=company[origin-11],
                mean_3=sum(company[p] for p in range(origin-2,origin+1))/3,
                mean_6=sum(company[p] for p in range(origin-5,origin+1))/6)
            close(point['prediction'],predictions[name],'direct baseline')
        elif name==spec['control']:close(point['prediction'],cache_index[origin]['prediction'],'raw control')
        else:
            trace=point['trace'];rows=[r for r in cache if origin-11<=r['target']<=origin]
            check(trace['inner']==rows,'only completed preceding targets')
            check(len(rows)>=8 and max(r['target'] for r in rows)==origin,'inner cutoff')
            check(trace['current_target_actual_used'] is False,'no current actual input')
            cap=sum(abs(company[p]) for p in range(origin-11,origin+1))/24
            close(trace['additive_cap'],cap,'additive cap')
            base=Decimal(str(cache_index[origin]['prediction']))
            residuals=[Decimal(str(r['actual']))-Decimal(str(r['prediction'])) for r in rows]
            if name=='occurrence_ratio12':
                raw=sum(Decimal(str(r['actual'])) for r in rows)/sum(Decimal(str(r['prediction'])) for r in rows)
                factor=max(Decimal('.5'),min(Decimal(2),raw));prediction=base*factor
                close(trace['factor'],factor,'ratio factor');check(trace['correction'] is None,'ratio additive null')
            else:
                raw=sum(residuals)/len(residuals) if name=='occurrence_residual_mean12' else median(residuals)
                correction=max(-cap,min(cap,raw));prediction=base+correction
                close(trace['correction'],correction,'capped residual');check(trace['factor'] is None,'additive factor null')
            close(trace['raw_adjustment'],raw,'uncapped adjustment');close(point['prediction'],prediction,'calibrated forecast')
    models=spec['baselines']+[spec['control']]+[c['model_id'] for c in spec['configs']]
    for stage,origins in spec['origins'].items():
        for name in models:check(sorted(p['origin_period'] for p in result['points'] if p['stage']==stage and p['model_id']==name)==sorted(origins),'same full cohort')
    for report in result['reports']:
        rows=[p for p in result['points'] if p['stage']==report['stage'] and p['model_id']==report['model_id']]
        errors=[Decimal(str(p['prediction']))-Decimal(str(p['actual'])) for p in rows]
        denom=sum(abs(Decimal(str(p['actual']))) for p in rows);absolute=sum(map(abs,errors))
        check(report['n']==report['expected_n']==len(rows) and report['failed']==0,'complete group')
        for k,v in dict(mae=absolute/len(rows),bias=sum(errors)/len(rows),wape=100*absolute/denom,
            normalized_bias=100*sum(errors)/denom,rmse=math.sqrt(float(sum(e*e for e in errors)/len(rows)))).items():close(report[k],v,'metric '+k)
    dev=[r for r in result['reports'] if r['stage']=='development']
    strongest=min((r for r in dev if r['model_id'] in spec['baselines']),key=lambda r:(r['mae'],r['model_id']))
    eligible=[r for r in dev if r['model_id'] not in spec['baselines']+[spec['control']] and r['mae']<=.95*strongest['mae'] and abs(r['normalized_bias'])<=5]
    expected=min(eligible,key=lambda r:(r['mae'],r['model_id']))['model_id'] if eligible else 'mean_6'
    check(result['selection']['selected_model']==expected,'development choice')
    check(result['selection']['candidate_passes_guard']==bool(eligible),'guard verdict')
    check(result['selection']==json.loads((HERE/'study/selection.json').read_bytes()),'frozen choice')
    check(json.loads((HERE/'study/development.json').read_bytes())['reports']==dev,'development snapshot')
    csv_rows=list(csv.DictReader((HERE/'study/metrics.csv').open(encoding='utf-8',newline='')))
    for a,b in zip(csv_rows,result['reports']):
        for k,v in b.items():check(a[k]==('' if v is None else str(v)),'CSV parity')
    check(len(csv_rows)==len(result['reports']),'CSV full rows')
    check(result['publication_approved'] is False and result['operational_approval'] is False and result['untouched_test'] is False,'acceptance limits')
    receipt=dict(status='PASS',checked_at=datetime.now(timezone.utc).isoformat(),checks=checks,
        reconstructed_base_product_states=states,base_cache=len(cache),points=len(result['points']),groups=len(result['reports']),
        result_sha256=sha(HERE/'study/results.json'),verifier_sha256=sha(Path(__file__)),
        limitations='Numerical self-review; no new source custody, historical availability, prospective issue or business acceptance')
    if not (HERE/'verification.json').exists():(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(receipt))


if __name__=='__main__':main()
