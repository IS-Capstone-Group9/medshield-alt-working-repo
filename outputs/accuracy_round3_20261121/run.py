"""Accuracy round 3: pooled global model, method per ingredient pattern, and an equal-weight ensemble (21 Nov 2026).

Why: about 40 registered methods did not beat mean_6. Company-level machine learning had about 81 monthly rows; the
ingredient grain (catalog v2, stable patterns, decision 024) gives a pooled panel instead. Not tried before: a global
model across ingredients, pattern-specific methods at ingredient level, and an ensemble of different model families.

Input: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0) joined to catalog v2. Company ROUTINE net PHP
(large-order flag 0, all products), 2020-01..2026-09, every month present. Split: medicine ingredients with a resolved
generic (routine net per ingredient r_g) and REST = company routine - sum of r_g. Target: company routine net of month
T, forecast at the end of T-1 (lead 1) using only months <= T-1. Test months 2024-01..2026-09 (33, as in earlier
rounds); development months 2022-01..2023-12 reported only (no selection).
Methods:
  REF      mean_6 of company routine.
  GLOBAL   sum over ingredients of an XGBoost forecast + mean_6 of REST. Per ingredient at origin s (= T-1):
           scale = mean of max(r_g, 0) over the 12 months to s (scale 0 -> forecast 0); target max(r_g[T], 0) / scale;
           features: max(r_g[s-k],0)/scale for k = 0..5, mean6/scale, std12/scale, demand months in the last 24, months
           since the last sale (capped 24), large-order share of the ingredient's trailing-24 total, calendar month of T.
           One model per December cutoff c (2021-12 .. 2025-12), trained on all ingredients and target months
           2021-01..c, serving target months of the following year. XGBoost settings: objective reg:absoluteerror,
           n_estimators 300, max_depth 4, learning_rate 0.05, subsample 0.8, colsample_bytree 0.8, min_child_weight 5,
           random_state 0, n_jobs 1. Forecast = scale * max(prediction, 0).
  SEGMENT  sum over ingredients of a pattern-specific forecast + mean_6 of REST. Origin-local Syntetos-Boylan pattern of
           max(r_g, 0) over the trailing 24 months (as decision 024): smooth or erratic -> mean_6 of r_g; intermittent or
           lumpy -> SBA (alpha 0.1 for size and interval, run on max(r_g,0) from 2020-01; initial size = first positive
           value, initial interval = months from 2020-01 to it, inclusive; forecast (1 - alpha/2) * size / interval);
           rare or none -> 0.
  THETA    classic Theta (theta = 2) on company routine 2020-01..T-1: OLS line a + b t; z = 2 y - (a + b t); simple
           exponential smoothing of z with alpha chosen on the grid 0.01..0.99 (step 0.01) by in-sample one-step squared
           error, level initialised at z[0]; forecast = 0.5 (a + b T) + 0.5 * SES level. (Component, not a challenger.)
  ENSEMBLE equal-weight mean of REF, THETA, GLOBAL and SEGMENT.
Checks for each challenger GLOBAL, SEGMENT, ENSEMBLE vs REF on the 33 test months (standard win rule, Bonferroni for
three challengers): moving-block bootstrap (blocks of 3, 2,000 resamples, seed 20261117) of mean |error challenger| -
|error REF| with the 96.67% interval (1.67th to 98.33rd percentile) entirely below 0; |normalized bias| <= 5%; lower total
absolute error than REF in both halves (first 16, last 17). PASS = all three.
Reported: WAPE and bias for every method (test and development); ingredient-level pooled WAPE of GLOBAL and SEGMENT vs
per-ingredient mean_6 on the test months (secondary, no pass).
A pass is retrospective (these months were inspected before) and makes the method eligible for a forward test only;
mean_6 stays the reference (decision 017). Disease and weather are not used.
"""
import csv
import hashlib
import json
import random
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
import xgboost as xgb

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
XGB_PARAMS = dict(objective='reg:absoluteerror', n_estimators=300, max_depth=4, learning_rate=0.05, subsample=0.8,
                  colsample_bytree=0.8, min_child_weight=5, random_state=0, n_jobs=1)


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); IX = {m: i for i, m in enumerate(M)}; N = len(M)
TEST, DEV = months('2024-01', '2026-09'), months('2022-01', '2023-12')
CUTOFFS = [IX[f'{y}-12'] for y in range(2021, 2026)]


def pattern(series):
    pos = [v for v in series if v > 0]; n = len(pos)
    if n == 0: return 'none'
    if n == 1: return 'rare'
    adi = len(series) / n; cv2 = (np.std(pos) / np.mean(pos)) ** 2
    return ('smooth' if cv2 < 0.49 else 'erratic') if adi < 1.32 else ('intermittent' if cv2 < 0.49 else 'lumpy')


def sba(y, alpha=0.1):
    pos = np.nonzero(y > 0)[0]
    if not len(pos): return 0.0
    z, p, q = y[pos[0]], pos[0] + 1.0, 1
    for v in y[pos[0] + 1:]:
        if v > 0: z += alpha * (v - z); p += alpha * (q - p); q = 1
        else: q += 1
    return (1 - alpha / 2) * z / p


def theta(y):
    t = np.arange(len(y)); b, a = np.polyfit(t, y, 1); z = 2 * y - (a + b * t); best = None
    for alpha in np.arange(0.01, 1.0, 0.01):
        lvl, sse = z[0], 0.0
        for v in z[1:]: sse += (v - lvl) ** 2; lvl += alpha * (v - lvl)
        if best is None or sse < best[0]: best = (sse, lvl)
    return 0.5 * (a + b * len(y)) + 0.5 * best[1]


def features(rp, l, s):
    sc = rp[s - 11:s + 1].mean()
    if sc <= 0: return None, 0.0
    w24 = rp[max(s - 23, 0):s + 1]; pos = np.nonzero(rp[:s + 1] > 0)[0]; since = min(s - pos[-1], 24) if len(pos) else 24
    t24 = (rp + l)[max(s - 23, 0):s + 1].sum(); ls = l[max(s - 23, 0):s + 1].sum() / t24 if t24 > 0 else 0.0
    return [rp[s - k] / sc for k in range(6)] + [rp[s - 5:s + 1].mean() / sc, rp[s - 11:s + 1].std() / sc,
            float((w24 > 0).sum()), float(since), ls, float(int(M[s + 1][5:]))], sc


def block_bootstrap(diffs, reps=2000, block=3, seed=20261117, lo=0.0167, hi=0.9833):
    rng = random.Random(seed); n = len(diffs); means = []
    for _ in range(reps):
        s = []
        while len(s) < n:
            k = rng.randrange(0, n - block + 1); s.extend(diffs[k:k + block])
        means.append(sum(s[:n]) / n)
    means.sort(); return means[int(lo * reps)], means[int(hi * reps) - 1]


def score(actual, fc):
    den = sum(abs(a) for a in actual)
    return {'wape_pct': 100 * sum(abs(f - a) for a, f in zip(actual, fc)) / den, 'bias_pct': 100 * sum(f - a for a, f in zip(actual, fc)) / den}


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    rows = list(csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')))
    if [m for m in M if m not in {r['period'] for r in rows}]: sys.exit('Missing months')
    C = np.zeros(N); R = defaultdict(lambda: np.zeros(N)); L = defaultdict(lambda: np.zeros(N))
    for x in rows:
        if x['period'] not in IX: continue
        i, v = IX[x['period']], float(x['net_php']); c = cat.get(x['normalized_product'].strip().upper(), {})
        med = c.get('reporting_category') == 'medicine' and c.get('generic_inn', '').strip()
        if x['large'] == '0':
            C[i] += v
            if med: R[c['generic_inn'].strip().lower()][i] += v
        elif med: L[c['generic_inn'].strip().lower()][i] += v
    ings = sorted(set(R) | set(L)); REST = C - sum(R[g] for g in ings)
    rp = {g: np.maximum(R[g], 0) for g in ings}
    models = {}
    for cut in CUTOFFS:
        X, y = [], []
        for g in ings:
            for s in range(IX['2020-12'], cut):
                f, sc = features(rp[g], L[g], s)
                if f is not None: X.append(f); y.append(rp[g][s + 1] / sc)
        models[cut] = xgb.XGBRegressor(**XGB_PARAMS).fit(np.array(X), np.array(y))
    targets = DEV + TEST; fc = {k: [] for k in ('REF', 'GLOBAL', 'SEGMENT', 'THETA', 'ENSEMBLE')}; actual = []
    ing_err = {'GLOBAL': [0.0, 0.0], 'SEGMENT': [0.0, 0.0], 'ING_MEAN6': [0.0, 0.0]}
    for T in targets:
        t = IX[T]; s = t - 1; model = models[max(c for c in CUTOFFS if c < t)]
        rest6 = REST[s - 5:s + 1].mean(); g_sum = seg_sum = 0.0
        for g in ings:
            f, sc = features(rp[g], L[g], s)
            gp = sc * max(float(model.predict(np.array([f]))[0]), 0.0) if f is not None else 0.0
            pat = pattern(list(rp[g][s - 23:s + 1]))
            sp = rp[g][s - 5:s + 1].mean() if pat in ('smooth', 'erratic') else sba(rp[g][:s + 1]) if pat in ('intermittent', 'lumpy') else 0.0
            g_sum += gp; seg_sum += sp
            if T in TEST:
                a = R[g][t]; m6 = R[g][s - 5:s + 1].mean()
                for k, v in (('GLOBAL', gp), ('SEGMENT', sp), ('ING_MEAN6', m6)): ing_err[k][0] += abs(v - a); ing_err[k][1] += abs(a)
        ref = C[s - 5:s + 1].mean(); th = theta(C[:s + 1]); glo = g_sum + rest6; seg = seg_sum + rest6
        for k, v in (('REF', ref), ('GLOBAL', glo), ('SEGMENT', seg), ('THETA', th), ('ENSEMBLE', (ref + th + glo + seg) / 4)): fc[k].append(v)
        actual.append(C[t])
    nd = len(DEV); res = {'rules_sha256': RULES_SHA, 'xgboost_version': xgb.__version__, 'ingredients': len(ings), 'test': {}, 'development': {}}
    for k in fc:
        res['test'][k] = score(actual[nd:], fc[k][nd:]); res['development'][k] = score(actual[:nd], fc[k][:nd])
    at = actual[nd:]; checks = {}
    for k in ('GLOBAL', 'SEGMENT', 'ENSEMBLE'):
        e, r_ = [abs(f - a) for a, f in zip(at, fc[k][nd:])], [abs(f - a) for a, f in zip(at, fc['REF'][nd:])]
        lo, hi = block_bootstrap([x - y for x, y in zip(e, r_)])
        halves = sum(e[:16]) < sum(r_[:16]) and sum(e[16:]) < sum(r_[16:])
        checks[k] = {'bootstrap_9667_interval': [lo, hi], 'interval_below_0': hi < 0, 'bias_within_5': abs(res['test'][k]['bias_pct']) <= 5,
                     'both_halves': halves, 'PASS': bool(hi < 0 and abs(res['test'][k]['bias_pct']) <= 5 and halves)}
    res['checks'] = checks
    res['ingredient_level_test_wape_pct'] = {k: 100 * v[0] / v[1] for k, v in ing_err.items()}
    res['monthly_test'] = [{'month': T, 'actual': a, **{k: fc[k][nd + i] for k in fc}} for i, (T, a) in enumerate(zip(TEST, at))]
    res['forecast_approved'] = False
    plain = lambda o: o.item() if hasattr(o, 'item') else str(o)
    (HERE / 'results.json').write_text(json.dumps(res, indent=1, default=plain), encoding='utf-8')
    print(json.dumps({k: res[k] for k in ('test', 'development', 'checks', 'ingredient_level_test_wape_pct')}, indent=1, default=plain))
