"""Second-chance forecast study A and B — rules fixed before the first run (18 November 2026).

Why a second test is legitimate: earlier tests used only 2020-01..2026-09 company total PHP. This study adds data the
models did not have (2017-2019 with missing months treated as missing) and a new target (units per product). Nothing is
re-tuned on earlier results; every specification below is fixed in advance and run once.

Input: cells.csv (month x source label x routine/big-order line: net PHP, recorded quantity, line count), 2017-01..2026-09.
Months: 2017-01..2026-09. A month is RECORDED when it has at least 50 eligible lines in total; other months (absent or
nearly empty, e.g. 2017-09/11/12) are MISSING (NaN), never zero. Within a recorded month a series with no lines is 0.

Series A: company ROUTINE net PHP per month (big-order lines excluded).
Series B: recorded quantity per month for selected products, all lines (routine and big-order). Selection uses data up
  to 2023-12 only: the top 40 source labels by positive net PHP in 2020-01..2023-12; keep a label when (i) it has sales in
  at least 24 of those 48 months and (ii) its yearly price per unit (net / quantity, years 2020-2023 with sales) varies by at
  most 1.5x (max/min), so its recorded unit is likely consistent.

Evaluation: lead-1 forecasts with an expanding window; each forecast for month m uses only months before m.
  Development target months 2022-01..2023-12 (reported only); test target months 2024-01..2026-09.
  A target month that is MISSING is skipped. When a model cannot produce a value (missing input, fit failure) it falls back
  to the reference for that case; fallback counts are reported.

Models (fixed):
  REF  mean_6: mean of the last 6 recorded values before the target month.
  SN   seasonal naive: the value 12 months earlier (if recorded), else fallback.
  SAR  SARIMA (0,1,1)(0,1,1,12) on levels, statsmodels SARIMAX, missing months passed as NaN (state space handles them),
       fit on all months before the target; maxiter 200; failure -> fallback.
  RID  Ridge (alpha 1.0, standardized features), features: lags 1, 2, 3, 6, 12, the 6-month mean, month-of-year one-hot;
       trained on prior months whose features and target are all non-missing (at least 24 rows, else fallback); at
       prediction any missing feature -> fallback. Series B fits one model per product.
  HGB  HistGradientBoostingRegressor (max_iter 200, learning_rate 0.05, max_leaf_nodes 15, min_samples_leaf 5,
       random_state 20261117), same features, missing features allowed (native NaN handling); at least 24 training rows.
  Negative predictions are set to 0 for Series B (quantities).

PASS (per model, on test, against REF), the standard win rule: (i) the 90% moving-block bootstrap interval (blocks of
3 consecutive target months, 2,000 resamples, seed 20261117) of the mean per-month (summed over products for B) difference
|error model| - |error REF| lies entirely below 0; (ii) |normalized bias of the model| = |sum(pred - actual)| / sum|actual|
<= 5%; (iii) total absolute error below REF in both halves of the test months. WAPE = sum|error| / sum|actual|.
A pass is retrospective evidence (these test months were inspected in earlier work) and makes a model eligible for the
registered forward test only; it does not change the dashboard forecast.
"""
import csv, hashlib, json, math, random, sys, warnings
from collections import defaultdict
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
SEED = 20261117


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


MONTHS = months('2017-01', '2026-09'); IDX = {p: i for i, p in enumerate(MONTHS)}; N = len(MONTHS)


def load():
    lines = np.zeros(N); routine = np.zeros(N)
    net = defaultdict(lambda: np.zeros(N)); qty = defaultdict(lambda: np.zeros(N)); active = defaultdict(lambda: np.zeros(N, dtype=bool))
    with open(HERE / 'cells.csv', encoding='utf-8') as fh:
        for r in csv.DictReader(fh):
            if r['period'] not in IDX: continue
            i = IDX[r['period']]; v = float(r['net_php']); q = float(r['qty']) if r['qty'] else 0.0; p = r['normalized_product']
            lines[i] += int(r['lines']); net[p][i] += v; qty[p][i] += q
            if v != 0 or q != 0: active[p][i] = True
            if r['large'] == '0': routine[i] += v
    recorded = lines >= 50
    return recorded, routine, net, qty, active


def select_products(net, qty, active):
    lo, hi = IDX['2020-01'], IDX['2023-12'] + 1
    top = sorted(net, key=lambda p: -np.clip(net[p][lo:hi], 0, None).sum())[:40]; keep = []
    for p in top:
        if active[p][lo:hi].sum() < 24: continue
        prices = []
        for y in range(2020, 2024):
            a, b = IDX[f'{y}-01'], IDX[f'{y}-12'] + 1; n, q = net[p][a:b].sum(), qty[p][a:b].sum()
            if n > 0 and q > 0: prices.append(n / q)
        if len(prices) >= 2 and max(prices) / min(prices) <= 1.5: keep.append(p)
    return keep, top


def features(y, t):
    """Feature vector for predicting y[t] from values before t (NaN where missing)."""
    lag = lambda k: y[t - k] if t - k >= 0 else np.nan
    prev = [v for v in y[max(0, t - 24):t] if not np.isnan(v)][-6:]
    m6 = float(np.mean(prev)) if len(prev) == 6 else np.nan
    onehot = [1.0 if (t % 12) == k else 0.0 for k in range(12)]  # MONTHS start in January
    return [lag(1), lag(2), lag(3), lag(6), lag(12), m6] + onehot


def ref(y, t):
    prev = [v for v in y[:t] if not np.isnan(v)][-6:]
    return float(np.mean(prev)) if len(prev) == 6 else None


def predict(model, y, t):
    from sklearn.linear_model import Ridge
    from sklearn.preprocessing import StandardScaler
    from sklearn.ensemble import HistGradientBoostingRegressor
    if model == 'SN':
        return None if t < 12 or np.isnan(y[t - 12]) else float(y[t - 12])
    if model == 'SAR':
        from statsmodels.tsa.statespace.sarimax import SARIMAX
        hist = y[:t]
        if np.sum(~np.isnan(hist)) < 36: return None
        try:
            with warnings.catch_warnings():
                warnings.simplefilter('ignore')
                res = SARIMAX(hist, order=(0, 1, 1), seasonal_order=(0, 1, 1, 12), enforce_stationarity=False, enforce_invertibility=False).fit(disp=False, maxiter=200)
                v = float(res.forecast(1)[0])
            return v if math.isfinite(v) else None
        except Exception:
            return None
    X, Y = [], []
    for s in range(13, t):
        if np.isnan(y[s]): continue
        f = features(y, s)
        if model == 'RID' and any(np.isnan(f)): continue
        X.append(f); Y.append(y[s])
    if len(Y) < 24: return None
    x = features(y, t)
    if model == 'RID':
        if any(np.isnan(x)): return None
        sc = StandardScaler().fit(X); m = Ridge(alpha=1.0).fit(sc.transform(X), Y); return float(m.predict(sc.transform([x]))[0])
    m = HistGradientBoostingRegressor(max_iter=200, learning_rate=0.05, max_leaf_nodes=15, min_samples_leaf=5, random_state=SEED).fit(np.array(X), np.array(Y))
    return float(m.predict(np.array([x]))[0])


def block_bootstrap(diffs, reps=2000, block=3):
    rng = random.Random(SEED); n = len(diffs); means = []
    for _ in range(reps):
        s = []
        while len(s) < n:
            k = rng.randrange(0, n - block + 1); s.extend(diffs[k:k + block])
        means.append(sum(s[:n]) / n)
    means.sort(); return means[int(0.05 * reps)], means[int(0.95 * reps) - 1]


MODELS = ['SN', 'SAR', 'RID', 'HGB']


def evaluate(series, recorded, clip_zero):
    """series: dict name -> np.array (NaN where month missing). Returns per-model scores against REF."""
    cases = []  # (target month, series name, actual, {model: pred}, {model: fell_back})
    for p in months('2022-01', '2026-09'):
        t = IDX[p]
        if not recorded[t]: continue
        for name, y in series.items():
            r = ref(y, t)
            if r is None: continue
            preds, fb = {'REF': r}, {}
            for mdl in MODELS:
                v = predict(mdl, y, t); fb[mdl] = v is None; v = r if v is None else v
                preds[mdl] = max(v, 0.0) if clip_zero else v
            cases.append((p, name, float(y[t]), preds, fb))
    def score(cs, mdl):
        den = sum(abs(c[2]) for c in cs)
        return {'wape_pct': 100 * sum(abs(c[3][mdl] - c[2]) for c in cs) / den if den else None,
                'bias_pct': 100 * sum(c[3][mdl] - c[2] for c in cs) / den if den else None}
    dev = [c for c in cases if c[0] <= '2023-12']; test = [c for c in cases if c[0] >= '2024-01']
    tm = sorted({c[0] for c in test}); half = len(tm) // 2; out = {'test_months': len(tm), 'test_cases': len(test), 'series': len(series)}
    out['REF'] = {'development': score(dev, 'REF'), 'test': score(test, 'REF')}
    for mdl in MODELS:
        per = [sum(abs(c[3][mdl] - c[2]) - abs(c[3]['REF'] - c[2]) for c in test if c[0] == m) for m in tm]
        lo, hi = block_bootstrap(per); ae = lambda cs, k: sum(abs(c[3][k] - c[2]) for c in cs)
        h1 = [c for c in test if c[0] in tm[:half]]; h2 = [c for c in test if c[0] in tm[half:]]
        t_score = score(test, mdl)
        checks = {'bootstrap_below_zero': hi < 0, 'bias_within_5pct': abs(t_score['bias_pct']) <= 5,
                  'better_in_both_halves': ae(h1, mdl) < ae(h1, 'REF') and ae(h2, mdl) < ae(h2, 'REF')}
        out[mdl] = {'development': score(dev, mdl), 'test': t_score, 'bootstrap_90pct_mean_abs_diff': [lo, hi],
                    'fallback_cases_test': sum(c[4][mdl] for c in test), 'checks': checks, 'passed': all(checks.values())}
    return out


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'): sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    recorded, routine, net, qty, active = load()
    nan_if_missing = lambda arr: np.where(recorded, arr, np.nan)
    A = evaluate({'company_routine_php': nan_if_missing(routine)}, recorded, clip_zero=False)
    keep, top = select_products(net, qty, active)
    B = evaluate({p: nan_if_missing(qty[p]) for p in keep}, recorded, clip_zero=True) if keep else {'note': 'no product met the selection rule'}
    result = {'rules_sha256': RULES_SHA, 'input_manifest': json.loads((HERE / 'input_manifest.json').read_text(encoding='utf-8')),
              'recorded_months': int(recorded.sum()), 'missing_months': [MONTHS[i] for i in range(N) if not recorded[i]],
              'A_company_routine_php': A, 'B_units_per_product': B, 'B_products': keep,
              'forecast_approved': False, 'procurement_approved': False}
    (HERE / 'results.json').write_text(json.dumps(result, indent=2, default=float) + '\n', encoding='utf-8')
    brief = lambda R: {k: ({'test': v['test'], 'passed': v['passed'], 'checks': v['checks'], 'fallbacks': v['fallback_cases_test']} if k in MODELS else v) for k, v in R.items() if k in MODELS + ['REF', 'test_months', 'test_cases', 'series']}
    print(json.dumps({'recorded_months': result['recorded_months'], 'missing': result['missing_months'], 'A': brief(A), 'B_products': keep, 'B': brief(B) if keep else B}, indent=1, default=float))
