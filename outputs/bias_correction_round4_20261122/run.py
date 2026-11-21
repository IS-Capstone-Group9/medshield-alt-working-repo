"""Accuracy round 4: bias corrections for the two near-misses (22 Nov 2026).

Why: two earlier challengers had good shape but large bias. Log mean_6 had the lowest test error on routine sales
(preprocessing round, pharma retest) but under-forecast, as expected from converting a log mean back to pesos. The
global XGBoost model was ~9 points more accurate per ingredient (round 3) but its median objective made the summed total
fall 41% short. This round tests one pre-specified correction for each, with no parameter chosen on test months.

Input: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0) joined to catalog v2, as round 3. Target: company
ROUTINE net PHP (large-order flag 0, all products), month T, forecast at the end of T-1 (lead 1) using only months
<= T-1. Test months 2024-01..2026-09 (33, as in earlier rounds); development months 2022-01..2023-12 reported only (no
selection). If any company routine month in 2020-01..2026-09 is <= 0 the run stops (log undefined).
Methods:
  REF      mean_6 of company routine (decision 017 reference).
  LOG_SM   log mean_6 with Duan smearing. g(s) = exp(mean of ln C over months s-5..s). Residuals e_j = ln C[j] -
           mean of ln C over j-6..j-1, for every target month j from 2020-07 to s (all history available at origin s;
           no window or weight is tuned). Smearing factor k(s) = mean of exp(e_j). Forecast = k(s) * g(s).
           LOG_RAW = g(s) is reported as a component, not a challenger.
  GLOBAL_TW  as round 3 GLOBAL (same ingredient split, REST = company routine - sum of medicine ingredients, features,
           scale, December cutoffs 2021-12..2025-12, mean_6 of REST) but objective reg:tweedie with
           tweedie_variance_power 1.5; all other XGBoost settings identical (n_estimators 300, max_depth 4,
           learning_rate 0.05, subsample 0.8, colsample_bytree 0.8, min_child_weight 5, random_state 0, n_jobs 1).
           Forecast per ingredient = scale * max(prediction, 0).
  GLOBAL_RS  round 3 GLOBAL (objective reg:absoluteerror, identical settings) with an out-of-sample ratio correction
           of the ingredient sum. For target T, served months are the previous 12 target months j (T-12..T-1) whose
           serving model (latest cutoff < j) differs from training on j, i.e. j >= 2022-01. Factor = sum over served j
           of actual ingredient routine total (sum of r_g[j], signed) / sum of that GLOBAL ingredient forecast for j;
           factor = 1 if no served month or the forecast sum is <= 0. Forecast = factor * GLOBAL ingredient sum +
           mean_6 of REST.
Checks for each challenger LOG_SM, GLOBAL_TW, GLOBAL_RS vs REF on the 33 test months (standard win rule, Bonferroni for
three challengers): moving-block bootstrap (blocks of 3, 2,000 resamples, seed 20261117) of mean |error challenger| -
|error REF| with the 96.67% interval (1.67th to 98.33rd percentile) entirely below 0; |normalized bias| <= 5%; lower
total absolute error than REF in both halves (first 16, last 17). PASS = all three.
Reported: WAPE and bias for every method (test and development), including LOG_RAW and round-3 GLOBAL uncorrected
(component); smearing factor range; GLOBAL_RS factor range; ingredient-level pooled WAPE of GLOBAL_TW vs per-ingredient
mean_6 (secondary, no pass).
Decision on result (Adrian, 22 Nov 2026): if LOG_SM passes, it replaces mean_6 as the forecast reference under decision
017's rule (a pre-registered challenger that beats mean_6 on held-out months). The test months were inspected in earlier
rounds, so a pass is retrospective and is disclosed as such. A GLOBAL_* pass makes that method eligible for the
ingredient-level stock work (SO4) and is not a company reference. Disease and weather are not used.
"""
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

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
BASE = dict(n_estimators=300, max_depth=4, learning_rate=0.05, subsample=0.8, colsample_bytree=0.8,
            min_child_weight=5, random_state=0, n_jobs=1)
PARAMS = {'abs': dict(objective='reg:absoluteerror', **BASE),
          'tw': dict(objective='reg:tweedie', tweedie_variance_power=1.5, **BASE)}


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); IX = {m: i for i, m in enumerate(M)}; N = len(M)
TEST, DEV = months('2024-01', '2026-09'), months('2022-01', '2023-12')
CUTOFFS = [IX[f'{y}-12'] for y in range(2021, 2026)]


def log_forecasts(C, s):
    """Return (LOG_RAW, LOG_SM, smearing factor) at origin s, using C[0..s] only."""
    lc = np.log(C[:s + 1])
    g = math.exp(lc[s - 5:s + 1].mean())
    res = [lc[j] - lc[j - 6:j].mean() for j in range(6, s + 1)]
    k = float(np.mean(np.exp(res)))
    return g, k * g, k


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
    return {'wape_pct': 100 * sum(abs(f - a) for a, f in zip(actual, fc)) / den,
            'bias_pct': 100 * sum(f - a for a, f in zip(actual, fc)) / den}


def load():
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
    return C, R, L


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    if (HERE / 'results.json').exists():
        sys.exit('results.json exists; one execution only')
    C, R, L = load()
    if (C <= 0).any(): sys.exit('Non-positive company routine month; log undefined')
    ings = sorted(set(R) | set(L)); REST = C - sum(R[g] for g in ings)
    rp = {g: np.maximum(R[g], 0) for g in ings}
    models = {k: {} for k in PARAMS}
    for cut in CUTOFFS:
        X, y = [], []
        for g in ings:
            for s in range(IX['2020-12'], cut):
                f, sc = features(rp[g], L[g], s)
                if f is not None: X.append(f); y.append(rp[g][s + 1] / sc)
        for k, p in PARAMS.items():
            models[k][cut] = xgb.XGBRegressor(**p).fit(np.array(X), np.array(y))

    # Ingredient sums for every target month from 2022-01 (needed for GLOBAL_RS served months).
    ing_sum = {k: {} for k in PARAMS}; ing_actual = {}; ing_err = {'GLOBAL_TW': [0.0, 0.0], 'ING_MEAN6': [0.0, 0.0]}
    for T in months('2022-01', '2026-09'):
        t = IX[T]; s = t - 1; cut = max(c for c in CUTOFFS if c < t)
        ing_actual[T] = sum(R[g][t] for g in ings)
        for k in PARAMS:
            tot = 0.0
            for g in ings:
                f, sc = features(rp[g], L[g], s)
                p = sc * max(float(models[k][cut].predict(np.array([f]))[0]), 0.0) if f is not None else 0.0
                tot += p
                if k == 'tw' and T in TEST:
                    a = R[g][t]; m6 = R[g][s - 5:s + 1].mean()
                    ing_err['GLOBAL_TW'][0] += abs(p - a); ing_err['GLOBAL_TW'][1] += abs(a)
                    ing_err['ING_MEAN6'][0] += abs(m6 - a); ing_err['ING_MEAN6'][1] += abs(a)
            ing_sum[k][T] = tot

    targets = DEV + TEST
    fc = {k: [] for k in ('REF', 'LOG_RAW', 'LOG_SM', 'GLOBAL', 'GLOBAL_TW', 'GLOBAL_RS')}; actual = []
    smear, rs_factor = [], []
    for T in targets:
        t = IX[T]; s = t - 1; rest6 = REST[s - 5:s + 1].mean()
        raw, sm, k = log_forecasts(C, s); smear.append(k)
        served = [M[j] for j in range(t - 12, t) if M[j] >= '2022-01']
        num = sum(ing_actual[j] for j in served); den = sum(ing_sum['abs'][j] for j in served)
        factor = num / den if served and den > 0 else 1.0; rs_factor.append(factor)
        for name, v in (('REF', C[s - 5:s + 1].mean()), ('LOG_RAW', raw), ('LOG_SM', sm),
                        ('GLOBAL', ing_sum['abs'][T] + rest6), ('GLOBAL_TW', ing_sum['tw'][T] + rest6),
                        ('GLOBAL_RS', factor * ing_sum['abs'][T] + rest6)):
            fc[name].append(v)
        actual.append(C[t])

    nd = len(DEV)
    res = {'rules_sha256': RULES_SHA, 'xgboost_version': xgb.__version__, 'ingredients': len(ings), 'test': {}, 'development': {}}
    for k in fc:
        res['test'][k] = score(actual[nd:], fc[k][nd:]); res['development'][k] = score(actual[:nd], fc[k][:nd])
    at = actual[nd:]; checks = {}
    for k in ('LOG_SM', 'GLOBAL_TW', 'GLOBAL_RS'):
        e = [abs(f - a) for a, f in zip(at, fc[k][nd:])]; r_ = [abs(f - a) for a, f in zip(at, fc['REF'][nd:])]
        lo, hi = block_bootstrap([x - y for x, y in zip(e, r_)])
        halves = sum(e[:16]) < sum(r_[:16]) and sum(e[16:]) < sum(r_[16:])
        checks[k] = {'bootstrap_9667_interval': [lo, hi], 'interval_below_0': hi < 0,
                     'bias_within_5': abs(res['test'][k]['bias_pct']) <= 5, 'both_halves': halves,
                     'PASS': bool(hi < 0 and abs(res['test'][k]['bias_pct']) <= 5 and halves)}
    res['checks'] = checks
    res['smearing_factor_test'] = [min(smear[nd:]), max(smear[nd:])]
    res['rs_factor_test'] = [min(rs_factor[nd:]), max(rs_factor[nd:])]
    res['ingredient_level_test_wape_pct'] = {k: 100 * v[0] / v[1] for k, v in ing_err.items()}
    res['monthly_test'] = [{'month': T, 'actual': a, **{k: fc[k][nd + i] for k in fc}} for i, (T, a) in enumerate(zip(TEST, at))]
    res['forecast_approved'] = False
    plain = lambda o: o.item() if hasattr(o, 'item') else str(o)
    (HERE / 'results.json').write_text(json.dumps(res, indent=1, default=plain), encoding='utf-8')
    print(json.dumps({k: res[k] for k in ('test', 'development', 'checks', 'smearing_factor_test', 'rs_factor_test', 'ingredient_level_test_wape_pct')}, indent=1, default=plain))
