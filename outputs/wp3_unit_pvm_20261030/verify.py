"""Independent Fraction bridge and source-ledger checks; no implementation import."""
from decimal import Decimal
from fractions import Fraction
import csv,hashlib,json
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
source_path=ROOT/'outputs/wp11_unit_planning_pilot_20261030/inherited/source.json'
source=json.loads(source_path.read_bytes());result=json.loads((HERE/'results.json').read_bytes())
assert hashlib.sha256(source_path.read_bytes()).hexdigest()==result['source_sha256']
assert hashlib.sha256((ROOT/'services/analytics_service/jobs/report_unit_pvm.py').read_bytes()).hexdigest()==result['code_sha256']
confirmation_path=ROOT/'outputs/wp11_unit_planning_pilot_20261030/inherited/user-confirmation.json'
assert hashlib.sha256(confirmation_path.read_bytes()).hexdigest()==result['confirmation_sha256']
confirmation=json.loads(confirmation_path.read_bytes())
assert confirmation['source_sha256']==result['source_sha256'] and confirmation['same_4ml_product_confirmed'] is True
assert confirmation['quantity_multiplier']==1 and confirmation['applied_raw_area']=='HOSPITAL'
raw=[r for r in source['queries']['detail']['rows'] if r['normalized_product'] in ('BUPIRIGHT','BUPIRIGHT 5MG/ML 0.5% IN 8% 4ML') and r['raw_area']=='HOSPITAL' and r['date'][:4] in ('2025','2026') and '04'<=r['date'][5:7]<='09' and r['is_net_sales_technically_eligible'] in (True,'true')]
assert {r['source_record_id'] for r in raw}=={r['source_record_id'] for r in result['ledger']}
assert len(raw)==len(result['ledger'])==len({r['source_record_id'] for r in result['ledger']})==14
totals=[];checks=2
for year in ('2025','2026'):
    rows=[r for r in raw if r['date'][:4]==year]
    comparable=[r for r in rows if Fraction(r['recorded_quantity'])>0 and Fraction(r['net_sales'])>=0]
    q=sum(Fraction(r['recorded_quantity']) for r in comparable)
    net=sum(Fraction(r['net_sales']) for r in comparable)
    signed=sum(Fraction(r['net_sales']) for r in rows)
    totals.append((q,net,signed))
q0,r0,a0=totals[0];q1,r1,a1=totals[1];p0=r0/q0;p1=r1/q1
expected=dict(volume_effect=(q1-q0)*p0,price_effect=(p1-p0)*q0,interaction_effect=(q1-q0)*(p1-p0),adjustment_change=(a1-r1)-(a0-r0))
assert sum(expected.values())==a1-a0
for key,value in expected.items():
    exact=Decimal(value.numerator)/Decimal(value.denominator)
    assert abs(Decimal(result['summary'][key])-exact)<Decimal('.00000001');checks+=1
assert Fraction(result['summary']['delta_eligible_net'])==a1-a0;checks+=1
for row in result['ledger']:
    original=next(r for r in raw if r['source_record_id']==row['source_record_id'])
    assert Fraction(row['eligible_net_sales'])==Fraction(original['net_sales']);checks+=1
    assert row['source_file_sha256']==original['source_file_sha256'] and row['source_row_number']==original['source_row_number'];checks+=1
with (HERE/'T3.1_unit_pvm_reconciliation.csv').open(encoding='utf-8-sig',newline='') as f:csvrow=next(csv.DictReader(f))
for key in expected:assert csvrow[key]==result['summary'][key];checks+=1
with (HERE/'T3.1a_scoped_source_ledger.csv').open(encoding='utf-8-sig',newline='') as f:csvledger=list(csv.DictReader(f))
assert len(csvledger)==14 and {r['source_record_id'] for r in csvledger}=={r['source_record_id'] for r in raw}
assert result['summary']['company_revenue_reconciled'] is False and result['summary']['causal_attribution'] is False
receipt=dict(status='PASS_SCOPED_UNIT_PVM_FRACTION_RECONCILIATION',checks=checks,source_records=len(raw),
             delta_php=str(Decimal((a1-a0).numerator)/Decimal((a1-a0).denominator)),tolerance_php='0.00000001',company_wide=False)
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
