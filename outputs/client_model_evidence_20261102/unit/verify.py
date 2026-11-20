"""Independent Decimal/statistics reconstruction; imports no experiment code."""
import hashlib
import json
from decimal import Decimal, localcontext
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
STUDY = HERE / 'study'
protocol = json.loads((STUDY / 'protocol.json').read_bytes())
registration = json.loads((STUDY / 'registration.json').read_bytes())
result = json.loads((STUDY / 'results.json').read_bytes())
checks = 0


def check(condition):
    global checks
    checks += 1
    if not condition:
        raise AssertionError(f'Independent unit check {checks} failed')


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def close(actual, expected):
    if actual is None or expected is None:
        check(actual is None and expected is None)
    else:
        a, b = Decimal(str(actual)), Decimal(expected)
        check(abs(a - b) <= max(Decimal('1e-24'), abs(b) * Decimal('1e-24')))


check(sha(STUDY / 'protocol.json') == registration['protocol_sha256'] == result['protocol_sha256'])
check(sha(ROOT / protocol['source_path']) == protocol['source_sha256'] == result['source_sha256'])
check(sha(ROOT / 'services/analytics_service/unit_accuracy_evidence.py') == protocol['code_sha256'] == result['code_sha256'])
check(sha(ROOT / 'services/analytics_service/jobs/run_unit_accuracy_evidence.py') == protocol['runner_sha256'])
check(protocol['registered_at'] < result['executed_at'])
source = json.loads((ROOT / protocol['source_path']).read_bytes())
rows = source['research_window']
check(len(rows) == 18 and rows[0]['month'] == '2025-04' and rows[-1]['month'] == '2026-09')
check(result['dataset_id'] == source['dataset_id'])
check(source['raw_area'] == 'HOSPITAL' and source['quantity_multiplier'] == 1)
original = json.loads((ROOT / 'outputs/wp4_unit_error_consequences_20261030/results.json').read_bytes())
check(len(result['points']) == 50 and len(result['metrics']) == 10 and len(result['paired_comparisons']) == 8)
methods = ['last_value', 'mean_3', 'mean_6', 'seasonal_naive_12', 'median_four_baselines']
indexed = {(p['lead'], p['method'], p['origin']): p for p in result['points']}
check(len(indexed) == 50)

with localcontext() as context:
    context.prec = 50
    values = [Decimal(row['net_recorded_ampoules']) for row in rows]
    for lead, count in [(1, 6), (3, 4)]:
        errors, actuals = {m: [] for m in methods}, []
        for origin in range(11, 18 - lead):
            history = values[:origin + 1]
            expected = [history[-1], sum(history[-3:]) / 3, sum(history[-6:]) / 6, values[origin + lead - 12]]
            expected.append(median(expected))
            actuals.append(values[origin + lead])
            for method, prediction in zip(methods, expected):
                point = indexed[lead, method, rows[origin]['month']]
                check(point['target_month'] == rows[origin + lead]['month'] and point['training_months'] == origin + 1)
                close(point['prediction_ampoules'], prediction)
                close(point['actual_ampoules'], values[origin + lead])
                close(point['error_ampoules'], prediction - values[origin + lead])
                errors[method].append(prediction - values[origin + lead])
                if method != methods[-1]:
                    prior = [p for p in original['cases'] if p['lead'] == lead and p['method'] == method and p['origin'] == rows[origin]['month']]
                    check(len(prior) == 1)
                    close(point['prediction_ampoules'], Decimal(prior[0]['predicted_ampoules']))
        denominator = sum(map(abs, actuals))
        for method in methods:
            group = [m for m in result['metrics'] if m['lead'] == lead and m['method'] == method]
            check(len(group) == 1 and group[0]['cases'] == count)
            metric, e = group[0], errors[method]
            close(metric['mae_ampoules'], sum(map(abs, e)) / count)
            close(metric['rmse_ampoules'], (sum(x * x for x in e) / count).sqrt())
            close(metric['mean_signed_error_ampoules'], sum(e) / count)
            close(metric['wape_percent'], 100 * sum(map(abs, e)) / denominator)
            close(metric['normalized_bias_percent'], 100 * sum(e) / denominator)
        for baseline in methods[:-1]:
            pairs = list(zip(errors[methods[-1]], errors[baseline]))
            group = [p for p in result['paired_comparisons'] if p['lead'] == lead and p['baseline'] == baseline]
            check(len(group) == 1 and group[0]['cases'] == count)
            comparison = group[0]
            delta = sum(abs(a) - abs(b) for a, b in pairs) / count
            close(comparison['mae_delta_ampoules'], delta)
            close(comparison['relative_mae_gain_percent'], -100 * delta * count / sum(abs(b) for _, b in pairs))
            check(comparison['candidate_wins'] == sum(abs(a) < abs(b) for a, b in pairs))
            check(comparison['candidate_losses'] == sum(abs(a) > abs(b) for a, b in pairs))
            check(comparison['ties'] == sum(abs(a) == abs(b) for a, b in pairs))
check(result['selected_method'] is None and result['point_accuracy_promotion_allowed'] is False)
check(result['operational_forecasting_approved'] is False and result['runtime_changed'] is False and result['warehouse_writes'] == 0)
receipt = dict(status='PASS_INDEPENDENT_UNIT_RECONSTRUCTION', checks=checks, predictions=50, groups=10,
               original_predictions_reconciled=40, source_sha256=result['source_sha256'],
               protocol_sha256=result['protocol_sha256'], result_sha256=sha(STUDY / 'results.json'),
               verifier_sha256=sha(Path(__file__)), tolerance='relative/absolute 1e-24',
               verification_scope='Retained aggregate source and arithmetic; no fresh warehouse attestation or future accuracy.')
with (HERE / 'verification.json').open('x', encoding='utf-8') as stream:
    json.dump(receipt, stream, indent=2)
    stream.write('\n')
print(json.dumps(receipt))
