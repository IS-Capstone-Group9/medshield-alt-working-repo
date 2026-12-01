"""Retest archived forecast estimators on reconciled medicine and supply targets."""
import importlib.util
import json
import math
from pathlib import Path
import sys
import warnings

import numpy as np
from statsmodels.tsa.statespace.sarimax import SARIMAX

HERE = Path(__file__).resolve().parent


def load(name, relative):
    spec = importlib.util.spec_from_file_location(name, HERE.parent / relative)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


pilot = load('pilot', 'pharma_scope_pilot_20261121/run.py')
benchmark = load('benchmark', 'multiscale_benchmark_20261121/run.py')
prep = load('prep', 'preprocessing_round_20261121/run.py')
trans = load('trans', 'transformation_round2_20261121/run.py')
HISTORY = benchmark.M
LABELS = [m + '-01' for m in HISTORY]
PREPROCESS = ('LOG', 'DEFL', 'CAP', 'WDAY', 'DEFL_WDAY')
TRANSFORM_MODELS = ('MEAN6', 'THETA', 'RIDGE')
BOX = ('BOX_0.25', 'BOX_0.50', 'BOX_0.75')
EXTRA = ['SES_FIXED', 'CALENDAR_SARIMAX', 'CALENDAR_SARIMA_CONTROL', 'STL_MEAN6', *BOX]
EXTRA += [f'{m}_{p}' for m in TRANSFORM_MODELS for p in PREPROCESS]


def calendar_model(h, weekday):
    n = len(h)
    scale = max(float(np.median(np.abs(h))), 1.0)
    exog = prep.WD[:n, None] if weekday else None
    fitted = SARIMAX(h / scale, exog=exog, order=(0, 1, 1), seasonal_order=(0, 1, 1, 12),
                     enforce_stationarity=True, enforce_invertibility=True).fit(disp=False)
    prediction = fitted.get_forecast(1, exog=prep.WD[n:n + 1, None] if weekday else None)
    return float(prediction.predicted_mean[0] * scale)


def predict(model, data, t, known_prices, stats):
    h = data[:t]
    if model == 'COMBO':
        return float(np.mean([stats[k] for k in ('MEAN6', 'SES', 'THETA', 'HOLT_DAMPED')]))
    if model in benchmark.SERIES_ML:
        return benchmark.series_ml(model, h, t)
    if model == 'SES_FIXED':
        return pilot.forecasts(h.tolist())['ses_0_30']
    if model.startswith('CALENDAR_'):
        return calendar_model(h, model == 'CALENDAR_SARIMAX')
    if model.startswith('BOX_'):
        return trans.boxcox_fc('MEAN6', float(model[4:]), h)
    if model == 'STL_MEAN6':
        return trans.stl_fc('MEAN6', h)
    if model not in benchmark.MONTHLY_STAT:
        method, pipe = model.split('_', 1)
        if pipe == 'LOG' and min(h) <= 0:
            raise ValueError('log requires strictly positive training sales')
        transformed, restore = prep.transform(data, t - 1, t, pipe, known_prices)
        estimate = prep.ridge_forecast(transformed, t - 1, pipe == 'LOG') if method == 'RIDGE' else \
            benchmark.stat_forecast(method, transformed, 12, LABELS)
        return restore(estimate)
    return benchmark.stat_forecast(model, h, 12, LABELS)


def pooled(history, large, targets):
    forecasts = {m: {} for m in benchmark.POOLED_ML}
    for model in forecasts:
        for cut in benchmark.CUTOFFS:
            next_cut = next((other for other in benchmark.CUTOFFS if other > cut), len(HISTORY) - 1)
            train_x, train_y = [], []
            for key, values in history.items():
                for origin in range(benchmark.IX['2020-12'], cut):
                    feature, scale = benchmark.features(np.maximum(values, 0), large[key], origin)
                    if feature is not None:
                        train_x.append(feature)
                        train_y.append(max(values[origin + 1], 0) / scale)
            fit = benchmark.ml_model(model).fit(np.asarray(train_x), np.asarray(train_y))
            for t in (p for p in targets if cut < p <= next_cut):
                feature, scale = benchmark.features(np.maximum(history['target'], 0), large['target'], t - 1)
                forecasts[model][t] = float(scale * max(0., fit.predict(np.asarray([feature]))[0])) if feature is not None else None
    return forecasts


def metrics(actual, predictions, indices):
    known = [t for t in indices if predictions.get(t) is not None]
    errors = [predictions[t] - actual[t] for t in known]
    denom = sum(abs(actual[t]) for t in known)
    return {'cases': len(known), 'expected': len(indices),
            'wape': 100 * sum(map(abs, errors)) / denom if denom else None,
            'bias': 100 * sum(errors) / denom if denom else None,
            'mae_php': float(np.mean(np.abs(errors))) if errors else None}


def run(category, order):
    source, _, by_category, _ = pilot.load_sales()
    arrays = {key: np.asarray([float(value[m]) for m in HISTORY]) for key, value in by_category.items()}
    data = arrays[category, order]
    targets = benchmark.DEV_M + benchmark.TEST_M
    prices = prep.load_index()
    methods = benchmark.MONTHLY_STAT + benchmark.SERIES_ML + EXTRA
    predictions = {m: {} for m in methods}
    errors, notices = {}, {}
    for t in targets:
        for method in methods:
            with warnings.catch_warnings(record=True) as seen:
                warnings.simplefilter('always')
                try:
                    point = float(predict(method, data, t, prices, {m: p.get(t) for m, p in predictions.items()}))
                    if not math.isfinite(point) or abs(point) > 10 * max(np.max(np.abs(data[:t])), 1):
                        raise ValueError('nonfinite or exceeds benchmark plausibility guard')
                except Exception as exc:
                    point = None
                    errors.setdefault(method, {})[HISTORY[t]] = f'{type(exc).__name__}: {exc}'
                if seen:
                    notices.setdefault(method, {})[HISTORY[t]] = sorted({w.category.__name__ for w in seen})
            predictions[method][t] = point
    if order == 'routine':
        other = next(c for c in pilot.CATEGORIES if c != category)
        group = {key: arrays[c, 'routine'] for key, c in [('target', category), ('peer', other)]}
        large = {key: arrays[c, 'all_itemized'] - group[key] for key, c in [('target', category), ('peer', other)]}
        predictions.update(pooled(group, large, targets))
    reference = predictions['MEAN6']
    test = benchmark.TEST_M
    rows = {}
    for m, forecast in predictions.items():
        assessment = metrics(data, forecast, test)
        row = {'assessment': assessment, 'development': metrics(data, forecast, benchmark.DEV_M),
               'recent_2026': metrics(data, forecast, test[-9:]),
               'paired_reference': metrics(data, reference, [t for t in test if forecast.get(t) is not None]),
               'historical_pass': None}
        if m != 'MEAN6' and assessment['cases'] == len(test):
            paired = [abs(forecast[t] - data[t]) - abs(reference[t] - data[t]) for t in test]
            interval = benchmark.block_bootstrap(paired, len(predictions) - 1, 3)
            halves = [sum(paired[:16]), sum(paired[16:])]
            row.update(interval_php=interval, half_difference_php=halves,
                       historical_pass=bool(interval[1] < 0 and abs(assessment['bias']) <= 5 and max(halves) < 0))
        rows[m] = row
    path = HERE / f'{category}_{order}.json'
    path.write_text(json.dumps({'source': source, 'category': category, 'order': order, 'models': rows,
                                'failed_fits': errors, 'warnings': notices, 'approved': False,
                                'coverage': {HISTORY[t]: 'partial_company_itemization' if HISTORY[t] < '2026-01' else '2026_available' for t in test},
                                'actual': {HISTORY[t]: data[t] for t in targets},
                                'forecast': {m: {HISTORY[t]: x for t, x in f.items()} for m, f in predictions.items()}},
                               indent=2, allow_nan=False) + '\n', encoding='utf-8')
    print(path.name, len(rows), 'settings', flush=True)


if __name__ == '__main__':
    run(*sys.argv[1:])
