"""Separate stdlib reconstruction of source, forecasts, selection and scenarios."""
from collections import defaultdict
from datetime import datetime, timezone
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
    if not condition:
        raise AssertionError(label)


def close(a,b,label):
    if a is None or b is None:
        check(a is None and b is None,label)
    else:
        check(math.isclose(float(a),float(b),rel_tol=1e-9,abs_tol=1e-5),label)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def m(label):
    return int(label[:4])*12+int(label[5:7])-1


def vector(series,origin):
    return dict(last_value=series[origin],seasonal_naive=series[origin-11],
                mean_3=sum(series[p] for p in range(origin-2,origin+1))/3,
                mean_6=sum(series[p] for p in range(origin-5,origin+1))/6)


def main():
    registration=json.loads((HERE/'study/registration.json').read_bytes())['specification']
    source=json.loads((ROOT/'outputs/wp4_forecast_tournament_20261030/source.json').read_bytes())
    capture=json.loads((HERE/'source/categories-offline.json').read_bytes())
    result=json.loads((HERE/'study/results.json').read_bytes())
    for key in ('inputs','code'):
        for path,expected in registration[key].items():check(digest(ROOT/path)==expected,'registered hash '+path)
    for path,expected in capture['input_sha256'].items():check(digest(ROOT/path)==expected,'reconstruction hash '+path)
    check(capture['source_identity']==source['source_identity']==result['source_identity'],'source identity')
    check(result['publication_approved'] is False and result['operational_approval'] is False,'false approval')
    check(result['untouched_test'] is False and capture['fresh_warehouse_query'] is False,'retrospective source')
    company={m(r['month']):Decimal(str(r['net_sales_php'])) for r in source['monthly'] if r['month'][:7]>='2020-01'}
    categories=defaultdict(dict)
    source_checks=0
    for period,actual in company.items():
        rows=[r for r in capture['rows'] if m(r['month'])==period]
        control=next(r for r in source['monthly'] if m(r['month'])==period)
        check(sum((Decimal(r['net_sales_php']) for r in rows if r['net_sales_php'] is not None),Decimal(0))==actual,'exact signed monthly finance')
        check(sum(r['records'] for r in rows)==int(control['source_records']),'record controls')
        check(sum(r['eligible_records'] for r in rows)==int(control['net_eligible_records']),'eligibility controls')
        source_checks+=3
        for row in rows:
            if row['net_sales_php'] is not None:categories[row['product_category']][period]=Decimal(row['net_sales_php'])
    baseline_ids=registration['baselines']
    for point in result['points']:
        origin,target=m(point['origin_period']),m(point['target_period'])
        check(target==origin+1,'calendar lead')
        check(point['failure'] is None,'complete cohort')
        close(point['actual'],company[target],'same actual')
        if point['model_id'] in baseline_ids:
            close(point['prediction'],vector(company,origin)[point['model_id']],'direct baseline')
            continue
        periods=list(range(origin-23,origin+1))
        admitted={name:{p:series[p] for p in periods} for name,series in sorted(categories.items()) if all(p in series for p in periods)}
        residual={p:company[p]-sum((series[p] for series in admitted.values()),Decimal(0)) for p in periods}
        groups={**admitted,'__reconciled_residual__':residual}
        trace=point['trace']
        check(trace['admitted_categories']==list(admitted),'origin-local admission')
        check([r['group'] for r in trace['groups']]==list(groups),'all groups retained')
        predicted=[]
        for row in trace['groups']:
            history=groups[row['group']]
            check([r['period'] for r in row['history']]==periods,'only24 known months')
            for h in row['history']:close(h['value'],history[h['period']],'category/residual history')
            model=point['model_id']
            if model=='category_adaptive_12':
                losses={name:Decimal(0) for name in baseline_ids}
                check(len(row['inner'])==12,'completed inner cases')
                for saved,inner_target in zip(row['inner'],range(origin-11,origin+1)):
                    check(saved['origin']==inner_target-1 and saved['target']==inner_target<=origin,'inner availability')
                    close(saved['actual'],history[inner_target],'inner actual')
                    v=vector(history,inner_target-1)
                    for name in baseline_ids:
                        close(saved['predictions'][name],v[name],'inner formula')
                        losses[name]+=abs(v[name]-history[inner_target])
                # Float ties in production are deterministic; compare tied Decimal
                # losses within PHP1e-5, then verify the saved choice is a minimizer.
                selected=row['selected_model']
                check(selected in baseline_ids and float(losses[selected]-min(losses.values()))<=1e-5,'inner minimum loss')
                value=vector(history,origin)[selected]
            elif model=='category_mean_6_control':value=vector(history,origin)['mean_6']
            else:
                window=6 if model=='category_median_6' else 12
                value=median([history[p] for p in range(origin-window+1,origin+1)])
            close(row['prediction'],value,'group forecast')
            predicted.append(value)
        close(point['prediction'],sum(predicted),'bottom-up forecast')
    expected_models=set(baseline_ids+registration['recipes']+[registration['control']])
    for stage,origins in registration['origins'].items():
        for model in expected_models:
            rows=[p for p in result['points'] if p['stage']==stage and p['model_id']==model]
            check(sorted(p['origin_period'] for p in rows)==sorted(origins),'exact cohort keys')
    for report in result['reports']:
        rows=[p for p in result['points'] if p['stage']==report['stage'] and p['model_id']==report['model_id']]
        errors=[Decimal(str(p['prediction']))-Decimal(str(p['actual'])) for p in rows]
        absolute=sum(map(abs,errors));denominator=sum(abs(Decimal(str(p['actual']))) for p in rows)
        check(len(rows)==report['n']==report['expected_n'] and report['failed']==0,'full cohort')
        for key,value in dict(mae=absolute/len(rows),bias=sum(errors)/len(rows),
            wape=100*absolute/denominator,normalized_bias=100*sum(errors)/denominator,
            rmse=math.sqrt(float(sum(e*e for e in errors)/len(rows)))).items():close(report[key],value,'independent metric '+key)
    development=[r for r in result['reports'] if r['stage']=='development']
    strongest=min((r for r in development if r['model_id'] in baseline_ids),key=lambda r:(r['mae'],r['model_id']))
    eligible=[r for r in development if r['model_id'] in registration['recipes'] and r['mae']<=.95*strongest['mae'] and abs(r['normalized_bias'])<=5]
    selected=min(eligible,key=lambda r:(r['mae'],r['model_id']))['model_id'] if eligible else 'mean_6'
    check(result['selection']['selected_model']==selected,'guarded selection')
    check(result['selection']['candidate_passes_guard']==bool(eligible),'guard decision')
    check(result['selection']==json.loads((HERE/'study/selection.json').read_bytes()),'frozen development decision')
    dev_saved=json.loads((HERE/'study/development.json').read_bytes())
    check(dev_saved['reports']==development and all(p['stage']=='development' for p in dev_saved['points']),'development snapshot isolation')
    for row in result['scenarios']:
        base=vector(company,m(row['origin_period']))['mean_6']
        close(row['base_php'],base,'scenario base')
        close(row['low_php'],min(Decimal('.75')*base,Decimal('1.25')*base),'scenario low')
        close(row['high_php'],max(Decimal('.75')*base,Decimal('1.25')*base),'scenario high')
        check(row['probability_coverage'] is None and row['calibrated_prediction_interval'] is False,'scenario not interval')
        check(row['operational_approval'] is False and row['procurement_execution_approved'] is False,'scenario no execution')
    latest=result['scenarios'][-1]
    check(m(latest['origin_period'])==max(company) and latest['target_period']=='2026-10','latest history timing')
    check(latest['issue_status']=='conditional_historical_illustration_not_current_issue','no backdated issue')
    for filename,rows in [('metrics.csv',result['reports']),('scenarios.csv',result['scenarios'])]:
        saved=list(csv.DictReader((HERE/'study'/filename).open(encoding='utf-8',newline='')))
        check(len(saved)==len(rows),'CSV row parity')
        for a,b in zip(saved,rows):
            for key,value in b.items():
                check(a[key]==('' if value is None else str(value)),'CSV field parity')
    receipt=dict(status='PASS',checked_at=datetime.now(timezone.utc).isoformat(),checks=checks,
        source_checks=source_checks,points=len(result['points']),groups=len(result['reports']),
        result_sha256=digest(HERE/'study/results.json'),verifier_sha256=digest(Path(__file__)),
        method='Separate stdlib/Decimal source,origin,group,forecast,metric,selection,scenario and CSV reconstruction; no project model imports',
        limitations='No fresh warehouse/source-custody validation, historical availability attestation, untouched test or operational acceptance')
    path=HERE/'verification.json'
    if not path.exists():path.write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(receipt))


if __name__=='__main__':main()
