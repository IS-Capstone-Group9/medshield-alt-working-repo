"""Independently verify historical benchmark arithmetic with Decimal and Fraction."""
from collections import Counter, defaultdict
from datetime import datetime
from decimal import Decimal
from fractions import Fraction
from hashlib import sha256
import csv
import importlib.util
import json
import math
from pathlib import Path
import re

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
CHECKS = 0
BOUND = set()


def check(value, message):
    global CHECKS
    if not value:
        raise AssertionError(message)
    CHECKS += 1


def read(path):
    BOUND.add(path)
    return json.loads(path.read_bytes())


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def close(value, expected):
    check(value is None if expected is None else value is not None and math.isclose(
        float(value), float(expected), abs_tol=1e-7, rel_tol=1e-11), f'Value differs: {value}, {expected}')


def numeric(points):
    points = [p for p in points if p['prediction'] is not None]
    if not points:
        return dict(n=0, mae=None, rmse=None, bias=None, wape_percent=None, normalized_bias_percent=None)
    errors = [Decimal(str(p['prediction']))-Decimal(str(p['actual'])) for p in points]
    n = len(points)
    total = sum(abs(Decimal(str(p['actual']))) for p in points)
    absolute = sum(map(abs, errors))
    return dict(n=n, mae=absolute/n, rmse=(sum(e**2 for e in errors)/n).sqrt(), bias=sum(errors)/n,
        wape_percent=100*absolute/total if total else None, normalized_bias_percent=100*sum(errors)/total if total else None)


def categorical(points):
    counts = Counter((p['actual'], p['predicted']) for p in points)
    matrix = [[counts[a, p] for p in 'ABC'] for a in 'ABC']
    f1, recalls = [], []
    for label in 'ABC':
        support = sum(counts[label, p] for p in 'ABC')
        predicted = sum(counts[a, label] for a in 'ABC')
        if support+predicted:
            f1.append(Fraction(2*counts[label, label], support+predicted))
        if support:
            recalls.append(Fraction(counts[label, label], support))
    a_support = sum(counts['A', p] for p in 'ABC')
    return dict(n=len(points), accuracy=Fraction(sum(counts[a, a] for a in 'ABC'), len(points)) if points else None,
        macro_f1=sum(f1)/len(f1) if f1 else None, balanced_accuracy=sum(recalls)/len(recalls) if recalls else None,
        A_recall=Fraction(counts['A', 'A'], a_support) if a_support else None, A_support=a_support,
        A_detected=counts['A', 'A'], A_missed=a_support-counts['A', 'A'], confusion_matrix=matrix)


def row_key(row):
    return tuple(row[k] for k in ['family', 'scope', 'stage', 'lead', 'model', 'cohort'])


def main():
    target = OUT / 'verification.json'
    check(not target.exists(), 'Retain the original receipt and use a new complete evidence folder')
    plan = read(OUT / 'plan.json')
    result = read(OUT / 'decision-summary.json')
    rows = read(OUT / 'benchmark.json')
    source = ROOT / 'outputs/model_error_comparison_20261105'
    cases = read(source / 'cases.json')
    saved = read(source / 'summary.json')
    registration = read(source / 'registration.json')['specification']
    company = read(ROOT / registration['source_paths']['company_reference'])
    region = read(ROOT / registration['source_paths']['regional_reference'])
    regional_selection = next(r for r in region['regions'] if r['region'] == 'CALABARZON')
    expected_selections = {'company_PHP': {str(s['lead_months']):s['model_id'] for s in company['selections']},
                           'CALABARZON_PHP': {str(s['lead_months']):s['model_id'] for s in regional_selection['selections']}}
    check(result['original_frozen_selections'] == expected_selections, 'Original research selection changed')
    check(result['inherited_candidate_decisions'] == read(source/'development-gates.json'), 'Inherited candidate guards changed')
    for name, checksum in result['input_hashes'].items():
        check(digest(ROOT / name) == checksum, 'Changed source artifact: ' + name)
        BOUND.add(ROOT / name)
    check(len(rows) == 551 and Counter(r['family'] for r in rows) == {'PHP': 432, 'ABC': 105, 'ampoules': 14}, 'Family coverage differs')
    check(len({row_key(r) for r in rows}) == len(rows), 'Duplicate score row')
    numeric_cases, abc_cases = defaultdict(list), defaultdict(list)
    actuals = {}
    for family in ['PHP', 'ampoules']:
        seen = set()
        for p in cases[family]:
            check(math.isfinite(float(p['actual'])) and (p['prediction'] is None or math.isfinite(float(p['prediction']))), 'Nonfinite case')
            index = lambda label: 12*int(label[:4])+int(label[5:])
            check(index(p['target'])-index(p['origin']) == p['lead'], 'Wrong calendar lead')
            case_id = p['scope'], p['stage'], p['lead'], p['model'], p['origin'], p['target']
            check(case_id not in seen, 'Duplicate numeric case')
            seen.add(case_id)
            actual_key = family, p['scope'], p['stage'], p['lead'], p['origin'], p['target']
            actual = Decimal(str(p['actual']))
            check(actuals.setdefault(actual_key, actual) == actual, 'Actual differs across models')
            numeric_cases[family, p['scope'], p['stage'], p['lead'], p['model'], 'all'].append(p)
    abc_actuals = {}
    seen = set()
    for p in cases['ABC']:
        key = p['stage'], p['model_id'], p['product_key'], p['target_year']
        check(key not in seen, 'Duplicate classifier case')
        seen.add(key)
        check(p['actual'] in 'ABC' and p['predicted'] in 'ABC', 'Invalid class')
        actual_key = p['stage'], p['product_key'], p['target_year']
        check(abc_actuals.setdefault(actual_key, p['actual']) == p['actual'], 'ABC actual differs across models')
        for cohort in ['all', p['cohort']]:
            abc_cases['ABC', 'exact_recorded_financial_labels', p['stage'], None, p['model_id'], cohort].append(p)
    full_keys = {}
    reference_rows = {}
    for row in rows:
        key = row_key(row)
        points = abc_cases[key] if row['family'] == 'ABC' else numeric_cases[key]
        keys = {(p['product_key'], p['target_year']) if row['family'] == 'ABC' else (p['origin'], p['target']) for p in points}
        group = key[:4]+key[5:]
        check(keys == full_keys.setdefault(group, keys), 'Case set differs across models')
        expected = categorical(points) if row['family'] == 'ABC' else numeric(points)
        for name, value in expected.items():
            if name == 'confusion_matrix':
                check(row[name] == value, 'Confusion matrix differs')
            else:
                close(row[name], value)
        complete = row['n'] == len(points) and bool(points)
        check(row['complete'] == complete, 'Coverage classification differs')
        check(not row['current_deployment_selection_changed'], 'Selection changed')
        if row['family'] == 'PHP':
            original = next(s for s in saved['PHP'] if (s['scope'], s['stage'], s['lead'], s['model']) == key[1:5])
            for name, original_name in [('n','n'), ('mae','mae'), ('rmse','rmse'), ('bias','bias'), ('wape_percent','wape'), ('normalized_bias_percent','normalized_bias')]:
                close(row[name], original[original_name])
            check(row['expected'] == original['expected_n'] and row['missing_reasons'] == original['missing_reasons'], 'Unavailable evidence differs')
        elif row['family'] == 'ABC':
            original = next(s for s in saved['ABC'] if (s['stage'], s['model_id'], s['cohort']) == (row['stage'], row['model'], row['cohort']))
            for name in ['accuracy', 'macro_f1', 'balanced_accuracy']:
                close(row[name], original[name])
            close(row['A_recall'], original['per_class']['A']['recall'])
        else:
            original = next(s for s in saved['ampoules'] if (s['lead'], s['model']) == (row['lead'], row['model']))
            for name, original_name in [('n','cases'), ('mae','mae_ampoules'), ('rmse','rmse_ampoules'), ('bias','mean_signed_error_ampoules'), ('wape_percent','wape_percent'), ('normalized_bias_percent','normalized_bias_percent')]:
                close(row[name], original[original_name])
        reference_rows[key] = expected
    check(sum(r['complete'] for r in rows) == result['complete_rows'] == 375, 'Complete row count differs')
    check(sum(not r['complete'] for r in rows) == result['unavailable_or_empty_rows'] == 176, 'Unavailable row count differs')
    lookup = {row_key(r): r for r in rows}
    for row in rows:
        key = row_key(row)
        group = [r for r in rows if row_key(r)[:4]+row_key(r)[5:] == key[:4]+key[5:]]
        field = 'macro_f1' if row['family'] == 'ABC' else 'mae'
        if not row['complete'] or row[field] is None:
            check(row['descriptive_rank'] is None, 'Unavailable row ranked')
        else:
            value = Decimal(str(row[field])) * (-1 if field == 'macro_f1' else 1)
            better = [r for r in group if r['complete'] and r[field] is not None and
                      Decimal(str(r[field])) * (-1 if field == 'macro_f1' else 1) < value-Decimal('0.0000001')]
            check(row['descriptive_rank'] == 1+len(better), 'Descriptive rank differs')
        if row['complete'] or row['family'] == 'ABC':
            base_key = key[:4]+(row['fixed_comparator'], key[5])
            base_row = lookup[base_key]
            source_cases = abc_cases if row['family'] == 'ABC' else numeric_cases
            identity = (lambda p: (p['product_key'], p['target_year'])) if row['family'] == 'ABC' else (lambda p: (p['origin'], p['target']))
            current = {identity(p): p for p in source_cases[key]}
            baseline = {identity(p): p for p in source_cases[base_key]}
            check(current.keys() == baseline.keys(), 'Paired keys differ')
            outcomes = Counter()
            for k, point in current.items():
                other = baseline[k]
                if row['family'] == 'ABC':
                    difference = Decimal(int(point['predicted'] != point['actual'])-int(other['predicted'] != other['actual']))
                else:
                    error = lambda p: abs(Decimal(str(p['prediction']))-Decimal(str(p['actual'])))
                    difference = error(point)-error(other)
                outcomes['ties' if abs(difference) <= Decimal('.000001') else 'wins' if difference < 0 else 'losses'] += 1
            for name in ['wins', 'losses', 'ties']:
                check(row['paired_'+name] == outcomes[name], 'Paired outcome differs')
            if row['family'] != 'ABC':
                gain = 100*(base_row['mae']-row['mae'])/base_row['mae'] if base_row['mae'] else None
                close(row['mae_gain_percent_vs_comparator'], gain)
            else:
                for name in ['accuracy', 'macro_f1', 'A_recall']:
                    close(row[name+'_delta_vs_comparator'], row[name]-base_row[name] if row[name] is not None and base_row[name] is not None else None)
    for gate in result['inherited_candidate_decisions']['PHP']:
        key = ('PHP', gate['scope'], 'development', gate['lead'])
        candidate, base = (lookup[key+(model,'all')] for model in [gate['candidate'], gate['comparator']])
        passes = base['mae'] > 0 and candidate['mae'] <= .95*base['mae'] and abs(candidate['normalized_bias_percent']) <= 5
        check(gate['passes'] == passes == False, 'PHP gate changed')
    for gate in result['inherited_candidate_decisions']['ABC']:
        key = ('ABC','exact_recorded_financial_labels','development_validation',None)
        candidate, base = (lookup[key+(model,'all')] for model in [gate['candidate'], gate['comparator']])
        passes = candidate['macro_f1']-base['macro_f1'] >= .02 and candidate['A_recall'] >= base['A_recall']
        check(gate['passes'] == passes == False, 'ABC gate changed')
    for ref in result['fixed_references']:
        scope, lead = ref['scope'], ref['lead']
        allowed = ['last_value','mean_3','mean_6','seasonal_naive',ref['frozen_original_choice']]
        expected = min(set(allowed), key=lambda name: (lookup['PHP',scope,'development',lead,name,'all']['mae'],name))
        check(ref['comparator'] == expected, 'Comparator was reselected from later outcomes')
        for stage in ['development','retrospective_audit','inspected_extension']:
            row = lookup['PHP',scope,stage,lead,expected,'all']
            for name in ['n','mae','rmse','wape_percent','normalized_bias_percent']:
                close(ref[stage+'_'+name], row[name])
            close(ref[stage+'_frozen_original_wape_percent'], lookup['PHP',scope,stage,lead,ref['frozen_original_choice'],'all']['wape_percent'])
    with (OUT / 'error-cases.csv').open(encoding='utf-8', newline='') as stream:
        errors = list(csv.DictReader(stream))
    check(len(errors) == 180, 'Reference error ledger count differs')
    for r in errors:
        points = numeric_cases['PHP',r['scope'],r['stage'],int(r['lead']),r['model'],'all']
        p = next(p for p in points if (p['origin'],p['target']) == (r['origin'],r['target']))
        for name in ['actual','prediction']:
            close(r[name], p[name])
        expected = Decimal(str(p['prediction']))-Decimal(str(p['actual']))
        close(r['signed_error'], expected)
        close(r['absolute_error'], abs(expected))
    for row in result['concentration']:
        values = [r for r in errors if r['scope'] == row['scope'] and int(r['lead']) == row['lead']
                  and (r['stage'] == row['window'] or row['window'] == 'all_inspected_windows_diagnostic_only')]
        ordered = sorted(values, key=lambda r: (-Decimal(r['absolute_error']),r['target'],r['origin']))
        total = sum(Decimal(r['absolute_error']) for r in values)
        close(row['total_absolute_error'], total)
        close(row['top5_error_share_percent'], 100*sum(Decimal(r['absolute_error']) for r in ordered[:5])/total if total else None)
        check(row['cases'] == len(values) and row['top5_target_months'] == [r['target'] for r in ordered[:5]], 'Concentration population differs')
        check(row['underforecast_cases'] == sum(Decimal(r['signed_error']) < Decimal('-.000001') for r in values), 'Underforecast count differs')
    with (OUT / 'benchmark.csv').open(encoding='utf-8', newline='') as stream:
        csv_rows = list(csv.DictReader(stream))
    check(len(csv_rows) == len(rows), 'Model CSV row count differs')
    for actual, expected in zip(csv_rows, rows):
        for name, value in expected.items():
            text = '' if value is None else json.dumps(value, sort_keys=True) if isinstance(value,(dict,list)) else str(value)
            check(actual[name] == text, 'Model CSV value differs')
    for name, expected_rows in [('reference-summary.csv',result['fixed_references']), ('error-concentration.csv',result['concentration']),
                                ('abc-misses.csv',[{k:r[k] for k in ['stage','model','cohort','n','accuracy','macro_f1','A_support','A_detected','A_missed','A_recall']}
                                                   for r in rows if r['family'] == 'ABC'])]:
        with (OUT/name).open(encoding='utf-8',newline='') as stream:
            actual_rows = list(csv.DictReader(stream))
        check(len(actual_rows) == len(expected_rows), 'Aggregate CSV row count differs')
        for actual, expected in zip(actual_rows,expected_rows):
            for key,value in expected.items():
                text = '' if value is None else json.dumps(value,sort_keys=True) if isinstance(value,(dict,list)) else str(value)
                check(actual[key] == text, 'Aggregate CSV field differs')
    # Hand-solvable probes protect the new producer's denominator and eligibility behavior.
    spec = importlib.util.spec_from_file_location('historical_review', OUT / 'review.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    for points in [[], [{'actual':1,'prediction':None}], [{'actual':0,'prediction':10},{'actual':0,'prediction':-10}],
                   [{'actual':-10,'prediction':0},{'actual':10,'prediction':0}], [{'actual':-2,'prediction':-2},{'actual':2,'prediction':2}]]:
        for name, expected in numeric(points).items():
            close(module.numeric(points)[name], expected)
    for points in [[], [{'actual':'B','predicted':'C'}], [{'actual':'A','predicted':'A'},{'actual':'A','predicted':'C'}]]:
        expected = categorical(points)
        actual = module.categorical(points)
        for name in ['n','accuracy','macro_f1','A_support','A_detected','A_missed','A_recall']:
            close(actual[name], expected[name])
    application = read(ROOT / plan['application_reference'])
    for name, checksum in application.items():
        check(digest(ROOT / name) == checksum, 'Application/test/configuration changed: '+name)
    links = 0
    for document in [OUT/'README.md', ROOT/'docs/MODEL_EXPLAINER.md']:
        BOUND.add(document)
        text = document.read_text(encoding='utf-8')
        for link in re.findall(r'\[[^\]]*\]\(([^)]+)\)',text):
            name, _, fragment = link.partition('#')
            path = (document.parent/name).resolve()
            if path == target and not path.exists():
                continue
            check(path.is_relative_to(ROOT) and path.is_file(), 'Broken link: '+link)
            if fragment:
                slugs = {re.sub(r'[^\w\- ]','',h.lower()).replace(' ','-') for h in re.findall(r'^#+ (.+)$',path.read_text(encoding='utf-8-sig'),re.M)}
                check(fragment in slugs, 'Broken anchor: '+link)
            links += 1
        check(all(line.rstrip() == line for line in text.splitlines()), 'Trailing whitespace')
    BOUND.update(p for p in OUT.iterdir() if p.is_file())
    BOUND.add(ROOT/'docs/CURRENT_STATE.md')
    check(result['model_fits'] == result['new_predictions'] == 0 and not result['publication_approved'] and not result['operational_approval'], 'Claim boundary changed')
    receipt = dict(status='PASS_INDEPENDENT_HISTORICAL_BENCHMARK', checked_at=datetime.now().astimezone().isoformat(),
        primary_role='Data Analyst', review_mode='self-review', checks=CHECKS, score_rows=551, complete_nonempty_rows=375,
        unavailable_or_empty_rows=176, error_ledger_cases=180, hand_solvable_numeric_probes=5, hand_solvable_class_probes=3,
        application_files_unchanged=len(application), local_links_checked=links, new_model_fits=0, new_predictions=0,
        evidence='Previously inspected historical outcomes; descriptive rankings; original selections and gates retained',
        accuracy_improvement_claimed=False, operational_approval=False, source_identity=result['source_identity'],
        input_and_output_hashes={p.relative_to(ROOT).as_posix():digest(p) for p in sorted(BOUND)})
    with target.open('x',encoding='utf-8') as stream:
        json.dump(receipt,stream,indent=2)
        stream.write('\n')
    print(json.dumps({k:receipt[k] for k in ['status','checks','score_rows','complete_nonempty_rows','application_files_unchanged']}))


if __name__ == '__main__':
    main()
