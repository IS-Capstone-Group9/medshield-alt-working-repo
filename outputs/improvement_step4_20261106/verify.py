"""Separate Decimal reconstruction of registered windows, errors and bootstrap bounds.

Does not import the implementation being verified. Retained monthly aggregates
are the common input, not implementation-generated prediction/metric values.
"""
from decimal import Decimal, getcontext
from pathlib import Path
import hashlib
import json
import math
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).parent
getcontext().prec = 40


def metric(rows, field):
    actual = [r['actual'] for r in rows]
    errors = [r[field] - r['actual'] for r in rows]
    denominator = sum(map(abs, actual), Decimal(0))
    n = Decimal(len(rows))
    return {'n': len(rows), 'mae': sum(map(abs, errors)) / n,
            'rmse': (sum(e * e for e in errors) / n).sqrt(), 'bias_php': sum(errors) / n,
            'wape_percent': sum(map(abs, errors)) / denominator * 100 if denominator else None,
            'normalized_bias_percent': sum(errors) / denominator * 100 if denominator else None}


def main():
    checks = []

    def same(name, left, right, tolerance=1e-8):
        ok = left is None and right is None if left is None or right is None else abs(float(left) - float(right)) <= tolerance
        checks.append({'check': name, 'pass': ok})

    manifest_path = OUT / 'registration.json'
    manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
    checks.append({'check': 'manifest sidecar', 'pass': hashlib.sha256(manifest_path.read_bytes()).hexdigest()
                   == (OUT / 'registration.sha256').read_text(encoding='utf-8').strip()})
    for relative, expected in manifest['files'].items():
        checks.append({'check': 'frozen hash ' + relative, 'pass': hashlib.sha256((ROOT / relative).read_bytes()).hexdigest() == expected})
    inputs = json.loads((OUT / 'inputs.json').read_text(encoding='utf-8'))
    results = json.loads((OUT / 'results.json').read_text(encoding='utf-8'))
    cases = json.loads((OUT / 'cases.json').read_text(encoding='utf-8'))
    expected_cells = {f'{name}_total_{h}' for name in ('BATANGAS', 'QUEZON') for h in (6, 12)}
    checks.append({'check': 'all four registered cells retained', 'pass': set(results['pd2']) == set(cases) == expected_cells})
    checks.append({'check': '18 reference cells retained', 'pass': len(results['pd0']) == 18})
    checks.append({'check': 'candidate and fit counts', 'pass': results['attempt_ledger']['new_recipes'] == 1
                   and results['attempt_ledger']['candidate_cells'] == 4 and results['attempt_ledger']['fitted_models'] == 0})
    checks.append({'check': 'no publication or activation', 'pass': results['publication_approved'] is False and results['activation_allowed'] is False})
    checks.append({'check': 'result registration', 'pass': results['registration_sha256'] == hashlib.sha256(manifest_path.read_bytes()).hexdigest()})
    # Recompute all reference rows without calling the new harness.
    for key, reported in results['pd0'].items():
        name, kind, raw_h = key.rsplit('_', 2)
        h = int(raw_h)
        source = inputs['series'][name]
        values = [Decimal(str(value)) for _, value in source]
        rows = []
        for origin in range(23, len(values) - h):
            actual = values[origin + h] if kind == 'point' else sum(values[origin + 1:origin + h + 1])
            reference = sum(values[origin - 5:origin + 1]) / 6 if kind == 'point' else sum(values[origin - h + 1:origin + 1])
            rows.append({'actual': actual, 'reference': reference})
        for field, expected in metric(rows, 'reference').items():
            same('PD0 ' + key + ' ' + field, reported[field], expected, 1e-6 if field in ('mae', 'rmse', 'bias_php') else 1e-8)
    for key, reported in results['pd2'].items():
        name, _, raw_h = key.rsplit('_', 2)
        h = int(raw_h)
        source = inputs['series'][name]
        values = [Decimal(str(value)) for _, value in source]
        rows = []
        for origin in range(23, len(values) - h):
            recent = sum(values[origin - h + 1:origin + 1])
            previous = sum(values[origin - 2 * h + 1:origin - h + 1])
            predicted = recent if previous <= 0 else recent * (1 + Decimal('.5') * (recent / previous - 1))
            row = {'actual': sum(values[origin + 1:origin + h + 1]), 'reference': recent, 'candidate': predicted,
                   'origin': source[origin][0], 'target_start': source[origin + 1][0], 'target': source[origin + h][0],
                   'fallback': previous <= 0}
            rows.append(row)
        same(key + ' complete case count', len(cases[key]), len(rows), 0)
        for index, (expected, saved) in enumerate(zip(rows, cases[key])):
            for field in ('origin', 'target_start', 'target'):
                checks.append({'check': f'{key} case {index} {field}', 'pass': expected[field] == saved[field]})
            same(f'{key} case {index} actual', saved['actual'], expected['actual'], 1e-6)
            same(f'{key} case {index} reference', saved['pred']['trailing_sum'], expected['reference'], 1e-6)
            same(f'{key} case {index} candidate', saved['pred']['half_growth'], expected['candidate'], 1e-6)
        cm, rm = metric(rows, 'candidate'), metric(rows, 'reference')
        for label, expected in [('candidate_metrics', cm), ('reference_metrics', rm)]:
            for field, value in expected.items():
                same(key + ' ' + label + ' ' + field, reported[label][field], value,
                     1e-6 if field in ('mae', 'rmse', 'bias_php') else 1e-8)
        delta = cm['wape_percent'] - rm['wape_percent']
        same(key + ' paired difference', reported['difference_pp'], delta)
        same(key + ' FVA', reported['fva_pp'], -delta)
        same(key + ' relative FVA', reported['relative_fva_percent'], 100 * (1 - cm['wape_percent'] / rm['wape_percent']))
        half_differences = []
        for j, group in enumerate(([r for r in rows if r['target'] < '2025-01'], [r for r in rows if r['target'] >= '2025-01'])):
            change = metric(group, 'candidate')['wape_percent'] - metric(group, 'reference')['wape_percent']
            half_differences.append(change)
            same(key + f' half {j} cases', reported['halves'][j]['n'], len(group), 0)
            same(key + f' half {j} difference', reported['halves'][j]['difference_pp'], change)
        # Same registered random draws, separately computed Decimal losses and
        # manually interpolated order statistics instead of implementation metrics.
        rng = np.random.default_rng(20261106)
        draws = []
        for _ in range(4000):
            starts = rng.integers(0, len(rows) - h + 1, size=math.ceil(len(rows) / h))
            indexes = [i for start in starts for i in range(int(start), int(start) + h)][:len(rows)]
            sample = [rows[i] for i in indexes]
            denominator = sum(abs(row['actual']) for row in sample)
            difference = sum(abs(row['candidate'] - row['actual']) - abs(row['reference'] - row['actual']) for row in sample)
            draws.append(float(100 * difference / denominator))
        draws.sort()
        bounds = []
        for q in (.025, .975):
            position = (len(draws) - 1) * q
            lo, hi = math.floor(position), math.ceil(position)
            bounds.append(draws[lo] + (position - lo) * (draws[hi] - draws[lo]))
        for index, bound in enumerate(bounds):
            same(key + f' bootstrap bound {index}', reported['bootstrap_ci95_pp'][index], bound)
        win = bounds[1] < 0 and abs(cm['normalized_bias_percent']) <= 5 and all(value < 0 for value in half_differences)
        checks.append({'check': key + ' rule verdict', 'pass': reported['retrospective_rule_pass'] == win})
        same(key + ' fallback count', reported['growth_fallback_cases'], sum(r['fallback'] for r in rows), 0)
    receipt = {'checks': len(checks), 'passed': sum(c['pass'] for c in checks), 'details': checks,
               'method': 'Separate Decimal windows, predictions, scores and bootstrap arithmetic; common RNG only',
               'review_mode': 'self-review; no independent person', 'publication_approved': False}
    with (OUT / 'verification.json').open('x', encoding='utf-8') as handle:
        json.dump(receipt, handle, indent=2)
    print(json.dumps({k: receipt[k] for k in ('checks', 'passed', 'review_mode')}))
    if receipt['passed'] != receipt['checks']:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
