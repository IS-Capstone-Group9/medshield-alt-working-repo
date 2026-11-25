"""ARIMA(1,1,1) vs MEAN2 on pooled quarterly routine receipts — runs PREREGISTRATION.md once.
Reproduce: python -X utf8 outputs/arima_receipts_20261124/run.py
"""
import csv, hashlib, json, random, warnings
from collections import defaultdict
from pathlib import Path
import numpy as np
from statsmodels.tsa.arima.model import ARIMA

warnings.filterwarnings('ignore')
D = Path(__file__).parent; SRC = D.parent / 'activity_breakdown_20261123'
RULES = hashlib.sha256((D / 'PREREGISTRATION.md').read_bytes()).hexdigest()
assert RULES == (D / 'rules_sha256.txt').read_text().split()[0], 'pre-registration changed'

qof = lambda m: f'{m[:4]}Q{(int(m[5:]) - 1) // 3 + 1}'
months = [f'{y}-{m:02d}' for y in range(2020, 2027) for m in range(1, 13) if f'{y}-{m:02d}' <= '2026-09']
Q = sorted({qof(m) for m in months}); assert len(Q) == 27
cells = defaultdict(float)
for f, groups in [('buyer_monthly.csv', None), ('area_monthly.csv', {'QUEZON', 'BATANGAS'})]:
    for r in csv.DictReader(open(SRC / f, encoding='utf-8')):
        if groups is None:
            cells[('total', qof(r['m']))] += float(r['routine_receipts'])
            if r['grp'] in ('government', 'hospital', 'private_accounts', 'house_accounts'): cells[(r['grp'], qof(r['m']))] += float(r['routine_receipts'])
        elif r['grp'] in groups: cells[(r['grp'], qof(r['m']))] += float(r['routine_receipts'])
SERIES = ['total', 'government', 'hospital', 'private_accounts', 'house_accounts', 'QUEZON', 'BATANGAS']
y = {s: np.array([cells[(s, q)] for q in Q]) for s in SERIES}
DEV = [i for i, q in enumerate(Q) if '2022Q1' <= q <= '2023Q4']; TEST = [i for i, q in enumerate(Q) if '2024Q1' <= q <= '2026Q3']
assert len(TEST) == 11

fails = defaultdict(int)
def arima(h, s):
    try:
        f = float(ARIMA(h, order=(1, 1, 1)).fit().forecast(1)[0])
        if not np.isfinite(f) or abs(f) > 10 * max(np.max(np.abs(h)), 1.0): raise ValueError
        return f
    except Exception:
        fails[s] += 1; return float(h[-1])
fc = {'MEAN2': {}, 'ARIMA111': {}}
for s in SERIES:
    fc['MEAN2'][s] = {t: (y[s][t - 1] + y[s][t - 2]) / 2 for t in DEV + TEST}
    fc['ARIMA111'][s] = {t: arima(y[s][:t], s) for t in DEV + TEST}

def pooled(m, periods, series=SERIES):
    den = sum(y[s][t] for s in series for t in periods)
    return (100 * sum(abs(fc[m][s][t] - y[s][t]) for s in series for t in periods) / den,
            100 * sum(fc[m][s][t] - y[s][t] for s in series for t in periods) / den)

def block_bootstrap(diffs, k=1, block=1, reps=2000, seed=20261117):  # identical to the multiscale benchmark
    rng = random.Random(seed); n = len(diffs); means = []
    for _ in range(reps):
        s = []
        while len(s) < n:
            j = rng.randrange(0, n - block + 1); s.extend(diffs[j:j + block])
        means.append(sum(s[:n]) / n)
    means.sort(); a = 0.10 / k
    return means[int(a / 2 * reps)], means[int((1 - a / 2) * reps) - 1]

e = [sum(abs(fc['ARIMA111'][s][t] - y[s][t]) for s in SERIES) for t in TEST]
r = [sum(abs(fc['MEAN2'][s][t] - y[s][t]) for s in SERIES) for t in TEST]
lo, hi = block_bootstrap([a - b for a, b in zip(e, r)])
h1 = len(TEST) // 2
halves = sum(e[:h1]) < sum(r[:h1]) and sum(e[h1:]) < sum(r[h1:])
aw, ab = pooled('ARIMA111', TEST); mw, mb = pooled('MEAN2', TEST)
per = {s: {'ARIMA111': pooled('ARIMA111', TEST, [s])[0], 'MEAN2': pooled('MEAN2', TEST, [s])[0]} for s in SERIES}
res = {'rules_sha256': RULES, 'series': SERIES, 'test': [Q[t] for t in TEST],
       'pooled_test': {'ARIMA111': {'wape_pct': aw, 'bias_pct': ab}, 'MEAN2': {'wape_pct': mw, 'bias_pct': mb}},
       'pooled_dev': {m: dict(zip(('wape_pct', 'bias_pct'), pooled(m, DEV))) for m in fc},
       'interval_mean_abs_error_diff_per_quarter': [lo, hi], 'halves': {'first': [sum(e[:h1]), sum(r[:h1])], 'second': [sum(e[h1:]), sum(r[h1:])], 'both_better': halves},
       'checks': {'interval_below_zero': hi < 0, 'bias_within_5': abs(ab) <= 5, 'both_halves': halves},
       'ARIMA_WINS': bool(hi < 0 and abs(ab) <= 5 and halves),
       'per_series_test_wape': per, 'share_series_arima_better_pct': 100 * sum(v['ARIMA111'] < v['MEAN2'] for v in per.values()) / len(per),
       'fit_failures': dict(fails),
       'self_check_total_reproduces_redirect': {'MEAN2': per['total']['MEAN2'], 'ARIMA111': per['total']['ARIMA111'], 'expected': [9.9936, 8.7324]}}
(D / 'results.json').write_text(json.dumps(res, indent=2, default=lambda o: o.item() if hasattr(o, 'item') else str(o)) + '\n')
print(json.dumps({k: res[k] for k in ('pooled_test', 'pooled_dev', 'interval_mean_abs_error_diff_per_quarter', 'halves', 'checks', 'ARIMA_WINS', 'share_series_arima_better_pct', 'fit_failures', 'self_check_total_reproduces_redirect')}, indent=1, default=lambda o: o.item() if hasattr(o, 'item') else str(o)))
for s, v in per.items(): print(f"{s:18s} ARIMA {v['ARIMA111']:6.2f}  MEAN2 {v['MEAN2']:6.2f}")
