"""Independently reconcile the frozen study and export its full model table."""

from collections import defaultdict
import csv
from decimal import Decimal, localcontext
from hashlib import sha256
import json
import math
from pathlib import Path
import platform
import subprocess
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
CHECKS = 0


def check(condition, message):
    global CHECKS
    if not condition:
        raise ValueError(message)
    CHECKS += 1


def read(path):
    return json.loads(path.read_bytes())


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def month(label):
    year, number = map(int, label.split('-'))
    return 12 * year + number


def close(value, expected):
    check(value is None if expected is None else math.isclose(
        float(value), float(expected), rel_tol=1e-11, abs_tol=1e-8), f'Metric mismatch: {value}, {expected}')


def errors(points):
    pairs = [(Decimal(str(row['actual'])), Decimal(str(row['prediction'])))
             for row in points if row['prediction'] is not None]
    if not pairs:
        return dict(n=0, mae=None, rmse=None, wape=None, bias=None, normalized_bias=None)
    residuals = [prediction - actual for actual, prediction in pairs]
    volume = sum(abs(actual) for actual, _ in pairs)
    absolute = sum(map(abs, residuals))
    bias = sum(residuals)
    n = len(residuals)
    return dict(n=n, mae=absolute / n, rmse=(sum(e**2 for e in residuals) / n).sqrt(),
                wape=100 * absolute / volume if volume else None, bias=bias / n,
                normalized_bias=100 * bias / volume if volume else None)


def middle(values):
    ordered = sorted(values)
    low, high = (len(ordered) - 1) // 2, len(ordered) // 2
    return (ordered[low] + ordered[high]) / 2


def verify_forecasts(cases, reports, source_series, quantity=False):
    groups = defaultdict(list)
    for row in cases:
        scope, stage, lead, model = (row[field] for field in ('scope', 'stage', 'lead', 'model'))
        origin, target = month(row['origin']), month(row['target'])
        check(target - origin == lead, 'Incorrect calendar lead')
        series = source_series[scope]
        close(row['actual'], series[target])
        if model == 'seasonal_drift':
            changes = [series[i] - series[i - 12] for i in range(origin - 5, origin + 1) if i - 12 in series]
            delta = middle(changes) * len(changes) / (len(changes) + 3) if changes else 0
            close(row['prediction'], series[target - 12] + delta)
        elif model == 'recent_level_with_seasonal_effect':
            local = sum(series[i] for i in range(origin - 5, origin + 1)) / 6
            older = []
            for old in (origin - 12, origin - 24, origin - 36):
                if old - 5 in series:
                    older.append(series[old + lead] - sum(series[i] for i in range(old - 5, old + 1)) / 6)
            shift = middle(older) * len(older) / (len(older) + 2) if older else 0
            close(row['prediction'], local + shift)
        groups[scope, stage, lead, model].append(row)
    check(len(groups) == len(reports), 'Forecast model group count differs')
    common = {}
    for report in reports:
        scope, stage, lead, model = (report[field] for field in ('scope', 'stage', 'lead', 'model'))
        points = groups[scope, stage, lead, model]
        keys = {(r['origin'], r['target']) for r in points}
        check(len(keys) == len(points), 'Duplicate forecast case')
        check(keys == common.setdefault((scope, stage, lead), keys), 'Forecast cohorts differ across models')
        mapping = dict(n='cases', mae='mae_ampoules', rmse='rmse_ampoules', wape='wape_percent',
                       bias='mean_signed_error_ampoules', normalized_bias='normalized_bias_percent')
        check(len(points) == (report['cases'] if quantity else report['expected_n']), 'Forecast support differs')
        for name, expected in errors(points).items():
            close(report[mapping[name] if quantity else name], expected)


def verify_abc(cases, reports, frozen):
    labels = 'ABC'
    all_groups, cohorts = defaultdict(list), defaultdict(list)
    for case in cases:
        key = case['stage'], case['model_id']
        all_groups[key].append(case)
        cohorts[(*key, case['cohort'])].append(case)
        check(case['actual'] == frozen[case['stage']][case['product_key'], case['target_year']], 'ABC actual changed')
    for (stage, _), rows in all_groups.items():
        check(len(rows) == len(frozen[stage]) and
              {(r['product_key'], r['target_year']) for r in rows} == set(frozen[stage]), 'ABC comparison population differs')
    for report in reports:
        key = report['stage'], report['model_id']
        rows = all_groups[key] if report['cohort'] == 'all' else cohorts[(*key, report['cohort'])]
        matrix = [[sum(r['actual'] == actual and r['predicted'] == guess for r in rows)
                   for guess in labels] for actual in labels]
        check(matrix == report['confusion_matrix'] and report['samples'] == len(rows), 'Confusion or support mismatch')
        f1_values = []
        for i, label in enumerate(labels):
            support = sum(matrix[i])
            predicted = sum(line[i] for line in matrix)
            f1 = 2 * matrix[i][i] / (support + predicted) if support + predicted else None
            detail = report['per_class'][label]
            close(detail['f1'], f1)
            close(detail['recall'], matrix[i][i] / support if support else None)
            close(detail['precision'], matrix[i][i] / predicted if predicted else None)
            if f1 is not None:
                f1_values.append(f1)
        close(report['macro_f1'], sum(f1_values) / len(f1_values) if f1_values else None)
        close(report['accuracy'], sum(matrix[i][i] for i in range(3)) / len(rows) if rows else None)


def table(summary):
    for row in summary['PHP']:
        yield dict(family=row['scope'], stage=row['stage'], lead_months=row['lead'], model=row['model'],
                   cohort='all', expected=row['expected_n'], scored=row['n'], evidence=row['evidence'],
                   mae=row['mae'], rmse=row['rmse'], wape_percent=row['wape'], signed_bias=row['bias'],
                   normalized_bias_percent=row['normalized_bias'], unit='PHP',
                   unavailable_reason=' | '.join(row['missing_reasons']))
    for row in summary['ampoules']:
        yield dict(family=row['scope'], stage=row['stage'], lead_months=row['lead'], model=row['model'],
                   cohort='all', expected=row['cases'], scored=row['cases'], evidence=row['evidence'],
                   mae=row['mae_ampoules'], rmse=row['rmse_ampoules'], wape_percent=row['wape_percent'],
                   signed_bias=row['mean_signed_error_ampoules'],
                   normalized_bias_percent=row['normalized_bias_percent'], unit='ampoules')
    for row in summary['ABC']:
        name, a = row['model_id'], row['per_class']['A']
        yield dict(family='exact_label_ABC', stage=row['stage'], model=name, cohort=row['cohort'],
                   expected=row['samples'], scored=row['samples'], unit='labels',
                   evidence='new' if name.startswith('three_year_') else 'retained',
                   accuracy=row['accuracy'], macro_f1=row['macro_f1'], a_recall=a['recall'],
                   a_detected=row['confusion_matrix'][0][0], a_support=a['support'])


def main():
    registration = read(HERE / 'registration.json')
    specification = registration['specification']
    inputs = {key: ROOT / path for key, path in specification['source_paths'].items()}
    check(all(digest(path) == specification['source_hashes'][key] for key, path in inputs.items()), 'Input hash mismatch')
    check(all(digest(ROOT / path) == expected for path, expected in specification['code_hashes'].items()), 'Code hash mismatch')
    cases, summary, gates = (read(HERE / name) for name in ('cases.json', 'summary.json', 'development-gates.json'))
    for name, field in [('registration', 'registration_sha256'), ('cases', 'cases_sha256'), ('development-gates', 'gates_sha256')]:
        check(digest(HERE / (name + '.json')) == summary[field], 'Output hash mismatch')
    check(registration['registered_at'] <= read(HERE / 'started.json')['started_at'] <= summary['completed_at'],
          'Execution chronology differs')
    start = read(inputs['company_reference'])['protocol']['training_start']
    company = {month(r['month']): Decimal(str(r['net_sales_php'])) for r in read(inputs['company_source'])['monthly']
               if r['month'] >= start and r['net_sales_php'] is not None}
    calabarzon = {month(r['period']): Decimal(r['net_sales_php']) for r in read(inputs['regional_source'])['months']
                  if r['region'] == 'CALABARZON' and r['period'] >= start and r['net_sales_php'] is not None}
    unit = {month(r['month']): Decimal(r['net_recorded_ampoules']) for r in read(inputs['unit_source'])['research_window']}
    frozen = defaultdict(dict)
    for row in read(inputs['abc_protocol'])['records']:
        if row['eligible_for_three_class_evaluation']:
            frozen[row['stage']][row['product_key'], row['target_year']] = row['target_abc']
    with localcontext() as context:
        context.prec = 50
        verify_forecasts(cases['PHP'], summary['PHP'], dict(company_PHP=company, CALABARZON_PHP=calabarzon))
        verify_forecasts(cases['ampoules'], summary['ampoules'], dict(BUPIRIGHT_HOSPITAL_ampoules=unit), quantity=True)
    verify_abc(cases['ABC'], summary['ABC'], frozen)
    for gate in gates['PHP']:
        rows = {r['model']: r for r in summary['PHP'] if r['stage'] == 'development' and
                r['scope'] == gate['scope'] and r['lead'] == gate['lead']}
        new, base = rows[gate['candidate']], rows[gate['comparator']]
        check(gate['passes'] == (base['mae'] > 0 and new['mae'] <= .95 * base['mae'] and
                                 abs(new['normalized_bias']) <= 5), 'PHP gate mismatch')
    for gate in gates['ABC']:
        rows = {r['model_id']: r for r in summary['ABC'] if r['stage'] == 'development_validation' and r['cohort'] == 'all'}
        new, base = rows[gate['candidate']], rows[gate['comparator']]
        check(gate['passes'] == (new['macro_f1'] - base['macro_f1'] >= .02 and
                                 new['per_class']['A']['recall'] >= base['per_class']['A']['recall']), 'ABC gate mismatch')
    rows = list(table(summary))
    fields = list(dict.fromkeys(field for row in rows for field in row))
    with (HERE / 'model-metrics.csv').open('x', encoding='utf-8', newline='') as stream:
        writer = csv.DictWriter(stream, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)
    command = ['python', '-B', '-X', 'utf8', '-m', 'unittest', 'services.tests.test_compare_model_errors',
               'services.tests.test_unit_accuracy_evidence', 'services.tests.test_abc_accuracy_evidence',
               'services.tests.test_report_forecast_metrics', '-v']
    result = subprocess.run([sys.executable, *command[1:]], cwd=ROOT, capture_output=True)
    with (HERE / 'tests.log').open('xb') as stream:
        stream.write(result.stdout + result.stderr)
    check(result.returncode == 0, 'Focused tests did not pass')
    with (HERE / 'verification.json').open('x', encoding='utf-8') as stream:
        json.dump(dict(status='PASS_RETAINED_RETROSPECTIVE_COMPARISON', checks=CHECKS, metric_rows=len(rows),
                       case_counts={family: len(points) for family, points in cases.items()},
                       base_commit=subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
                       python=platform.python_version(), test_command=command, verifier_sha256=digest(Path(__file__)),
                       files={name: digest(HERE / name) for name in ('summary.json', 'cases.json', 'registration.json',
                              'started.json', 'development-gates.json', 'model-metrics.csv', 'tests.log')},
                       prospective_accuracy='NOT_MEASURED'), stream, indent=2)
        stream.write('\n')
    print(f'{CHECKS} independent checks passed across {len(rows)} metric rows.')


if __name__ == '__main__':
    main()
