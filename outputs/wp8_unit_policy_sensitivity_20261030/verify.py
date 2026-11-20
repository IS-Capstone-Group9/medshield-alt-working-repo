"""Independent EOQ cost minimization and safety-stock arithmetic over all rows."""
import csv,json,math
from pathlib import Path
HERE=Path(__file__).resolve().parent
result=json.loads((HERE/'execution/results.json').read_bytes())
checks=0
for row in result['rows']:
    d,s,h,c=row['annual_demand'],row['order_cost'],row['holding_fraction'],row['acquisition_cost']
    eoq=math.sqrt(2*d*s/(h*c))
    candidates={max(1,math.floor(eoq/row['pack_size'])),max(1,math.ceil(eoq/row['pack_size']))}
    def cost(packs):
        quantity=packs*row['pack_size'];return d/quantity*s+quantity*h*c/2
    chosen=min(candidates,key=lambda n:(cost(n),n))
    assert row['order_packs']==chosen;checks+=1
    assert abs(row['annual_ordering_cycle_holding_cost']-cost(chosen))<1e-8;checks+=1
    safety=math.ceil(row['service_z']*math.sqrt(row['lead_days']*row['daily_demand_sd']**2+(d/365)**2*row['lead_sd_days']**2))
    assert row['safety_stock_units']==safety and row['reorder_point_units']==math.ceil(d/365*row['lead_days'])+safety;checks+=1
    assert row['eoq_lot_exceeds_gross_shelf_capacity']==(chosen*row['pack_size']>d/365*max(0,row['shelf_life_days']-row['lead_days']));checks+=1
    assert row['operational_approval'] is False and row['evidence_label']=='Assumed';checks+=1
with (HERE/'execution/T8.1_eoq_rop_scenarios.csv').open(encoding='utf-8-sig',newline='') as handle:rows=list(csv.DictReader(handle))
assert len(rows)==len(result['rows'])==2500
for a,b in zip(rows,result['rows']):assert int(a['order_units'])==b['order_units'];checks+=1
receipt=dict(status='PASS_INDEPENDENT_UNIT_EOQ_SENSITIVITY',checks=checks,scenarios=2500,operational_approval=False)
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
