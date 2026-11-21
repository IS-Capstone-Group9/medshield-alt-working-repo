"""Independent stdlib recomputation; never imports experiment/model code."""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def calendar(label):
    year, month = map(int, label[:7].split('-'))
    return year * 12 + month - 1


def main():
    study = ROOT / 'outputs/grouped_sales_forecast_20261101/study'
    if not study.exists():
        study = ROOT / 'outputs/grouped_sales_forecast_20261101'
    result = json.loads((study / 'results.json').read_text())
    source = json.loads((ROOT / 'outputs/original_so1_20261027/input/source.json').read_text())
    rows = source['queries']['monthly_control']['rows']
    grouped = {}
    for row in rows:
        key = calendar(row['month'])
        if key >= calendar('2020-01'):
            grouped.setdefault(key, {})['string:' + row['normalized_area']] = float(row['revenue'] or 0)
    checks = 0

    def close(actual, expected):
        nonlocal checks
        assert math.isclose(actual, expected, rel_tol=1e-12, abs_tol=1e-6), (actual, expected)
        checks += 1

    def experts(values, origin):
        return [values[origin], values[origin - 11], sum(values[p] for p in range(origin - 2, origin + 1)) / 3,
                sum(values[p] for p in range(origin - 5, origin + 1)) / 6]

    for point in result['points']:
        if point['inherited']:
            continue
        assert point['failure'] is None
        origin = calendar(point['origin_period'])
        history = sorted(m for m in grouped if m <= origin)
        labels = sorted(set().union(*(grouped[m].keys() for m in history)))
        window = 24 if point['model_id'] == 'group_select_w24' else 12
        inner = list(range(history[0] + 11, origin))[-window:]
        predictions = []
        trace_groups = {r['group_key']: r for r in point['trace']['groups']}
        assert set(trace_groups) == set(labels)
        checks += 1
        for label in labels:
            values = {m: grouped[m].get(label, 0) for m in history}
            losses = [sum(abs(experts(values, p)[i] - values[p + 1]) for p in inner) / len(inner) for i in range(4)]
            selected = min(range(4), key=lambda i: (losses[i], i))
            prediction = experts(values, origin)[selected]
            close(prediction, trace_groups[label]['prediction'])
            for value, expected in zip(losses, trace_groups[label]['mean_absolute_errors']):
                close(value, expected)
            predictions.append(prediction)
        expected = math.fsum(predictions)
        if point['model_id'].endswith('half_mean6'):
            expected = .5 * expected + .5 * sum(sum(grouped[m].values()) for m in history[-6:]) / 6
        close(point['prediction'], expected)
    for report in result['reports']:
        points = [p for p in result['points'] if p['stage'] == report['stage'] and p['model_id'] == report['model_id']]
        absolute = math.fsum(abs(p['prediction'] - p['actual']) for p in points)
        denominator = math.fsum(abs(p['actual']) for p in points)
        # Shared report metrics use percentage units.
        signed = math.fsum(p['prediction'] - p['actual'] for p in points)
        for name, expected in [('mae', absolute / len(points)), ('wape', absolute / denominator * 100),
                               ('bias', signed / len(points)), ('normalized_bias', signed / denominator * 100),
                               ('rmse', math.sqrt(math.fsum((p['prediction'] - p['actual']) ** 2 for p in points) / len(points)))]:
            close(report[name], expected)
    receipt = {'status': 'PASS', 'independent_checks': checks,
               'scope': 'Rebuild origin-only label universe, past expert losses, expert choice, all90 grouped predictions and retained report metrics from source; no experiment imports',
               'absolute_tolerance_php': 1e-6, 'relative_tolerance': 1e-12}
    (Path(__file__).parent / 'grouped_verification.json').write_text(json.dumps(receipt, indent=2))
    print(json.dumps(receipt))


if __name__ == '__main__':
    main()
