"""Separate Fraction/count/source and compiled/native export verification; no app imports."""
from collections import Counter,defaultdict
from fractions import Fraction
import csv
import hashlib
import json
import math
from pathlib import Path

p=Path(__file__).resolve().parent;root=p.parent.parent
load=lambda f:json.loads(f.read_text(encoding='utf-8-sig'))
compact=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
artifact=load(p/'artifact.json');d=load(p/'stage-final/response.json');inputs=load(p/'stage-final/inputs.json')
checks=0
def check(value):
    global checks
    assert value
    checks+=1
def near(a,b):
    check(a is None and b is None or a is not None and b is not None and math.isclose(float(a),float(b),abs_tol=1e-12,rel_tol=0))
check(sha(p/'artifact.json')==d['source']['artifact_sha256'])
for name,digest in artifact['input_artifact_sha256'].items():check(sha(root/'outputs/wp6_abc_classifier_evaluation_20261030/inherited'/name)==digest)
for name,q in artifact['source_checks'].items():
    check(len(inputs[name])==q['rows'])
    values=[[r[k] for k in q['columns']] for r in inputs[name]]
    check(hashlib.sha256(compact(values).encode()).hexdigest()==q['values_sha256'])
    check(hashlib.sha256(q['sql'].encode()).hexdigest()==q['sql_sha256'])
check(load(p/'staging/stage-receipt.json')['new_candidate_row_inserted'] is True)
retry=list((p/'staging').glob('stage-retry-*.json'));check(len(retry)==1)
check(load(retry[0])['new_candidate_row_inserted'] is False)
check(load(p/'stage-final/stage-verification.json')['new_candidate_row_inserted'] is False)
for flag in ['publication_approved','model_publication_approved','activation_allowed','product_identity_approved','unit_approval']:check(d[flag] is False)
members={(r['product_key'],r['target_year']):r for r in artifact['members']}
groups=defaultdict(list);seen=set()
for r,c in zip(artifact['cases'],d['cases']):
    check(all(c[k]==v for k,v in r.items()))
    m=members[c['product_key'],c['target_year']]
    for k in ['recorded_label','feature_cutoff','target_window_end','target_provenance','feature_provenance']:check(c[k]==m[k])
    check(hashlib.sha256(c['recorded_label'].encode()).hexdigest()==c['product_key'])
    key=(c['stage'],c['model_id'],c['product_key'],c['target_year']);check(key not in seen);seen.add(key)
    check(c['actual']==m['target_abc'] and c['cohort']==m['cohort'])
    check(c['feature_cutoff']<str(c['target_year']))
    groups[c['stage'],c['model_id']].append(c)
check(len(d['cases'])==1032 and len(seen)==1032)

def score(rows):
    pairs=Counter((r['actual'],r['predicted']) for r in rows);details={}
    for label in 'ABC':
        support=sum(pairs[label,x] for x in 'ABC');predicted=sum(pairs[x,label] for x in 'ABC');tp=pairs[label,label]
        details[label]=dict(support=support,predicted=predicted,precision=Fraction(tp,predicted) if predicted else None,
            recall=Fraction(tp,support) if support else None,f1=Fraction(2*tp,support+predicted) if support+predicted else None)
    fs=[v['f1'] for v in details.values() if v['f1'] is not None];rs=[v['recall'] for v in details.values() if v['recall'] is not None]
    return dict(samples=len(rows),confusion_matrix=[[pairs[a,b] for b in 'ABC'] for a in 'ABC'],per_class=details,
        macro_f1=sum(fs)/len(fs) if fs else None,balanced_accuracy=sum(rs)/len(rs) if rs else None,
        accuracy=Fraction(sum(pairs[c,c] for c in 'ABC'),len(rows)) if rows else None)
expected={}
for g in d['groups']:
    allrows=groups[g['stage'],g['model_id']];rows=allrows if g['cohort']=='all' else [c for c in allrows if c['cohort']==g['cohort']]
    s=score(rows);expected[g['stage'],g['model_id'],g['cohort']]=s
    check(g['samples']==s['samples']);check(g['confusion_matrix']==s['confusion_matrix']);near(g['coverage_of_stage'],Fraction(len(rows),len(allrows)))
    for field in ['macro_f1','balanced_accuracy','accuracy']:near(g[field],s[field])
    for label in 'ABC':
        for field in ['support','predicted','precision','recall','f1']:near(g['per_class'][label][field],s['per_class'][label][field])
validation={model:expected['development_validation',model,'all'] for model in d['models']}
best=max(d['models'][:2],key=lambda m:validation[m]['macro_f1'])
eligible=[m for m in d['models'][2:] if validation[m]['macro_f1']>=validation[best]['macro_f1']+Fraction(2,100) and validation[m]['per_class']['A']['recall']>=validation[best]['per_class']['A']['recall']]
check(d['selection']['model_id']==(max(eligible,key=lambda m:validation[m]['macro_f1']) if eligible else best))
check(d['selection']['test_used'] is False)

def readcsv(path):
    with path.open(encoding='utf-8-sig',newline='') as stream:return list(csv.DictReader(stream))
def verify_views(directory):
    views=load(directory/'views.json')
    for v in views:
        key=(v['stage'],v['model'],v['cohort']);s=expected.get(key)
        allrows=groups[v['stage'],v['model']];rows=allrows if v['cohort']=='all' else [c for c in allrows if c['cohort']==v['cohort']]
        status='model_not_evaluated' if s is None else 'empty_evaluated_cohort' if not rows else 'evaluated'
        check(v['evaluation_status']==status)
        records=readcsv(directory/v['metricsFile']);check(len(records)==3)
        for i,(record,label) in enumerate(zip(records,'ABC')):
            check(record['evaluation_status']==status and record['class']==label)
            for field in ['support','precision','recall','f1']:
                value=record[field];want=s['per_class'][label][field] if s else None
                near(float(value) if value else None,want)
            near(float(record['samples']) if record['samples'] else None,s['samples'] if s else None)
            near(float(record['predicted_count']) if record['predicted_count'] else None,s['per_class'][label]['predicted'] if s else None)
            near(float(record['coverage_of_stage']) if record['coverage_of_stage'] else None,Fraction(len(rows),len(allrows)) if s else None)
            for field in ['macro_f1','balanced_accuracy','accuracy']:near(float(record[field]) if record[field] else None,s[field] if s else None)
            for field in ['publication_approved','model_publication_approved','activation_allowed','product_identity_approved','unit_approval']:check(record[field]=='false')
            for field in ['artifact_sha256','protocol_sha256','predictions_sha256','dataset_id','storage_id']:check(record[field]==d['source'][field])
            for field,provenance in [('labels_with_unreviewed_target','target_provenance'),('labels_with_unreviewed_features','feature_provenance')]:
                want=sum('UNREVIEWED_SOURCE_EXPORT' in c[provenance] for c in rows) if s else None
                near(float(record[field]) if record[field] else None,want)
            check(v['matrix'][i]==[label,*[str(n) for n in s['confusion_matrix'][i]]] if s else v['matrix'][i]==[label,'Unavailable','Unavailable','Unavailable'])
        if rows:
            check(bool(v['casesFile']));records=readcsv(directory/v['casesFile']);check(len(records)==len(rows)==len(v['cases']))
            for record,c,display in zip(records,rows,v['cases']):
                safe=("'" if c['recorded_label'].startswith(('=','+','@','-','\t','\r')) else '')+c['recorded_label']
                check(record['recorded_source_label']==safe and record['product_key']==c['product_key'])
                check(record['actual_abc']==c['actual'] and record['predicted_abc']==c['predicted'])
                check(display[:6]==[c['recorded_label'],c['cohort'],c['feature_cutoff'],c['target_window_end'],c['actual'],c['predicted']])
                check(record['feature_cutoff']==c['feature_cutoff'] and record['target_window_end']==c['target_window_end'])
                check(record['target_source_statuses']==';'.join(c['target_provenance']) and record['feature_source_statuses']==';'.join(c['feature_provenance']))
                for field in ['artifact_sha256','protocol_sha256','predictions_sha256','dataset_id','storage_id']:check(record[field]==d['source'][field])
                for field in ['publication_approved','model_publication_approved','activation_allowed','product_identity_approved','unit_approval']:check(record[field]=='false')
                for label,i in zip('ABC',range(3)):near(float(record['raw_uncalibrated_prob_'+label]) if record['raw_uncalibrated_prob_'+label] else None,c['raw_uncalibrated_probabilities'][i] if c['raw_uncalibrated_probabilities'] else None)
        else:check(v['casesFile'] is None)
    return len(views)
compiled=verify_views(p/'compiled-checked');native=verify_views(p/'native')
check(compiled==60);check(native>=5)
session=load(p/'native/session.json');check(session['exports_disabled_during_reload'] and session['exports_recovered'])
print(json.dumps(dict(status='PASS_INDEPENDENT_ABC_GOLD_AND_CONSUMERS',checks=checks,cases=1032,groups=40,compiled_views=compiled,native_views=native,
    model_fits_this_turn=0,model_publication_approved=False,full_acceptance=False)))
