"""Small origin-only sales adaptation candidates; no activation or data access."""
import hashlib
import json
import math

import numpy as np

CONFIGS = [
    dict(id='recent_weighted_6', family='Recent-weighted mean', kind='weighted'),
    *[dict(id=f'ses_{a}', family='Exponential smoothing', kind='ses', alpha=a) for a in [.2, .5, .8]],
    *[dict(id=f'bias_mean6_{k}', family='Residual-corrected mean', kind='bias', residual_window=k) for k in [6, 12]],
    *[dict(id=f'local_ridge_{a}', family='Local-scale Ridge', kind='ridge', alpha=a) for a in [1, 10, 100]],
]
REFERENCE = dict(id='mean_6', family='Reference', kind='reference')


def mean(values):
    return sum(values) / len(values)


def contiguous_prefix(history, target):
    previous = history[:target]
    start = max((i + 1 for i, v in enumerate(previous) if v is None), default=0)
    return previous[start:], start


def features(values):
    if len(values) < 12:
        raise ValueError('Twelve prior observations required')
    scale = mean([abs(v) for v in values[-6:]])
    if not math.isfinite(scale) or scale <= 0:
        raise ValueError('Positive origin-local scale required')
    return [values[-1] / scale, mean(values[-3:]) / scale, mean(values[-12:]) / scale], scale


def predict(values, config):
    if len(values) < 24 or not all(math.isfinite(v) for v in values):
        raise ValueError('At least24 finite contiguous observations required')
    kind = config['kind']
    info = {}
    if kind == 'reference':
        return mean(values[-6:]), info
    if kind == 'weighted':
        return sum((i + 1) * v for i, v in enumerate(values[-6:])) / 21, info
    if kind == 'ses':
        a, level = config['alpha'], values[0]
        for v in values[1:]:
            level = (1 - a) * level + a * v
        return level, dict(alpha=a, initial_level=values[0], final_level=level)
    if kind == 'bias':
        k = config['residual_window']
        residuals = [values[j] - mean(values[j - 6:j]) for j in range(6, len(values))][-k:]
        if len(residuals) != k:
            raise ValueError('Insufficient completed residuals')
        raw = mean(residuals)
        cap = .25 * mean([abs(v) for v in values[-12:]])
        correction = max(-cap, min(cap, raw))
        return mean(values[-6:]) + correction, dict(residuals=residuals, raw_correction=raw, cap=cap, applied_correction=correction)
    if kind != 'ridge':
        raise ValueError('Unknown specification')
    training = []
    for j in range(max(12, len(values) - 36), len(values)):
        x, scale = features(values[:j])
        training.append(dict(index=j, features=x, target=values[j] / scale, scale=scale))
    if len(training) < 12:
        raise ValueError('At least12 training rows required')
    x = np.array([r['features'] for r in training], dtype=float)
    y = np.array([r['target'] for r in training], dtype=float)
    center, spread, intercept = x.mean(axis=0), x.std(axis=0), float(y.mean())
    spread[spread == 0] = 1
    z = (x - center) / spread
    beta = np.linalg.solve(z.T @ z + config['alpha'] * np.eye(3), z.T @ (y - intercept))
    current, scale = features(values)
    normalized = float(((np.array(current) - center) / spread) @ beta + intercept)
    prediction = normalized * scale
    if not math.isfinite(prediction):
        raise ValueError('Nonfinite forecast')
    info = dict(training=training, feature_center=center.tolist(), feature_spread=spread.tolist(), intercept=intercept, coefficients=beta.tolist(), current_features=current, current_scale=scale, normalized_prediction=normalized)
    return prediction, info


def forecast_at(history, target, config):
    if config['kind'] == 'reference':
        values = [v for v in history[:target] if v is not None]
        if len(values) < 6:
            return dict(prediction=None, reason='Insufficient reference history')
        return dict(prediction=mean(values[-6:]), trace={})
    values, start = contiguous_prefix(history, target)
    digest = hashlib.sha256(json.dumps(values, allow_nan=False).encode()).hexdigest()
    try:
        prediction, trace = predict(values, config)
        return dict(prediction=prediction, trace=dict(history_start_index=start, history_end_index=target - 1, history_n=len(values), history_sha256=digest, **trace))
    except (ValueError, FloatingPointError, np.linalg.LinAlgError) as error:
        return dict(prediction=None, reason=str(error), trace=dict(history_start_index=start, history_end_index=target - 1, history_sha256=digest))


def choose(dev_metrics, configs):
    eligible = [c for c in configs if dev_metrics[c['id']]['complete'] and dev_metrics[c['id']]['wape_pct'] is not None]
    return min(eligible, key=lambda c: dev_metrics[c['id']]['wape_pct'])['id'] if eligible else None
