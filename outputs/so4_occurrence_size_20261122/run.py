"""SO4 third test: occurrence x size stock target (OCC) vs the single policy (22 Nov 2026).

Why: the targets that predicted well are events and ranges (sell-next-month P5: AUC 0.87; quarterly range; large-order
chance), not exact amounts. OCC replaces the single policy's demand input (6-month mean plus error buffer) with an
occurrence x size distribution; everything else is unchanged. Sequential test, disclosed: designed after two SO4 tests on
the same months (so4_segment_policy_20261121, so4_hybrid_xgb_20261121), so it is retrospective and exploratory. The
ingredient grain (246 medicine ingredients) is kept from those tests; P5 itself was tested at family grain.

Inputs, scope, months, demand definitions, lead time (P = 1 + 14/30), simulation (monthly review; order at end of m-1
arrives at start of m; first expiry, first out; lost sales; initial stock = S at 2021-12; expiry counted for batches
received in the metric window), metric window 2022-07..2026-09, halves (2022-07..2024-07 / 2024-08..2026-09) and shelf
lives (6, 12, 18, 24, 36 months; base 12) are identical to so4_hybrid_xgb_20261121; its helper functions (ltd, buffer_q,
cv_q, features, simulate, metrics, compare) are copied unchanged.
Policies (order-up-to S_o set at month-end o with data <= o; total demand t = routine + large, large orders filled from
stock in both):
  SINGLE  reference, as in the earlier tests: S = P*D_t + max(q-quantile of total errors, 0); q = 95% if trailing-24 CV
          of total <= 1 else 90%.
  OCC     p = XGBoost probability that t[o+1] > 0. Same features as the earlier XGB model (computed from routine r and
          large l); training rows all ingredients and s >= 2020-12 with s + 1 <= cutoff and scale > 0, target
          1{t[s+1] > 0}; retrained at each December month-end (cutoffs 2021-12 .. 2025-12); a model serves the origins
          after its cutoff. Fixed settings: objective binary:logistic, n_estimators 300, max_depth 4, learning_rate 0.05,
          subsample 0.8, colsample_bytree 0.8, min_child_weight 5, random_state 0, n_jobs 1. If the scale is 0 the
          features are undefined and p = share of the last 24 months with t > 0.
          Sizes Z = values of t > 0 in the 24 months to o. q as SINGLE (from trailing-24 CV of total).
          If fewer than 3 sizes: S = P * max(Z) (0 if Z is empty).
          Else if 1 - p >= q: S = 0. Else S = P * quantile(Z, (q - (1 - p)) / p) (numpy linear): the q-quantile of a
          month that is zero with probability 1 - p and drawn from Z otherwise, scaled to the lead-time window.
Check at shelf life 12, same rule H as the earlier tests (overall and both halves unless stated): OCC vs SINGLE routine
fill no more than 2 points lower; average stock at least 10% lower; expired share no higher at 12 months and for at least
4 of 5 shelf lives (overall). PASS = all. One challenger, no multiplicity adjustment.
Reported: all shelf lives; large orders served from stock; classifier Brier score and mean p vs observed share on
origin-ingredient cases in the metric window, against an all-history share baseline.
Retrospective simulation on recorded sales under assumed lead time and shelf life: no forecast change (decision 017),
no stock-rule activation, no purchase instruction.
"""
import csv
import hashlib
import json
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
import xgboost as xgb

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
P = 1 + 14 / 30
SLS = (6, 12, 18, 24, 36)
XGB_PARAMS = dict(objective='binary:logistic', n_estimators=300, max_depth=4, learning_rate=0.05,
                  subsample=0.8, colsample_bytree=0.8, min_child_weight=5, random_state=0, n_jobs=1)


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); IX = {m: i for i, m in enumerate(M)}; N = len(M)
SIM0, EVAL0, MID = IX['2022-01'], IX['2022-07'], IX['2024-08']
CUTOFFS = [IX[f'{y}-12'] for y in range(2021, 2026)]


def ltd(y, s):
    return y[s + 1] + (P - 1) * y[s + 2]


def buffer_q(y, o, q):
    errs = [ltd(y, s) - P * y[s - 5:s + 1].mean() for s in range(5, o - 1)][-24:]
    return max(float(np.quantile(errs, q)), 0.0) if len(errs) >= 12 else 0.0


def cv_q(y, o):
    w = y[o - 23:o + 1]
    return 0.95 if w.mean() > 0 and w.std() / w.mean() <= 1 else 0.90


def features(r, l, s):
    sc = r[s - 11:s + 1].mean()
    if sc <= 0: return None, 0.0
    w24 = r[s - 23:s + 1] if s >= 23 else r[:s + 1]
    pos = np.nonzero(r[:s + 1] > 0)[0]; since = min(s - pos[-1], 24) if len(pos) else 24
    t24 = (r + l)[max(s - 23, 0):s + 1].sum(); lshare = l[max(s - 23, 0):s + 1].sum() / t24 if t24 > 0 else 0.0
    f = [r[s - k] / sc for k in range(6)] + [r[s - 5:s + 1].mean() / sc, r[s - 11:s + 1].std() / sc,
         float((w24 > 0).sum()), float(since), lshare, float(int(M[s + 1][5:]) if s + 1 < N else (int(M[s][5:]) % 12) + 1)]
    return f, sc


def simulate(r, l, S, SL, large_from_stock):
    batches = [[SIM0 + SL - 2, S[SIM0 - 1], SIM0 - 1]]; rec = []
    for m in range(SIM0, N):
        on = sum(b[1] for b in batches); recv = max(S[m - 1] - on, 0.0) if m > SIM0 else 0.0
        if recv > 0: batches.append([m + SL - 1, recv, m])
        batches.sort(key=lambda b: b[0])
        def serve(d):
            for b in batches:
                take = min(b[1], d); b[1] -= take; d -= take
                if d <= 1e-9: break
            return max(d, 0.0)
        short_r = serve(r[m]); short_l = serve(l[m]) if large_from_stock else l[m]
        expired = sum(b[1] for b in batches if b[0] <= m and b[2] >= EVAL0); batches = [b for b in batches if b[0] > m and b[1] > 1e-9]
        rec.append({'m': m, 'recv': recv, 'short_r': short_r, 'short_l': short_l, 'expired': expired,
                    'stock': sum(b[1] for b in batches), 'r': r[m], 'l': l[m]})
    return rec


def metrics(recs, lo, hi):
    sel = [x for rs in recs for x in rs if lo <= x['m'] < hi]
    rd = sum(x['r'] for x in sel); ld = sum(x['l'] for x in sel); rv = sum(x['recv'] for x in sel); nm = len({x['m'] for x in sel})
    return {'routine_fill_pct': 100 * (1 - sum(x['short_r'] for x in sel) / rd), 'avg_stock_php': sum(x['stock'] for x in sel) / nm,
            'expired_share_pct': 100 * sum(x['expired'] for x in sel) / rv if rv else 0.0,
            'expired_php_per_year': 12 * sum(x['expired'] for x in sel) / nm,
            'large_from_stock_pct': 100 * (1 - sum(x['short_l'] for x in sel) / ld) if ld else None}


def compare(a, b, fill_pts, stock_ratio, halves=('all', 'first_half', 'second_half')):
    return {'fill': all(a[h]['routine_fill_pct'] >= b[h]['routine_fill_pct'] - fill_pts for h in halves),
            'stock': all(a[h]['avg_stock_php'] <= stock_ratio * b[h]['avg_stock_php'] for h in halves),
            'expiry_12': a['all']['expired_share_pct'] <= b['all']['expired_share_pct']}


def occ_target(t, o, p, q):
    w = t[max(o - 23, 0):o + 1]; Z = w[w > 0]
    if len(Z) < 3: return P * float(Z.max()) if len(Z) else 0.0
    if 1 - p >= q: return 0.0
    return P * float(np.quantile(Z, (q - (1 - p)) / p))


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    if (HERE / 'results.json').exists():
        sys.exit('results.json exists; one execution only')
    cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    rows = list(csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')))
    if [m for m in M if m not in {r['period'] for r in rows}]: sys.exit('Missing months')
    R = defaultdict(lambda: np.zeros(N)); L = defaultdict(lambda: np.zeros(N))
    for x in rows:
        if x['period'] not in IX: continue
        c = cat.get(x['normalized_product'].strip().upper(), {})
        if c.get('reporting_category') != 'medicine' or not c.get('generic_inn', '').strip(): continue
        (R if x['large'] == '0' else L)[c['generic_inn'].strip().lower()][IX[x['period']]] += float(x['net_php'])
    ings = sorted(set(R) | set(L)); dem = {g: (np.maximum(R[g], 0), np.maximum(L[g], 0)) for g in ings}

    models = {}
    for cut in CUTOFFS:
        X, y = [], []
        for g in ings:
            r, l = dem[g]; t = r + l
            for s in range(IX['2020-12'], cut):
                f, sc = features(r, l, s)
                if f is not None: X.append(f); y.append(1.0 if t[s + 1] > 0 else 0.0)
        models[cut] = xgb.XGBClassifier(**XGB_PARAMS).fit(np.array(X), np.array(y))
    model_for = lambda o: models[max(c for c in CUTOFFS if c <= o)]

    pols = ('SINGLE', 'OCC'); recs = {sl: {p: [] for p in pols} for sl in SLS}; cal = []
    for g in ings:
        r, l = dem[g]; t = r + l; S = {p: np.zeros(N) for p in pols}
        for o in range(SIM0 - 1, N):
            q = cv_q(t, o)
            S['SINGLE'][o] = P * t[o - 5:o + 1].mean() + buffer_q(t, o, q)
            f, sc = features(r, l, o)
            p = float(model_for(o).predict_proba(np.array([f]))[0, 1]) if f is not None else float((t[max(o - 23, 0):o + 1] > 0).mean())
            S['OCC'][o] = occ_target(t, o, p, q)
            if EVAL0 - 1 <= o < N - 1:
                cal.append((p, float((t[:o + 1] > 0).mean()), 1.0 if t[o + 1] > 0 else 0.0))
        for sl in SLS:
            for p in pols: recs[sl][p].append(simulate(r, l, S[p], sl, True))
    res = {'rules_sha256': RULES_SHA, 'xgboost_version': xgb.__version__, 'ingredients': len(ings), 'by_shelf_life': {}}
    for sl in SLS:
        res['by_shelf_life'][sl] = {p: {'all': metrics(recs[sl][p], EVAL0, N), 'first_half': metrics(recs[sl][p], EVAL0, MID),
                                        'second_half': metrics(recs[sl][p], MID, N)} for p in pols}
    b = res['by_shelf_life'][12]
    h = compare(b['OCC'], b['SINGLE'], 2, 0.9)
    h['expiry_4_of_5'] = sum(res['by_shelf_life'][sl]['OCC']['all']['expired_share_pct'] <= res['by_shelf_life'][sl]['SINGLE']['all']['expired_share_pct'] for sl in SLS) >= 4
    res['checks'] = {'H_occ_vs_single': {**h, 'PASS': all(h.values())}}
    a = np.array(cal)
    res['classifier'] = {'cases': len(a), 'brier': float(np.mean((a[:, 0] - a[:, 2]) ** 2)),
                         'brier_history_share': float(np.mean((a[:, 1] - a[:, 2]) ** 2)),
                         'mean_p': float(a[:, 0].mean()), 'observed_share': float(a[:, 2].mean())}
    res['forecast_approved'] = False; res['stock_rule_activated'] = False
    plain = lambda o: o.item() if hasattr(o, 'item') else str(o)
    (HERE / 'results.json').write_text(json.dumps(res, indent=1, default=plain), encoding='utf-8')
    print(json.dumps({'checks': res['checks'], 'SL12': b, 'classifier': res['classifier'],
                      'by_shelf_life_all': {sl: {p: res['by_shelf_life'][sl][p]['all'] for p in pols} for sl in SLS}}, indent=1, default=plain))
