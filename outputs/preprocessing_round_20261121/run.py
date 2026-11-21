"""Preprocessing and scale round: transforms selected on development months, tested once (21 November 2026).

Why: no registered study used a log transform, outlier capping, inflation adjustment or working-day adjustment as
preprocessing. This tests them for four models with selection on development months only.

Input: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0) + catalog v2; company ROUTINE net PHP (large flag 0,
all products, positive in every month), 2020-01..2026-09. Lead 1: target month T forecast from months <= T-1 = s.
Development targets 2022-01..2023-12 (24); test targets 2024-01..2026-09 (33, as in earlier rounds).
Price index: ../external_sources_20261118/clean/psa_cpi_health_monthly.csv, geography Quezon, commodity
"06.1.1.1 - Medicines, vaccines and other pharmaceutical preparations (ND)", 2018 = 100. The index of month k is
treated as known at the end of month k; after the last available month (2025-12 in this extract) the last value is carried
forward (so the adjustment is flat through 2026; disclosed).
Pipelines (transform the model's input history; invert for the target):
  RAW        none.
  LOG        x = ln y; back-transform exp(f) * smear, smear = mean of exp(ln y_k - mean6_ln(k)) over the 24 months to s
             (Duan smearing on a mean_6 residual proxy; months before 2020-07 have no six-month history and are
             skipped). Company models only.
  DEFL       x = y / index(k) * 100; forecast * index(s) / 100 (index carried forward as above).
  CAP        each history value capped at median + 3 * 1.4826 * MAD of the 24 months to s, and floored at
             max(median - 3 * 1.4826 * MAD, 0); no capping when MAD = 0. Origin-local. Company models only.
  WDAY       x = y / weekdays(k) (Monday-Friday count); forecast * weekdays(T). Public holidays ignored.
  DEFL_WDAY  DEFL then WDAY.
Models:
  MEAN6   mean of the last 6 transformed values.
  THETA   classic Theta (theta = 2) as in accuracy round 3, on the transformed history from 2020-01.
  RIDGE   sklearn Ridge(alpha = 1.0) on the transformed company series: target x[t] / sc, features x[t-1..t-12] / sc,
          sc = mean of x[t-12..t-1] (sc = 1 for LOG); training targets 2021-01..s (expanding); forecast x_hat[T] * sc_T.
  GLOBAL  ingredient-level XGBoost as in accuracy round 3 but objective reg:squarederror (other settings unchanged), on
          transformed ingredient series (RAW, DEFL, WDAY, DEFL_WDAY only; LOG and CAP are not defined for zero-heavy
          series), summed, plus MEAN6 of REST under the same pipeline; retrained at each December cutoff.
Selection: for each model, the pipeline with the lowest development WAPE (ties: earlier in the order listed) is frozen.
Each selected configuration other than plain MEAN6/RAW (the reference) is a challenger. Win rule vs REF on the 33 test
months, Bonferroni for 4 models: moving-block bootstrap (blocks of 3, 2,000 resamples, seed 20261117) 97.5% interval
(1.25th to 98.75th percentile) of mean |error challenger| - |error REF| entirely below 0; |normalized bias| <= 5%; lower total
absolute error than REF in both halves (first 16, last 17). PASS = all three.
Reported: development and test WAPE and bias for every model x pipeline (the full grid; only the frozen selections can
pass). A pass is retrospective (these months were inspected before) and makes the configuration eligible for a forward
test only; mean_6 stays the reference (decision 017). No disease or weather input.
"""
import calendar
import csv
import hashlib
import json
import math
import random
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
import xgboost as xgb
from sklearn.linear_model import Ridge

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
PIPES = ('RAW', 'LOG', 'DEFL', 'CAP', 'WDAY', 'DEFL_WDAY')
GLOBAL_PIPES = ('RAW', 'DEFL', 'WDAY', 'DEFL_WDAY')
XGB_PARAMS = dict(objective='reg:squarederror', n_estimators=300, max_depth=4, learning_rate=0.05, subsample=0.8,
                  colsample_bytree=0.8, min_child_weight=5, random_state=0, n_jobs=1)


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); IX = {m: i for i, m in enumerate(M)}; N = len(M)
DEV, TEST = months('2022-01', '2023-12'), months('2024-01', '2026-09')
CUTOFFS = [IX[f'{y}-12'] for y in range(2021, 2026)]
WD = np.array([sum(1 for d in range(1, calendar.monthrange(int(m[:4]), int(m[5:]))[1] + 1)
                   if calendar.weekday(int(m[:4]), int(m[5:]), d) < 5) for m in M], float)


def load_index():
    rows = [r for r in csv.DictReader(open(O / 'external_sources_20261118' / 'clean' / 'psa_cpi_health_monthly.csv', encoding='utf-8'))
            if r['geography'] == 'Quezon' and r['commodity'].startswith('06.1.1.1')]
    v = {r['month']: float(r['cpi_2018_100']) for r in rows}; out = np.zeros(N); last = None
    for i, m in enumerate(M):
        last = v.get(m, last)
        if last is None: raise SystemExit(f'No price index at {m}')
        out[i] = last
    return out


def theta(y):
    t = np.arange(len(y)); b, a = np.polyfit(t, y, 1); z = 2 * y - (a + b * t); best = None
    for alpha in np.arange(0.01, 1.0, 0.01):
        lvl, sse = z[0], 0.0
        for v in z[1:]: sse += (v - lvl) ** 2; lvl += alpha * (v - lvl)
        if best is None or sse < best[0]: best = (sse, lvl)
    return 0.5 * (a + b * len(y)) + 0.5 * best[1]


def transform(y, s, T, pipe, idx):
    """Return (history x[0..s], inverse function for a forecast of T)."""
    h = y[:s + 1].astype(float).copy()
    if pipe == 'LOG':
        x = np.log(h); res = [x[k] - x[k - 6:k].mean() for k in range(max(s - 23, 6), s + 1)]
        smear = float(np.mean(np.exp(res))); return x, lambda f: math.exp(f) * smear
    if pipe == 'CAP':
        w = h[s - 23:s + 1]; med = float(np.median(w)); mad = float(np.median(np.abs(w - med)))
        if mad > 0: h = np.clip(h, max(med - 3 * 1.4826 * mad, 0.0), med + 3 * 1.4826 * mad)
        return h, lambda f: f
    sc = np.ones(s + 1); out = 1.0
    if pipe in ('DEFL', 'DEFL_WDAY'): sc = sc * idx[:s + 1] / 100; out *= idx[s] / 100
    if pipe in ('WDAY', 'DEFL_WDAY'): sc = sc * WD[:s + 1]; out *= WD[T]
    return h / sc, lambda f: f * out


def ridge_forecast(x, s, log):
    X, Y = [], []
    for t in range(IX['2021-01'], s + 1):
        sc = 1.0 if log else x[t - 12:t].mean(); X.append(x[t - 12:t][::-1] / sc); Y.append(x[t] / sc)
    m = Ridge(alpha=1.0).fit(np.array(X), np.array(Y)); sc = 1.0 if log else x[s - 11:s + 1].mean()
    return float(m.predict(np.array([x[s - 11:s + 1][::-1] / sc]))[0]) * sc


def features(rp, l, s):
    sc = rp[s - 11:s + 1].mean()
    if sc <= 0: return None, 0.0
    w24 = rp[max(s - 23, 0):s + 1]; pos = np.nonzero(rp[:s + 1] > 0)[0]; since = min(s - pos[-1], 24) if len(pos) else 24
    t24 = (rp + l)[max(s - 23, 0):s + 1].sum(); ls = l[max(s - 23, 0):s + 1].sum() / t24 if t24 > 0 else 0.0
    return [rp[s - k] / sc for k in range(6)] + [rp[s - 5:s + 1].mean() / sc, rp[s - 11:s + 1].std() / sc,
            float((w24 > 0).sum()), float(since), ls, float(int(M[s + 1][5:]))], sc


def block_bootstrap(diffs, reps=2000, block=3, seed=20261117, lo=0.0125, hi=0.9875):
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
    idx = load_index()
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
    ings = sorted(set(R) | set(L)); REST = C - sum(R[g] for g in ings); rp = {g: np.maximum(R[g], 0) for g in ings}
    targets = DEV + TEST; actual = [C[IX[T]] for T in targets]; fc = defaultdict(list)
    # company models
    for T in targets:
        t = IX[T]; s = t - 1
        for pipe in PIPES:
            x, inv = transform(C, s, t, pipe, idx)
            fc[('MEAN6', pipe)].append(inv(float(x[s - 5:s + 1].mean())))
            fc[('THETA', pipe)].append(inv(theta(x)))
            fc[('RIDGE', pipe)].append(inv(ridge_forecast(x, s, pipe == 'LOG')))
    # global model per pipeline (fixed per-month transforms: index known at month-end, weekdays)
    for pipe in GLOBAL_PIPES:
        div = np.ones(N)
        if pipe in ('DEFL', 'DEFL_WDAY'): div = div * idx / 100
        if pipe in ('WDAY', 'DEFL_WDAY'): div = div * WD
        tr = {g: rp[g] / div for g in ings}; restx = REST / div; models = {}
        for cut in CUTOFFS:
            X, y = [], []
            for g in ings:
                for s in range(IX['2020-12'], cut):
                    f, sc = features(tr[g], L[g], s)
                    if f is not None: X.append(f); y.append(tr[g][s + 1] / sc)
            models[cut] = xgb.XGBRegressor(**XGB_PARAMS).fit(np.array(X), np.array(y))
        for T in targets:
            t = IX[T]; s = t - 1; model = models[max(c for c in CUTOFFS if c < t)]; tot = 0.0
            for g in ings:
                f, sc = features(tr[g], L[g], s)
                if f is not None: tot += sc * max(float(model.predict(np.array([f]))[0]), 0.0)
            # invert with the divisor of T as known at s: index carried from s, weekdays of T
            mult = (idx[s] / 100 if pipe in ('DEFL', 'DEFL_WDAY') else 1.0) * (WD[t] if pipe in ('WDAY', 'DEFL_WDAY') else 1.0)
            fc[('GLOBAL', pipe)].append((tot + restx[s - 5:s + 1].mean()) * mult)
    nd = len(DEV); grid = {}
    for (model, pipe), f in fc.items():
        grid[f'{model}/{pipe}'] = {'development': score(actual[:nd], f[:nd]), 'test': score(actual[nd:], f[nd:])}
    selected = {}
    for model, pipes in (('MEAN6', PIPES), ('THETA', PIPES), ('RIDGE', PIPES), ('GLOBAL', GLOBAL_PIPES)):
        selected[model] = min(pipes, key=lambda p: (grid[f'{model}/{p}']['development']['wape_pct'], pipes.index(p)))
    at = actual[nd:]; ref = fc[('MEAN6', 'RAW')][nd:]; checks = {}
    for model, pipe in selected.items():
        if model == 'MEAN6' and pipe == 'RAW':
            checks[model] = {'selected': pipe, 'note': 'reference selected; no challenger'}; continue
        f = fc[(model, pipe)][nd:]; e = [abs(a - b) for a, b in zip(at, f)]; r_ = [abs(a - b) for a, b in zip(at, ref)]
        lo, hi = block_bootstrap([x - y for x, y in zip(e, r_)]); bias = grid[f'{model}/{pipe}']['test']['bias_pct']
        halves = sum(e[:16]) < sum(r_[:16]) and sum(e[16:]) < sum(r_[16:])
        checks[model] = {'selected': pipe, 'test': grid[f'{model}/{pipe}']['test'], 'bootstrap_975_interval': [lo, hi],
                         'interval_below_0': hi < 0, 'bias_within_5': abs(bias) <= 5, 'both_halves': halves,
                         'PASS': bool(hi < 0 and abs(bias) <= 5 and halves)}
    res = {'rules_sha256': RULES_SHA, 'xgboost_version': xgb.__version__, 'index_last_month_available': '2025-12',
           'reference_test': grid['MEAN6/RAW']['test'], 'selected': selected, 'checks': checks, 'grid': grid, 'forecast_approved': False}
    plain = lambda o: o.item() if hasattr(o, 'item') else str(o)
    (HERE / 'results.json').write_text(json.dumps(res, indent=1, default=plain), encoding='utf-8')
    print(json.dumps({k: res[k] for k in ('reference_test', 'selected', 'checks')}, indent=1, default=plain))
    for k, v in sorted(grid.items()): print(f"{k:18} dev {v['development']['wape_pct']:6.2f}  test {v['test']['wape_pct']:6.2f}  bias {v['test']['bias_pct']:7.2f}")
