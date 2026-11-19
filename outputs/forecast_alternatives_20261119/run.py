"""Forecast alternatives A and B — rules fixed before the first run (19 November 2026).

A. Bottom-up routine forecast from the passed top-family prediction (P5).
   Input: ../predictive_targets_20261117/cells.csv (month x source label x routine/big-order net PHP, pinned Gold v0) and
   family_mapping.json there (label -> family). Months 2020-01..2026-09 (contiguous, all recorded); a family with no lines
   in a month has 0. Routine = big-order flag 0.
   For each origin month T (target T+1): every family with routine net > 0 in at least one of T-11..T contributes
     p_f = (months with routine net > 0 among T-5..T) / 6, clipped to [0.02, 0.98]   (the P5 candidate formula)
     v_f = median routine net over months of T-11..T with routine net > 0
   BU forecast = sum over families of p_f x v_f.  REF = mean of company routine net over T-5..T (mean_6).
   Development target months 2022-01..2023-12 (reported only); test target months 2024-01..2026-09.
   PASS: the standard win rule against REF: 90% moving-block bootstrap (blocks of 3 consecutive target months, 2,000
   resamples, seed 20261117) of mean |error BU| - |error REF| entirely below 0; |normalized bias of BU| <= 5%; lower total
   absolute error in both halves of the test months.

B. Quarterly forecast with an 80% range (budget horizon).
   Input: ../forecast_second_chance_20261118/cells.csv (2017-01..2026-09; a month is recorded when it has >= 50 eligible
   lines). Targets: company TOTAL and ROUTINE net PHP per calendar quarter, used only when all three months are recorded.
   Point forecast at the end of the month before the quarter: 3 x mean of the last 6 recorded months (REF_Q).
   Range: ratio errors r = actual / REF_Q - 1 of all earlier evaluable quarters (at least 8 required); range =
   REF_Q x (1 + 10th percentile of r) to REF_Q x (1 + 90th percentile of r).
   Test quarters 2024Q1..2026Q3. PASS (per target): coverage of the test quarters between 70% and 90% inclusive.
   Reported: quarterly WAPE of REF_Q and, for comparison, the monthly lead-1 WAPE of mean_6 over the same test months.

Both are retrospective (these months were inspected before); a pass makes a method eligible for the forward test only.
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


def part_a():
    M = months('2020-01', '2026-09'); I = {p: i for i, p in enumerate(M)}
    fam = json.loads((O / 'predictive_targets_20261117' / 'family_mapping.json').read_text(encoding='utf-8'))['families']
    s = defaultdict(lambda: np.zeros(len(M))); comp = np.zeros(len(M))
    for r in csv.DictReader(open(O / 'predictive_targets_20261117' / 'cells.csv', encoding='utf-8')):
        if r['period'] in I and r['large'] == '0':
            v = float(r['net_php']); s[fam[r['normalized_product']]][I[r['period']]] += v; comp[I[r['period']]] += v
    cases = []
    for p in months('2022-01', '2026-09'):
        t = I[p]; bu = 0.0
        for f, x in s.items():
            w = x[t - 12:t]
            if not (w > 0).any(): continue
            pf = min(max((x[t - 6:t] > 0).sum() / 6, 0.02), 0.98); bu += pf * float(np.median(w[w > 0]))
        cases.append({'month': p, 'actual': float(comp[t]), 'REF': float(comp[t - 6:t].mean()), 'BU': bu})
    def sc(cs, k):
        den = sum(abs(c['actual']) for c in cs); return {'wape_pct': 100 * sum(abs(c[k] - c['actual']) for c in cs) / den, 'bias_pct': 100 * sum(c[k] - c['actual'] for c in cs) / den}
    dev = [c for c in cases if c['month'] <= '2023-12']; test = [c for c in cases if c['month'] >= '2024-01']; h = len(test) // 2
    lo, hi = block_bootstrap([abs(c['BU'] - c['actual']) - abs(c['REF'] - c['actual']) for c in test])
    ae = lambda cs, k: sum(abs(c[k] - c['actual']) for c in cs); t = sc(test, 'BU')
    checks = {'bootstrap_below_zero': hi < 0, 'bias_within_5pct': abs(t['bias_pct']) <= 5, 'better_in_both_halves': ae(test[:h], 'BU') < ae(test[:h], 'REF') and ae(test[h:], 'BU') < ae(test[h:], 'REF')}
    return {'REF': {'development': sc(dev, 'REF'), 'test': sc(test, 'REF')}, 'BU': {'development': sc(dev, 'BU'), 'test': t},
            'bootstrap_90pct_mean_abs_diff_php': [lo, hi], 'checks': checks, 'PASS': all(checks.values()), 'cases': cases}


def part_b():
    M = months('2017-01', '2026-09'); lines = defaultdict(int); tot = defaultdict(float); rou = defaultdict(float)
    for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
        lines[r['period']] += int(r['lines']); tot[r['period']] += float(r['net_php'])
        if r['large'] == '0': rou[r['period']] += float(r['net_php'])
    rec = [m for m in M if lines[m] >= 50]; out = {}
    for name, y in (('total', tot), ('routine', rou)):
        quarters = []
        for yr in range(2017, 2027):
            for q in range(4):
                ms = [f'{yr}-{3 * q + k + 1:02d}' for k in range(3)]
                if ms[-1] > '2026-09' or not all(m in rec for m in ms): continue
                hist = [m for m in rec if m < ms[0]][-6:]
                if len(hist) < 6: continue
                quarters.append({'quarter': f'{yr}Q{q + 1}', 'actual': sum(y[m] for m in ms), 'ref': 3 * float(np.mean([y[m] for m in hist]))})
        test = []
        for i, qq in enumerate(quarters):
            past = [p['actual'] / p['ref'] - 1 for p in quarters[:i]]
            if qq['quarter'] >= '2024Q1' and len(past) >= 8:
                lo, hi = np.percentile(past, 10), np.percentile(past, 90)
                test.append({**qq, 'low': qq['ref'] * (1 + lo), 'high': qq['ref'] * (1 + hi), 'covered': qq['ref'] * (1 + lo) <= qq['actual'] <= qq['ref'] * (1 + hi)})
        den = sum(abs(t['actual']) for t in test); cov = 100 * sum(t['covered'] for t in test) / len(test)
        mm = [m for m in rec if '2024-01' <= m <= '2026-09']
        mw = 100 * sum(abs(np.mean([y[k] for k in [r for r in rec if r < m][-6:]]) - y[m]) for m in mm) / sum(abs(y[m]) for m in mm)
        out[name] = {'test_quarters': len(test), 'quarterly_wape_pct': 100 * sum(abs(t['ref'] - t['actual']) for t in test) / den,
                     'quarterly_bias_pct': 100 * sum(t['ref'] - t['actual'] for t in test) / den, 'monthly_wape_same_period_pct': float(mw),
                     'range_coverage_pct': cov, 'mean_range_width_pct_of_forecast': float(np.mean([100 * (t['high'] - t['low']) / t['ref'] for t in test])),
                     'PASS': 70 <= cov <= 90, 'quarters': test}
    return out


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    res = {'rules_sha256': RULES_SHA, 'A_bottom_up': part_a(), 'B_quarterly': part_b(), 'forecast_approved': False}
    (HERE / 'results.json').write_text(json.dumps(res, indent=2, default=float) + '\n', encoding='utf-8')
    a = res['A_bottom_up']
    print('A REF', {k: round(v, 1) for k, v in a['REF']['test'].items()}, '| BU', {k: round(v, 1) for k, v in a['BU']['test'].items()}, a['checks'], 'PASS' if a['PASS'] else 'fail')
    for n, b in res['B_quarterly'].items():
        print('B', n, {k: (round(v, 1) if isinstance(v, float) else v) for k, v in b.items() if k != 'quarters'})
