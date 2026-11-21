"""Explicit synthetic operating assumptions, using only the downloaded live template identity."""
import copy
import json
from pathlib import Path

out = Path(__file__).parent / 'native'
out.mkdir(exist_ok=True)
template = json.loads(Path(r'C:\Users\Adrian\Downloads\medshield-operating-snapshot-template (1).json').read_text(encoding='utf-8-sig'))
(out / 'downloaded-template.json').write_text(json.dumps(template, ensure_ascii=False, indent=2), encoding='utf-8')
data = copy.deepcopy(template)
data.update(input_reference='Synthetic native QA only; all units/stock/cost/demand are test assumptions', purchase_budget=100, purchase_capacity_units=6, capacity_unit_label='synthetic QA units')
for p in data['products']:
    p.update(unit_label='synthetic QA units', stock_total=0, protected_reserve=0, horizon_end=data['as_of'], demand_calendar=[dict(date=data['as_of'], units=4)], proposed_receipts=[dict(receipt_id='synthetic_candidate', units=2, expected_on=data['as_of'], expires_on='2099-01-01')], purchase_constraints=dict(units_per_pack=2, pack_cost=1, supplier_max_packs=2, maximum_projected_expired_units=0, minimum_fulfillment_pct=0, selection_max_packs=2, selection_weight=100))
for name, cap in [('cap6', 6), ('cap0', 0), ('uncapped', None), ('mixed', 6)]:
    d = copy.deepcopy(data)
    if cap is None:
        del d['purchase_capacity_units'], d['capacity_unit_label']
    else:
        d['purchase_capacity_units'] = cap
    if name == 'mixed':
        d['products'][0]['unit_label'] = 'different synthetic QA units'
    (out / f'{name}.json').write_text(json.dumps(d, ensure_ascii=False, indent=2), encoding='utf-8')
print('Prepared four synthetic native QA files; no source units or operating facts inferred.')
