"""Independent API fixture arithmetic and RFC CSV checks; no frontend/job imports."""
import csv,hashlib,json
from fractions import Fraction
from itertools import product
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
receipt=json.loads((HERE/'results.json').read_bytes());checks=0
assert receipt['status']=='PASS_COMPILED_CAPACITY_UI_DRAFT_API_CSV' and receipt['cases']==len(receipt['checks'])==33
assert receipt['actual_browser'] is False and receipt['operational_approval'] is False
for name,expected in receipt['code_sha256'].items():assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==expected;checks+=1
fixtures=json.loads((HERE/'gateway-fixtures.json').read_bytes())
for fixture in fixtures:
    request,result=fixture['request'],fixture['result'];cap=int(request['purchase_capacity_units']);capacity=result['purchase_capacity']
    counts=[r['purchase_packs'] for r in result['rows']]
    def objective(counts):
        return sum((Fraction(int(i['revenue_score'])*min(int(i['demand']),int(i['stock'])-int(i['reserve'])+q*int(i['pack'])),int(i['demand'])) for i,q in zip(request['items'],counts)),Fraction())/sum(int(i['revenue_score']) for i in request['items'])
    valid=[c for c in product(*(range(int(i['max_packs'])+1) for i in request['items']))
           if sum(q*int(i['pack']) for i,q in zip(request['items'],c))<=cap
           and sum(Fraction(i['pack_cost'])*q for i,q in zip(request['items'],c))<=Fraction(request['budget'])]
    best=max(objective(c) for c in valid)
    assert objective(counts)==best==Fraction(int(result['optimization']['objective_numerator']),int(result['optimization']['objective_denominator']));checks+=1
    assert sum(q*int(i['pack']) for i,q in zip(request['items'],counts))==capacity['used_units']<=cap;checks+=1
    assert capacity['remaining_units']==cap-capacity['used_units'] and capacity['evidence_label']=='Assumed' and capacity['physical_storage_verified'] is False;checks+=1
    with (HERE/f'capacity-{cap}.csv').open(encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
    assert len(rows)==len(result['rows']);checks+=1
    for saved,api in zip(rows,result['rows']):
        assert saved['product']==api['product'] and int(saved['buy_units'])==api['purchase_units'] and int(saved['fulfilled'])==api['fulfilled'];checks+=1
        assert saved['checksum']==request['checksum'] and saved['capacity_constraint_status']=='applied';checks+=1
        for key,field in [('shared_purchase_capacity_units','units'),('capacity_used_units','used_units'),('capacity_remaining_units','remaining_units')]:assert int(saved[key])==capacity[field];checks+=1
        assert saved['capacity_unit_label']==capacity['unit_label'] and saved['capacity_evidence_label']=='Assumed' and saved['physical_storage_verified']=='false';checks+=1
for filename,status in [('uncapped.csv','not_applied'),('legacy.csv','unavailable')]:
    with (HERE/filename).open(encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
    assert all(row['capacity_constraint_status']==status and row['shared_purchase_capacity_units']=='' and row['physical_storage_verified']=='' for row in rows);checks+=1
with (HERE/'formula-safe-unit.csv').open(encoding='utf-8-sig',newline='') as f:rows=list(csv.DictReader(f))
assert all(row['capacity_unit_label']=="'=SUM(1,1)" for row in rows);checks+=1
for binding in json.loads((HERE/'fixture-restoration.json').read_bytes()):assert hashlib.sha256((ROOT/binding['path']).read_bytes()).hexdigest()==binding['sha256'];checks+=1
for name in ['legacy-baseline/frontend-check.json','legacy-draft-validation/compiled-validation.json','legacy-draft-roundtrip/draft-roundtrip.json']:
    record=json.loads((HERE/name).read_bytes());assert record['status'].startswith('PASS_');checks+=1
result=dict(status='PASS_CAPACITY_UI_API_CSV_INDEPENDENT_RECONCILIATION',checks=checks,compiled_cases=33,
            native_browser_verified=False,physical_capacity_verified=False,full_wp9_complete=False)
(HERE/'verification.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8');print(json.dumps(result))
