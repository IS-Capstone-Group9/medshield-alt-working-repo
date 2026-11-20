"""Verify the bounded four-layer progress/closeout and affected panel evidence."""
from datetime import datetime
from decimal import Decimal
from hashlib import sha256
import json
import math
from pathlib import Path
import re

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
CHECKS = 0
BOUND = set()


def check(value, reason):
    global CHECKS
    if not value:
        raise AssertionError(reason)
    CHECKS += 1


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def read(path):
    BOUND.add(path)
    return json.loads(path.read_bytes())


def main():
    target = OUT/'verification.json'
    check(not target.exists(), 'Retain this receipt; use a new folder for another review')
    progress = read(OUT/'progress-audit.json')
    check(progress['status'] == 'PASS_READ_ONLY_PROGRESS_RECHECK' and progress['runtime_test_configuration_files_matched'] == 426,
          'Initial progress evidence incomplete')
    reference = read(ROOT/'outputs/current_integration_20261105/final/source-after.json')
    allowed = {'frontend/services/api/tournament-research.ts','frontend/e2e/model-understanding.spec.ts'}
    changed = {name for name,h in reference.items() if digest(ROOT/name) != h}
    check(changed == allowed, 'Unexpected changed application/test/configuration files')
    for name,h in reference.items():
        if name not in allowed:
            check(digest(ROOT/name) == h, 'Unrelated source drift: '+name)
    added = ROOT/'frontend/e2e/tournament-opening.spec.ts'
    check(added.is_file(), 'New regression missing')
    for name,h in progress['source_hashes'].items():
        if name not in allowed:
            check(digest(ROOT/name) == h, 'Prior source evidence drift: '+name)
    execution = read(OUT/'execution.json')
    check(len(execution['commands']) == 4 and all(c['exit_code'] == 0 for c in execution['commands']), 'Final commands failed')
    for command in execution['commands']:
        p = OUT/command['log']
        check(p.is_file(), 'Log missing')
        BOUND.add(p)
    browser = (OUT/'verified-browser.log').read_text(encoding='utf-8')
    check('6 passed (' in browser and len(re.findall(r'^  ok \d+ ',browser,re.M)) == 6, 'Six focused cases incomplete')
    check('Expected: "development"' in (OUT/'before-browser.log').read_text(encoding='utf-8') and
          'Received: "inspected_extension"' in (OUT/'before-browser.log').read_text(encoding='utf-8'), 'Negative default probe missing')
    check('1 failed' in (OUT/'mobile-before-browser.log').read_text(encoding='utf-8'), 'Initial mobile failure missing')
    compiled = read(OUT/'final-contracts.log')
    check(compiled['status'] == 'PASS_COMPILED_TOURNAMENT_HANDLERS' and
          (compiled['views'],compiled['exported_points']) == (198,1980), 'Compiled panel coverage differs')
    visual = read(OUT/'visual-review.json')
    check(visual['status'] == 'PASS_REVIEWED_CAPTURES' and len(visual['captures']) == 2, 'Final visual self-review missing')
    for item in visual['captures']:
        BOUND.add(ROOT/item['path'])
    snapshots = list((OUT/'verified-browser').rglob('window-parity.json'))
    check(len(snapshots) == 2, 'Two viewport receipts missing')
    for p in snapshots:
        receipt = read(p)
        check(receipt['width'] in [1440,390] and receipt['live_source_read'] is False, 'Replay scope differs')
        check([r['cases'] for r in receipt['observations']] == [19,7,4], 'Window support differs')
        check([round(r['wape'],2) for r in receipt['observations']] == [71.66,58.23,56.53], 'Window values differ')
    capture_root = ROOT/'outputs/current_integration_20261105/final'
    area = read(capture_root/'source-area.json')
    stl = read(capture_root/'source-stl.json')
    forecast = read(capture_root/'source-tournament.json')
    company = area['regional']['company']
    for field in ['records','net_eligible_records','margin_eligible_records']:
        check(sum(r[field] for r in area['area_months']) == company[field], 'Descriptive record conservation differs')
    for field in ['net_sales_php','gross_profit_php','margin_revenue_basis_php']:
        check(sum(Decimal(r[field]) for r in area['area_months'] if r[field] is not None) == Decimal(company[field]),
              'Descriptive amount conservation differs')
    check(Decimal(company['net_sales_php']) == Decimal('638015351.53'), 'Recorded sales example differs')
    observed = {r['period'] for r in area['area_months'] if r['net_sales_php'] is not None}
    check(len(observed) == 107 and min(observed) == '2017-01' and max(observed) == '2026-09', 'Descriptive coverage differs')
    diagnostic = {}
    for label in ['QUEZON','BATANGAS']:
        months = {r['period']:Decimal(r['net_sales_php']) for r in area['area_months'] if r['area'] == label and r['net_sales_php'] is not None}
        base,now = (sum(months[f'{year}-{month:02}'] for month in range(1,10)) for year in [2025,2026])
        diagnostic[label] = round(100*(now-base)/base,2)
    check(diagnostic == {'QUEZON':Decimal('45.55'),'BATANGAS':Decimal('-42.46')}, 'Diagnostic matched-period example differs')
    components = 0
    for series in stl['series']:
        for p in series['components']:
            reconstructed = sum(Decimal(str(p[k])) for k in ['trend_php','seasonal_php','residual_php'])
            check(abs(Decimal(p['observed_net_sales_php'])-reconstructed) < Decimal('.000001'), 'STL reconstruction differs')
            components += 1
    check(components == 195 and stl['forecast_approved'] is False, 'Diagnostic fit scope differs')
    g = next(g for g in forecast['groups'] if (g['stage'],g['lead_months'],g['model_id']) == ('development',1,'mean_6'))
    points = [p for p in forecast['points'] if (p['stage'],p['lead_months'],p['model_id']) == ('development',1,'mean_6')]
    errors = [Decimal(str(p['prediction']))-Decimal(str(p['actual'])) for p in points]
    wape = 100*sum(map(abs,errors))/sum(abs(Decimal(str(p['actual']))) for p in points)
    check(len(points) == g['n'] == 19 and round(wape,2) == Decimal('71.66'), 'Predictive opening example differs')
    check(not forecast['publication_approved'] and not forecast['activation_allowed'], 'Forecast activation changed')
    history = read(ROOT/'outputs/historical_model_benchmark_20261105/verification.json')
    document_drift = []
    for name,h in history['input_and_output_hashes'].items():
        if digest(ROOT/name) != h:
            check(name.startswith('docs/'), 'Historical study input/output drift: '+name)
            document_drift.append(name)
    check(history['score_rows'] == 551 and history['new_model_fits'] == 0, 'Historical benchmark identity differs')
    book = read(ROOT/'outputs/system_first_20261102/planning/casebook.json')
    case = book['cases'][0]
    i,r = case['input'],case['result']
    check(len(book['cases']) == 44 and math.sqrt(2*i['annual_demand']*i['order_cost']/i['holding_cost']) == r['economic_lot_units'] == 500,
          'Scenario EOQ example differs')
    check(math.ceil(i['annual_demand']*i['lead_days']/365+r['safety_stock_units']) == r['reorder_point_units'] == 294,
          'Scenario ROP example differs')
    check(not r['budget_covers_single_lot'] and not r['supplier_covers_single_lot'] and r['eoq_lot_exceeds_gross_shelf_capacity']
          and not r['operational_inputs_verified'] and not r['procurement_execution_approved'], 'Scenario infeasibility/approval differs')
    planning_files = list((capture_root/'core-browser').rglob('planning-parity.json'))
    check(len(planning_files) == 1, 'Named prior planning receipt missing')
    planning = read(planning_files[0])
    check(planning['synthetic_assumptions'] and planning['spend'] == 100 and planning['purchased_units'] == 20
          and planning['api_chart_csv'] and planning['input_change_clears_result'] and planning['no_procurement_execution'],
          'Prior live planning example differs')
    links = 0
    for document in [ROOT/'docs/ANALYTICAL_COMPLETION_STEPS.md',OUT/'README.md']:
        BOUND.add(document)
        text = document.read_text(encoding='utf-8')
        if document.name == 'ANALYTICAL_COMPLETION_STEPS.md':
            text = text.split('## Latest system handoff — 25 October 2026',1)[0]
        for link in re.findall(r'\[[^\]]*\]\(([^)]+)\)',text):
            if re.match(r'https?://',link):
                continue
            name,_,anchor = link.partition('#')
            p = (document.parent/name).resolve()
            if p == target and not p.exists():
                continue
            check(p.is_relative_to(ROOT) and p.is_file(), 'Missing local link: '+link)
            if anchor:
                slugs = {re.sub(r'[^\w\- ]','',h.lower()).replace(' ','-') for h in re.findall(r'^#+ (.+)$',p.read_text(encoding='utf-8-sig'),re.M)}
                check(anchor in slugs, 'Missing local anchor: '+link)
            links += 1
    plan = (ROOT/'docs/ANALYTICAL_COMPLETION_STEPS.md').read_text(encoding='utf-8')
    check(all(f'| FL{i} |' in plan for i in range(5)), 'Plan acceptance rows missing')
    BOUND.update(ROOT/name for name in allowed)
    BOUND.add(added)
    BOUND.update([ROOT/'docs/CURRENT_STATE.md',ROOT/'docs/DOCUMENTATION_INDEX.md',Path(__file__)])
    BOUND.update(p for p in OUT.glob('*.log') if p.is_file())
    snapshot = dict(reference)
    snapshot.update({name:digest(ROOT/name) for name in allowed})
    snapshot[added.relative_to(ROOT).as_posix()] = digest(added)
    with (OUT/'source-after.json').open('x',encoding='utf-8') as stream:
        json.dump(snapshot,stream,indent=2)
        stream.write('\n')
    BOUND.add(OUT/'source-after.json')
    receipt = dict(status='PASS_SCOPED_FOUR_LAYER_CLOSEOUT', checked_at=datetime.now().astimezone().isoformat(),
        primary_role='Orchestrator',review_mode='self-review',checks=CHECKS,local_links_checked=links,
        link_scope='New current plan section and closeout README; older dated sections unchanged',
        fresh_browser_cases=6,captured_response_browser_cases=3,pure_explanation_cases=3,compiled_panel_views=198,
        compiled_exported_points=1980,application_test_configuration_files=len(snapshot),
        changed_application_files=sorted(allowed),added_regression=added.relative_to(ROOT).as_posix(),
        four_layer_examples={'descriptive':'Source totals/paired basis and 107 observed months',
            'diagnostic':'Matched Quezon/Batangas growth and 195 reconstructed STL components',
            'predictive':'19-case mean6 development WAPE, source identity and unchanged original approvals',
            'prescriptive':'44 retained cases, independent EOQ/ROP/infeasibility and inherited native scenario parity'},
        inherited_live_qa='Earlier source-matched production snapshot; not a new complete production pass',
        historical_document_drift=document_drift,new_cloud_queries=0,new_model_fits=0,accuracy_improvement_claimed=False,
        full_production_build='NOT_RUN',full_live_recheck='NOT_RERUN',client_acceptance='DEFERRED',operational_approval=False,
        next_gate_owner='QA/release owner: new source-matched production build and affected live verification before release',
        evidence_sha256={p.relative_to(ROOT).as_posix():digest(p) for p in sorted(BOUND)})
    with target.open('x',encoding='utf-8') as stream:
        json.dump(receipt,stream,indent=2)
        stream.write('\n')
    print(json.dumps({k:receipt[k] for k in ['status','checks','fresh_browser_cases','compiled_panel_views','application_test_configuration_files']}))


if __name__ == '__main__':
    main()
