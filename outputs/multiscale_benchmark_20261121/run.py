"""Multi-scale benchmark of all model families, small to large scale (21 November 2026). Offline, retrospective.

Question: which model families work at which scale of the data? Primary output is the ranking per scale; a model
"beats the reference" at a scale only under the win rule below. Months were inspected by earlier studies.

Data: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0) + catalog v2. Net PHP, 2020-01..2026-09 (every month
present). Lead 1 everywhere (next month, or next quarter at Q). Scales:
  Q   company ROUTINE by quarter (2020Q1..2026Q3); test 2024Q1..2026Q3 (11), development 2022Q1..2023Q4 (8).
  LT  company TOTAL monthly (routine + large-order documents).
  LR  company ROUTINE monthly (large-order flag 0).
  M   routine monthly by WHO ATC level-1 group (medicines with a resolved generic and ATC), one series per group.
  S   routine monthly for the 50 medicine ingredients (catalog v2) with the most routine net in 2020-01..2023-12.
Monthly test targets 2024-01..2026-09 (33), development 2022-01..2023-12 (24). A target T is forecast from data <= T-1.
M and S series use max(net, 0) as model input; actuals are the signed series.
Models per series (monthly; seasonal period 12):
  NAIVE last value; SNAIVE same month last year; MEAN3, MEAN6 (reference), MEAN12; MEDIAN6; WMEAN6 (weights 1..6, newest 6);
  SES (statsmodels SimpleExpSmoothing, optimized); HOLT_DAMPED (statsmodels Holt, damped trend, optimized);
  HW_DAMPED (statsmodels ExponentialSmoothing, additive damped trend + additive seasonality); THETA (classic theta = 2,
  as in accuracy round 3); ARIMA111 (statsmodels ARIMA(1,1,1)); SARIMA (statsmodels SARIMAX (0,1,1)(0,1,1,12));
  CROSTON, SBA (alpha 0.1; as round 3), TSB (alpha = beta = 0.1, initial probability 1 and size = first positive value);
  PROPHET (prophet 1.5.0, yearly seasonality only, uncertainty_samples 0); RIDGE (sklearn Ridge alpha 1 on 12 lags scaled
  by their mean, expanding training from 2021-01, refit each origin); COMBO (mean of MEAN6, SES, THETA, HOLT_DAMPED).
  At LT and LR only, per-series ML on the same 12 scaled lags plus calendar month, refit each origin: RF
  (RandomForestRegressor 300 trees, min_samples_leaf 3, random_state 0), HGB (HistGradientBoostingRegressor,
  random_state 0), XGB (XGBRegressor squared error, 300 trees, depth 3, learning_rate 0.05, random_state 0), LGBM
  (LGBMRegressor 300 trees, num_leaves 7, learning_rate 0.05, min_child_samples 5, random_state 0, verbose -1).
  At M and S only, pooled ML across the series of the scale, retrained at each December cutoff (2021-12..2025-12) on
  targets up to the cutoff, with the features of accuracy round 3 (6 scaled lags, mean6, std12, demand months, months
  since sale, large-order share, calendar month; scale = mean of the last 12 months, 0 -> forecast 0): RF_POOLED, HGB_POOLED,
  XGB_POOLED, LGBM_POOLED (same settings as above).
Quarterly models: NAIVE, SNAIVE (4), MEAN2 (reference: two quarters, the quarterly analogue of mean_6), MEAN4, SES,
  HOLT_DAMPED, HW_DAMPED (period 4), THETA, ARIMA111, RIDGE (4 lags), PROPHET (quarterly dates), COMBO (MEAN2, SES, THETA,
  HOLT_DAMPED).
Fit failures: an exception, a non-finite forecast, or |forecast| > 10 x the largest absolute history value counts as a
failure; that case uses NAIVE and is counted. A model with more than 5% failed cases at a scale is marked unstable.
Metrics per scale: pooled WAPE and normalized bias (sum over series and periods); MASE per series (scale = mean absolute
one-step change 2020-02..2023-12, or 2020Q2..2023Q4) with its median; share of series where the model's WAPE is below
MEAN6's (M, S); Spearman correlation of development and test WAPE ranks per scale.
Win rule vs the reference at each scale: per-period total absolute error over the scale's series; moving-block bootstrap
of mean (|e_model| - |e_ref|), blocks of 3 periods (1 at Q), 2,000 resamples, seed 20261117, interval at 1 - 0.10/k
coverage (k = number of challengers at that scale) entirely below 0; |bias| <= 5%; lower total absolute error than the
reference in both test halves. Any pass is retrospective (eligible for a forward test only); mean_6 stays the reference
(decision 017). No disease or weather input.
"""
import csv, hashlib, json, math, random, sys, warnings, logging
from collections import defaultdict
from pathlib import Path

import numpy as np

warnings.filterwarnings('ignore'); logging.getLogger('cmdstanpy').setLevel(logging.ERROR); logging.getLogger('prophet').setLevel(logging.ERROR)
logging.getLogger('cmdstanpy').disabled = True
HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); IX = {m: i for i, m in enumerate(M)}; N = len(M)
DEV_M, TEST_M = [IX[m] for m in months('2022-01', '2023-12')], [IX[m] for m in months('2024-01', '2026-09')]
QL = [f'{y}Q{q}' for y in range(2020, 2027) for q in range(1, 5)][:27]
DEV_Q, TEST_Q = list(range(8, 16)), list(range(16, 27))
CUTOFFS = [IX[f'{y}-12'] for y in range(2021, 2026)]
MONTHLY_STAT = ['NAIVE', 'SNAIVE', 'MEAN3', 'MEAN6', 'MEAN12', 'MEDIAN6', 'WMEAN6', 'SES', 'HOLT_DAMPED', 'HW_DAMPED', 'THETA',
                'ARIMA111', 'SARIMA', 'CROSTON', 'SBA', 'TSB', 'PROPHET', 'RIDGE', 'COMBO']
SERIES_ML, POOLED_ML = ['RF', 'HGB', 'XGB', 'LGBM'], ['RF_POOLED', 'HGB_POOLED', 'XGB_POOLED', 'LGBM_POOLED']
Q_MODELS = ['NAIVE', 'SNAIVE', 'MEAN2', 'MEAN4', 'SES', 'HOLT_DAMPED', 'HW_DAMPED', 'THETA', 'ARIMA111', 'RIDGE', 'PROPHET', 'COMBO']


def theta(y):
    t = np.arange(len(y)); b, a = np.polyfit(t, y, 1); z = 2 * y - (a + b * t); best = None
    for alpha in np.arange(0.01, 1.0, 0.01):
        lvl, sse = z[0], 0.0
        for v in z[1:]: sse += (v - lvl) ** 2; lvl += alpha * (v - lvl)
        if best is None or sse < best[0]: best = (sse, lvl)
    return 0.5 * (a + b * len(y)) + 0.5 * best[1]


def croston(y, alpha=0.1, sba=False):
    pos = np.nonzero(y > 0)[0]
    if not len(pos): return 0.0
    z, p, q = y[pos[0]], pos[0] + 1.0, 1
    for v in y[pos[0] + 1:]:
        if v > 0: z += alpha * (v - z); p += alpha * (q - p); q = 1
        else: q += 1
    return (1 - alpha / 2) * z / p if sba else z / p


def tsb(y, a=0.1, b=0.1):
    pos = np.nonzero(y > 0)[0]
    if not len(pos): return 0.0
    pr, z = 1.0, y[pos[0]]
    for v in y[pos[0] + 1:]:
        pr += b * ((v > 0) - pr)
        if v > 0: z += a * (v - z)
    return pr * z


def lagmat(y, s, nl, start):
    X, Y = [], []
    for t in range(start, s + 1):
        sc = np.mean(np.abs(y[t - nl:t])) or 1.0; X.append(y[t - nl:t][::-1] / sc); Y.append(y[t] / sc)
    sc = np.mean(np.abs(y[s - nl + 1:s + 1])) or 1.0
    return np.array(X), np.array(Y), y[s - nl + 1:s + 1][::-1] / sc, sc


def ml_model(name):
    if name in ('RF', 'RF_POOLED'):
        from sklearn.ensemble import RandomForestRegressor; return RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=0, n_jobs=1)
    if name in ('HGB', 'HGB_POOLED'):
        from sklearn.ensemble import HistGradientBoostingRegressor; return HistGradientBoostingRegressor(random_state=0)
    if name in ('XGB', 'XGB_POOLED'):
        import xgboost as xgb; return xgb.XGBRegressor(objective='reg:squarederror', n_estimators=300, max_depth=3, learning_rate=0.05, random_state=0, n_jobs=1)
    import lightgbm as lgb; return lgb.LGBMRegressor(n_estimators=300, num_leaves=7, learning_rate=0.05, min_child_samples=5, random_state=0, verbose=-1, n_jobs=1)


def stat_forecast(model, h, period, labels):
    """h: history (numpy) up to origin; returns a forecast for the next period."""
    from statsmodels.tsa.holtwinters import SimpleExpSmoothing, Holt, ExponentialSmoothing
    from statsmodels.tsa.arima.model import ARIMA
    from statsmodels.tsa.statespace.sarimax import SARIMAX
    hp = np.maximum(h, 0)
    if model == 'NAIVE': return h[-1]
    if model == 'SNAIVE': return h[-period]
    if model.startswith('MEAN'): k = int(model[4:]); return h[-k:].mean()
    if model == 'MEDIAN6': return float(np.median(h[-6:]))
    if model == 'WMEAN6': w = np.arange(1, 7); return float((h[-6:] * w).sum() / w.sum())
    if model == 'SES': return float(SimpleExpSmoothing(h, initialization_method='estimated').fit().forecast(1)[0])
    if model == 'HOLT_DAMPED': return float(Holt(h, damped_trend=True, initialization_method='estimated').fit().forecast(1)[0])
    if model == 'HW_DAMPED':
        if len(h) < 2 * period + 2: raise ValueError('short')
        return float(ExponentialSmoothing(h, trend='add', damped_trend=True, seasonal='add', seasonal_periods=period, initialization_method='estimated').fit().forecast(1)[0])
    if model == 'THETA': return theta(h)
    if model == 'ARIMA111': return float(ARIMA(h, order=(1, 1, 1)).fit().forecast(1)[0])
    if model == 'SARIMA': return float(SARIMAX(h, order=(0, 1, 1), seasonal_order=(0, 1, 1, 12)).fit(disp=False).forecast(1)[0])
    if model == 'CROSTON': return croston(hp)
    if model == 'SBA': return croston(hp, sba=True)
    if model == 'TSB': return tsb(hp)
    if model == 'RIDGE':
        from sklearn.linear_model import Ridge
        nl = 12 if period == 12 else 4; X, Y, x, sc = lagmat(h, len(h) - 1, nl, nl)
        return float(Ridge(alpha=1.0).fit(X, Y).predict([x])[0]) * sc
    if model == 'PROPHET':
        import pandas as pd
        from prophet import Prophet
        df = pd.DataFrame({'ds': pd.to_datetime(labels[:len(h)]), 'y': h})
        m = Prophet(yearly_seasonality=True, weekly_seasonality=False, daily_seasonality=False, uncertainty_samples=0).fit(df)
        nxt = pd.DataFrame({'ds': [pd.to_datetime(labels[len(h)])]})
        return float(m.predict(nxt)['yhat'].iloc[0])
    raise KeyError(model)


def series_ml(model, h, s_month):
    nl = 12; X, Y, x, sc = lagmat(h, len(h) - 1, nl, 12)
    mon = [[(int(M[t][5:]))] for t in range(12, len(h))]
    X = np.hstack([X, mon]); x = np.append(x, int(M[len(h)][5:]) if len(h) < N else 1)
    return float(ml_model(model).fit(X, Y).predict(np.array([x]))[0]) * sc


def features(rp, l, s):
    sc = rp[s - 11:s + 1].mean()
    if sc <= 0: return None, 0.0
    w24 = rp[max(s - 23, 0):s + 1]; pos = np.nonzero(rp[:s + 1] > 0)[0]; since = min(s - pos[-1], 24) if len(pos) else 24
    t24 = (rp + l)[max(s - 23, 0):s + 1].sum(); ls = l[max(s - 23, 0):s + 1].sum() / t24 if t24 > 0 else 0.0
    return [rp[s - k] / sc for k in range(6)] + [rp[s - 5:s + 1].mean() / sc, rp[s - 11:s + 1].std() / sc,
            float((w24 > 0).sum()), float(since), ls, float(int(M[s + 1][5:]))], sc


def safe(fn, h, naive, fails, key):
    try:
        f = fn()
        if not np.isfinite(f) or abs(f) > 10 * max(np.max(np.abs(h)), 1.0): raise ValueError('implausible')
        return float(f)
    except Exception:
        fails[key] += 1; return float(naive)


def block_bootstrap(diffs, k, block, reps=2000, seed=20261117):
    rng = random.Random(seed); n = len(diffs); means = []
    for _ in range(reps):
        s = []
        while len(s) < n:
            j = rng.randrange(0, n - block + 1); s.extend(diffs[j:j + block])
        means.append(sum(s[:n]) / n)
    means.sort(); a = 0.10 / k
    return means[int(a / 2 * reps)], means[int((1 - a / 2) * reps) - 1]


def evaluate(name, series, fc, ref, dev, test, block, labels_scale):
    """series: dict sid -> actual array; fc: dict model -> dict sid -> {period: forecast}."""
    out = {}; models = list(fc)
    def pooled(model, periods):
        num = sum(abs(fc[model][sid][p] - series[sid][p]) for sid in series for p in periods)
        bias = sum(fc[model][sid][p] - series[sid][p] for sid in series for p in periods)
        den = sum(abs(series[sid][p]) for sid in series for p in periods)
        return 100 * num / den, 100 * bias / den
    for model in models:
        tw, tb = pooled(model, test); dw, db = pooled(model, dev); r = {'test_wape': tw, 'test_bias': tb, 'dev_wape': dw, 'dev_bias': db}
        mases = []
        for sid, y in series.items():
            base = np.mean(np.abs(np.diff(y[:test[0]]))) if test[0] > 1 else 0
            if base > 0: mases.append(np.mean([abs(fc[model][sid][p] - y[p]) for p in test]) / base)
        r['mase_median'] = float(np.median(mases)) if mases else None
        if len(series) > 1:
            def sw(mdl, sid): d = sum(abs(series[sid][p]) for p in test); return sum(abs(fc[mdl][sid][p] - series[sid][p]) for p in test) / d if d else None
            pairs = [(sw(model, s), sw(ref, s)) for s in series]; pairs = [(a, b) for a, b in pairs if a is not None]
            r['share_series_beating_ref_pct'] = 100 * sum(a < b for a, b in pairs) / len(pairs)
        out[model] = r
    k = len(models) - 1
    for model in models:
        if model == ref: continue
        e = [sum(abs(fc[model][sid][p] - series[sid][p]) for sid in series) for p in test]
        rr = [sum(abs(fc[ref][sid][p] - series[sid][p]) for sid in series) for p in test]
        lo, hi = block_bootstrap([a - b for a, b in zip(e, rr)], k, block); h1 = len(test) // 2
        halves = sum(e[:h1]) < sum(rr[:h1]) and sum(e[h1:]) < sum(rr[h1:])
        out[model].update({'interval': [lo, hi], 'PASS': bool(hi < 0 and abs(out[model]['test_bias']) <= 5 and halves)})
    ranks_dev = {m: i for i, m in enumerate(sorted(models, key=lambda m: out[m]['dev_wape']))}
    ranks_test = {m: i for i, m in enumerate(sorted(models, key=lambda m: out[m]['test_wape']))}
    n = len(models); d2 = sum((ranks_dev[m] - ranks_test[m]) ** 2 for m in models)
    return {'models': out, 'reference': ref, 'challengers': k, 'spearman_dev_test': 1 - 6 * d2 / (n * (n * n - 1))}


def run_scale(name, series, inputs_large, labels, period, dev, test, model_list, pooled=False):
    fails = defaultdict(int); fc = {m: {sid: {} for sid in series} for m in model_list}
    for sid, y in series.items():
        h_in = np.maximum(y, 0) if name in ('M', 'S') else y
        for p in dev + test:
            h = h_in[:p]; naive = h[-1]; base = {}
            for m in model_list:
                if m in POOLED_ML or m == 'COMBO': continue
                if m in SERIES_ML: f = safe(lambda: series_ml(m, h, p), h, naive, fails, m)
                else: f = safe(lambda: stat_forecast(m, h, period, labels), h, naive, fails, m)
                fc[m][sid][p] = f; base[m] = f
            if 'COMBO' in model_list:
                parts = ['MEAN2' if period == 4 else 'MEAN6', 'SES', 'THETA', 'HOLT_DAMPED']; fc['COMBO'][sid][p] = float(np.mean([base[x] for x in parts]))
    if pooled:
        for m in POOLED_ML:
            models = {}
            for cut in CUTOFFS:
                X, Y = [], []
                for sid, y in series.items():
                    rp = np.maximum(y, 0)
                    for s in range(IX['2020-12'], cut):
                        f, sc = features(rp, inputs_large[sid], s)
                        if f is not None: X.append(f); Y.append(rp[s + 1] / sc)
                models[cut] = ml_model(m).fit(np.array(X), np.array(Y))
            for sid, y in series.items():
                rp = np.maximum(y, 0)
                for p in dev + test:
                    f, sc = features(rp, inputs_large[sid], p - 1)
                    fc[m][sid][p] = sc * max(float(models[max(c for c in CUTOFFS if c < p)].predict(np.array([f]))[0]), 0.0) if f is not None else 0.0
    ref = 'MEAN2' if period == 4 else 'MEAN6'
    res = evaluate(name, series, fc, ref, dev, test, 1 if period == 4 else 3, labels)
    total = len(series) * len(dev + test)
    res['failures'] = {m: {'cases': fails[m], 'pct': 100 * fails[m] / total, 'unstable': 100 * fails[m] / total > 5} for m in model_list}
    res['series'] = len(series)
    return res


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    only = sys.argv[1:] or ['Q', 'LT', 'LR', 'M', 'S']
    cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    rows = list(csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')))
    if [m for m in M if m not in {r['period'] for r in rows}]: sys.exit('Missing months')
    LT, LR = np.zeros(N), np.zeros(N); ATC = defaultdict(lambda: np.zeros(N)); ATCL = defaultdict(lambda: np.zeros(N))
    ING = defaultdict(lambda: np.zeros(N)); INGL = defaultdict(lambda: np.zeros(N))
    for x in rows:
        if x['period'] not in IX: continue
        i, v = IX[x['period']], float(x['net_php']); c = cat.get(x['normalized_product'].strip().upper(), {}); LT[i] += v
        med = c.get('reporting_category') == 'medicine' and c.get('generic_inn', '').strip(); atc = c.get('atc_level1', '').strip()
        if x['large'] == '0':
            LR[i] += v
            if med: ING[c['generic_inn'].strip().lower()][i] += v
            if med and atc: ATC[atc][i] += v
        else:
            if med: INGL[c['generic_inn'].strip().lower()][i] += v
            if med and atc: ATCL[atc][i] += v
    top = sorted(ING, key=lambda g: -ING[g][:IX['2023-12'] + 1].sum())[:50]
    QS = np.array([LR[3 * q:3 * q + 3].sum() for q in range(27)])
    qlabels = [f'{l[:4]}-{3 * (int(l[5]) - 1) + 1:02d}-01' for l in QL] + ['2026-10-01']
    mlabels = [m + '-01' for m in M] + ['2026-10-01']
    path = HERE / 'results.json'; res = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {}
    res['rules_sha256'] = RULES_SHA
    if 'Q' in only: res['Q'] = run_scale('Q', {'company': QS}, None, qlabels, 4, DEV_Q, TEST_Q, Q_MODELS)
    if 'LT' in only: res['LT'] = run_scale('LT', {'company': LT}, None, mlabels, 12, DEV_M, TEST_M, MONTHLY_STAT + SERIES_ML)
    if 'LR' in only: res['LR'] = run_scale('LR', {'company': LR}, None, mlabels, 12, DEV_M, TEST_M, MONTHLY_STAT + SERIES_ML)
    if 'M' in only: res['M'] = run_scale('M', dict(ATC), dict(ATCL), mlabels, 12, DEV_M, TEST_M, MONTHLY_STAT + POOLED_ML, pooled=True)
    if 'S' in only: res['S'] = run_scale('S', {g: ING[g] for g in top}, {g: INGL[g] for g in top}, mlabels, 12, DEV_M, TEST_M, MONTHLY_STAT + POOLED_ML, pooled=True)
    res['forecast_approved'] = False
    plain = lambda o: o.item() if hasattr(o, 'item') else str(o)
    path.write_text(json.dumps(res, indent=1, default=plain), encoding='utf-8'); print('saved', only)
