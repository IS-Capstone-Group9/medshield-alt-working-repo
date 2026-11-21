"""Previously untested predictive models vs mean_6 — rules fixed before the first run (20 November 2026).

Data: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0) and the verified catalog
(../catalog_standardization_20261119/catalog_standardized_v2.csv). Series: ROUTINE net PHP (big-order lines excluded) per
active ingredient (generic INN) plus one bucket for labels without a generic, so series sum to company routine sales.
All months 2017-01..2026-09 are used; a month is recorded when the company has >= 50 eligible lines. Unrecorded months
(13, all 2017-2019) are never filled: any training window touching one is skipped.
Targets: company ROUTINE one month ahead. Development 2022-01..2023-12 (24), test 2024-01..2026-09 (33).
Retraining: every trained model is refitted at the start of each target year Y on windows whose target month is before
Y-01, then forecasts each month of Y one step ahead from observed values before that month (no future data).
Window: the 12 previous calendar months (all recorded) -> next month. Scale c = mean |value| of the 12 inputs; inputs and
target are divided by c; windows with c = 0 are skipped in training and forecast 0. Training weight = c (so the loss is
proportional to absolute peso error). Seed 20261117 everywhere.

Candidates (company forecast = sum of series forecasts for pooled models):
  REF      mean_6: mean of the last 6 recorded company months.
  GBM      pooled LightGBM, L1 objective, 400 trees, learning rate 0.03, 15 leaves, min 50 rows per leaf; features: 12
           scaled lags, scaled means of the last 3/6/12, target month of year.
  NBEATS   N-BEATS-style MLP (one generic block): 12 scaled lags + month one-hot -> 3 x 128 ReLU -> 1; weighted L1;
           Adam 1e-3, 30 epochs, batch 256.
  DEEPAR   DeepAR-style LSTM: 12 scaled values (+ month one-hot) -> LSTM(32) -> mean and log-sd; weighted Gaussian
           negative log-likelihood; Adam 1e-3, 30 epochs, batch 256; point forecast = mean.
  CHRONOS  amazon/chronos-bolt-small, zero-shot, on the company routine series from 2017-01 (unrecorded months as
           missing); point = median.
  TIMESFM  google TimesFM 2.5 (200M, PyTorch; timesfm 3.0.2), zero-shot on the contiguous company series from 2020-01,
           normalized inputs; point forecast. Reported as not runnable if it fails to load.
  HIER     WLS reconciliation of base forecasts top = REF and bottoms = GBM per series, W = diag of each base forecast's
           mean squared one-step error over the 24 target months before Y (computed with that year's fitted model);
           reconciled company total reported.
  ENSEMBLE median of REF, GBM, NBEATS, DEEPAR and CHRONOS each month.
Selection without hindsight: the candidate with the lowest development WAPE; if it is not REF it faces the standard rule
on the test months: 90% moving-block bootstrap (blocks of 3, 2,000 resamples, seed 20261117) of mean |error| difference
vs REF entirely below 0, |bias| <= 5%, lower absolute error in both halves (16/17). Every other candidate's test result and
rule outcome is reported as exploratory; a pass by a non-selected candidate needs confirmation on new months.
Ranges (reported, pass band 70-90% coverage on test): CONFORMAL monthly 80% interval around REF from the 10th/90th
percentiles of ratio errors y / REF - 1 of all earlier months since 2020-07; CHRONOS 10-90% quantile interval; DEEPAR
mean +/- 1.2816 sd (summed variances across series).
Retrospective; mean_6 stays the reference (decision 017) unless a selected candidate passes and is later confirmed.
"""
import csv
import hashlib
import json
import random
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
SEED = 20261117


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


ALL = months('2017-01', '2026-09'); IDX = {m: i for i, m in enumerate(ALL)}
DEV, TEST = months('2022-01', '2023-12'), months('2024-01', '2026-09')


def block_bootstrap(diffs, reps=2000, block=3, seed=SEED):
    rng = random.Random(seed); n = len(diffs); means = []
    for _ in range(reps):
        s = []
        while len(s) < n:
            k = rng.randrange(0, n - block + 1); s.extend(diffs[k:k + block])
        means.append(sum(s[:n]) / n)
    means.sort(); return means[int(0.05 * reps)], means[int(0.95 * reps) - 1]


def load():
    gen = {r['product_label']: (r['generic_inn'] or '__no_generic__') for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    lines, rou, tot, ser = defaultdict(int), defaultdict(float), defaultdict(float), defaultdict(lambda: np.zeros(len(ALL)))
    for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
        p = r['period']; lines[p] += int(r['lines']); v = float(r['net_php']); tot[p] += v
        if r['large'] == '0': rou[p] += v; ser[gen.get(r['normalized_product'], '__no_generic__')][IDX[p]] += v
    rec = np.array([lines[m] >= 50 for m in ALL])
    names = sorted(ser); X = np.vstack([ser[n] for n in names])
    return rec, np.array([rou[m] for m in ALL]), np.array([tot[m] for m in ALL]), names, X


def windows(X, rec, target_lt):
    """Training windows from all series: 12 inputs -> next month, all 13 months recorded, target index < target_lt."""
    rows = []
    for t in range(12, target_lt):
        if not rec[t - 12:t + 1].all(): continue
        for s in range(X.shape[0]):
            x = X[s, t - 12:t]; c = np.abs(x).mean()
            if c > 0: rows.append((s, t, x / c, X[s, t] / c, c))
    return rows


def feats(xs, t):
    month = (t % 12)
    return np.concatenate([xs, [xs[-3:].mean(), xs[-6:].mean(), xs.mean(), month]])


def onehot(t):
    v = np.zeros(12); v[t % 12] = 1; return v


def fit_predict_year(X, rec, Y, kind):
    """Fit on windows with target before Y-01; return dict t -> (company point, company variance or None, per-series points)."""
    import torch
    start = IDX[f'{Y}-01']; train = windows(X, rec, start)
    targets = [t for t in range(start, min(start + 12, len(ALL)))]
    w = np.array([r[4] for r in train]); y = np.array([r[3] for r in train])
    out = {}
    if kind == 'GBM':
        import lightgbm as lgb
        F = np.vstack([feats(r[2], r[1]) for r in train])
        model = lgb.LGBMRegressor(objective='l1', n_estimators=400, learning_rate=0.03, num_leaves=15, min_child_samples=50, random_state=SEED, verbose=-1)
        model.fit(F, y, sample_weight=w)
        predict = lambda xs, t: float(model.predict(feats(xs, t).reshape(1, -1))[0])
    else:
        torch.manual_seed(SEED); np.random.seed(SEED); random.seed(SEED); torch.set_num_threads(4)
        Xin = torch.tensor(np.vstack([r[2] for r in train]), dtype=torch.float32)
        M = torch.tensor(np.vstack([onehot(r[1]) for r in train]), dtype=torch.float32)
        Yt = torch.tensor(y, dtype=torch.float32); Wt = torch.tensor(w / w.mean(), dtype=torch.float32)
        if kind == 'NBEATS':
            net = torch.nn.Sequential(torch.nn.Linear(24, 128), torch.nn.ReLU(), torch.nn.Linear(128, 128), torch.nn.ReLU(), torch.nn.Linear(128, 128), torch.nn.ReLU(), torch.nn.Linear(128, 1))
            fwd = lambda a, m: (net(torch.cat([a, m], 1)).squeeze(1), None)
            params = net.parameters()
        else:
            class LSTM(torch.nn.Module):
                def __init__(s):
                    super().__init__(); s.l = torch.nn.LSTM(13, 32, batch_first=True); s.h = torch.nn.Linear(32, 2)
                def forward(s, a, m):
                    seq = torch.cat([a.unsqueeze(2), m.unsqueeze(1).expand(-1, 12, -1)], 2); o, _ = s.l(seq); z = s.h(o[:, -1]); return z[:, 0], z[:, 1].clamp(-6, 6)
            net = LSTM(); fwd = net; params = net.parameters()
        opt = torch.optim.Adam(params, lr=1e-3); n = len(train); g = torch.Generator().manual_seed(SEED)
        for _ in range(30):
            perm = torch.randperm(n, generator=g)
            for i in range(0, n, 256):
                b = perm[i:i + 256]; mu, ls = fwd(Xin[b], M[b])
                loss = (Wt[b] * (mu - Yt[b]).abs()).mean() if kind == 'NBEATS' else (Wt[b] * (ls + 0.5 * ((Yt[b] - mu) / ls.exp()) ** 2)).mean()
                opt.zero_grad(); loss.backward(); opt.step()
        net.eval()
        def predict(xs, t, _f=fwd):
            with torch.no_grad():
                mu, ls = _f(torch.tensor(xs, dtype=torch.float32).unsqueeze(0), torch.tensor(onehot(t), dtype=torch.float32).unsqueeze(0))
            return float(mu[0]), (float(ls[0].exp()) if ls is not None else None)
    for t in targets:
        pts, var = [], 0.0
        for s in range(X.shape[0]):
            x = X[s, t - 12:t]; c = np.abs(x).mean()
            if c == 0: pts.append(0.0); continue
            r = predict(x / c, t)
            if isinstance(r, tuple):
                p, sd = r; pts.append(c * p)
                if sd is not None: var += (c * sd) ** 2
            else: pts.append(c * r)
        out[t] = (float(np.sum(pts)), var if kind == 'DEEPAR' else None, np.array(pts))
    # in-sample one-step MSE per series over the 24 target months before Y (for HIER weights), GBM only
    if kind == 'GBM':
        mse = np.zeros(X.shape[0]); cnt = 0
        for t in range(max(12, start - 24), start):
            if not rec[t - 12:t + 1].all(): continue
            cnt += 1
            for s in range(X.shape[0]):
                x = X[s, t - 12:t]; c = np.abs(x).mean(); p = 0.0 if c == 0 else c * predict(x / c, t)
                mse[s] += (X[s, t] - p) ** 2
        out['mse'] = mse / max(cnt, 1)
    return out


def ref_at(y, rec, t):
    past = [i for i in range(t) if rec[i]][-6:]; return float(np.mean(y[past]))


def main(smoke=False):
    rec, rou, tot, names, X = load()
    if smoke:  # code check on random numbers only; no real result is computed or printed
        rng0 = np.random.default_rng(1); X = rng0.gamma(1.0, 1e5, size=(12, len(ALL))); rou = X.sum(0); tot = rou * 1.5; names = names[:12]
        global HERE
        HERE = Path(__file__).resolve().parent / '_smoke'; HERE.mkdir(exist_ok=True)
    assert np.allclose(X.sum(0), rou), 'series must sum to company routine'
    T = [IDX[m] for m in DEV + TEST]; fc = defaultdict(dict); ranges = defaultdict(dict); status = {}
    for t in T: fc['REF'][t] = ref_at(rou, rec, t)
    for kind in ('GBM', 'NBEATS', 'DEEPAR'):
        for Y in range(2022, 2027):
            r = fit_predict_year(X, rec, Y, kind)
            for t, v in r.items():
                if t == 'mse' or t not in T: continue
                fc[kind][t] = v[0]
                if kind == 'GBM': fc.setdefault('_gbm_series', {})[t] = v[2]
                if kind == 'DEEPAR': ranges['DEEPAR'][t] = (v[0] - 1.2816 * v[1] ** 0.5, v[0] + 1.2816 * v[1] ** 0.5)
            if kind == 'GBM': fc.setdefault('_gbm_mse', {})[Y] = r['mse']
        print(kind, 'done', flush=True)
    # HIER: WLS reconciliation (top REF, bottoms GBM)
    n = X.shape[0]; S = np.vstack([np.ones((1, n)), np.eye(n)])
    for t in T:
        Y = int(ALL[t][:4]); ys = [i for i in range(IDX[f'{Y}-01'] - 24, IDX[f'{Y}-01'])]
        top_mse = np.mean([(rou[i] - ref_at(rou, rec, i)) ** 2 for i in ys])
        Wd = np.concatenate([[top_mse], fc['_gbm_mse'][Y]]) + 1.0
        Wi = 1.0 / Wd; yhat = np.concatenate([[fc['REF'][t]], fc['_gbm_series'][t]])
        G = np.linalg.solve(S.T @ (Wi[:, None] * S), S.T @ (Wi * yhat))
        fc['HIER'][t] = float(G.sum())
    # CHRONOS
    try:
        import torch
        from chronos import BaseChronosPipeline
        pipe = BaseChronosPipeline.from_pretrained('amazon/chronos-bolt-small', device_map='cpu', torch_dtype=torch.float32)
        for series_name, series in (('CHRONOS', rou), ('CHRONOS_TOTAL', tot)):
            for t in T:
                ctx = torch.tensor(np.where(rec[:t], series[:t], np.nan), dtype=torch.float32)
                q, mean = pipe.predict_quantiles(ctx, prediction_length=1, quantile_levels=[0.1, 0.5, 0.9])
                fc[series_name][t] = float(q[0, 0, 1]); ranges[series_name][t] = (float(q[0, 0, 0]), float(q[0, 0, 2]))
        status['CHRONOS'] = 'ran'
    except Exception as e:
        status['CHRONOS'] = f'not runnable: {type(e).__name__}: {str(e)[:200]}'
    # TIMESFM
    try:
        import timesfm
        tfm = timesfm.TimesFM_2p5_200M_torch.from_pretrained('google/timesfm-2.5-200m-pytorch')
        tfm.compile(timesfm.ForecastConfig(max_context=512, max_horizon=128, normalize_inputs=True, use_continuous_quantile_head=True, fix_quantile_crossing=True))
        start = IDX['2020-01']
        for t in T:
            pf, _ = tfm.forecast(horizon=1, inputs=[rou[start:t].astype(float)]); fc['TIMESFM'][t] = float(np.asarray(pf)[0][0])
        status['TIMESFM'] = 'ran'
    except Exception as e:
        status['TIMESFM'] = f'not runnable: {type(e).__name__}: {str(e)[:200]}'
    members = [k for k in ('REF', 'GBM', 'NBEATS', 'DEEPAR', 'CHRONOS') if len(fc[k]) == len(T)]
    for t in T: fc['ENSEMBLE'][t] = float(np.median([fc[k][t] for k in members]))
    # conformal around REF
    for name, series in (('CONFORMAL', rou), ('CONFORMAL_TOTAL', tot)):
        for t in T:
            errs = [series[i] / ref_at(series, rec, i) - 1 for i in range(IDX['2020-07'], t) if rec[i]]
            r0 = ref_at(series, rec, t); ranges[name][t] = (r0 * (1 + np.percentile(errs, 10)), r0 * (1 + np.percentile(errs, 90)))
    dI, tI = [IDX[m] for m in DEV], [IDX[m] for m in TEST]
    def score(k, idx, y=rou):
        den = np.abs(y[idx]).sum(); e = np.array([fc[k][i] - y[i] for i in idx]); return {'wape_pct': 100 * np.abs(e).sum() / den, 'bias_pct': 100 * e.sum() / den}
    def rule(k):
        d = [abs(fc[k][i] - rou[i]) - abs(fc['REF'][i] - rou[i]) for i in tI]; lo, hi = block_bootstrap(d)
        ae = lambda kk, ii: sum(abs(fc[kk][i] - rou[i]) for i in ii); s = score(k, tI)
        c = {'bootstrap_below_zero': hi < 0, 'bias_within_5pct': abs(s['bias_pct']) <= 5, 'better_in_both_halves': ae(k, tI[:16]) < ae('REF', tI[:16]) and ae(k, tI[16:]) < ae('REF', tI[16:])}
        return {'bootstrap_90pct_php': [lo, hi], 'checks': c, 'all_checks': all(c.values())}
    cands = [k for k in ('REF', 'GBM', 'NBEATS', 'DEEPAR', 'CHRONOS', 'TIMESFM', 'HIER', 'ENSEMBLE') if len(fc[k]) == len(T)]
    table = {k: {'development': score(k, dI), 'test': score(k, tI), **({'rule_vs_ref': rule(k)} if k != 'REF' else {})} for k in cands}
    sel = min(cands, key=lambda k: table[k]['development']['wape_pct'])
    cov = lambda name, y: {'coverage_pct': 100 * np.mean([ranges[name][i][0] <= y[i] <= ranges[name][i][1] for i in tI]),
                           'mean_width_pct': 100 * np.mean([(ranges[name][i][1] - ranges[name][i][0]) / max(abs(fc['REF'][i]), 1) for i in tI])}
    rng = {nm: cov(nm, tot if nm.endswith('TOTAL') else rou) for nm in ranges if len(ranges[nm]) == len(T)}
    total = {k: score(k, tI, tot) for k in ('CHRONOS_TOTAL',) if len(fc[k]) == len(T)}
    total['REF_TOTAL'] = {'wape_pct': 100 * sum(abs(ref_at(tot, rec, i) - tot[i]) for i in tI) / np.abs(tot[tI]).sum()}
    res = {'rules_sha256': RULES_SHA, 'series': len(names), 'status': status, 'candidates': table, 'selected_on_development': sel,
           'verdict': 'mean_6 retained by selection' if sel == 'REF' else ('pass' if table[sel]['rule_vs_ref']['all_checks'] else 'fail'),
           'ranges_test': {k: {**v, 'pass_band_70_90': 70 <= v['coverage_pct'] <= 90} for k, v in rng.items()}, 'total_secondary': total, 'forecast_approved': False}
    (HERE / 'results.json').write_text(json.dumps(res, indent=2, default=float) + '\n', encoding='utf-8')
    print('series', len(names), status)
    for k, v in table.items():
        print(f"{k:9s} dev {v['development']['wape_pct']:6.1f}%  test {v['test']['wape_pct']:6.1f}%  bias {v['test']['bias_pct']:6.1f}%", '' if k == 'REF' else ('rule PASS' if v['rule_vs_ref']['all_checks'] else 'rule fail'), v.get('rule_vs_ref', {}).get('checks', ''))
    print('selected on 2022-23:', sel, '->', res['verdict'])
    for k, v in res['ranges_test'].items(): print(f"range {k:16s} coverage {v['coverage_pct']:5.1f}%  width {v['mean_width_pct']:6.1f}%  {'PASS' if v['pass_band_70_90'] else 'fail'}")
    print('total (secondary):', {k: round(v['wape_pct'], 1) for k, v in total.items()})


if __name__ == '__main__':
    if '--smoke' in sys.argv:
        main(smoke=True); sys.exit(0)
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    main()
