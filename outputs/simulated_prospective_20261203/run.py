"""Simulated prospective test (A1), 3 December 2026. Rules fixed before the only run.

Why: the client cannot provide October 2026 onward (decision 070), so no true prospective score is possible. This
freezes every method and every range setting at a cutoff F = 2025-09 and scores the following 12 months
(2025-10 .. 2026-09) once, as if the system had been switched on at the end of September 2025.
Honesty note: the holdout months were part of earlier retrospective backtests (2024-01 .. 2026-09) and the methods
were chosen on 23 Nov 2026. This is a frozen-origin replay, not a blind test. Nothing is re-selected here.

Inputs: ../count_target_20261123/monthly_counts.csv (routine receipts R, routine pesos P; routine = delivery receipts
under PHP 500,000), ../category_forecast_20261130/monthly_by_category.csv (company total pesos T = routine + large,
summed over all categories). Months 2020-01 .. 2026-09.

Methods (the registered references; decisions 017, 027, 031, 032):
  M1 monthly receipts: mean_6 of R.
  M2 quarterly receipts: MEAN2 = mean of the last two full quarters of R.
  M3 monthly routine pesos: mean_6 of P.
  M4 monthly total pesos: mean_6 of T (reported only, no rule; large orders make it lumpy).
80% ranges, FROZEN at F: forecast x (1 + 10th / 90th percentile of ratio errors actual / forecast - 1) over
  one-step targets 2021-01 .. 2025-09 (monthly) or 2021Q1 .. 2025Q3 (quarterly). They are never updated after F.
Operation in the holdout ("rolling"): each forecast uses only months up to its origin (as a live system would), with the
  frozen range factors. Stricter variant ("fixed origin"): all 12 months and 4 quarters forecast from F alone.
Naive benchmark: last month (monthly) / last quarter (quarterly). Forecast value added = naive WAPE - method WAPE.
Metrics: WAPE = sum|f - a| / sum|a|; bias = sum(f - a) / sum|a|; hits = holdout actuals inside the frozen range.
Gates (rolling operation):
  G1 M2 quarterly receipts: WAPE <= 15% and at least 3 of 4 quarters inside the range.
  G2 M1 monthly receipts: WAPE <= 20% and at least 8 of 12 months inside the range.
  G3 M3 monthly routine pesos: at least 8 of 12 months inside the range (peso point error is reported, not gated).
Each gate is reported separately; no overall pass is claimed. Planning figures only; no forecast approval, no purchase.
"""
import csv
import hashlib
import json
from collections import defaultdict
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
F = '2025-09'


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); MI = {m: i for i, m in enumerate(M)}
HOLD = months('2025-10', '2026-09')
qof = lambda m: f"{m[:4]}Q{(int(m[5:]) - 1) // 3 + 1}"
QS = sorted({qof(m) for m in M}); QI = {q: i for i, q in enumerate(QS)}
HOLDQ = ['2025Q4', '2026Q1', '2026Q2', '2026Q3']


def wape(a, f): a, f = np.array(a), np.array(f); return float(100 * np.abs(f - a).sum() / np.abs(a).sum())
def bias(a, f): a, f = np.array(a), np.array(f); return float(100 * (f - a).sum() / np.abs(a).sum())


def load():
    rows = {r['period']: r for r in csv.DictReader(open(HERE.parent / 'count_target_20261123' / 'monthly_counts.csv', encoding='utf-8'))}
    R = np.array([float(rows[m]['routine_receipts']) for m in M]); P = np.array([float(rows[m]['routine_php']) for m in M])
    tot = defaultdict(float)
    for r in csv.DictReader(open(HERE.parent / 'category_forecast_20261130' / 'monthly_by_category.csv', encoding='utf-8')):
        tot[r['month']] += float(r['net_sales'])
    T = np.array([tot.get(m, 0.0) for m in M])
    return R, P, T


def monthly(y, name):
    fc = lambda t: float(y[t - 6:t].mean())  # forecast for month index t from months < t
    cal = [y[t] / fc(t) - 1 for t in range(MI['2021-01'], MI[F] + 1) if fc(t) > 0]
    lo_k, hi_k = np.percentile(cal, 10), np.percentile(cal, 90)
    H = [MI[m] for m in HOLD]; a = [float(y[t]) for t in H]
    roll = [fc(t) for t in H]; fixed = [fc(MI[F] + 1)] * len(H); naive = [float(y[t - 1]) for t in H]
    hits = [bool(f * (1 + lo_k) <= x <= f * (1 + hi_k)) for f, x in zip(roll, a)]
    hits_fixed = [bool(f * (1 + lo_k) <= x <= f * (1 + hi_k)) for f, x in zip(fixed, a)]
    return {'series': name, 'calibration_targets': len(cal), 'range_factors': [float(1 + lo_k), float(1 + hi_k)],
            'rolling': {'wape_pct': wape(a, roll), 'bias_pct': bias(a, roll), 'hits': sum(hits), 'of': len(H)},
            'fixed_origin': {'wape_pct': wape(a, fixed), 'bias_pct': bias(a, fixed), 'hits': sum(hits_fixed), 'of': len(H)},
            'naive_wape_pct': wape(a, naive), 'fva_points': wape(a, naive) - wape(a, roll),
            'months': [{'month': m, 'actual': x, 'forecast': f, 'low': f * (1 + lo_k), 'high': f * (1 + hi_k), 'inside': h}
                       for m, x, f, h in zip(HOLD, a, roll, hits)]}


def quarterly(y):
    Q = {q: float(sum(y[MI[m]] for m in M if qof(m) == q)) for q in QS}
    fc = lambda i: (Q[QS[i - 1]] + Q[QS[i - 2]]) / 2
    cal = [Q[QS[i]] / fc(i) - 1 for i in range(QI['2021Q1'], QI['2025Q3'] + 1)]
    lo_k, hi_k = np.percentile(cal, 10), np.percentile(cal, 90)
    H = [QI[q] for q in HOLDQ]; a = [Q[QS[i]] for i in H]
    roll = [fc(i) for i in H]; fixed = [fc(QI['2025Q4'])] * 4; naive = [Q[QS[i - 1]] for i in H]
    hits = [bool(f * (1 + lo_k) <= x <= f * (1 + hi_k)) for f, x in zip(roll, a)]
    hits_fixed = [bool(f * (1 + lo_k) <= x <= f * (1 + hi_k)) for f, x in zip(fixed, a)]
    return {'series': 'Quarterly routine receipts (M2, MEAN2)', 'calibration_targets': len(cal), 'range_factors': [float(1 + lo_k), float(1 + hi_k)],
            'rolling': {'wape_pct': wape(a, roll), 'bias_pct': bias(a, roll), 'hits': sum(hits), 'of': 4},
            'fixed_origin': {'wape_pct': wape(a, fixed), 'bias_pct': bias(a, fixed), 'hits': sum(hits_fixed), 'of': 4},
            'naive_wape_pct': wape(a, naive), 'fva_points': wape(a, naive) - wape(a, roll),
            'quarters': [{'quarter': q, 'actual': x, 'forecast': f, 'low': f * (1 + lo_k), 'high': f * (1 + hi_k), 'inside': h}
                         for q, x, f, h in zip(HOLDQ, a, roll, hits)]}


def main():
    R, P, T = load()
    m2, m1, m3, m4 = quarterly(R), monthly(R, 'Monthly routine receipts (M1, mean_6)'), monthly(P, 'Monthly routine pesos (M3, mean_6)'), monthly(T, 'Monthly total pesos (M4, mean_6; reported only)')
    gates = {
        'G1_quarterly_receipts': m2['rolling']['wape_pct'] <= 15 and m2['rolling']['hits'] >= 3,
        'G2_monthly_receipts': m1['rolling']['wape_pct'] <= 20 and m1['rolling']['hits'] >= 8,
        'G3_monthly_routine_pesos_range': m3['rolling']['hits'] >= 8,
    }
    out = {'rules_sha256': RULES_SHA, 'freeze_month': F, 'holdout': [HOLD[0], HOLD[-1]], 'M2': m2, 'M1': m1, 'M3': m3, 'M4': m4,
           'gates': gates, 'forecast_approved': False}
    (HERE / 'results.json').write_text(json.dumps(out, indent=1), encoding='utf-8')
    for x in (m2, m1, m3, m4):
        r, fx = x['rolling'], x['fixed_origin']
        print(f"{x['series']}: rolling WAPE {r['wape_pct']:.1f}% bias {r['bias_pct']:+.1f}% hits {r['hits']}/{r['of']} | "
              f"fixed WAPE {fx['wape_pct']:.1f}% hits {fx['hits']}/{fx['of']} | naive {x['naive_wape_pct']:.1f}% FVA {x['fva_points']:+.1f} pts")
    print('gates', gates)


if __name__ == '__main__':
    main()
