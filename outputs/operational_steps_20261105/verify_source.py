"""Independent Decimal/Fraction reconciliation of the final live source/model capture."""
from pathlib import Path
from decimal import Decimal
from fractions import Fraction
import json,csv,math
root=Path(__file__).resolve().parents[2];out=root/'outputs/operational_steps_20261105/live';checks=0
area=json.loads((out/'source-area.json').read_text());stl=json.loads((out/'source-stl.json').read_text());abc=json.loads((out/'source-abc.json').read_text());tournament=json.loads((out/'source-tournament.json').read_text())
identity=area['regional']['source']
for data in [stl,abc,tournament]:
 for key in ['dataset_id','fact_table','fact_version','policy_version','receipt_sha256']:assert data['source'][key]==identity[key];checks+=1
for key in ['records','net_eligible_records','margin_eligible_records','unreviewed_records']:assert sum(r[key] for r in area['area_months'])==area['regional']['company'][key];checks+=1
for key in ['net_sales_php','gross_profit_php','margin_revenue_basis_php']:
 total=sum((Decimal(r[key]) for r in area['area_months'] if r[key] is not None),Decimal(0));assert total==Decimal(area['regional']['company'][key]);checks+=1
assert identity['fact_version']==0 and len(area['area_months'])==1032;checks+=2
for s in stl['series']:
 members=s['members']
 for p in s['calendar']:
  values=[r['net_sales_php'] for r in area['area_months'] if r['area'] in members and r['period']==p['period'] and r['net_sales_php'] is not None];expected=sum(map(Decimal,values)) if values else None
  assert (Decimal(p['net_sales_php']) if p['net_sales_php'] is not None else None)==expected;checks+=1
 for p in s['components']:
  assert abs(Decimal(p['observed_net_sales_php'])-sum((Decimal(str(p[k])) for k in ['trend_php','seasonal_php','residual_php']),Decimal(0)))<Decimal('0.000001');checks+=1
for g in abc['groups']:
 rows=[r for r in abc['cases'] if r['stage']==g['stage'] and r['model_id']==g['model_id'] and (g['cohort']=='all' or r['cohort']==g['cohort'])];matrix=[[sum(r['actual']==a and r['predicted']==b for r in rows) for b in 'ABC'] for a in 'ABC'];assert matrix==g['confusion_matrix'] and len(rows)==g['samples'];checks+=2
 f1=[];recall=[]
 for i,label in enumerate('ABC'):
  tp=matrix[i][i];support=sum(matrix[i]);predicted=sum(row[i] for row in matrix);values={'support':support,'predicted':predicted,'precision':Fraction(tp,predicted) if predicted else None,'recall':Fraction(tp,support) if support else None,'f1':Fraction(2*tp,support+predicted) if support+predicted else None}
  for key,expected in values.items():
   actual=g['per_class'][label][key];assert actual is None if expected is None else abs(actual-float(expected))<1e-12;checks+=1
  if values['f1'] is not None:f1.append(values['f1'])
  if values['recall'] is not None:recall.append(values['recall'])
 for key,expected in [('macro_f1',sum(f1)/len(f1) if f1 else None),('balanced_accuracy',sum(recall)/len(recall) if recall else None)]:
  actual=g[key];assert actual is None if expected is None else abs(actual-float(expected))<1e-12;checks+=1
for g in tournament['groups']:
 points=[p for p in tournament['points'] if p['stage']==g['stage'] and p['model_id']==g['model_id'] and p['lead_months']==g['lead_months']]
 supported=[p for p in points if p['prediction'] is not None]
 if not g['complete']:continue
 assert len(supported)==g['n']==g['expected_cases'];checks+=1
 error=[Decimal(str(p['prediction']))-Decimal(str(p['actual'])) for p in supported];n=len(error);den=sum(abs(Decimal(str(p['actual']))) for p in supported)
 wanted={'mae':sum(map(abs,error))/n,'bias':sum(error)/n,'wape':100*sum(map(abs,error))/den if den else None,'normalized_bias':100*sum(error)/den if den else None,'rmse':(sum(e*e for e in error)/n).sqrt()}
 for key,expected in wanted.items():
  assert g[key] is None if expected is None else abs(float(expected)-g[key])<max(1e-7,abs(float(expected))*1e-12);checks+=1
for flags in [(abc,['publication_approved','activation_allowed']),(tournament,['publication_approved','activation_allowed']),(stl,['forecast_approved','financial_publication_approved'])]:
 for flag in flags[1]:assert flags[0][flag] is False;checks+=1
# Check actual native monthly/coverage downloads against this fresh source.
exports=0
for directory in (root/'outputs/operational_steps_20261105/remaining/browser').glob('*'):
 if not (directory/'validated-api.json').exists():continue
 data=json.loads((directory/'validated-api.json').read_text());assert data['regional']['source']==identity;checks+=1
 for path in directory.glob('*.csv'):
  if path.name=='coverage.csv':continue
  rows=list(csv.DictReader(path.open(encoding='utf-8-sig',newline='')))
  for r in rows:
   source=next((v for v in area['area_months'] if v['area']==r['area'] and v['period']==r['period']),None)
   for dest,key in [('net_sales_php','net_sales_php'),('supported_gross_profit_php','gross_profit_php'),('paired_margin_revenue_php','margin_revenue_basis_php'),('records','records')]:
    want=source[key] if source else None;assert r[dest]==('' if want is None else str(want));checks+=1
  exports+=1
assert exports==18,exports
result=dict(status='PASS_INDEPENDENT_FINAL_CAPTURE',checks=checks,historical_csv_downloads=exports,area_groups=1032,stl_components=195,abc_groups=len(abc['groups']),tournament_groups=len(tournament['groups']),dataset_id=identity['dataset_id'],fact_version=0,numerical_tolerance='Financial/STL1e-6;ABC1e-12;forecast max1e-7 or relative1e-12',new_tests_or_fits=False)
(out/'independent-verification.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
