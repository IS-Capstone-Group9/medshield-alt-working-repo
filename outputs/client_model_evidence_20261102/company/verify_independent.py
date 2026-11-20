"""Independent Fraction-based arithmetic; imports no analytical application code."""
import csv
from datetime import datetime
from fractions import Fraction as F
import hashlib
import json
import math
from pathlib import Path
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
STUDY = HERE / 'study'
checks = 0


def check(condition, message):
    global checks
    checks += 1
    if not condition:
        raise AssertionError(message)


def close(actual, expected, tolerance=1e-6):
    check(actual is not None and abs(float(actual) - float(expected)) <= tolerance,
          'Independent arithmetic differs')


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def month(label):
    year, number = map(int, label.split('-'))
    return year * 12 + number - 1


protocol = json.loads((STUDY / 'protocol.json').read_bytes())
spec = protocol['specification']
results = json.loads((STUDY / 'results.json').read_bytes())
check(digest(STUDY / 'protocol.json') == json.loads((STUDY / 'protocol-hash.json').read_bytes())['sha256'], 'Protocol hash')
check(results['protocol_sha256'] == digest(STUDY / 'protocol.json'), 'Result protocol binding')
for path, expected in {**spec['inputs'], **spec['code_sha256']}.items():
    check(digest(ROOT / path) == expected, 'Source/code/test drift')
source = json.loads((ROOT / next(iter(spec['inputs']))).read_bytes())
reference_path = next(path for path in spec['inputs'] if 'new_tournament' in path)
reference = json.loads((ROOT / reference_path).read_bytes())
check(reference['source_sha256'] == spec['source_sha256'], 'Reference source binding')
check(results['source_identity'] == source['source_identity'] == reference['source_identity'], 'Dataset identity')
series = {month(row['month']): F(row['net_sales_php']) for row in source['monthly']
          if row['month'] >= '2020-01'}
check(sorted(series) == list(range(min(series), max(series) + 1)), 'Source calendar')
check(len(results['point_predictions']) == 120 and len(results['interval_predictions']) == 60
      and len(results['issue_traces']) == 30, 'Declared cohort sizes')
expected_points, expected_intervals = {}, {}
for stage, origins in spec['origins'].items():
    check(len(origins) == {'development': 19, 'retrospective_audit': 7, 'inspected_extension': 4}[stage], 'Window size')
    for label in origins:
        origin = month(label)
        known = {p: value for p, value in series.items() if p <= origin}
        prediction = sum(known[p] for p in range(origin - 5, origin + 1)) / 6
        values = dict(last_value=known[origin], seasonal_naive=known[origin - 11],
                      mean_3=sum(known[p] for p in range(origin - 2, origin + 1)) / 3, mean_6=prediction)
        for name, value in values.items():
            expected_points[stage, label, name] = value
        issue = next(row for row in results['issue_traces'] if row['stage'] == stage and row['origin_period'] == label)
        check(issue['origin'] == origin and issue['target'] == origin + 1 and issue['sample_count'] == 24, 'Issue identity')
        check(issue['max_completed_target'] == origin and issue['current_or_future_actual_used'] is False, 'Issue cutoff')
        close(issue['point_forecast'], prediction)
        current_scale = sum(abs(known[p]) for p in range(origin - 5, origin + 1)) / 6
        close(issue['current_scale'], current_scale)
        signed, absolute = [], []
        check(len(issue['inner']) == 24, 'Calibration population')
        for target, row in zip(range(origin - 23, origin + 1), issue['inner']):
            check(row['origin'] == target - 1 and row['target'] == target and target <= origin, 'Completed target')
            predicted = sum(known[p] for p in range(target - 6, target)) / 6
            scale = sum(abs(known[p]) for p in range(target - 6, target)) / 6
            residual = known[target] - predicted
            check(scale > 0, 'Positive retained financial scale')
            normalized = residual / scale
            for field, value in (('actual', known[target]), ('prediction', predicted), ('scale', scale),
                                 ('residual', residual), ('normalized_residual', normalized)):
                close(row[field], value, 1e-10 if field == 'normalized_residual' else 1e-6)
            signed.append(normalized)
            absolute.append(abs(residual))
        radius = sorted(absolute)[19]
        lower_score, upper_score = sorted(signed)[1], sorted(signed)[22]
        check((issue['symmetric_radius_rank'], issue['signed_lower_rank'], issue['signed_upper_rank']) == (20, 2, 23), 'Fixed ranks')
        expected_intervals[stage, label, spec['interval_models'][0]] = (prediction - radius, prediction + radius)
        expected_intervals[stage, label, spec['interval_models'][1]] = (prediction + current_scale * lower_score,
                                                                   prediction + current_scale * upper_score)

seen_points = set()
for row in results['point_predictions']:
    key = row['stage'], row['origin_period'], row['model_id']
    check(key not in seen_points, 'Duplicate point')
    seen_points.add(key)
    close(row['prediction'], expected_points[key])
    close(row['actual'], series[month(row['target_period'])])
    check(month(row['target_period']) - month(row['origin_period']) == row['lead_months'] == 1, 'Calendar lead')
    inherited = [r for r in reference['predictions'] if (r['stage'], r['origin_period'], r['model_id']) == key and r['lead_months'] == 1]
    check(len(inherited) == 1, 'Unique reference cohort')
    close(row['prediction'], inherited[0]['prediction'])
    check(row['failure'] is None, 'Unexpected point failure')
check(seen_points == set(expected_points), 'Complete point population')

seen_intervals = set()
for row in results['interval_predictions']:
    key = row['stage'], row['origin_period'], row['model_id']
    check(key not in seen_intervals, 'Duplicate interval')
    seen_intervals.add(key)
    lower, upper = expected_intervals[key]
    close(row['lower'], lower)
    close(row['upper'], upper)
    close(row['prediction'], expected_points[row['stage'], row['origin_period'], 'mean_6'])
    check(row['failure'] is None, 'Unexpected interval failure')
check(seen_intervals == set(expected_intervals), 'Complete interval population')

for row in results['point_reports']:
    keys = [key for key in expected_points if key[0] == row['stage'] and key[2] == row['model_id']]
    pairs = [(series[month(label) + 1], expected_points[stage, label, name]) for stage, label, name in keys]
    errors = [predicted - actual for actual, predicted in pairs]
    n, denominator = len(pairs), sum(abs(actual) for actual, _ in pairs)
    check(row['n'] == n, 'Metric population')
    close(row['mae'], sum(abs(error) for error in errors) / n)
    close(row['rmse'], math.sqrt(float(sum(error * error for error in errors) / n)))
    close(row['bias'], sum(errors) / n)
    close(row['wape'], 100 * sum(abs(error) for error in errors) / denominator, 1e-10)
    close(row['normalized_bias'], 100 * sum(errors) / denominator, 1e-10)

for row in results['interval_reports']:
    keys = [key for key in expected_intervals if key[0] == row['stage'] and key[2] == row['model_id']]
    widths, scores, contained = [], [], 0
    for stage, label, name in keys:
        lower, upper = expected_intervals[stage, label, name]
        actual = series[month(label) + 1]
        width = upper - lower
        widths.append(width)
        scores.append(width + 10 * (max(lower - actual, 0) + max(actual - upper, 0)))
        contained += lower <= actual <= upper
    check(row['n'] == row['expected_n'] == len(keys) and row['failed'] == 0, 'Interval population')
    close(row['coverage'], F(contained, len(keys)), 1e-12)
    close(row['mean_width'], sum(widths) / len(keys))
    close(row['interval_score'], sum(scores) / len(keys))

development = [r for r in results['interval_reports'] if r['stage'] == 'development']
ref, candidate = development
eligible = (candidate['interval_score'] <= .95 * ref['interval_score']
            and candidate['coverage'] >= max(.8, ref['coverage']))
check(results['selection']['candidate_passed_development_guard'] == eligible, 'Selection guard')
check(results['selection']['selected_interval'] == spec['interval_models'][int(eligible)], 'Frozen interval choice')
check(json.loads((STUDY / 'selection.json').read_bytes()) == results['selection'], 'Selection receipt')
check(results['selection']['later_results_used'] is False, 'Later selection forbidden')
check(protocol['registered_at'] <= json.loads((STUDY / 'execution-start.json').read_bytes())['started_at'] <= results['executed_at'], 'Registration sequence')
check((STUDY / 'selection.json').stat().st_mtime_ns <= (STUDY / 'results.json').stat().st_mtime_ns, 'Selection saved before final report')
for key in ('point_accuracy_improved', 'point_forecasts_changed', 'untouched_test', 'coverage_guaranteed',
            'fresh_warehouse_query', 'publication_approved', 'operational_approval', 'historical_vintages_verified'):
    check(results[key] is False, 'Claim boundary')
for filename, reports in (('point_metrics.csv', results['point_reports']), ('interval_metrics.csv', results['interval_reports'])):
    with (STUDY / filename).open(encoding='utf-8', newline='') as handle:
        rows = list(csv.DictReader(handle))
    check(len(rows) == len(reports), 'CSV population')
    for exported, report in zip(rows, reports):
        check(set(exported) == set(report), 'CSV fields')
        for key, value in report.items():
            if isinstance(value, (float, int)):
                close(float(exported[key]), value, 1e-12)
            else:
                check(exported[key] == ('' if value is None else str(value)), 'CSV text')

receipt = dict(status='PASS', checks=checks, verifier_sha256=digest(Path(__file__)),
               result_sha256=digest(STUDY / 'results.json'), protocol_sha256=digest(STUDY / 'protocol.json'),
               executed_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),
               method='Independent Fraction source/baseline/residual/order-statistic/metric/CSV recomputation;no application imports',
               money_absolute_tolerance_php=.000001, percentage_absolute_tolerance=1e-10,
               live_source_custody_verified=False, point_accuracy_improved=False)
with (HERE / 'independent-verification.json').open('x', encoding='utf-8') as handle:
    json.dump(receipt, handle, indent=2)
    handle.write('\n')
print(json.dumps(receipt))
