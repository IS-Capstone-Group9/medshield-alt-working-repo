"""Check the four-layer explanation against retained cases and unchanged runtime source."""
from datetime import datetime
from decimal import Decimal
from hashlib import sha256
import csv
import json
import math
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
CHECKS = 0
BOUND = set()


def check(value, reason):
    global CHECKS
    if not value:
        raise AssertionError(reason)
    CHECKS += 1


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def read(name):
    path = ROOT / name
    BOUND.add(path)
    return json.loads(path.read_bytes())


def main():
    target = OUT / 'verification.json'
    check(not target.exists(), 'Retain this receipt and use a fresh folder for a later review')
    plan = read('outputs/analytics_layer_explanation_20261105/plan.json')
    guide_path = ROOT / 'docs/MODEL_EXPLAINER.md'
    guide = guide_path.read_text(encoding='utf-8')
    for name in plan['allowed_documents']:
        path = ROOT / name
        BOUND.add(path)
        check(digest(path) != plan['documents_before_sha256'][name], 'Expected documentation update: ' + name)
        check(all(line.rstrip() == line for line in path.read_text(encoding='utf-8').splitlines()), 'Trailing whitespace: ' + name)
    link_count = 0
    for name in ['docs/MODEL_EXPLAINER.md', 'docs/ANALYTICS_TAB_OUTPUTS.md']:
        document = ROOT / name
        for link in re.findall(r'\[[^\]]*\]\(([^)]+)\)', document.read_text(encoding='utf-8')):
            file, _, anchor = link.partition('#')
            path = (document.parent / file).resolve()
            check(path.is_relative_to(ROOT) and path.is_file(), 'Broken local link: ' + link)
            BOUND.add(path)
            if anchor:
                headings = re.findall(r'^#+ (.+)$', path.read_text(encoding='utf-8-sig'), re.M)
                slugs = {re.sub(r'[^\w\- ]', '', heading.lower()).replace(' ', '-') for heading in headings}
                check(anchor in slugs, 'Broken anchor: ' + link)
            link_count += 1
    for layer in ['Descriptive', 'Diagnostic', 'Predictive', 'Prescriptive']:
        check(f'## {layer} layer' in guide and f'| {layer} |' in guide, 'Layer missing: ' + layer)
    for objective in range(1, 6):
        check('SO' + str(objective) in guide, 'Objective mapping missing')
    for phrase in ['Actual client understanding remains deferred', 'Main manuscript revision remains deferred',
                   '19/7/4 cases per lead', 'No model was promoted', 'same eligible records',
                   'missing', 'Source certification, future accuracy, business outcomes']:
        check(phrase in guide, 'Missing scope/interpretation boundary: ' + phrase)
    index = (ROOT / 'docs/DOCUMENTATION_INDEX.md').read_text(encoding='utf-8')
    check('(MODEL_EXPLAINER.md)' in index and '(ANALYTICS_EVIDENCE_MATRIX.md)' in index, 'Canonical navigation missing')
    matrix = (ROOT / 'docs/ANALYTICS_EVIDENCE_MATRIX.md').read_text(encoding='utf-8')
    check(len(re.findall(r'^\| SO[1-5]\.\d — ', matrix, re.M)) == 25, 'Proposed crosswalk changed')
    summary = read('outputs/model_error_comparison_20261105/summary.json')
    cases = read('outputs/model_error_comparison_20261105/cases.json')
    retained = read('outputs/model_error_comparison_20261105/verification.json')
    for name, checksum in retained['files'].items():
        path = ROOT / 'outputs/model_error_comparison_20261105' / name
        check(digest(path) == checksum, 'Registered model artifact changed: ' + name)
        BOUND.add(path)
    check(sum(len(summary[k]) for k in ['PHP', 'ABC', 'ampoules']) == 551, 'Score count differs')
    with (ROOT / 'outputs/model_error_comparison_20261105/model-metrics.csv').open(encoding='utf-8-sig', newline='') as stream:
        check(len(list(csv.DictReader(stream))) == 551, 'Full model CSV count differs')
    references = []
    for scope, label, models in [('company_PHP', 'Company PHP', ['mean_6', 'mean_3', 'mean_6']),
                                  ('CALABARZON_PHP', 'CALABARZON PHP', ['mean_6', 'mean_6', 'mean_3'])]:
        for lead, model in zip([1, 3, 6], models):
            values = []
            for stage, count in [('development', 19), ('retrospective_audit', 7), ('inspected_extension', 4)]:
                points = [p for p in cases['PHP'] if (p['scope'], p['stage'], p['lead'], p['model']) == (scope, stage, lead, model)]
                check(len(points) == count and all(p['prediction'] is not None for p in points), 'Reference cohort differs')
                numerator = sum(abs(Decimal(str(p['prediction'])) - Decimal(str(p['actual']))) for p in points)
                denominator = sum(abs(Decimal(str(p['actual']))) for p in points)
                wape = 100 * numerator / denominator
                saved = next(r for r in summary['PHP'] if (r['scope'], r['stage'], r['lead'], r['model']) == (scope, stage, lead, model))
                check(abs(float(wape) - saved['wape']) < 1e-7, 'Independent WAPE differs')
                values.append(f'{wape:.2f}%')
            line = next(row for row in guide.splitlines() if row.startswith(f'| {label}, {lead} month'))
            check(' / '.join(values) in line, 'Model table differs: ' + line)
            references.append(dict(scope=scope, lead=lead, model=model, wape=values, case_counts=[19, 7, 4]))
    gates = read('outputs/model_error_comparison_20261105/development-gates.json')
    decisions = [row for group in gates.values() for row in group]
    check(len(decisions) == 14 and all(not row['passes'] for row in decisions), 'Development decision differs')
    predictions = read('outputs/so2_closeout_20261102/predictions.json')
    abc_result = read('outputs/so2_closeout_20261102/results.json')['scores']
    abc_receipt = read('outputs/so2_closeout_20261102/verification.json')
    for name in ['predictions.json', 'results.json']:
        path = ROOT / 'outputs/so2_closeout_20261102' / name
        check(digest(path) == abc_receipt['files'][path.relative_to(ROOT).as_posix()], 'ABC artifact changed')
    for stage, count, values in [('retrospective_test_2025', 140, [(85, 8, 19), (89, 6, 19)]),
                                 ('partial_2026_extension', 210, [(142, 4, 25), (142, 4, 25)])]:
        matrices = []
        for model, (correct, detected, support) in zip(['prior_abc', 'xgb_depth_2'], values):
            rows = [p for p in predictions if p['stage'] == stage and p['model_id'] == model]
            check(len(rows) == count and sum(p['actual'] == p['predicted'] for p in rows) == correct, 'ABC accuracy differs')
            check(sum(p['actual'] == 'A' for p in rows) == support and
                  sum(p['actual'] == p['predicted'] == 'A' for p in rows) == detected, 'ABC A recall differs')
            matrix_values = [[sum(p['actual'] == a and p['predicted'] == b for p in rows) for b in 'ABC'] for a in 'ABC']
            saved = next(r for r in abc_result if (r['stage'], r['model_id'], r['cohort']) == (stage, model, 'all'))
            check(saved['confusion_matrix'] == matrix_values, 'ABC confusion matrix differs')
            matrices.append(matrix_values)
        if stage == 'partial_2026_extension':
            check(matrices[0] == matrices[1], 'Later comparator tie differs')
    for claim in ['67.62%', '4/25 = 16.00%', '21 actual A labels', '60.71% → 63.57%', '8/19 → 6/19']:
        check(claim in guide, 'Missing ABC interpretation: ' + claim)
    for lead, count, expected in [(1, 6, '13.17'), (3, 4, '9.75')]:
        rows = [p for p in cases['ampoules'] if p['model'] == 'seasonal_naive_12' and p['lead'] == lead]
        check(len(rows) == count, 'Pilot cohort differs')
        mae = sum(abs(Decimal(p['prediction']) - Decimal(p['actual'])) for p in rows) / count
        check(f'{mae:.2f}' == expected and f'MAE {expected} ampoules' in guide, 'Pilot MAE differs')
    calendar = read('outputs/so3_calendar_exposure_20261105/results.json')
    for stage in ['development', 'retrospective_audit', 'inspected_extension']:
        scores = {r['model']: r for r in calendar['scores'] if r['stage'] == stage}
        check(all(scores[name]['wape'] > scores['mean_6']['wape'] for name in ['calendar_day_rate6', 'weekday_rate6']),
              'Calendar conclusion differs')
    area = read('outputs/current_integration_20261105/final/source-area.json')
    check(Decimal(area['regional']['company']['net_sales_php']) == Decimal('638015351.53'), 'Recorded sales total differs')
    check(Decimal(area['regional']['company']['margin_revenue_basis_php']) == Decimal('566954921.92'), 'Paired basis differs')
    for label, expected in [('QUEZON', '45.55'), ('BATANGAS', '-42.46')]:
        months = {r['period']: Decimal(r['net_sales_php']) for r in area['area_months'] if r['area'] == label and r['net_sales_php'] is not None}
        prior, current = (sum(months[f'{year}-{m:02}'] for m in range(1, 10)) for year in [2025, 2026])
        check(f'{100*(current-prior)/prior:.2f}' == expected, 'Matched area growth differs')
    stl = read('outputs/delivery_area_20261102/actual-response.json')
    strengths = {r['area']: r['fitted_segments'][0]['seasonal_strength'] for r in stl['series'] if r['fitted_segments']}
    check(strengths['QUEZON'] == 0 and round(strengths['BATANGAS'], 6) == .073692, 'Seasonal strength differs')
    book = read('outputs/system_first_20261102/planning/casebook.json')
    case = book['cases'][0]
    inputs, result = case['input'], case['result']
    check(len(book['cases']) == 44 and math.sqrt(2*inputs['annual_demand']*inputs['order_cost']/inputs['holding_cost']) == 500,
          'Synthetic EOQ example differs')
    check(math.ceil(inputs['annual_demand']*inputs['lead_days']/365 + result['safety_stock_units']) == 294,
          'Synthetic ROP example differs')
    check(not result['budget_covers_single_lot'] and not result['supplier_covers_single_lot'] and
          result['eoq_lot_exceeds_gross_shelf_capacity'] and not result['procurement_execution_approved'], 'Scenario limits differ')
    application = read(plan['application_reference'])
    for name, checksum in application.items():
        check(digest(ROOT / name) == checksum, 'Runtime/test/configuration drift: ' + name)
    inherited = read('outputs/current_integration_20261105/verification.json')
    check((inherited['browser_cases'], inherited['authenticated_live_cases'], inherited['isolated_or_pure_cases'],
           inherited['gateway_tests'], inherited['independent_checks']) == (40, 20, 20, 146, 11283), 'Inherited QA scope differs')
    BOUND.add(Path(__file__))
    receipt = dict(status='PASS_DOCUMENTATION_AND_RETAINED_EVIDENCE', checked_at=datetime.now().astimezone().isoformat(),
        primary_role='Technical Writer', review_mode='self-review', checks=CHECKS, local_links_checked=link_count,
        layers=4, proposed_objectives=5, score_rows=551, application_files_unchanged=len(application),
        current_browser_execution=False, new_source_queries=0, new_model_fits=0, accuracy_improvement_demonstrated=False,
        client_acceptance='DEFERRED', manuscript_revision='DEFERRED', references=references,
        changed_paths=plan['allowed_documents'], prior_qa='Inherited 5 November execution; current application snapshot matches',
        source_hashes={p.relative_to(ROOT).as_posix(): digest(p) for p in sorted(BOUND)})
    with target.open('x', encoding='utf-8') as stream:
        json.dump(receipt, stream, indent=2)
        stream.write('\n')
    print(json.dumps({k: receipt[k] for k in ['status', 'checks', 'local_links_checked', 'layers', 'application_files_unchanged']}))


if __name__ == '__main__':
    main()
