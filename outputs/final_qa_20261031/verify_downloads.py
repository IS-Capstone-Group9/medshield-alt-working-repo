"""Independent stdlib arithmetic/identity checks over actual browser downloads."""
from pathlib import Path
from decimal import Decimal
from itertools import product
import csv
import json
import math

root = Path(__file__).parent
native = root / 'native'
checks = 0


def check(condition, message):
    global checks
    assert condition, message
    checks += 1


incomplete = json.loads((native / 'incomplete-draft.json').read_text())
check(incomplete['request']['items'][0]['demand'] == '', 'blank demand survives save')
check(incomplete['request']['items'][0]['stock'] == '0', 'explicit zero survives save')
check(incomplete['request']['budget'] == '0', 'zero budget survives save')
complete = json.loads((native / 'complete-valid-import.json').read_text())
saved = json.loads((native / 'complete-valid-draft.json').read_text())
check(complete['request'] == saved['request'], 'actual complete download matches imported request exactly')
check(saved['classification'] == 'unverified_scenario_assumptions', 'no operating approval')
check(saved['request']['acknowledged'] is False, 'save never carries acknowledgment')
check(saved['request']['items'][0]['outbreak_score'] == '', 'blank zero-weight score is not zero')

for filename, cap, method in [('weighted-cap6.csv', 6, 'weighted'), ('post-repair-weighted-cap6.csv', 6, 'weighted'), ('weighted-zero-cap.csv', 0, 'weighted'), ('legacy-balanced.csv', None, 'balanced')]:
    with (native / filename).open(encoding='utf-8-sig', newline='') as handle:
        rows = list(csv.DictReader(handle))
    request = saved['request']
    check(len(rows) == len(request['items']) == 5, filename + ': exact shortlist size')
    check(len({row['product'] for row in rows}) == 5, filename + ': unique product rows')
    total_units, total_spend, fulfillment = 0, Decimal(0), Decimal(0)
    for row, item in zip(rows, request['items']):
        for field, column in [('demand','demand'), ('stock','stock'), ('reserve','reserve'), ('pack','units_per_pack'), ('pack_cost','cost_per_pack_pesos'), ('max_packs','supplier_max_packs')]:
            check(Decimal(row[column]) == Decimal(item[field]), filename + ': input ' + field)
        check(row['product'] == item['product'], filename + ': selected label')
        check(row['checksum'] == request['checksum'], filename + ': exact source checksum')
        check(row['sector'] == request['scope']['sector'] and row['territory'] == request['scope']['territory'], filename + ': exact scope')
        check(Decimal(row['budget_pesos']) == 100 and int(row['horizon_months']) == 1, filename + ': budget/horizon')
        packs = int(row['buy_packs']); units = int(row['buy_units']); spend = Decimal(row['spend_pesos'])
        check(0 <= packs <= 2 and units == packs * 2, filename + ': whole packs/supplier cap')
        check(spend == packs, filename + ': entered cost arithmetic')
        check(int(row['fulfilled']) == min(4, units), filename + ': fulfillment arithmetic')
        check(int(row['unmet']) == max(0, 4-units), filename + ': unmet arithmetic')
        check(row['capacity_constraint_status'] == ('not_applied' if cap is None else 'applied'), filename + ': capacity classification')
        if cap is not None:
            check(int(row['shared_purchase_capacity_units']) == cap, filename + ': exact cap')
            check(row['capacity_unit_label'] == 'synthetic QA units', filename + ': entered units')
            check(row['physical_storage_verified'] == 'false', filename + ': no verified storage claim')
        total_units += units; total_spend += spend; fulfillment += Decimal(row['fulfilled']) / 4
    if cap is not None:
        # All products have identical explicitly entered priority, demand, cost and packs.
        # Exhaustive independent enumeration is 3^5=243 possibilities, not imported solver code.
        feasible = [quantities for quantities in product(range(3), repeat=5) if sum(quantities)*2 <= cap]
        best_units = max(sum(q)*2 for q in feasible)
        check(total_units == best_units == cap, filename + ': independent objective optimum')
        check(total_spend == Decimal(best_units)/2, filename + ': spend')
        for row in rows:
            check(int(row['capacity_used_units']) == total_units and int(row['capacity_remaining_units']) == cap-total_units, filename + ': capacity totals')
    else:
        check(total_units == 20 and total_spend == 10 and fulfillment/5 == 1, filename + ': unbounded balanced hand solution')

check((native/'weighted-cap6.csv').read_bytes() == (native/'post-repair-weighted-cap6.csv').read_bytes(), 'exact pre/post repair CSV equality')
rejections = json.loads((native/'rejections.json').read_text())
check(len(rejections) == 4 and all(row['unchanged'] for row in rejections), 'all actual rejection attempts were atomic')
for filename in ['complete-reload-state.json', 'legacy-reload-state.json', 'scope-change-state.json', 'source-recheck-state.json']:
    state = json.loads((native/filename).read_text())
    check(state['ack'] is False and state['disabled'] is True, filename + ': acknowledgment/export reset')
legacy = json.loads((native/'legacy-reload-state.json').read_text())
controls = {row['id']: row['value'] for row in legacy['controls']}
check(controls['planAllocationMethod'] == 'balanced', 'legacy defaults to balanced')
check(all(controls[key] == '' for key in ['planPurchaseCapacity','planCapacityUnit','planRevenueWeight','planGrowthWeight','planOutbreakWeight']), 'legacy clears new global fields')
check(all(row['value'] == '' for row in legacy['inputs'] if row['field'] in ['unit_label','revenue_score','growth_score','outbreak_score','policy_input_reference']), 'legacy clears new product fields')
help_proof = json.loads((native/'help-proof.json').read_text())
check(all(help_proof[key] for key in ['shiftTabContained','escapeClosed','focusReturned']), 'native corrected help focus')
scroll = json.loads((native/'phone-scroll.json').read_text())
check(scroll['focused'] and scroll['scrollLeft'] > 0 and scroll['scrollWidth'] > scroll['clientWidth'], 'native phone keyboard scroll')
sweep = json.loads((native/'navigation-sweep-final.json').read_text())
expected_pages = dict(zip(['Overview','Sales Diagnostics','Product Prioritization','Area Prioritization','Forecast Modeling','Prescriptive Planning','Data Source','View Sales Data','Weather API Validation'], ['overview','revenue','products','territory','forecast','inventory','data','sales-data','weather-validation']))
check(len(sweep) == 27 and all(row['active'] == 'page-' + expected_pages[row['page']] for row in sweep), 'nine actual expected pages at each of three measured viewports')
check(all(row['documentScrollWidth'] <= row['clientWidth'] for row in sweep), 'no measured document overflow')
envelope = json.loads((root.parent/'wp4_regional_php_ui_20261031/response.json').read_text())
with (native/'regional-php-post-repair.csv').open(encoding='utf-8-sig',newline='') as handle:
    regional = list(csv.DictReader(handle))
check(len(regional) == 4, 'unaffected regional panel actual download rows')
for row in regional:
    point = next(p for p in envelope['regions'][0]['points'] if p['origin_period'] == row['origin_month'] and p['target_period'] == row['target_month'] and p['model_id'] == row['model'] and str(p['lead_months']) == row['lead_months'] and p['stage'] == row['stage'])
    for column,key in [('actual_php','actual'),('prediction_php','prediction')]:
        check(math.isclose(float(row[column]),point[key],rel_tol=1e-10,abs_tol=1e-7), 'regional actual/prediction equality')
    for key in ['dataset_id','fact_table','fact_version','policy_version','receipt_sha256','mapping_sha256','current_monthly_sha256','artifact_sha256','registration_sha256','storage_id']:
        check(row[key] == str(envelope['source'][key]), 'regional source identity ' + key)
    for key in ['publication_approved','activation_allowed','operational_approval','financial_release_approved']:
        check(row[key] == 'false', 'regional publication gate ' + key)
print(json.dumps({'status':'PASS_INDEPENDENT_ACTUAL_DOWNLOADS', 'checks':checks, 'actual_csvs':5, 'rows':24, 'enumerated_domains_per_weighted_case':243, 'arithmetic':'exact Decimal/integer for planning; regional 1e-7 absolute/1e-10 relative; no imported application arithmetic', 'limitations':'navigation sweep includes loading states; screenshots have capture geometry artifacts; not real-role/hosted/human acceptance'}, indent=2))
