"""Optimistic hindsight error floor for one fixed convex/affine recipe family.

This is NOT a forecast or a universal predictability bound. It uses actuals to
choose the closest possible point inside each candidate family's allowed range.
"""
import hashlib
import json
import math
from collections import defaultdict
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASELINES = ('last_value', 'seasonal_naive', 'mean_3', 'mean_6')


def month(value):
    year, number = map(int, value.split('-'))
    if not 1 <= number <= 12:
        raise ValueError('Invalid month')
    return year * 12 + number - 1


def closest_error(actual, lower, upper):
    if lower > upper:
        raise ValueError('Reversed interval')
    return max(lower - actual, actual - upper, Decimal(0))


def run():
    source_path = ROOT / 'outputs/wp4_forecast_tournament_20261030/source.json'
    reference_path = ROOT / 'outputs/wp4_new_tournament_20261030/results.json'
    source, reference = [json.loads(p.read_bytes()) for p in (source_path, reference_path)]
    assert reference['protocol']['training_start'] == '2020-01'
    series = {}
    for row in source['monthly']:
        key = month(row['month'])
        assert key not in series
        series[key] = Decimal(row['net_sales_php'])
    grouped = defaultdict(dict)
    for p in reference['predictions']:
        if p['lead_months'] == 1 and p['model_id'] in BASELINES:
            key = (p['stage'], p['origin_period'], p['target_period'])
            assert p['model_id'] not in grouped[key]
            grouped[key][p['model_id']] = p
    assert len(grouped) == 30
    cases = []
    for (stage, origin_label, target_label), predictions in sorted(grouped.items()):
        assert set(predictions) == set(BASELINES)
        origin = month(origin_label)
        assert month(target_label) == origin + 1
        actual = series[origin + 1]
        expected = {'last_value': series[origin], 'seasonal_naive': series[origin - 11],
                    'mean_3': sum(series[p] for p in range(origin - 2, origin + 1)) / 3,
                    'mean_6': sum(series[p] for p in range(origin - 5, origin + 1)) / 6}
        for name, row in predictions.items():
            assert math.isclose(float(expected[name]), row['prediction'], rel_tol=1e-12, abs_tol=1e-6)
            assert math.isclose(float(actual), row['actual'], rel_tol=1e-12, abs_tol=1e-6)
        low, high = min(expected.values()), max(expected.values())
        cap = Decimal('0.2') * sum(abs(series[p]) for p in range(origin - 11, origin + 1)) / 12
        cases.append(dict(stage=stage, origin=origin_label, target=target_label, actual=str(actual),
                          lower=str(low), upper=str(high), intercept_cap=str(cap),
                          convex_oracle_error=str(closest_error(actual, low, high)),
                          affine_oracle_error=str(closest_error(actual, low - cap, high + cap))))
    groups = []
    for stage in ('development', 'retrospective_audit', 'inspected_extension'):
        rows = [r for r in cases if r['stage'] == stage]
        denominator = sum(abs(Decimal(r['actual'])) for r in rows)
        groups.append(dict(stage=stage, cases=len(rows),
                           convex_oracle_wape_lower_bound=float(100 * sum(Decimal(r['convex_oracle_error']) for r in rows) / denominator) if denominator else None,
                           bounded_affine_oracle_wape_lower_bound=float(100 * sum(Decimal(r['affine_oracle_error']) for r in rows) / denominator) if denominator else None))
    result = dict(scope='Four fixed baseline simplex weights plus/minus20percent outer-origin trailing12 mean-absolute-sales intercept',
                  diagnostic='Hindsight optimistic WAPE lower bound;not forecast accuracy or universal limit',
                  future_actuals_used_for_diagnostic=True, selection_use=False, publication_approved=False,
                  untouched_test=False, source_hashes={str(p.relative_to(ROOT)): hashlib.sha256(p.read_bytes()).hexdigest() for p in (source_path, reference_path)},
                  groups=groups, cases=cases)
    target = Path(__file__).with_name('oracle-bound.json')
    if target.exists():
        raise ValueError('Refusing to overwrite a recorded diagnostic')
    target.write_text(json.dumps(result, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(groups, indent=2))


if __name__ == '__main__':
    assert closest_error(Decimal(5), Decimal(1), Decimal(9)) == 0
    assert closest_error(Decimal(-5), Decimal(1), Decimal(9)) == 6
    assert closest_error(Decimal(12), Decimal(1), Decimal(9)) == 3
    assert closest_error(Decimal(0), Decimal(0), Decimal(0)) == 0
    run()
