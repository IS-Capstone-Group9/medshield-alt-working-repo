"""Independent exact dated hand-domain enumeration; no implementation imports."""
import csv,hashlib,json
from fractions import Fraction
from itertools import product
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
manifest=json.loads((HERE/'manifest.json').read_bytes())
for name,expected in manifest['files'].items():assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==expected,name
cases=json.loads((HERE/'cases.json').read_bytes());assert len(cases)==144
checks=0
for case in cases:
    snapshot=case['request']['snapshot'];result=case['result'];feasible=[]
    for counts in product(*(range(p['purchase_constraints']['selection_max_packs']+1) for p in snapshot['products'])):
        total=sum(q*p['purchase_constraints']['units_per_pack'] for q,p in zip(counts,snapshot['products']))
        spend=sum(Fraction(str(p['purchase_constraints']['pack_cost']))*q for q,p in zip(counts,snapshot['products']))
        if total>snapshot['purchase_capacity_units'] or spend>Fraction(str(snapshot['purchase_budget'])):continue
        scores=[];valid=True
        for packs,p in zip(counts,snapshot['products']):
            slot=p['proposed_receipts'][0];remaining=packs*p['purchase_constraints']['units_per_pack'];fulfilled=expired=0
            for day in p['demand_calendar']:
                if day['date']>=slot['expected_on'] and day['date']>=slot['expires_on']:expired+=remaining;remaining=0
                if slot['expected_on']<=day['date']<slot['expires_on']:
                    take=min(day['units'],remaining);fulfilled+=take;remaining-=take
            demand=sum(d['units'] for d in p['demand_calendar'])
            valid &= expired<=p['purchase_constraints']['maximum_projected_expired_units'] and Fraction(fulfilled,demand)*100>=Fraction(str(p['purchase_constraints']['minimum_fulfillment_pct']))
            scores.append(Fraction(p['purchase_constraints']['selection_weight']*fulfilled,demand))
        if valid:feasible.append((sum(scores)/sum(p['purchase_constraints']['selection_weight'] for p in snapshot['products']),spend,counts))
    if not feasible:
        assert result['status']=='DATED_SELECTION_INFEASIBLE' and result['rows']==[];checks+=1;continue
    best=min(feasible,key=lambda item:(-item[0],item[1]))
    assert result['status']=='DATED_SELECTION_RESULT' and result['proof_status']=='optimal';checks+=1
    assert Fraction(int(result['objective_numerator']),int(result['objective_denominator']))==best[0];checks+=1
    assert Fraction(result['spend_php'])==best[1] and result['secondary_minimum_spend_proved'];checks+=1
    capacity=result['purchase_capacity'];assert capacity['used_units']==sum(r['proposed_packs']*r['constraints']['units_per_pack'] for r in result['rows']);checks+=1
    assert capacity['used_units']<=capacity['units']==snapshot['purchase_capacity_units'] and capacity['remaining_units']==capacity['units']-capacity['used_units'];checks+=1
    assert capacity['evidence_label']=='Assumed' and capacity['physical_storage_verified'] is False;checks+=1
    assert result['full_plan_verification_status']=='DATED_FIXED_PLAN_FEASIBLE' and result['procurement_execution_approved'] is False;checks+=1
    for row,p in zip(result['rows'],snapshot['products']):
        slot=p['proposed_receipts'][0];remaining=row['proposed_packs']*row['constraints']['units_per_pack']
        totals=dict(fulfilled=0,expired=0)
        for day,source_day in zip(row['candidate']['daily'],p['demand_calendar']):
            expired=0
            if day['date']>=slot['expected_on'] and day['date']>=slot['expires_on']:expired=remaining;remaining=0
            take=min(source_day['units'],remaining) if slot['expected_on']<=day['date']<slot['expires_on'] else 0
            remaining-=take;totals['fulfilled']+=take;totals['expired']+=expired
            assert day['date']==source_day['date'] and day['demand_units']==source_day['units'];checks+=1
            assert day['fulfilled_units']==take and day['unmet_units']==source_day['units']-take and day['projected_expired_units']==expired;checks+=1
            assert day['ending_units']==(remaining if day['date']>=slot['expected_on'] else 0);checks+=1
        assert row['candidate']['fulfilled_units']==totals['fulfilled'] and row['candidate']['projected_expired_units']==totals['expired'];checks+=1
with (HERE/'T9.4_dated_capacity_cases.csv').open(encoding='utf-8-sig',newline='') as handle:table=list(csv.DictReader(handle))
assert len(table)==len(cases)
for row,case in zip(table,cases):
    assert row['status']==case['result']['status'] and int(row['capacity_units'])==case['capacity'] and row['evidence_label']=='Simulated' and row['procurement_execution_approved']=='False';checks+=1
receipt=dict(status='PASS_INDEPENDENT_DATED_CAPACITY_ENUMERATION',cases=len(cases),checks=checks,
             native_ui_verified=False,actual_operating_inputs_verified=False,full_wp9_complete=False)
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
