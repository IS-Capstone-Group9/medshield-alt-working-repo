"""Separate Decimal state and source reconstruction; imports no project models."""
from collections import defaultdict
from datetime import datetime,timezone
from decimal import Decimal
import csv
import hashlib
import json
import math
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
checks=0


def check(value,label):
    global checks
    checks+=1
    if not value:raise AssertionError(label)


def close(a,b,label):
    check((a is None and b is None) if a is None or b is None else math.isclose(float(a),float(b),rel_tol=1e-9,abs_tol=1e-5),label)


def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()


def month(s):return int(s[:4])*12+int(s[5:7])-1


def main():
    spec=json.loads((HERE/'study/registration.json').read_bytes())['specification']
    panel=json.loads((ROOT/'outputs/product_occurrence_20261101/source.json').read_bytes())
    result=json.loads((HERE/'study/results.json').read_bytes())
    source=json.loads((ROOT/'outputs/wp4_forecast_tournament_20261030/source.json').read_bytes())
    reference=json.loads((ROOT/'outputs/wp4_new_tournament_20261030/results.json').read_bytes())
    for key in ('inputs','code'):
        for path,digest in spec[key].items():check(sha(ROOT/path)==digest,'registration hash '+path)
    for path,digest in panel['input_sha256'].items():check(sha(ROOT/path)==digest,'source reconstruction hash')
    check(panel['source_identity']==source['source_identity']==result['source_identity'],'source identity')
    check(result['publication_approved'] is False and result['operational_approval'] is False and result['untouched_test'] is False,'acceptance boundary')
    company={month(r['month']):Decimal(str(r['net_sales_php'])) for r in source['monthly'] if r['month'][:7]>='2020-01'}
    controls={month(r['month']):r for r in panel['company_controls']}
    products={key:{month(p):Decimal(value) for p,value in series.items()} for key,series in panel['products'].items()}
    positive=defaultdict(Decimal)
    for series in products.values():
        for p,value in series.items():check(value>=0,'nonnegative component');positive[p]+=value
    check(sorted(company)==list(range(min(company),max(company)+1)),'81 contiguous company months')
    for p,actual in company.items():
        check(positive[p]==Decimal(controls[p]['positive_php']),'exact positive sums')
        check(positive[p]+Decimal(controls[p]['negative_php'])==actual,'exact signed sums')
        original=next(r for r in source['monthly'] if month(r['month'])==p)
        check(controls[p]['records']==int(original['source_records']),'retained count')
        check(controls[p]['eligible_records']==int(original['net_eligible_records']),'eligible count')
    configs={c['model_id']:c for c in spec['configs']}
    diagnostics=[]
    for point in result['points']:
        origin,target=month(point['origin_period']),month(point['target_period'])
        check(target==origin+1,'one month calendar lead');close(point['actual'],company[target],'same actual')
        check(point['failure'] is None,'no failure')
        if point['model_id'] in spec['baselines']:
            saved=[p for p in reference['predictions'] if p['stage']==point['stage'] and p['lead_months']==1 and p['origin_period']==point['origin_period'] and p['model_id']==point['model_id']]
            check(len(saved)==1,'baseline unique key');close(point['prediction'],saved[0]['prediction'],'baseline parity')
            continue
        trace=point['trace'];config=configs[point['model_id']]
        first=min(company);known={key:s for key,s in products.items() if any(p<=origin for p in s)}
        check([r['product_key'] for r in trace['products']]==sorted(known),'issue-time vocabulary')
        alpha=Decimal(str(config['alpha']));beta=Decimal(str(config['beta'])) if config['beta'] is not None else None
        total=Decimal(0);single=Decimal(0);stale=Decimal(0)
        for saved in trace['products']:
            series=known[saved['product_key']]
            size=Decimal(0);prob=Decimal(0);interval=Decimal(1);began=None;last=None;count=0
            for p in range(first,origin+1):
                value=series.get(p,Decimal(0))
                if began is None:
                    if not value:continue
                    began=last=p;size=value;interval=Decimal(p-first+1);prob=Decimal(1)/interval;count=1
                else:
                    if beta is not None:prob=(1-beta)*prob+beta*int(value>0)
                    if value:
                        size=(1-alpha)*size+alpha*value
                        interval=(1-alpha)*interval+alpha*(p-last)
                        last=p;count+=1
            prediction=prob*size if beta is not None else (1-alpha/2)*size/interval
            for key,value in dict(size=size,probability=prob if beta is not None else None,
                interval=interval if beta is None else None,prediction=prediction).items():close(saved[key],value,'state '+key)
            check(saved['positive_months']==count,'positive months')
            check(saved['first_positive_index']==(began-first if began is not None else None),'first positive offset')
            check(saved['last_positive_index']==(last-first if last is not None else None),'last positive offset')
            total+=prediction
            if count==1:single+=prediction
            if last is not None and origin-last>=12:stale+=prediction
        correction=sum(Decimal(controls[p]['negative_php']) for p in range(origin-5,origin+1))/6
        close(trace['positive_prediction'],total,'positive forecast sum')
        close(trace['negative_correction_prediction'],correction,'signed correction forecast')
        close(point['prediction'],total+correction,'company forecast')
        diagnostics.append(dict(stage=point['stage'],model_id=point['model_id'],origin_period=point['origin_period'],
            known_labels=len(known),positive_forecast_php=float(total),single_positive_month_forecast_php=float(single),
            no_positive_in_last12_forecast_php=float(stale),single_positive_month_share_pct=float(100*single/total) if total else None))
    for stage,origins in spec['origins'].items():
        for name in (*spec['baselines'],*configs):
            check(sorted(p['origin_period'] for p in result['points'] if p['stage']==stage and p['model_id']==name)==sorted(origins),'full exact cohort')
    for report in result['reports']:
        rows=[p for p in result['points'] if p['stage']==report['stage'] and p['model_id']==report['model_id']]
        errors=[Decimal(str(p['prediction']))-Decimal(str(p['actual'])) for p in rows]
        denominator=sum(abs(Decimal(str(p['actual']))) for p in rows);absolute=sum(map(abs,errors))
        check(len(rows)==report['n']==report['expected_n'] and report['failed']==0,'full group')
        for key,value in dict(mae=absolute/len(rows),bias=sum(errors)/len(rows),wape=100*absolute/denominator,
            normalized_bias=100*sum(errors)/denominator,rmse=math.sqrt(float(sum(e*e for e in errors)/len(rows)))).items():close(report[key],value,'metric '+key)
    dev=[r for r in result['reports'] if r['stage']=='development']
    strongest=min((r for r in dev if r['model_id'] in spec['baselines']),key=lambda r:(r['mae'],r['model_id']))
    eligible=[r for r in dev if r['model_id'] in configs and r['mae']<=.95*strongest['mae'] and abs(r['normalized_bias'])<=5]
    check(result['selection']['candidate_passes_guard']==bool(eligible),'development guard')
    selected=min(eligible,key=lambda r:(r['mae'],r['model_id']))['model_id'] if eligible else 'mean_6'
    check(result['selection']['selected_model']==selected,'selection')
    check(result['selection']==json.loads((HERE/'study/selection.json').read_bytes()),'frozen selection file')
    saved_dev=json.loads((HERE/'study/development.json').read_bytes())
    check(saved_dev['reports']==dev and all(p['stage']=='development' for p in saved_dev['points']),'development-only snapshot')
    csv_rows=list(csv.DictReader((HERE/'study/metrics.csv').open(encoding='utf-8',newline='')))
    check(len(csv_rows)==len(result['reports']),'CSV size')
    for a,b in zip(csv_rows,result['reports']):
        for key,value in b.items():check(a[key]==('' if value is None else str(value)),'CSV value')
    for name,value in [('state-diagnostics.json',diagnostics),('verification.json',dict(status='PASS',checks=checks,
        checked_at=datetime.now(timezone.utc).isoformat(),points=len(result['points']),groups=len(result['reports']),
        product_states=sum(len(p['trace']['products']) for p in result['points'] if p['trace']),
        result_sha256=sha(HERE/'study/results.json'),verifier_sha256=sha(Path(__file__)),
        limitation='Separate numerical self-review, not independent source custody, historical availability, prospective performance or business acceptance'))]:
        path=HERE/name
        if not path.exists():path.write_text(json.dumps(value,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(dict(status='PASS',checks=checks,points=len(result['points']),groups=len(result['reports']))))


if __name__=='__main__':main()
