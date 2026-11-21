"""Independent Fraction enumeration and retained-source basis; no solver imports."""
import csv,hashlib,json
from decimal import Decimal,ROUND_HALF_UP,ROUND_FLOOR
from fractions import Fraction
from itertools import product
from math import ceil
from pathlib import Path
from statistics import median
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
checks=0;cases_checked=0
for name in ('synthetic','unit-pilot'):
    directory=HERE/'execution'/name;p=json.loads((directory/'scenario-input.json').read_bytes());r=json.loads((directory/'results.json').read_bytes())
    assert hashlib.sha256((directory/'scenario-input.json').read_bytes()).hexdigest()==r['input_sha256']
    for filename,expected in r['code_hashes'].items():assert hashlib.sha256((ROOT/filename).read_bytes()).hexdigest()==expected
    for case,saved in zip(p['cases'],r['rows']):
        feasible=[]
        def objective(counts):return sum((Fraction(i['score']*min(i['demand'],i['available']+q*i['pack']),i['demand']) for i,q in zip(case['items'],counts)),Fraction())/sum(i['score'] for i in case['items'])
        def valid(counts):
            return (len(counts)==len(case['items']) and all(type(q) is int and 0<=q<=i['max_packs'] for i,q in zip(case['items'],counts))
              and sum(q*i['pack_cost_cents'] for i,q in zip(case['items'],counts))<=case['budget_cents']
              and sum(q*i['pack'] for i,q in zip(case['items'],counts))<=case['capacity_units']
              and all(min(i['demand'],i['available']+q*i['pack'])>=ceil(Fraction(str(case['minimum_pct']))*i['demand']/100) for i,q in zip(case['items'],counts)))
        for counts in product(*(range(i['max_packs']+1) for i in case['items'])):
            if valid(counts):feasible.append((objective(counts),counts))
        best=max((v for v,_ in feasible),default=None)
        assert saved['case_id']==case['id'] and saved['budget_cents']==case['budget_cents'] and saved['capacity_units']==case['capacity_units'];checks+=1
        for engine,result in saved['solvers'].items():
            assert result['status']==('infeasible' if best is None else 'optimal');checks+=1
            if best is not None:
                assert valid(result['packs']);checks+=1
                assert Fraction(result['objective'])==objective(result['packs'])==best;checks+=1
        greedy=saved['greedy']
        if best is not None:
            assert valid(greedy['packs']) and objective(greedy['packs'])<=best;checks+=1
            assert abs(saved['balanced_weighted_fulfillment_pct']-float(objective(greedy['packs'])*100))<1e-10;checks+=1
            assert abs(saved['weighted_fulfillment_pct']-float(best*100))<1e-10;checks+=1
            assert abs(saved['weighted_advantage_pp']-float((best-objective(greedy['packs']))*100))<1e-10;checks+=1
        else:assert saved['weighted_fulfillment_pct'] is None and greedy['packs'] is None
        previous=sorted((x for x in r['rows'] if x['capacity_units']==saved['capacity_units'] and x['budget_cents']<saved['budget_cents']),key=lambda x:x['budget_cents'])
        if previous and best is not None and previous[-1]['status']=='optimal':
            prior=previous[-1];expected=(saved['weighted_fulfillment_pct']-prior['weighted_fulfillment_pct'])/(saved['budget_cents']-prior['budget_cents'])*1_000_000
            assert abs(saved['discrete_gain_pp_per_php10000']-expected)<1e-7;checks+=1
        else:assert saved['discrete_gain_pp_per_php10000'] is None
        cases_checked+=1
    with (directory/'T9.3_budget_frontier_and_shadow_value.csv').open(encoding='utf-8-sig',newline='') as f:export=list(csv.DictReader(f))
    assert len(export)==len(p['cases'])==len(r['rows'])==21
    assert all(x['input_sha256']==r['input_sha256'] and x['evidence_label']=='Simulated' and x['operational_approval']=='False' for x in export)
    assert r['operational_approval'] is False and r['measured_benefit'] is False

source_dir=ROOT/'outputs/wp11_unit_planning_pilot_20261030/inherited'
source=json.loads((source_dir/'source.json').read_bytes());confirmation=json.loads((source_dir/'user-confirmation.json').read_bytes())
p=json.loads((HERE/'execution/unit-pilot/scenario-input.json').read_bytes())
assert hashlib.sha256((source_dir/'source.json').read_bytes()).hexdigest()==p['source_sha256']==confirmation['source_sha256']
assert hashlib.sha256((source_dir/'user-confirmation.json').read_bytes()).hexdigest()==p['confirmation_sha256']
rows=[r for r in source['queries']['detail']['rows'] if r['normalized_product'] in confirmation['exact_labels'] and r['raw_area']=='HOSPITAL' and '2025-04'<=r['date'][:7]<'2026-04']
monthly={month:sum((Decimal(r['recorded_quantity']) for r in rows if r['date'][:7]==month),Decimal(0)) for month in p['training']}
assert {m:Decimal(v) for m,v in p['training'].items()}==monthly
costs=[r for r in rows if r['is_acquisition_cost_technically_eligible'] in (True,'true')]
basis=sum((Decimal(r['acquisition_cost']) for r in costs),Decimal(0))/12
assert basis==Decimal(p['training_monthly_acquisition_basis_php'])
assert set(p['acquisition_source_record_ids'])=={r['source_record_id'] for r in costs}
sorted_values=sorted(monthly.values());position=Decimal('.95')*(len(sorted_values)-1);index=int(position)
p95=sorted_values[index]+(sorted_values[index+1]-sorted_values[index])*(position-index)
assert abs(p95-Decimal(p['training_p95_ampoules']))<Decimal('.000000001')
demand=ceil(sum(monthly[m] for m in sorted(monthly)[-6:])/6)
cost_cents=int((median([Decimal(r['acquisition_cost'])/Decimal(r['recorded_quantity']) for r in costs if Decimal(r['recorded_quantity'])>0])*100).quantize(Decimal(1),rounding=ROUND_HALF_UP))
for case in p['cases']:
    assert case['items'][0]['demand']==demand==40 and case['items'][0]['pack_cost_cents']==cost_cents==16518;checks+=1
    assert case['budget_cents']==int((basis*Decimal(case['budget_ratio'])*100).quantize(Decimal(1),rounding=ROUND_HALF_UP));checks+=1
    assert case['capacity_units']==int((p95*Decimal(case['capacity_ratio'])).to_integral_value(rounding=ROUND_FLOOR));checks+=1
assert {c['budget_ratio'] for c in p['cases']}=={'0.5','0.7','0.85','1','1.15','1.3','1.5'}
receipt=dict(status='PASS_CAPACITY_FRONTIER_AND_SOURCE_BASIS_RECONCILIATION',checks=checks,cases=cases_checked,
             actual_operating_inputs_verified=False,measured_benefit=False,company_multi_product_study_complete=False)
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
