"""Independent Decimal/source/metric and augmented least-squares reconciliation."""
from collections import defaultdict
import csv
from decimal import Decimal as D
import hashlib
import json
import math
from pathlib import Path
import random

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
checks = 0


def check(condition, label):
    global checks
    checks += 1
    if not condition:
        raise AssertionError(f'{checks}: {label}')


def close(actual, expected, label, tolerance=D('.01')):
    check(abs(D(str(actual)) - D(str(expected))) <= tolerance, label)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def average(values):
    return sum(values, D(0)) / len(values)


def normalized_features(values):
    scale = average([abs(v) for v in values[-6:]])
    return [values[-1] / scale, average(values[-3:]) / scale, average(values[-12:]) / scale], scale


def independent_prediction(values, config, trace):
    kind = config['kind']
    if kind == 'reference':
        return average(values[-6:])
    if kind == 'weighted':
        return sum((D(i + 1) * v for i, v in enumerate(values[-6:])), D(0)) / 21
    if kind == 'ses':
        alpha, level = D(str(config['alpha'])), values[0]
        for v in values[1:]:
            level += alpha * (v - level)
        return level
    if kind == 'bias':
        completed = [values[j] - average(values[j - 6:j]) for j in range(6, len(values))][-config['residual_window']:]
        raw = average(completed)
        cap = average([abs(v) for v in values[-12:]]) / 4
        applied = max(-cap, min(cap, raw))
        close(trace['raw_correction'], raw, 'bias raw')
        close(trace['cap'], cap, 'bias cap')
        close(trace['applied_correction'], applied, 'bias applied')
        return average(values[-6:]) + applied
    indices = list(range(max(12, len(values) - 36), len(values)))
    check([r['index'] for r in trace['training']] == indices, 'Ridge training indices and cutoff')
    inputs, targets = [], []
    for j, stored in zip(indices, trace['training']):
        features, scale = normalized_features(values[:j])
        target = values[j] / scale
        close(stored['scale'], scale, 'Ridge row scale')
        close(stored['target'], target, 'Ridge normalized target', D('.000000001'))
        for a, b in zip(stored['features'], features):
            close(a, b, 'Ridge row feature', D('.000000001'))
        inputs.append([float(v) for v in features])
        targets.append(float(target))
    matrix = np.asarray(inputs)
    output = np.asarray(targets)
    center = np.average(matrix, axis=0)
    spread = np.sqrt(np.average((matrix - center) ** 2, axis=0))
    spread[spread == 0] = 1
    z = (matrix - center) / spread
    intercept = float(np.average(output))
    # Different numerical route from the runner's normal-equation solve.
    augmented_x = np.vstack([z, math.sqrt(config['alpha']) * np.eye(3)])
    augmented_y = np.concatenate([output - intercept, np.zeros(3)])
    coefficients = np.linalg.lstsq(augmented_x, augmented_y, rcond=None)[0]
    for a, b in zip(coefficients, trace['coefficients']):
        close(a, b, 'Ridge independently solved coefficient', D('.000000001'))
    current, scale = normalized_features(values)
    return D(str(float(((np.asarray([float(v) for v in current]) - center) / spread) @ coefficients + intercept))) * scale


def metrics(points):
    check(all(p['prediction'] is not None for p in points), 'complete expected predictions')
    errors = [D(str(p['prediction'])) - D(str(p['actual'])) for p in points]
    den = sum((abs(D(str(p['actual']))) for p in points), D(0))
    return dict(wape_pct=100 * sum(map(abs, errors)) / den,
                bias_pct=100 * sum(errors) / den,
                mae_php=sum(map(abs, errors)) / len(errors),
                rmse_php=(sum(e * e for e in errors) / len(errors)).sqrt())


def bootstrap(points):
    diff = [abs(D(str(r['prediction'])) - D(str(r['actual']))) - abs(D(str(r['reference'])) - D(str(r['actual']))) for r in points]
    rng, means = random.Random(20261118), []
    for _ in range(2000):
        sample = []
        while len(sample) < len(diff):
            index = rng.randrange(len(diff))
            sample += diff[index:index + 6]
        means.append(float(average(sample[:len(diff)])))
    interval = np.quantile(means, [.05, .95], method='linear').tolist()
    halves = [sum(diff[:len(diff) // 2]), sum(diff[len(diff) // 2:])]
    return interval, halves, sum(v < 0 for v in diff)


def main():
    result = json.loads((HERE / 'results.json').read_text())
    registration = json.loads((HERE / 'registration.json').read_text())
    identity = registration['identity']
    for file, expected in identity['files'].items():
        check(sha(HERE / file) == expected, f'sealed {file}')
    for file, expected in identity['protected'].items():
        check(sha(ROOT / file) == expected, f'unchanged {file}')
    capture_path = ROOT / 'outputs/theta_challenger_20261118/capture.json'
    check(sha(capture_path) == identity['capture_sha256'], 'retained capture hash')
    capture = json.loads(capture_path.read_text())
    check(result['source'] == capture['source'], 'source identity retained')
    by_period = {r['period']: r for r in capture['rows']}
    check(len(by_period) == len(capture['rows']) == 107, 'unique source-month controls')
    historical = {r['period']: r['actual'] for r in result['calendar']}
    check(len(historical) == 117, 'complete calendar')
    for period, actual in historical.items():
        source = by_period.get(period)
        expected = D(source['routine_php']) if source and int(source['lines']) >= 50 else None
        check((actual is None) == (expected is None), 'source missingness')
        if expected is not None:
            close(actual, expected, 'source monthly value', D('.000001'))
    # Independent original cells confirm the same financial target and coverage.
    monthly, counts = defaultdict(D), defaultdict(int)
    old_manifest = json.loads((ROOT / 'outputs/forecast_second_chance_20261118/input_manifest.json').read_text())
    cells = ROOT / 'outputs/forecast_second_chance_20261118/cells.csv'
    check(sha(cells) == old_manifest['cells_sha256'], 'original cells identity')
    with cells.open(encoding='utf-8', newline='') as stream:
        for row in csv.DictReader(stream):
            counts[row['period']] += int(row['lines'])
            if row['large'] == '0':
                monthly[row['period']] += D(row['net_php'])
    for period, row in by_period.items():
        check(counts[period] == int(row['lines']), 'old/current coverage match')
        close(monthly[period], row['routine_php'], 'old/current routine sums', D('.000001'))
    periods = list(historical)
    expected_calendar = [f'{i // 12:04d}-{i % 12 + 1:02d}' for i in range(2017 * 12, 2026 * 12 + 9)]
    check(periods == expected_calendar, 'calendar order and bounds')
    configs = {c['id']: c for c in result['configs']}
    check(list(configs) == ['mean_6', *[c['id'] for c in identity['configs']]], 'fixed candidate grid and order')
    all_stored = []
    for stage, n, start, end in [('development', 24, '2022-01', '2023-12'), ('assessment', 33, '2024-01', '2026-09')]:
        for key, points in result[stage].items():
            check(len(points) == n, 'whole matched cohort')
            check([r['period'] for r in points] == [p for p in periods if start <= p <= end], 'fixed target dates')
            for row in points:
                t = periods.index(row['period'])
                check(row['target_index'] == t and row['origin_period'] == periods[t - 1] and row['lead_months'] == 1, 'accepted origin and lead')
                close(row['actual'], historical[row['period']], 'unchanged actual')
                prior = [D(str(historical[p])) for p in periods[:t] if historical[p] is not None]
                close(row['reference'], average(prior[-6:]), 'independent mean6')
                prefix = [historical[p] for p in periods[:t]]
                last_gap = max((i for i, v in enumerate(prefix) if v is None), default=-1)
                contiguous = prefix[last_gap + 1:]
                if key != 'mean_6':
                    trace = row['trace']
                    check(trace['history_start_index'] == last_gap + 1 and trace['history_end_index'] == t - 1 and trace['history_n'] == len(contiguous), 'origin-local contiguous history')
                    check(hashlib.sha256(json.dumps(contiguous, allow_nan=False).encode()).hexdigest() == trace['history_sha256'], 'history exact hash')
                prediction = independent_prediction([D(str(v)) for v in contiguous], configs[key], row['trace'])
                close(row['prediction'], prediction, 'independent forecast reconstruction')
                all_stored.append((stage, key, row))
            calculated = metrics(points)
            saved = result[f'{stage}_metrics'][key]
            check(saved['complete'] and saved['n'] == saved['expected'] == n, 'complete score coverage')
            for name, value in calculated.items():
                close(saved[name], value, f'independent {name}', D('.00000001') if name.endswith('pct') else D('.01'))
    selection = json.loads((HERE / 'selection.json').read_text())
    check(selection == result['selection'], 'selection artifact retained')
    dev = {key: metrics(rows)['wape_pct'] for key, rows in result['development'].items()}
    check(selection['overall_development_choice'] == min(configs, key=lambda k: dev[k]), 'development-only overall choice')
    for family, selected in selection['selected_by_family'].items():
        family_keys = [k for k, c in configs.items() if c['family'] == family]
        check(selected == min(family_keys, key=lambda k: dev[k]), 'development-only family choice')
        saved = result['selected_results'][family]
        points = result['assessment'][selected]
        interval, halves, wins = bootstrap(points)
        for a, b in zip(interval, saved['numerical_guard']['paired_difference_90_pct_interval_php']):
            close(a, b, 'paired block interval')
        for a, b in zip(halves, saved['numerical_guard']['half_absolute_error_differences_php']):
            close(a, b, 'both-half error comparison')
        calculated = metrics(points)
        expected_guard = interval[1] < 0 and abs(calculated['bias_pct']) <= 5 and all(v < 0 for v in halves)
        check(saved['numerical_guard']['passes'] == expected_guard and saved['numerical_guard']['monthly_wins'] == wins, 'guard and wins')
        check(saved['lower_wape_than_reference'] == (calculated['wape_pct'] < dev_reference_assessment(result)), 'lower-WAPE flag distinct from guard')
    check(abs(metrics(result['assessment']['mean_6'])['wape_pct'] - D('32.673221544603533659')) < D('.00000001'), 'reference WAPE reproduced')
    close(sum(abs(D(str(r['actual']))) for r in result['assessment']['mean_6']), '122653894.46', 'shared absolute-actual denominator')
    with (HERE / 'predictions.csv').open(encoding='utf-8', newline='') as stream:
        exported = list(csv.DictReader(stream))
    check(len(exported) == len(all_stored) == 570, 'all candidate/reference CSV cases')
    for csvrow, (stage, key, row) in zip(exported, all_stored):
        check(csvrow['stage'] == stage and csvrow['configuration'] == key and csvrow['period'] == row['period'], 'CSV stable identity')
        for field, stored in [('actual_php', 'actual'), ('prediction_php', 'prediction'), ('mean_6_php', 'reference')]:
            close(csvrow[field], row[stored], 'CSV exact numeric agreement', D('0'))
    check(result['forecast_approved'] is False and result['activation_allowed'] is False and result['new_accepted_months'] == 0 and result['frozen_queue_changed'] is False, 'no activation or prospective credit')
    receipt = dict(status='passed', assertions=checks, verification='Independent source/Decimal forecast/metric/bootstrap plus augmented least-squares Ridge reconstruction; not an independent human review', results_sha256=sha(HERE / 'results.json'), registration_sha256=sha(HERE / 'registration.json'), new_accepted_months=0)
    (HERE / 'verification.json').write_text(json.dumps(receipt, indent=2) + '\n')
    print(json.dumps(receipt))


def dev_reference_assessment(result):
    return metrics(result['assessment']['mean_6'])['wape_pct']


if __name__ == '__main__':
    main()
