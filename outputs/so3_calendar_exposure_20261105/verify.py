"""Independent day enumeration and Decimal reconciliation of the saved study."""

from collections import defaultdict
from datetime import date, timedelta
from decimal import Decimal, localcontext
from hashlib import sha256
import json
from math import isclose
from pathlib import Path
import subprocess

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


def calendar_month(label):
    return date.fromisoformat(label + '-01')


def count(start, weekdays):
    day = start
    result = 0
    while day.month == start.month:
        result += not weekdays or day.isoweekday() <= 5
        day += timedelta(days=1)
    return result


def close(observed, expected):
    check(isclose(float(observed), float(expected), abs_tol=1e-8, rel_tol=1e-11),
          'Numeric reconciliation failed')


def main():
    registration = read(HERE / 'registration.json')
    run = read(HERE / 'started.json')
    result = read(HERE / 'results.json')
    gates = read(HERE / 'development.json')
    for name, checksum in registration['specification']['hashes'].items():
        check(digest(ROOT / name) == checksum, 'Source or code hash differs')
    check(registration['registered_at'] <= run['started_at'] <= result['finished_at'], 'Invalid study chronology')
    check(digest(HERE / 'registration.json') == run['registration_sha256'] == result['registration_sha256'],
          'Registration receipt differs')
    check(count(date(2024, 2, 1), False) == 29 and count(date(2024, 2, 1), True) == 21,
          'Leap-month weekday arithmetic')
    source = read(ROOT / 'outputs/wp4_forecast_tournament_20261030/source.json')
    raw = read(ROOT / 'outputs/wp4_new_tournament_20261030/results.json')
    values = {calendar_month(r['month']): Decimal(str(r['net_sales_php'])) for r in source['monthly']
              if r['net_sales_php'] is not None}
    months = sorted(values)
    expected = {(r['stage'], r['model_id'], r['origin_period']): r for r in raw['predictions']
                if r['lead_months'] == 1 and r['model_id'] in registration['specification']['baselines']}
    groups = defaultdict(list)
    with localcontext() as context:
        context.prec = 40
        for point in result['points']:
            origin, target = (calendar_month(point[k]) for k in ('origin', 'target'))
            model = point['model']
            index = months.index(origin)
            check(months[index + 1] == target, 'Incorrect one-month target')
            close(point['actual'], values[target])
            if model in registration['specification']['candidates']:
                preceding = months[index - 5:index + 1]
                weekdays = model == 'weekday_rate6'
                estimate = sum(values[m] for m in preceding) * count(target, weekdays)
                estimate /= sum(count(m, weekdays) for m in preceding)
            else:
                old = expected.pop((point['stage'], model, point['origin']))
                estimate = old['prediction']
            close(point['prediction'], estimate)
            groups[point['stage'], model].append((point['origin'], values[target], Decimal(str(estimate))))
        check(not expected, 'Missing retained forecast cases')
        for summary in result['scores']:
            points = groups[summary['stage'], summary['model']]
            origins = raw['protocol'][summary['stage'] + '_origins']
            check([p[0] for p in points] == origins and len(origins) == summary['n'], 'Case support differs')
            error = [forecast - actual for _, actual, forecast in points]
            signed, absolute = sum(error), sum(map(abs, error))
            count_cases, denominator = len(error), sum(abs(actual) for _, actual, _ in points)
            for key, value in dict(mae=absolute / count_cases, rmse=(sum(e**2 for e in error) / count_cases).sqrt(),
                                   bias=signed / count_cases, wape=100 * absolute / denominator,
                                   normalized_bias=100 * signed / denominator).items():
                close(summary[key], value)
    check(len(groups) == 18 and len(result['points']) == 180, 'Wrong study dimensions')
    development = {r['model']: r for r in result['scores'] if r['stage'] == 'development'}
    base = min(registration['specification']['baselines'], key=lambda model: development[model]['mae'])
    check(gates['comparator'] == base, 'Wrong development comparator')
    for model, passed in gates['passed'].items():
        gain = 1 - development[model]['mae'] / development[base]['mae']
        check(passed == (gain >= .05 and abs(development[model]['normalized_bias']) <= 5),
              'Wrong development decision')
    files = ['registration.json', 'started.json', 'development.json', 'results.json', 'verify.py']
    with (HERE / 'verification.json').open('x', encoding='utf-8') as stream:
        json.dump(dict(status='PASS_RETAINED_RECONCILIATION', checks=CHECKS, points=180, score_groups=18,
                       base_commit=subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
                       files={name: digest(HERE / name) for name in files},
                       prospective_accuracy='NOT_MEASURED'), stream, indent=2)
        stream.write('\n')
    print(f'{CHECKS} checks passed.')


if __name__ == '__main__':
    main()
