"""Independent confusion/Brier recomputation over the executed synthetic study."""
import hashlib,json
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
result=json.loads((HERE/'final/results.json').read_bytes())
assert result['fixture_only'] is True and result['publication_approved'] is False
assert result['status']=='fixture_method_evaluation'
assert hashlib.sha256((HERE/'final/input.json').read_bytes()).hexdigest()==result['input_sha256']
for name,expected in result['code_sha256'].items():
    assert hashlib.sha256((ROOT/'services/analytics_service'/name).read_bytes()).hexdigest()==expected,name
checks=0
for row in result['classification_metrics']:
    assert row['dataset_id']=='synthetic_fixture_only' and row['fixture_only'] is True
    points=[p for p in result['classifier_points'] if p['model_id']==row['model_id'] and p['stage']==row['stage'] and p['target_period'] in result['common_classifier_keys'][row['stage']]]
    threshold=result['thresholds'][row['model_id']]['value']
    if threshold is None:assert row['n']==0;continue
    positive=sum(p['label'] for p in points)
    called=sum(p['probability']>=threshold for p in points)
    tp=sum(p['label']==1 and p['probability']>=threshold for p in points)
    expected=dict(n=len(points),precision=tp/called if called else None,recall=tp/positive if positive else None,
                  f1=2*tp/(called+positive) if positive and called+positive else None,
                  brier=sum((p['probability']-p['label'])**2 for p in points)/len(points) if points else None)
    for key,value in expected.items():
        assert row[key]==value,(row['model_id'],key);checks+=1
    assert all(p['origin_period']<p['target_period'] for p in points)
for row in result['ablation']:
    assert row['dataset_id']=='synthetic_fixture_only' and row['n']==6
    assert row['evidence_label']=='Derived';checks+=3
receipt=dict(status='PASS_SYNTHETIC_METHOD_ARITHMETIC',checks=checks,real_company_evaluation=False)
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
