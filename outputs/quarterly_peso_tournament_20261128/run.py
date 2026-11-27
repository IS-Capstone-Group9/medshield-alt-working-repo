"""Scores PREREGISTRATION.md (hash in registration.sha256). Retrospective only.
Run from repo root: python -B -X utf8 outputs/quarterly_peso_tournament_20261128/run.py"""
import csv, hashlib, json, random, sys, warnings
from collections import defaultdict
from pathlib import Path
import numpy as np

warnings.filterwarnings('ignore')
from statsmodels.tsa.holtwinters import SimpleExpSmoothing, ExponentialSmoothing
from statsmodels.tsa.forecasting.theta import ThetaModel
from statsmodels.tsa.arima.model import ARIMA

HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]
reg = (HERE / 'registration.sha256').read_text().split()[0]
if hashlib.sha256((HERE / 'PREREGISTRATION.md').read_bytes()).hexdigest() != reg: sys.exit('Pre-registration changed after hashing')

counts = {r['period']: float(r['routine_php']) for r in csv.DictReader(open(ROOT / 'outputs/count_target_20261123/monthly_counts.csv', encoding='utf-8'))}
large = defaultdict(float)
for r in csv.DictReader(open(ROOT / 'outputs/whole_catalog_alias_review_20261122/monthly-peso-sales.csv', encoding='utf-8')):
    if r['large_document'] == '1': large[r['period']] += float(r['net_php'])
months = [f'{y}-{m:02d}' for y in range(2020, 2027) for m in range(1, 13) if f'{y}-{m:02d}' <= '2026-09']
if any(p not in counts for p in months): sys.exit('Missing month')
quarters = sorted({f'{p[:4]}Q{(int(p[5:]) - 1) // 3 + 1}' for p in months})
qof = lambda p: f'{p[:4]}Q{(int(p[5:]) - 1) // 3 + 1}'
series = {'T1_routine': [sum(counts[p] for p in months if qof(p) == q) for q in quarters],
          'T2_total': [sum(counts[p] + large.get(p, 0.0) for p in months if qof(p) == q) for q in quarters]}
assert len(quarters) == 27

fails = defaultdict(int)
def fitted(name, f, h):
    try:
        v = float(f(np.asarray(h, dtype=float)))
        if not np.isfinite(v): raise ValueError
        return v
    except Exception:
        fails[name] += 1; return float(np.mean(h[-2:]))
METHODS = {
    'REF': lambda h: np.mean(h[-2:]),
    'M1_last': lambda h: h[-1],
    'M2_mean4': lambda h: np.mean(h[-4:]),
    'M3_median4': lambda h: float(np.median(h[-4:])),
    'M4_seasonal_naive': lambda h: h[-4],
    'M5_ses': lambda h: fitted('M5_ses', lambda x: SimpleExpSmoothing(x, initialization_method='estimated').fit().forecast(1)[0], h),
    'M6_holt_damped': lambda h: fitted('M6_holt_damped', lambda x: ExponentialSmoothing(x, trend='add', damped_trend=True, initialization_method='estimated').fit().forecast(1)[0], h),
    'M7_theta': lambda h: fitted('M7_theta', lambda x: np.asarray(ThetaModel(x, period=4, deseasonalize=False).fit().forecast(1))[0], h),
    'M8_arima111': lambda h: fitted('M8_arima111', lambda x: ARIMA(x, order=(1, 1, 1)).fit().forecast(1)[0], h),
    'M9_drift': lambda h: h[-1] + (h[-1] - h[0]) / (len(h) - 1),
}
METHODS['M10_combo'] = lambda h: np.mean([METHODS['M5_ses'](h), METHODS['M6_holt_damped'](h), METHODS['M7_theta'](h)])

def score(a, f):
    den = sum(a); return {'wape_pct': 100 * sum(abs(x - y) for x, y in zip(f, a)) / den, 'bias_pct': 100 * sum(x - y for x, y in zip(f, a)) / den}
def win(a, c, r):
    d = [abs(x - y) - abs(z - y) for x, z, y in zip(c, r, a)]; n = len(d); rng = random.Random(20261128); bs = []
    for _ in range(2000):
        s = []
        while len(s) < n: i = rng.randrange(0, n - 1); s += d[i:i + 2]
        bs.append(sum(s[:n]) / n)
    bs.sort(); lo, hi = bs[100], bs[1899]
    halves = [score(a[:5], c[:5])['wape_pct'] < score(a[:5], r[:5])['wape_pct'], score(a[5:], c[5:])['wape_pct'] < score(a[5:], r[5:])['wape_pct']]
    sc = score(a, c)
    ok = hi < 0 and abs(sc['bias_pct']) <= 15 and all(halves)
    return {'bootstrap_90': [lo, hi], 'below_zero': hi < 0, 'bias_ok': abs(sc['bias_pct']) <= 15, 'both_halves': all(halves), 'wins': ok}

test = [i for i, q in enumerate(quarters) if '2024Q1' <= q <= '2026Q3']
res = {'study': 'quarterly_peso_tournament_20261128', 'registration_sha256': reg, 'evidence': 'retrospective_inspected_quarters', 'targets': {}}
for t, y in series.items():
    preds = {m: [float(fn(y[:i])) for i in test] for m, fn in METHODS.items()}
    act = [y[i] for i in test]; ref = preds['REF']
    rows = {m: {**score(act, p), **({} if m == 'REF' else win(act, p, ref)), 'q4_2026_forecast': float(METHODS[m](y))} for m, p in preds.items()}
    res['targets'][t] = {'test': [quarters[test[0]], quarters[test[-1]]], 'methods': rows}
res['fit_failures_fell_back_to_ref'] = dict(fails)
(HERE / 'results.json').write_text(json.dumps(res, indent=2), encoding='utf-8')
for t, v in res['targets'].items():
    print(t)
    for m, r in sorted(v['methods'].items(), key=lambda kv: kv[1]['wape_pct']):
        tag = '' if m == 'REF' else ('WIN' if r['wins'] else 'no win') + ' [CI hi %+.2fM, halves %s]' % (r['bootstrap_90'][1] / 1e6, r['both_halves'])
        print('  %-18s %6.1f%%  bias %+6.1f%%  Q4 %6.1fM  %s' % (m, r['wape_pct'], r['bias_pct'], r['q4_2026_forecast'] / 1e6, tag))
print('fit failures:', dict(fails))
