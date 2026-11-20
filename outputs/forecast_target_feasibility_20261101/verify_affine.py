"""Independent stdlib source/trace/metric/selection checks; no model imports."""
import hashlib
import json
import math
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[2]
STUDY = ROOT / 'outputs/online_ensemble_20261101/study'
read = lambda p: json.loads(p.read_bytes())
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
month = lambda s: int(s[:4]) * 12 + int(s[5:]) - 1
source_path = ROOT / 'outputs/wp4_forecast_tournament_20261030/source.json'
reference_path = ROOT / 'outputs/wp4_new_tournament_20261030/results.json'
source, reference = read(source_path), read(reference_path)
reg, result = read(STUDY / 'registration.json'), read(STUDY / 'results.json')
checks = 0


def check(value, label):
    global checks
    assert value, label
    checks += 1


def close(a, b, label):
    check(math.isclose(a, b, rel_tol=1e-10, abs_tol=1e-5), label)


def experts(series, origin):
    return [series[origin], series[origin - 11],
            math.fsum(series[i] for i in range(origin - 2, origin + 1)) / 3,
            math.fsum(series[i] for i in range(origin - 5, origin + 1)) / 6]


check(reg['source_sha256'] == sha(source_path), 'source hash')
check(reg['reference_sha256'] == sha(reference_path), 'reference hash')
for name, expected in reg['code_sha256'].items():
    check(sha(ROOT / name) == expected, 'registered code ' + name)
start = month(reference['protocol']['training_start'])
series = {month(r['month']): float(r['net_sales_php']) for r in source['monthly'] if month(r['month']) >= start}
configs = {c['model_id']: c for c in reg['configs']}
baseline_names = ['last_value', 'seasonal_naive', 'mean_3', 'mean_6']
check(reg['baseline_ids'] == baseline_names, 'fixed baseline names')
check(len(result['points']) == 210 and len(result['reports']) == 21, 'fixed populations')
seen, fits = set(), 0
for p in result['points']:
    key = (p['stage'], p['model_id'], p['origin_period'])
    check(key not in seen, 'unique prediction'); seen.add(key)
    check(p['origin_period'] in reg['origins'][p['stage']], 'same stage origins')
    origin = month(p['origin_period'])
    check(month(p['target_period']) == origin + 1 and p['lead_months'] == 1, 'actual one-month lead')
    check(p['failure'] is None, 'no failed or dropped case')
    close(p['actual'], series[origin + 1], 'actual from source')
    vector = experts(series, origin)
    if p['model_id'] in baseline_names:
        close(p['prediction'], vector[baseline_names.index(p['model_id'])], 'baseline formula')
        continue
    fits += 1
    config, trace = configs[p['model_id']], p['trace']
    inner = list(range(start + 11, origin))
    if config['window'] is not None:
        inner = inner[-config['window']:]
    check(trace['inner_origins'] == inner and trace['samples'] == len(inner), 'training origins')
    check(trace['inner_target_end'] == inner[-1] + 1 <= origin, 'issue-time cutoff')
    weights = trace['weights']
    check(len(weights) == 4 and min(weights) >= -1e-8 and max(weights) <= 1 + 1e-8, 'simplex range')
    close(sum(weights), 1., 'simplex sum')
    scale = math.fsum(abs(series[i]) for i in range(origin - 11, origin + 1)) / 12
    close(trace['recent_abs_mean_php'], scale, 'origin-only scale')
    close(trace['intercept_cap_php'], .2 * scale, 'fixed cap')
    check(abs(trace['intercept_php']) <= .2 * scale + 1e-5, 'bounded intercept')
    check(trace['solver_status'] == 0, 'successful LP')
    errors = []
    for i, actual, recorded in zip(inner, trace['inner_actuals'], trace['inner_predictions']):
        close(actual, series[i + 1], 'inner target known')
        wanted = experts(series, i)
        for a, b in zip(recorded, wanted):
            close(a, b, 'inner origin-only baseline')
        errors.append(abs(math.fsum(w * x for w, x in zip(weights, wanted)) + trace['intercept_php'] - actual))
    check(len(trace['inner_actuals']) == len(trace['inner_predictions']) == len(inner), 'complete trace')
    close(math.fsum(errors) / len(errors), trace['training_mae_php'], 'training objective recomputation')
    for a, b in zip(trace['current_predictions'], vector):
        close(a, b, 'current expert')
    close(p['prediction'], math.fsum(w * x for w, x in zip(weights, vector)) + trace['intercept_php'], 'prediction from fitted parameters')
    check(min(vector) - .2 * scale - 1e-5 <= p['prediction'] <= max(vector) + .2 * scale + 1e-5, 'oracle interval covers fit')
check(fits == 90, '90 new fits')
for r in result['reports']:
    points = [p for p in result['points'] if p['stage'] == r['stage'] and p['model_id'] == r['model_id']]
    check(len(points) == r['n'] == r['expected_n'] == len(reg['origins'][r['stage']]) and r['failed'] == 0, 'full common cohort')
    errors = [p['prediction'] - p['actual'] for p in points]
    denominator = math.fsum(abs(p['actual']) for p in points)
    for key, expected in dict(mae=math.fsum(abs(e) for e in errors) / len(errors),
                              rmse=math.sqrt(math.fsum(e * e for e in errors) / len(errors)),
                              bias=math.fsum(errors) / len(errors),
                              wape=100 * math.fsum(abs(e) for e in errors) / denominator,
                              normalized_bias=100 * math.fsum(errors) / denominator).items():
        close(r[key], expected, 'reported ' + key)
dev = [r for r in result['reports'] if r['stage'] == 'development']
baseline = min((r for r in dev if r['model_id'] in baseline_names), key=lambda r: (r['mae'], r['model_id']))
eligible = [r for r in dev if r['model_id'] in configs and r['mae'] <= .95 * baseline['mae'] and abs(r['normalized_bias']) <= 5]
check(not eligible and baseline['model_id'] == 'mean_6', 'no promotion eligible')
choice = read(STUDY / 'selection.json')
check(choice == result['selection'] and choice['selected_model'] == 'mean_6', 'frozen development selection')
check(choice['below10_with_guard'] is False and choice['below5_with_guard'] is False, 'targets not reached')
for flag in ['untouched_test', 'publication_approved', 'operational_approval']:
    check(result[flag] is False, 'retained limitation ' + flag)
report = dict(verified_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(), status='PASS_INDEPENDENT_AFFINE_ARITHMETIC',
              checks=checks, new_fits=fits, forecast_points=210, groups=21, below10=False, below5=False,
              runtime_or_selection_changed=False, scope='Source/calendar/as-of trace/simplex/intercept/prediction/metrics/selection recomputation;not independent solver retraining or live accuracy')
target = Path(__file__).with_name('independent-verification.json')
if target.exists() and '--check-only' not in sys.argv[1:]:
    raise ValueError('Refusing to replace a retained verification')
if '--check-only' not in sys.argv[1:]:
    target.write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report))
