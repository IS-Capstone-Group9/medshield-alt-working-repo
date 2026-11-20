"""How much history should the forecast use? Rules fixed before the first run (20 November 2026).

Input: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0). Company ROUTINE (primary; big-order lines excluded)
and TOTAL (secondary) net PHP per month. A month is recorded when it has >= 50 eligible lines (2017-2019 have 13 unrecorded
months, which are never filled). One-month-ahead targets: development 2022-01..2023-12 (24), test 2024-01..2026-09 (33).
Each forecast for target month t uses only months before t.

Configurations:
  A1 mean_from_S, S = 2017..2025: mean of recorded months from S-01 up to t-1 (needs >= 3 such months).
  A2 rolling_k, k = 3, 6, 9, 12, 18, 24, 36: mean of the last k recorded months. rolling_6 is mean_6 = REF.
  B  holt_winters_from_S, S = 2020..2023 (contiguous recorded months from S-01 to t-1): additive damped trend (phi 0.9)
     plus additive 12-month seasonality when >= 24 months are available, otherwise damped trend only (needs >= 6 months).
     Smoothing parameters by grid (alpha 0.1..0.9 step 0.2; beta 0, 0.05, 0.2; gamma 0, 0.1, 0.3) minimizing the
     in-sample one-step squared error of the training months only, refitted at every target month.
  C  quarterly range calibrated from S, S = 2017..2022: the registered quarterly method (3 x mean of last 6 recorded
     months; 80% range from the 10th/90th percentiles of ratio errors of earlier evaluable quarters), but using only
     quarters starting in S or later (>= 8 needed). Development quarters 2022Q1..2023Q4, test 2024Q1..2026Q3.
Selection without hindsight (per target): among A1/A2/B configurations with a forecast for all 24 development months,
choose the lowest development WAPE. For C, choose the S whose development coverage is closest to 80% (ties: narrower
mean width), among S evaluable for all development quarters.
PASS (routine primary): the selected A1/A2/B configuration, if it is not REF itself, beats REF on the test months by the
standard rule: 90% moving-block bootstrap (blocks of 3, 2,000 resamples, seed 20261117) of mean |error| difference
entirely below 0, |bias| <= 5%, lower absolute error in both halves (16/17). If REF is selected, mean_6 is retained by
selection. C passes when the selected S has test coverage within 70-90%. Test results of every configuration are reported
as exploratory (many settings: no claim from the best test score). Retrospective; mean_6 stays the reference (decision 017).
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


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


def block_bootstrap(diffs, reps=2000, block=3, seed=20261117):
    rng = random.Random(seed); n = len(diffs); means = []
    for _ in range(reps):
        s = []
        while len(s) < n:
            k = rng.randrange(0, n - block + 1); s.extend(diffs[k:k + block])
        means.append(sum(s[:n]) / n)
    means.sort(); return means[int(0.05 * reps)], means[int(0.95 * reps) - 1]


def hw_forecast(y):
    """One-step forecast after fitting additive damped Holt-Winters by grid on in-sample one-step SSE."""
    y = np.asarray(y, float); n = len(y); seasonal = n >= 24
    if n < 6: return None
    best = None
    for a in (0.1, 0.3, 0.5, 0.7, 0.9):
        for b in (0.0, 0.05, 0.2):
            for g in ((0.0, 0.1, 0.3) if seasonal else (0.0,)):
                if seasonal:
                    s = list(y[:12] - y[:12].mean()); level = y[:12].mean(); trend = (y[12:24].mean() - y[:12].mean()) / 12; start = 12
                else:
                    s = [0.0] * 12; level = y[0]; trend = (y[min(5, n - 1)] - y[0]) / max(min(5, n - 1), 1); start = 1
                sse = 0.0
                for t in range(start, n):
                    f = level + 0.9 * trend + s[t % 12]; e = y[t] - f; sse += e * e
                    new_level = a * (y[t] - s[t % 12]) + (1 - a) * (level + 0.9 * trend)
                    trend = b * (new_level - level) + (1 - b) * 0.9 * trend
                    if seasonal: s[t % 12] = g * (y[t] - new_level) + (1 - g) * s[t % 12]
                    level = new_level
                if best is None or sse < best[0]: best = (sse, level + 0.9 * trend + s[n % 12])
    return best[1]


def evaluate(series, recorded):
    T = months('2022-01', '2026-09'); cfg = {}
    for S in range(2017, 2026): cfg[f'mean_from_{S}'] = ('A1', S)
    for k in (3, 6, 9, 12, 18, 24, 36): cfg[f'rolling_{k}'] = ('A2', k)
    for S in range(2020, 2024): cfg[f'holt_winters_from_{S}'] = ('B', S)
    fc = {c: {} for c in cfg}
    for t in T:
        past = [m for m in recorded if m < t]
        for c, (kind, p) in cfg.items():
            if kind == 'A1':
                w = [series[m] for m in past if m >= f'{p}-01']
                if len(w) >= 3: fc[c][t] = float(np.mean(w))
            elif kind == 'A2':
                if len(past) >= p: fc[c][t] = float(np.mean([series[m] for m in past[-p:]]))
            else:
                w = [series[m] for m in months(f'{p}-01', months('2017-01', t)[-2])] if t > f'{p}-01' else []
                if w and all(m in recorded for m in months(f'{p}-01', months('2017-01', t)[-2])):
                    v = hw_forecast(w)
                    if v is not None: fc[c][t] = float(v)
    dev, test = T[:24], T[24:]
    def score(c, ms):
        if not all(m in fc[c] for m in ms): return None
        den = sum(abs(series[m]) for m in ms)
        return {'wape_pct': 100 * sum(abs(fc[c][m] - series[m]) for m in ms) / den, 'bias_pct': 100 * sum(fc[c][m] - series[m] for m in ms) / den}
    table = {c: {'development': score(c, dev), 'test': score(c, test)} for c in cfg}
    eligible = {c: v['development']['wape_pct'] for c, v in table.items() if v['development']}
    sel = min(eligible, key=eligible.get)
    res = {'configurations': table, 'selected_on_development': sel, 'selected_dev_wape_pct': eligible[sel]}
    if sel == 'rolling_6': res['verdict'] = 'mean_6 retained by selection'; res['PASS'] = False
    else:
        diffs = [abs(fc[sel][m] - series[m]) - abs(fc['rolling_6'][m] - series[m]) for m in test]; lo, hi = block_bootstrap(diffs)
        ae = lambda c, ms: sum(abs(fc[c][m] - series[m]) for m in ms); h = 16
        checks = {'bootstrap_below_zero': hi < 0, 'bias_within_5pct': abs(table[sel]['test']['bias_pct']) <= 5,
                  'better_in_both_halves': ae(sel, test[:h]) < ae('rolling_6', test[:h]) and ae(sel, test[h:]) < ae('rolling_6', test[h:])}
        res.update({'bootstrap_90pct_php': [lo, hi], 'checks': checks, 'PASS': all(checks.values()), 'verdict': 'pass' if all(checks.values()) else 'fail'})
    return res


def quarterly(series, recorded, latest='2026-09'):
    quarters = []
    for yr in range(2017, 2027):
        for q in range(4):
            ms = [f'{yr}-{3 * q + k + 1:02d}' for k in range(3)]
            if ms[-1] > latest or not all(m in recorded for m in ms): continue
            hist = [m for m in recorded if m < ms[0]][-6:]
            if len(hist) < 6: continue
            quarters.append({'quarter': f'{yr}Q{q + 1}', 'actual': sum(series[m] for m in ms), 'ref': 3 * float(np.mean([series[m] for m in hist]))})
    out = {}
    for S in range(2017, 2023):
        def run(lo_q, hi_q):
            rows = []
            for i, qq in enumerate(quarters):
                if not (lo_q <= qq['quarter'] <= hi_q): continue
                past = [p['actual'] / p['ref'] - 1 for p in quarters[:i] if p['quarter'] >= f'{S}Q1']
                if len(past) < 8: return None
                lo, hi = np.percentile(past, 10), np.percentile(past, 90)
                rows.append({'covered': qq['ref'] * (1 + lo) <= qq['actual'] <= qq['ref'] * (1 + hi), 'width': 100 * (hi - lo)})
            return {'coverage_pct': 100 * sum(r['covered'] for r in rows) / len(rows), 'covered': sum(r['covered'] for r in rows), 'n': len(rows),
                    'mean_width_pct': float(np.mean([r['width'] for r in rows]))}
        out[f'calibrated_from_{S}'] = {'development': run('2022Q1', '2023Q4'), 'test': run('2024Q1', '2026Q3')}
    ev = {c: v for c, v in out.items() if v['development']}
    sel = min(ev, key=lambda c: (abs(ev[c]['development']['coverage_pct'] - 80), ev[c]['development']['mean_width_pct']))
    cov = out[sel]['test']['coverage_pct'] if out[sel]['test'] else None
    return {'configurations': out, 'selected_on_development': sel, 'PASS': cov is not None and 70 <= cov <= 90}


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    lines, tot, rou = defaultdict(int), defaultdict(float), defaultdict(float)
    for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
        lines[r['period']] += int(r['lines']); tot[r['period']] += float(r['net_php'])
        if r['large'] == '0': rou[r['period']] += float(r['net_php'])
    recorded = [m for m in months('2017-01', '2026-09') if lines[m] >= 50]
    res = {'rules_sha256': RULES_SHA, 'unrecorded_months': [m for m in months('2017-01', '2026-09') if m not in recorded],
           'routine': evaluate(rou, recorded), 'total': evaluate(tot, recorded),
           'quarterly_routine': quarterly(rou, recorded), 'quarterly_total': quarterly(tot, recorded), 'forecast_approved': False}
    (HERE / 'results.json').write_text(json.dumps(res, indent=2, default=float) + '\n', encoding='utf-8')
    for n in ('routine', 'total'):
        r = res[n]; print(f'\n{n.upper()}: selected on 2022-23 = {r["selected_on_development"]} ({r["selected_dev_wape_pct"]:.1f}%) -> {r["verdict"]}', r.get('checks', ''))
        for c, v in r['configurations'].items():
            d, t = v['development'], v['test']
            print(f'  {c:24s} dev {d["wape_pct"]:6.1f}%' if d else f'  {c:24s} dev    n/a', f' test {t["wape_pct"]:6.1f}% bias {t["bias_pct"]:6.1f}%' if t else '  test n/a')
    for n in ('quarterly_routine', 'quarterly_total'):
        r = res[n]; print(f'\n{n.upper()}: selected = {r["selected_on_development"]} -> {"PASS" if r["PASS"] else "fail"}')
        for c, v in r['configurations'].items():
            f = lambda x: f'{x["covered"]}/{x["n"]} ({x["coverage_pct"]:.0f}%), width {x["mean_width_pct"]:.0f}%' if x else 'n/a'
            print(f'  {c:20s} dev {f(v["development"]):28s} test {f(v["test"])}')
