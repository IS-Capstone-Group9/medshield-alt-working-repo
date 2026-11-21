"""SO4 second test: routine-stock policy (HYBRID) and an XGBoost quantile buffer (XGB) vs the single policy (21 Nov 2026).

Sequential test, disclosed: designed after so4_segment_policy_20261121 (c50343d), which failed its service rule because
buffers were removed for intermittent/lumpy ingredients and rarely sold ones held no stock, while only 47% of large-order
value was served from the single policy's stock. Same months, so this is retrospective and exploratory; the service
limit (2 points) is unchanged from the first test.

Inputs, scope, months, demand definitions, lead time (P = 1 + 14/30), simulation (monthly review; order at end of m-1
arrives at start of m; first expiry, first out; lost sales; initial stock = S at 2021-12; expiry counted for batches
received in the metric window), metric window 2022-07..2026-09, halves (2022-07..2024-07 / 2024-08..2026-09) and shelf
lives (6, 12, 18, 24, 36 months; base 12) are identical to so4_segment_policy_20261121.
Policies (order-up-to S_o set at month-end o with data <= o):
  SINGLE  as in the first test: stocks r + l; S = P*D_t + max(q-quantile of total errors, 0); q = 95% if trailing-24 CV
          of total <= 1 else 90%; large orders filled from stock.
  HYBRID  stocks routine demand only, every routine pattern keeps a buffer; large orders procured to order:
          S = P*D_r + max(q-quantile of routine errors, 0); q = 95% if trailing-24 CV of routine <= 1 else 90%.
          (D = mean of the last 6 months; errors as in the first test, last 24, at least 12, else no buffer.)
  XGB     as HYBRID, but S = scale * max(prediction, 0), where an XGBoost model predicts the 95% quantile of
          y = LTD_r(s) / scale(s), LTD_r(s) = r[s+1] + (P-1) r[s+2], scale(s) = mean routine of the 12 months to s
          (scale 0 -> S = 0). Features at s: r[s-k]/scale for k = 0..5; mean6/scale; std12/scale; demand months in the
          last 24; months since the last routine sale (capped 24); large-order share of the trailing-24 total;
          calendar month of s+1. Training rows: all ingredients and s >= 2020-12 with s + 2 <= cutoff and scale > 0.
          Retrained at each December month-end (cutoffs 2021-12 .. 2025-12); a model serves the 12 origins after its
          cutoff. Fixed settings: objective reg:quantileerror, quantile_alpha 0.95, n_estimators 300, max_depth 4,
          learning_rate 0.05, subsample 0.8, colsample_bytree 0.8, min_child_weight 5, random_state 0, n_jobs 1.
Checks at shelf life 12 (overall and both halves unless stated):
  H  HYBRID vs SINGLE: routine fill no more than 2 points lower; average stock at least 10% lower; expired share no
     higher at 12 months and for at least 4 of 5 shelf lives (overall). PASS_H = all.
  X  XGB vs HYBRID: routine fill no more than 1 point lower; average stock at least 5% lower; expired share no higher
     (overall, 12 months). PASS_X = all.
Reported: XGB vs SINGLE under rule H; XGB quantile coverage (share of origin-ingredient cases in the metric window with
LTD_r <= S, target 95%); large orders under HYBRID: months in which the company large-order total of the scope was at
or below a reserve set to the 90th percentile of the previous 24 monthly totals.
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
XGB_PARAMS = dict(objective='reg:quantileerror', quantile_alpha=0.95, n_estimators=300, max_depth=4, learning_rate=0.05,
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


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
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

    # XGBoost models, one per December cutoff, trained only on targets known at the cutoff
    models = {}
    for cut in CUTOFFS:
        X, y = [], []
        for g in ings:
            r, l = dem[g]
            for s in range(IX['2020-12'], cut - 1):
                f, sc = features(r, l, s)
                if f is not None: X.append(f); y.append(ltd(r, s) / sc)
        models[cut] = xgb.XGBRegressor(**XGB_PARAMS).fit(np.array(X), np.array(y))
    model_for = lambda o: models[max(c for c in CUTOFFS if c <= o)]

    pols = ('SINGLE', 'HYBRID', 'XGB'); recs = {sl: {p: [] for p in pols} for sl in SLS}; cover = [0, 0]
    for g in ings:
        r, l = dem[g]; t = r + l; S = {p: np.zeros(N) for p in pols}
        feats, scales, origins = [], [], []
        for o in range(SIM0 - 1, N):
            S['SINGLE'][o] = P * t[o - 5:o + 1].mean() + buffer_q(t, o, cv_q(t, o))
            S['HYBRID'][o] = P * r[o - 5:o + 1].mean() + buffer_q(r, o, cv_q(r, o))
            f, sc = features(r, l, o)
            if f is not None: feats.append(f); scales.append(sc); origins.append(o)
        for o, f, sc in zip(origins, feats, scales):
            S['XGB'][o] = sc * max(float(model_for(o).predict(np.array([f]))[0]), 0.0)
        for o in range(EVAL0 - 1, N - 2):
            cover[0] += ltd(r, o) <= S['XGB'][o] + 1e-9; cover[1] += 1
        for sl in SLS:
            for p in pols: recs[sl][p].append(simulate(r, l, S[p], sl, p == 'SINGLE'))
    res = {'rules_sha256': RULES_SHA, 'xgboost_version': xgb.__version__, 'ingredients': len(ings), 'by_shelf_life': {}}
    for sl in SLS:
        res['by_shelf_life'][sl] = {p: {'all': metrics(recs[sl][p], EVAL0, N), 'first_half': metrics(recs[sl][p], EVAL0, MID),
                                        'second_half': metrics(recs[sl][p], MID, N)} for p in pols}
    b = res['by_shelf_life'][12]
    h = compare(b['HYBRID'], b['SINGLE'], 2, 0.9)
    h['expiry_4_of_5'] = sum(res['by_shelf_life'][sl]['HYBRID']['all']['expired_share_pct'] <= res['by_shelf_life'][sl]['SINGLE']['all']['expired_share_pct'] for sl in SLS) >= 4
    x = compare(b['XGB'], b['HYBRID'], 1, 0.95)
    xs = compare(b['XGB'], b['SINGLE'], 2, 0.9)
    xs['expiry_4_of_5'] = sum(res['by_shelf_life'][sl]['XGB']['all']['expired_share_pct'] <= res['by_shelf_life'][sl]['SINGLE']['all']['expired_share_pct'] for sl in SLS) >= 4
    res['checks'] = {'H_hybrid_vs_single': {**h, 'PASS': all(h.values())}, 'X_xgb_vs_hybrid': {**x, 'PASS': all(x.values())},
                     'reported_xgb_vs_single': {**xs, 'PASS': all(xs.values())}}
    res['xgb_quantile_coverage_pct'] = 100 * cover[0] / cover[1]
    Ltot = sum(dem[g][1] for g in ings); hit = [Ltot[o] <= np.quantile(Ltot[o - 24:o], 0.9) for o in range(EVAL0, N)]
    res['large_order_reserve_p90_coverage_pct'] = 100 * float(np.mean(hit))
    res['forecast_approved'] = False; res['stock_rule_activated'] = False
    plain = lambda o: o.item() if hasattr(o, 'item') else str(o)
    (HERE / 'results.json').write_text(json.dumps(res, indent=1, default=plain), encoding='utf-8')
    print(json.dumps({'checks': res['checks'], 'SL12': b, 'xgb_coverage': res['xgb_quantile_coverage_pct'],
                      'reserve_coverage': res['large_order_reserve_p90_coverage_pct']}, indent=1, default=plain))
