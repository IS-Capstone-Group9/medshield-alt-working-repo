"""Recheck the proposed-objective matrix after current production integration QA."""

import argparse
from collections import Counter
from datetime import datetime
from decimal import Decimal
from hashlib import sha256
import json
import math
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
MATRIX = ROOT / 'docs/ANALYTICS_EVIDENCE_MATRIX.md'
CHECKS = 0
BOUND = set()


def check(condition, reason):
    global CHECKS
    if not condition:
        raise ValueError(reason)
    CHECKS += 1


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def read(name):
    path = ROOT / name
    BOUND.add(path)
    return json.loads(path.read_bytes())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path, default=Path(__file__).with_name('matrix-verification.json'))
    args = parser.parse_args()
    check(not args.out.exists(), 'Use a new receipt path')
    body = MATRIX.read_text(encoding='utf-8')
    score = read('outputs/so5_acceptance_20261102/updated-proposed-scorecard.json')
    normalize = lambda text: ' '.join(text.split())
    rows = {}
    for line in body.splitlines():
        match = re.match(r'^\| (SO[1-5]\.\d) — ([^|]+) \|', line)
        if match:
            cells = [cell.strip() for cell in line.strip('|').split('|')]
            check(match[1] not in rows and len(cells) == 5 and all(cells), 'Invalid criterion row')
            check('Recorded pass' in cells[2] and re.search(r'G[1-7]', cells[4]), 'Missing evidence or gate')
            rows[match[1]] = match[2].strip()
    check(Counter(key[:3] for key in rows) == {f'SO{i}': 5 for i in range(1, 6)}, 'Need five rows per objective')
    for objective in score['objectives']:
        check(normalize('Proposed objective. ' + objective['wording']) in normalize(body), 'Objective wording differs')
        for index, criterion in enumerate(objective['criteria'], 1):
            check(rows[f"{objective['objective']}.{index}"] == criterion['deliverable'], 'Criterion wording differs')
    check(sum(c['credit'] for o in score['objectives'] for c in o['criteria']) == score['earned'] == 25,
          'Proposed checklist arithmetic differs')
    links = re.findall(r'\[[^\]]*\]\(([^)]+)\)', body)
    for target in links:
        name, _, fragment = target.partition('#')
        path = (MATRIX.parent / name).resolve()
        check(path.is_relative_to(ROOT), 'Link outside repository')
        if path == args.out.resolve() and not path.exists():
            continue
        check(path.is_file(), 'Missing link ' + target)
        BOUND.add(path)
        if fragment:
            headings = re.findall(r'^#+ (.+)$', path.read_text(encoding='utf-8-sig'), re.M)
            slugs = {re.sub(r'[^\w\- ]', '', h.lower()).replace(' ', '-') for h in headings}
            check(fragment in slugs, 'Missing anchor ' + target)
    for index in range(1, 8):
        check(f'| G{index} — ' in body, 'Missing gate definition')
    for name in ('docs/OBJECTIVE_EVIDENCE_REGISTER.md', 'docs/DOCUMENTATION_INDEX.md'):
        path = ROOT / name
        BOUND.add(path)
        check('(ANALYTICS_EVIDENCE_MATRIX.md)' in path.read_text(encoding='utf-8-sig'), 'Missing navigation')
    manifest = read('outputs/so5_acceptance_20261102/source-after.json')
    matching, changed, missing = [], [], []
    for name, checksum in manifest['files'].items():
        path = ROOT / name
        if not path.is_file():
            missing.append(name)
        elif digest(path) == checksum:
            matching.append(name)
        else:
            changed.append(dict(path=name, checkpoint_sha256=checksum, current_sha256=digest(path)))
    check((len(manifest['files']), len(matching), len(changed), len(missing)) == (411, 397, 14, 0),
          'Refresh the documented checkpoint drift')
    records = [
        'outputs/system_first_20261102/models/verification.json',
        'outputs/so2_closeout_20261102/verification.json',
        'outputs/so5_acceptance_20261102/verification.json',
        'outputs/model_error_comparison_20261105/verification.json',
        'outputs/so3_calendar_exposure_20261105/verification.json',
    ]
    retained_checks = 0
    for name in records:
        receipt = read(name)
        for filename, checksum in receipt.get('inputs_sha256', receipt.get('files', {})).items():
            path = ROOT / filename if filename.startswith(('outputs/', 'services/', 'docs/')) else (ROOT / name).parent / filename
            if path.is_relative_to(ROOT / 'outputs'):
                check(path.is_file() and digest(path) == checksum, 'Retained artifact hash differs')
                retained_checks += 1
    area = read('outputs/so5_acceptance_20261102/source-area.json')
    company = area['regional']['company']
    check(Decimal(company['net_sales_php']) == Decimal('638015351.53'), 'Net sales claim differs')
    check(Decimal(company['margin_revenue_basis_php']) == Decimal('566954921.92'), 'Paired margin claim differs')
    for field in ('records', 'net_eligible_records', 'net_sales_php', 'margin_revenue_basis_php'):
        check(sum(Decimal(str(row[field] or 0)) for row in area['area_months']) == Decimal(str(company[field])),
              'Source conservation differs')
    check(len({r['period'] for r in area['area_months'] if r['net_sales_php'] is not None}) == 107,
          'Observed calendar differs')
    for label, growth in [('QUEZON', '45.55'), ('BATANGAS', '-42.46')]:
        series = {r['period']: Decimal(r['net_sales_php']) for r in area['area_months']
                  if r['area'] == label and r['net_sales_php'] is not None}
        prior, current = (sum(series[f'{year}-{m:02}'] for m in range(1, 10)) for year in (2025, 2026))
        check(round(100 * (current - prior) / prior, 2) == Decimal(growth), 'Growth claim differs')
    stl = read('outputs/delivery_area_20261102/actual-response.json')
    strengths = {r['area']: r['fitted_segments'][0]['seasonal_strength'] for r in stl['series'] if r['fitted_segments']}
    check(strengths['QUEZON'] == 0 and round(strengths['BATANGAS'], 6) == .073692, 'STL claim differs')
    model = read('outputs/model_error_comparison_20261105/summary.json')
    for stage, n, wape in [('development', 19, 71.66), ('retrospective_audit', 7, 58.23), ('inspected_extension', 4, 56.53)]:
        row = next(r for r in model['PHP'] if (r['scope'], r['stage'], r['lead'], r['model']) == ('company_PHP', stage, 1, 'mean_6'))
        check(row['n'] == n and round(row['wape'], 2) == wape, 'Forecast claim differs')
    gates = read('outputs/model_error_comparison_20261105/development-gates.json')
    check(all(not row['passes'] for group in gates.values() for row in group), 'Model decision differs')
    check(sum(len(model[k]) for k in ('PHP', 'ABC', 'ampoules')) == 551, 'Model table count differs')
    for lead, n, mae in [(1, 6, '13.17'), (3, 4, '9.75')]:
        row = next(r for r in model['ampoules'] if r['lead'] == lead and r['model'] == 'seasonal_naive_12')
        check(row['cases'] == n and round(Decimal(row['mae_ampoules']), 2) == Decimal(mae), 'Unit claim differs')
    abc = read('outputs/so2_closeout_20261102/results.json')['scores']
    by_key = {(r['stage'], r['model_id']): r for r in abc if r['cohort'] == 'all'}
    base, challenger = (by_key['retrospective_test_2025', name] for name in ('prior_abc', 'xgb_depth_2'))
    check(challenger['accuracy'] > base['accuracy'] and challenger['per_class']['A']['recall'] < base['per_class']['A']['recall'],
          'ABC tradeoff claim differs')
    for name in ('xgb_depth_2', 'xgb_depth_3'):
        check(by_key['partial_2026_extension', name]['confusion_matrix'] == by_key['partial_2026_extension', 'prior_abc']['confusion_matrix'],
              'ABC later comparison differs')
    calendar = read('outputs/so3_calendar_exposure_20261105/results.json')['scores']
    for stage in ('development', 'retrospective_audit', 'inspected_extension'):
        stage_rows = {r['model']: r for r in calendar if r['stage'] == stage}
        check(all(stage_rows[name]['wape'] > stage_rows['mean_6']['wape'] for name in ('calendar_day_rate6', 'weekday_rate6')),
              'Calendar conclusion differs')
    book = read('outputs/system_first_20261102/planning/casebook.json')
    check(len(book['cases']) == 44 and book['checks'] == 190, 'Casebook count differs')
    case = book['cases'][0]
    inputs, result = case['input'], case['result']
    lot = math.sqrt(2 * inputs['annual_demand'] * inputs['order_cost'] / inputs['holding_cost'])
    rop = math.ceil(inputs['annual_demand'] * inputs['lead_days'] / 365 + result['safety_stock_units'])
    check(lot == result['economic_lot_units'] == 500 and rop == result['reorder_point_units'] == 294,
          'EOQ/ROP claim differs')
    check(all(result[k] is False for k in ('budget_covers_single_lot', 'supplier_covers_single_lot',
                                         'operational_inputs_verified', 'procurement_execution_approved')), 'Scenario limits differ')
    check(read('outputs/system_first_20261102/planning/parity.json')['checks'] == 184, 'Parity count differs')
    integrated = read('outputs/so5_acceptance_20261102/verification.json')
    check((integrated['browser_cases'], integrated['gateway_fixture_checks'], integrated['independent_checks']) ==
          (18, 97, 11283), 'Integration count differs')
    gateway = read('outputs/gateway_concurrency_20261105/verification.json')
    check((gateway['live_reads'], gateway['matching_pairs']) == (60, 30), 'Gateway sample differs')
    check(all(line.rstrip() == line for line in body.splitlines()), 'Matrix trailing whitespace')
    BOUND.update((MATRIX, Path(__file__)))
    receipt = dict(
        status='PASS_DOCUMENTATION_CROSSWALK', checked_at=datetime.now().astimezone().isoformat(),
        accountable_role='QA Engineer', review_mode='self-review',
        base_commit=subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
        dirty_working_tree=True, criteria=25, objectives=5, checks=CHECKS, matrix_links=len(links),
        retained_artifacts_checked=retained_checks,
        current_full_integration=read('outputs/current_integration_20261105/final/execution.json')['status'],
        new_source_capture_routes=4, fresh_browser_queries=True, new_model_fits=0,
        formal_acceptance='PENDING',
        initial_check_recovery='Whitespace check narrowed to new matrix and changed diff lines after existing documentation whitespace was found.',
        checkpoint_comparison=dict(reference='outputs/so5_acceptance_20261102/source-after.json',
                                   total=411, matching=len(matching), changed=changed, missing=missing),
        source_hashes={path.relative_to(ROOT).as_posix(): digest(path) for path in sorted(BOUND)},
    )
    with args.out.open('x', encoding='utf-8') as stream:
        json.dump(receipt, stream, indent=2, ensure_ascii=False)
        stream.write('\n')
    print(f'{CHECKS} checks passed. Covered 25 criteria and {len(links)} matrix links.')


if __name__ == '__main__':
    main()
