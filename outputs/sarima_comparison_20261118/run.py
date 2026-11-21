"""Fixed diagnostic replay and reliable SARIMA comparator; never activates a model."""
import argparse
import csv
import hashlib
import importlib.util
import json
import math
import platform
import subprocess
import time
import warnings
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import statsmodels
from statsmodels.tsa.statespace.sarimax import SARIMAX

HERE = Path(__file__).resolve().parent
SOURCE = HERE.parent / 'forecast_second_chance_20261118'


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def source_module():
    spec = importlib.util.spec_from_file_location('second_chance_input', SOURCE / 'run.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def identity():
    manifest = json.loads((SOURCE / 'input_manifest.json').read_text())
    assert sha(SOURCE / 'cells.csv') == manifest['cells_sha256'], 'Input hash mismatch'
    return {'script_sha256': sha(Path(__file__)), 'protocol_sha256': sha(HERE / 'PROTOCOL.md'),
            'loader_sha256': sha(SOURCE / 'run.py'), 'input_manifest': manifest,
            'python': platform.python_version(), 'numpy': np.__version__, 'statsmodels': statsmodels.__version__}


def fit_one(history, safe):
    values = np.asarray(history, dtype=float)
    observed = values[np.isfinite(values)]
    scale = float(np.std(observed)) or float(np.max(np.abs(observed))) or 1.0 if safe else 1.0
    started = time.perf_counter()
    out = {'prediction': None, 'raw_prediction': None, 'converged': False, 'scale': scale,
           'warnings': [], 'reason': None, 'parameters': [], 'log_likelihood': None,
           'training_calendar_months': len(values), 'training_recorded_months': len(observed),
           'training_sha256': hashlib.sha256(json.dumps([None if np.isnan(v) else float(v) for v in values]).encode()).hexdigest()}
    captured = []
    try:
        with warnings.catch_warnings(record=True) as captured:
            warnings.simplefilter('always')
            options = {'cov_type': 'none'} if safe else {}
            result = SARIMAX(values / scale, order=(0, 1, 1), seasonal_order=(0, 1, 1, 12),
                             trend='n', enforce_stationarity=safe, enforce_invertibility=safe,
                             simple_differencing=False).fit(disp=False, method='lbfgs', maxiter=200, **options)
            prediction = float(result.forecast(1)[0] * scale)
            out['converged'] = bool(result.mle_retvals.get('converged', False))
            out['parameters'] = [float(v) if math.isfinite(v) else None for v in result.params]
            out['log_likelihood'] = float(result.llf) if math.isfinite(result.llf) else None
            out['raw_prediction'] = prediction if math.isfinite(prediction) else None
            if not out['converged']:
                out['reason'] = 'Optimizer did not converge'
            elif not np.isfinite(result.params).all() or not math.isfinite(result.llf) or not math.isfinite(prediction):
                out['reason'] = 'Nonfinite fit or prediction'
            else:
                out['prediction'] = prediction
    except Exception as error:
        out['reason'] = type(error).__name__ + ': ' + str(error)[:240]
    out['warnings'] = [type(w.message).__name__ + ': ' + str(w.message)[:300] for w in captured]
    out['elapsed_seconds'] = round(time.perf_counter() - started, 4)
    return out


def score(rows, key):
    available = [r for r in rows if r[key] is not None]
    denominator = sum(abs(r['actual']) for r in available)
    errors = [r[key] - r['actual'] for r in available]
    n = len(available)
    return {'n': n, 'expected': len(rows), 'wape_pct': 100 * sum(map(abs, errors)) / denominator if denominator else None,
            'mae_php': sum(map(abs, errors)) / n if n else None,
            'rmse_php': math.sqrt(sum(e * e for e in errors) / n) if n else None,
            'mean_error_php': sum(errors) / n if n else None,
            'bias_pct': 100 * sum(errors) / denominator if denominator else None}


def summarize(rows, helper):
    common = [r for r in rows if r['sarima'] is not None]
    paired = [abs(r['sarima'] - r['actual']) - abs(r['mean_6'] - r['actual']) for r in common]
    interval = list(helper.block_bootstrap(paired)) if len(paired) >= 3 else None
    split = len(rows) // 2
    halves = [rows[:split], rows[split:]]
    wins_halves = all(any(r['sarima'] is not None for r in half) and
                     sum(abs(r['sarima'] - r['actual']) for r in half if r['sarima'] is not None) <
                     sum(abs(r['mean_6'] - r['actual']) for r in half if r['sarima'] is not None) for half in halves)
    candidate = score(common, 'sarima')
    checks = {'complete_coverage': len(common) == len(rows) and bool(rows),
              'bootstrap_below_zero': interval is not None and interval[1] < 0,
              'bias_within_5pct': candidate['bias_pct'] is not None and abs(candidate['bias_pct']) <= 5,
              'better_in_both_halves': wins_halves}
    return {'sarima': candidate, 'mean_6_common': score(common, 'mean_6'), 'mean_6_all': score(rows, 'mean_6'),
            'bootstrap_90pct_mean_abs_diff_php': interval, 'checks': checks, 'passed': all(checks.values()),
            'months_sarima_better': sum(d < 0 for d in paired), 'unavailable_months': [r['period'] for r in rows if r['sarima'] is None]}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--prepare', action='store_true')
    args = parser.parse_args()
    current = identity()
    registration = HERE / 'registration.json'
    if args.prepare:
        with registration.open('x', encoding='utf-8') as fh:
            json.dump({'created_at': datetime.now(timezone.utc).isoformat(), 'identity': current}, fh, indent=2)
        print('Registered input/code/environment before fitting', flush=True)
        return
    assert json.loads(registration.read_text())['identity'] == current, 'Registered identity changed'
    assert not (HERE / 'payload.json').exists(), 'Retain completed run; do not overwrite'
    helper = source_module()
    recorded, routine, *_ = helper.load()
    values = np.where(recorded, routine, np.nan)
    points = []
    for period in helper.months('2022-01', '2026-09'):
        t = helper.IDX[period]
        if not recorded[t]:
            continue
        legacy = fit_one(values[:t], False)
        safe = fit_one(values[:t], True)
        row = {'period': period, 'origin_period': helper.MONTHS[t - 1], 'lead_months': 1,
               'stage': 'development' if period <= '2023-12' else 'retrospective',
               'actual': float(values[t]), 'mean_6': helper.ref(values, t), 'sarima': safe['prediction'],
               'missing_reason': safe['reason'], 'safe_fit': safe, 'legacy_fit': legacy}
        points.append(row)
        print(period, 'safe:', 'available' if safe['prediction'] is not None else safe['reason'],
              'legacy_converged:', legacy['converged'], flush=True)
    payload = {'schema_version': 'sarima_comparison_v1', 'status': 'exploratory_evaluated_unpublished',
               'forecast_approved': False, 'procurement_approved': False, 'activation_allowed': False,
               'scope': 'company_routine_itemized_net_sales_php_lead1_fixed_all_buyers',
               'identity': current, 'generated_at': datetime.now(timezone.utc).isoformat(),
               'revision': subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip(),
               'history': [{'period': helper.MONTHS[i], 'actual': float(routine[i]) if recorded[i] else None,
                            'recorded': bool(recorded[i])} for i in range(len(values))],
               'points': points, 'summaries': {stage: summarize([r for r in points if r['stage'] == stage], helper)
                                            for stage in ['development', 'retrospective']},
               'limitations': ['Previously inspected historical months; no untouched holdout or prospective accuracy.',
                               'Routine itemized PHP sales exclude large documents; these are not physical medicine quantities or complete company demand.',
                               'Safer constraints and scaling change the numerical specification; no tuning search was performed.',
                               'Warnings are retained. Unconverged/nonfinite fits are unavailable, never replaced with the reference.',
                               'No forecast interval, model activation or procurement approval.']}
    (HERE / 'payload.json').write_text(json.dumps(payload, indent=2, allow_nan=False) + '\n', encoding='utf-8')
    with (HERE / 'predictions.csv').open('w', newline='', encoding='utf-8') as fh:
        fields = ['period', 'origin_period', 'stage', 'lead_months', 'actual', 'mean_6', 'sarima', 'missing_reason']
        writer = csv.DictWriter(fh, fieldnames=fields, extrasaction='ignore')
        writer.writeheader()
        writer.writerows(points)
    print(json.dumps(payload['summaries'], indent=2))


if __name__ == '__main__':
    main()
