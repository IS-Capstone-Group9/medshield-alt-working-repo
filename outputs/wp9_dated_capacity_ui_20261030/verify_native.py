"""Check actual downloaded JSON/CSV against explicit synthetic operating inputs."""
import csv
import itertools
import json
from fractions import Fraction
from pathlib import Path

native = Path(__file__).parent / 'native'
checks = 0
def check(ok):
    global checks
    assert ok
    checks += 1

for name, cap in [('cap6', 6), ('cap0', 0), ('uncapped', None)]:
    entered = json.loads((native / f'{name}.json').read_text(encoding='utf-8-sig'))
    record = json.loads((native / f'{name}-review.json').read_text(encoding='utf-8-sig'))
    check(record['entered_snapshot'] == entered)
    check(record['checksum'] == entered['checksum'])
    selected = record['server_dated_purchase_selection']
    check(selected['status'] == 'DATED_SELECTION_RESULT')
    check(selected['proof_status'] == 'optimal')
    check(selected['full_plan_verification_status'] == 'DATED_FIXED_PLAN_FEASIBLE')
    used = 0
    spend = Fraction(0)
    for row, p in zip(selected['rows'], entered['products']):
        check(row['product'] == p['product'])
        units = row['proposed_packs'] * p['purchase_constraints']['units_per_pack']
        check(row['candidate']['fulfilled_units'] == units)
        used += units
        spend += row['proposed_packs'] * Fraction(str(p['purchase_constraints']['pack_cost']))
    options = [v for v in itertools.product(range(3), repeat=5) if cap is None or sum(v) * 2 <= cap]
    optimum = max(sum(v) * 2 for v in options)
    check(used == optimum)
    check(Fraction(selected['spend_php']) == spend)
    check(selected['weighted_fulfillment_pct'] == used * 5)
    check(selected['procurement_execution_approved'] is False)
    check(selected['source_inputs_verified'] is False)
    check(selected['expiry_outcome_measured'] is False)
    if cap is not None:
        check(selected['purchase_capacity']['units'] == cap)
        check(selected['purchase_capacity']['used_units'] == used)
        check(selected['purchase_capacity']['remaining_units'] == cap - used)
        check(selected['selected_snapshot']['purchase_capacity_units'] == cap)
    else:
        check(selected['purchase_capacity'] is None)
        check(selected['purchase_capacity_constraint'] is None)
    if name == 'cap6':
        fixed = record['server_dated_plan_review']
        check(fixed['status'] == 'DATED_FIXED_PLAN_INFEASIBLE')
        check(fixed['purchase_capacity']['used_units'] == 10)
        check(fixed['purchase_capacity']['remaining_units'] == -4)

draft = json.loads((native / 'ordinary-draft6.json').read_text(encoding='utf-8-sig'))
check(str(draft['request']['purchase_capacity_units']) == '6')
check(draft['request']['acknowledged'] is False)
check(all(p['unit_label'] == 'synthetic QA units' for p in draft['request']['items']))
for cap in [0, 6]:
    with (native / f'ordinary-cap{cap}.csv').open(encoding='utf-8-sig', newline='') as stream:
        rows = list(csv.DictReader(stream))
    check(len(rows) == 5)
    check(sum(int(r['buy_units']) for r in rows) == cap)
    check(sum(Fraction(r['spend_pesos']) for r in rows) == Fraction(cap, 2))
    for r in rows:
        check(r['capacity_constraint_status'] == 'applied')
        check(r['shared_purchase_capacity_units'] == str(cap))
        check(r['capacity_used_units'] == str(cap) and r['capacity_remaining_units'] == '0')
        check(r['capacity_unit_label'] == 'synthetic QA units')
        check(r['capacity_evidence_label'] == 'Assumed' and r['physical_storage_verified'] == 'false')
        check(r['operational_inputs_verified'] == r['procurement_execution_approved'] == r['expiry_outcome_measured'] == 'false')
with (native / 'decision-board.csv').open(encoding='utf-8-sig', newline='') as stream:
    board = list(csv.reader(stream))
dom = json.loads((native / 'decision-board-dom.json').read_text())
retained = json.loads((native.parent.parent / 'wp14_decision_board_20261030/response.json').read_text())
check(len(board) == 19)
check(board[0] == retained['columns'])
check(board[1:] == retained['records'])
check(board[1:] == dom[1:])
check(sum(r[2] == 'unavailable' for r in board[1:]) == 17)
check(all(r[-1] == 'OFFICIAL_LIVE_BULLETIN_UNAVAILABLE' for r in board[1:]))
print(json.dumps(dict(status='PASS_NATIVE_DOWNLOADED_CAPACITY_AND_BOARD_RECORDS', checks=checks, dated_reviews=3, ordinary_csvs=2, decision_board_rows=18, real_operating_inputs=False, client_acceptance=False)))
