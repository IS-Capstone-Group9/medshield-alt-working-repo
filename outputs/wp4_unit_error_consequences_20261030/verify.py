"""Separate Decimal baseline/error/unit-cost translation arithmetic."""
from decimal import Decimal
import csv,hashlib,json
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
result=json.loads((HERE/'results.json').read_bytes())
for name,expected in result['input_sha256'].items():assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==expected
source=ROOT/'outputs/wp11_unit_planning_pilot_20261030/inherited/unit-candidate.json'
candidate=json.loads(source.read_bytes());window=candidate['research_window']
months=[r['month'] for r in window];values=[Decimal(r['net_recorded_ampoules']) for r in window]
checks=0
for case in result['cases']:
    origin=months.index(case['origin']);target=months.index(case['target_month']);history=values[:origin+1]
    assert target-origin==case['lead'];checks+=1
    expected={'last_value':history[-1],'mean_3':sum(history[-3:])/3,'mean_6':sum(history[-6:])/6,'seasonal_naive_12':values[target-12]}[case['method']]
    assert Decimal(case['predicted_ampoules'])==expected;checks+=1
    assert Decimal(case['actual_ampoules'])==values[target];checks+=1
for row in result['rows']:
    cases=[c for c in result['cases'] if c['lead']==row['lead_months'] and c['method']==row['method']]
    mae=sum(abs(Decimal(c['predicted_ampoules'])-Decimal(c['actual_ampoules'])) for c in cases)/len(cases)
    assert Decimal(row['mae_ampoules'])==mae;checks+=1
    daily=(sum(values[:12])/12)/Decimal('30.44')
    assert Decimal(row['mae_equivalent_training_mean_demand_days'])==mae/daily;checks+=1
    assert Decimal(row['mae_acquisition_value_php'])==mae*Decimal('165.18');checks+=1
    assert row['operational_approval'] is False and row['selected_method'] is False;checks+=1
with (HERE/'T4.3_unit_error_consequence_translation.csv').open(encoding='utf-8-sig',newline='') as f:csvrows=list(csv.DictReader(f))
assert len(csvrows)==8
for a,b in zip(csvrows,result['rows']):assert a['mae_ampoules']==b['mae_ampoules'];checks+=1
receipt=dict(status='PASS_INDEPENDENT_UNIT_ERROR_TRANSLATION',checks=checks,rows=8,operational_approval=False)
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
