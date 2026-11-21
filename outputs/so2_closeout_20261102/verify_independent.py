"""Independent Fraction/count and cohort audit; no application metric imports."""
from pathlib import Path
from fractions import Fraction
import csv,hashlib,json
root=Path(__file__).resolve().parents[2];out=root/'outputs/so2_closeout_20261102'
r=json.loads((out/'results.json').read_text());p=json.loads((out/'predictions.json').read_text());d=json.loads((out/'declaration.json').read_text());protocol=json.loads((root/'outputs/original_abc_protocol_20261027/protocol.json').read_text());checks=0
for file,field in [('declaration.json','declaration_sha256'),('predictions.json','predictions_sha256'),('preprocessing.json','preprocessing_sha256')]:assert hashlib.sha256((out/file).read_bytes()).hexdigest()==r[field];checks+=1
assert hashlib.sha256((root/'services/analytics_service/abc_comparator_extension.py').read_bytes()).hexdigest()==d['runner_sha256'];checks+=1
assert d['training_years']==[2021,2022,2023,2024] and r['models_trained']==2 and not r['activation_allowed'];checks+=1
train=[v for v in protocol['records'] if v['stage'] in d['training_stages'] and v['eligible_for_three_class_evaluation']]
pre=json.loads((out/'preprocessing.json').read_text())['training'];assert pre['training_rows']==len(train)==r['training_samples'];checks+=1
for i,key in enumerate(pre['feature_order']):
 values=sorted(Fraction(v['features'][key]) for v in train if v['features'][key] is not None);n=len(values);median=values[n//2] if n%2 else (values[n//2-1]+values[n//2])/2
 assert abs(float(median)-pre['medians'][i])<1e-10;checks+=1
seen=set()
for case in p:
 identity=(case['stage'],case['model_id'],case['product_key'],case['target_year']);assert identity not in seen;seen.add(identity)
 source=next(v for v in protocol['records'] if v['product_key']==case['product_key'] and v['target_year']==case['target_year'])
 assert source['partition']=='test' and source['eligible_for_three_class_evaluation'];assert source['stage']==case['stage'] and source['target_abc']==case['actual'] and source['cohort']==case['cohort'];assert source['feature_year']==source['target_year']-1;checks+=4
 assert case['product_key'] not in {v['product_key'] for v in train};checks+=1
 if case['raw_uncalibrated_probabilities'] is not None:assert abs(sum(case['raw_uncalibrated_probabilities'])-1)<1e-5;checks+=1
for score in r['scores']:
 cases=[v for v in p if v['stage']==score['stage'] and v['model_id']==score['model_id'] and (score['cohort']=='all' or v['cohort']==score['cohort'])]
 matrix=[[sum(v['actual']==a and v['predicted']==b for v in cases) for b in 'ABC'] for a in 'ABC'];assert matrix==score['confusion_matrix'] and len(cases)==score['samples'];checks+=2
 f1=[];recalls=[]
 for i,c in enumerate('ABC'):
  tp=matrix[i][i];support=sum(matrix[i]);predicted=sum(row[i] for row in matrix)
  expected={'support':support,'predicted':predicted,'precision':Fraction(tp,predicted) if predicted else None,'recall':Fraction(tp,support) if support else None,'f1':Fraction(2*tp,support+predicted) if support+predicted else None}
  for key,want in expected.items():
   got=score['per_class'][c][key];assert got is None if want is None else abs(float(want)-got)<1e-12;checks+=1
  if expected['f1'] is not None:f1.append(expected['f1'])
  if expected['recall'] is not None:recalls.append(expected['recall'])
 for key,want in [('macro_f1',sum(f1)/len(f1) if f1 else None),('balanced_accuracy',sum(recalls)/len(recalls) if recalls else None),('accuracy',Fraction(sum(matrix[i][i] for i in range(3)),len(cases)) if cases else None)]:
  got=score[key];assert got is None if want is None else abs(float(want)-got)<1e-12;checks+=1
for stage in d['evaluation_stages']:
 sets=[{v['product_key'] for v in p if v['stage']==stage and v['model_id']==m} for m in d['model_order']];assert all(s==sets[0] for s in sets);checks+=1
rows=[s for s in r['scores'] if s['cohort']=='all']
with (out/'model-comparison.csv').open('w',newline='',encoding='utf-8') as f:
 fields=['stage','model_id','samples','accuracy','macro_f1','balanced_accuracy','a_recall'];w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows({**{k:s[k] for k in fields if k!='a_recall'},'a_recall':s['per_class']['A']['recall']} for s in rows)
result=dict(status='PASS_INDEPENDENT_FRACTION',checks=checks,predictions=len(p),score_rows=len(r['scores']),metric_tolerance=1e-12,original_selection_retained=r['inherited_selection']['model_id'])
(out/'independent-verification.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result));print(json.dumps([{k:s[k] for k in ['stage','model_id','samples','macro_f1','accuracy']} for s in rows]))
