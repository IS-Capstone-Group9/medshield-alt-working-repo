"""Independent exact enumeration over captured compiled-handler/gateway cases."""
import hashlib
import itertools
import json
from datetime import datetime, timezone, timedelta
from fractions import Fraction as F
from pathlib import Path

packet = Path(__file__).resolve().parent
root = packet.parent.parent
checks = 0

def check(condition):
    global checks
    assert condition
    checks += 1

report = json.loads((packet / 'reviewed/results.json').read_text())
for name, digest in report['code_sha256'].items():
    check(hashlib.sha256((root / name).read_bytes()).hexdigest() == digest)

def simulate(p, packs, start):
    lots = [dict(units=b['units'], arrival=start, expiry=b['expires_on']) for b in p['batches'] if b['disposition'] == 'released' and b['expires_on'] > start]
    lots += [dict(units=r['units'], arrival=r['expected_on'], expiry=r['expires_on']) for r in p['receipts']]
    if packs:
        r = p['proposed_receipts'][0]
        lots.append(dict(units=packs * p['purchase_constraints']['units_per_pack'], arrival=r['expected_on'], expiry=r['expires_on']))
    fulfilled = expired = 0
    for day in sorted(p['demand_calendar'], key=lambda d: d['date']):
        for lot in lots:
            if lot['arrival'] <= day['date'] and lot['expiry'] <= day['date']:
                expired += lot['units']
                lot['units'] = 0
        eligible = sorted([l for l in lots if l['arrival'] <= day['date'] < l['expiry']], key=lambda l: l['expiry'])
        serve = min(day['units'], max(0, sum(l['units'] for l in eligible) - p['protected_reserve']))
        fulfilled += serve
        for lot in eligible:
            take = min(serve, lot['units'])
            lot['units'] -= take
            serve -= take
    return fulfilled, expired

for case in json.loads((packet / 'reviewed/captures.json').read_text()):
    d, record = case['snapshot'], case['record']
    check(record['entered_snapshot'] == d)
    cap = d.get('purchase_capacity_units')
    fixed, selected = record['server_dated_plan_review'], record['server_dated_purchase_selection']
    if fixed:
        used = sum(r['units'] for p in d['products'] for r in p['proposed_receipts'])
        if cap is not None:
            c = fixed['purchase_capacity']
            check(c['used_units'] == used and c['remaining_units'] == cap - used)
            check(c['evidence_label'] == 'Assumed' and c['physical_storage_verified'] is False)
            if used > cap:
                check(fixed['status'] == 'DATED_FIXED_PLAN_INFEASIBLE')
                check('Shared dated purchase capacity exceeded' in fixed['conflicts'])
    if not selected:
        continue
    feasible = []
    for vector in itertools.product(*(range(p['purchase_constraints']['selection_max_packs'] + 1) for p in d['products'])):
        units = sum(n * p['purchase_constraints']['units_per_pack'] for n, p in zip(vector, d['products']))
        cost = sum(n * F(str(p['purchase_constraints']['pack_cost'])) for n, p in zip(vector, d['products']))
        if cap is not None and units > cap or cost > F(str(d['purchase_budget'])):
            continue
        score = F(0)
        valid = True
        for n, p in zip(vector, d['products']):
            c = p['purchase_constraints']
            fulfilled, expired = simulate(p, n, d['as_of'])
            demand = sum(day['units'] for day in p['demand_calendar'])
            valid &= expired <= c['maximum_projected_expired_units'] and fulfilled * 100 >= demand * F(str(c['minimum_fulfillment_pct']))
            if demand:
                score += F(fulfilled * c['selection_weight'], demand)
        if valid:
            feasible.append((score, -cost, vector))
    check(bool(feasible) == (selected['status'] == 'DATED_SELECTION_RESULT'))
    if not feasible:
        continue
    vector = tuple(next(r['proposed_packs'] for r in selected['rows'] if r['product'] == p['product']) for p in d['products'])
    chosen = next(v for v in feasible if v[2] == vector)
    check(chosen[:2] == max(feasible)[:2])
    check(F(selected['spend_php']) == -chosen[1])
    weight = sum(p['purchase_constraints']['selection_weight'] for p in d['products'])
    check(abs(float(chosen[0] * 100 / weight) - selected['weighted_fulfillment_pct']) < 1e-9)
    if cap is not None:
        used = sum(n * p['purchase_constraints']['units_per_pack'] for n, p in zip(vector, d['products']))
        check(selected['purchase_capacity']['used_units'] == used)
        check(selected['purchase_capacity']['remaining_units'] == cap - used)
        check(selected['purchase_capacity_constraint'] == record['purchase_capacity_constraint'])
print(json.dumps(dict(status='PASS_INDEPENDENT_DATED_UI_CAPACITY_ENUMERATION', checks=checks, compiled_cases=report['cases'], checked_at=datetime.now(timezone(timedelta(hours=8))).isoformat(), real_operating_inputs=False)))
