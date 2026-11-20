"""2025 -> 2026 test: forecast January-September 2026 using only sales through December 2025 (20 November 2026).

Why: the client originally supplied data through 2025; this asks how well a forecast made at the end of 2025 would have
done for the 2026 months later received. No 2026 value is used to make any forecast.

Input: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0). Company ROUTINE (big-order flag 0, primary) and
TOTAL (secondary) net PHP per month, 2020-01..2026-09 (complete).
Origin: 2025-12 (fixed). Every forecast for 2026-01..2026-09 uses only months <= 2025-12:
  REF  mean_6            mean of 2025-07..2025-12, flat for all nine months
  M12  mean_12           mean of 2025-01..2025-12, flat
  SN   seasonal naive    same calendar month of 2025
  G    growth-adjusted   REF x clip(sum 2025 / sum 2024, 0.80, 1.25) ** (3.5 / 12)
Scored on the nine 2026 months: WAPE, normalized bias, and the nine-month total error (budget accuracy).
PASS (per candidate, routine): lower WAPE than REF AND |bias| <= 5% AND lower absolute error than REF in both 2026Q1 and
2026Q2-Q3. (Nine months are too few for the block bootstrap; this simpler rule is stated in advance.) A pass is
retrospective and does not replace mean_6 (decision 017).
Quarterly ranges, reported: 2026Q1-Q3 quarterly forecast = 3 x REF; 80% range from the 10th/90th percentiles of the ratio
errors of quarters 2021Q1..2025Q4 evaluated the same way (forecast made at the end of the month before each quarter with
the last six months); coverage of the three 2026 quarters reported (three quarters cannot pass or fail a 70-90% band).
"""
import csv
import hashlib
import json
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


def run(x):
    known = {m: v for m, v in x.items() if m <= '2025-12'}
    ref = np.mean([known[m] for m in months('2025-07', '2025-12')]); m12 = np.mean([known[m] for m in months('2025-01', '2025-12')])
    g = min(max(sum(known[m] for m in months('2025-01', '2025-12')) / sum(known[m] for m in months('2024-01', '2024-12')), 0.80), 1.25)
    T = months('2026-01', '2026-09')
    f = {'REF': {m: ref for m in T}, 'M12': {m: m12 for m in T}, 'SN': {m: known['2025' + m[4:]] for m in T}, 'G': {m: ref * g ** (3.5 / 12) for m in T}}
    act = {m: x[m] for m in T}; den = sum(act.values())
    ae = lambda k, ms: sum(abs(f[k][m] - act[m]) for m in ms)
    res = {'growth_ratio_2025_vs_2024': g, 'actual_total_php': den, 'months': {m: {'actual': act[m], **{k: f[k][m] for k in f}} for m in T}}
    for k in f:
        wape = 100 * ae(k, T) / den; bias = 100 * sum(f[k][m] - act[m] for m in T) / den
        res[k] = {'wape_pct': wape, 'bias_pct': bias, 'nine_month_total_error_pct': 100 * (sum(f[k].values()) - den) / den}
        if k != 'REF':
            q1, rest = T[:3], T[3:]
            checks = {'lower_wape': wape < 100 * ae('REF', T) / den, 'bias_within_5pct': abs(bias) <= 5,
                      'better_q1_and_q2q3': ae(k, q1) < ae('REF', q1) and ae(k, rest) < ae('REF', rest)}
            res[k].update({'checks': checks, 'PASS': all(checks.values())})
    errs = []
    for yr in range(2021, 2026):
        for q in range(4):
            ms = [f'{yr}-{3 * q + i + 1:02d}' for i in range(3)]; hist = [m for m in months('2020-01', '2025-12') if m < ms[0]][-6:]
            errs.append(sum(known[m] for m in ms) / (3 * np.mean([known[m] for m in hist])) - 1)
    lo, hi = np.percentile(errs, 10), np.percentile(errs, 90); quarters = []
    for q in range(3):
        ms = T[3 * q:3 * q + 3]; a = sum(act[m] for m in ms)
        quarters.append({'quarter': f'2026Q{q + 1}', 'actual': a, 'forecast': 3 * ref, 'low': 3 * ref * (1 + lo), 'high': 3 * ref * (1 + hi), 'covered': bool(3 * ref * (1 + lo) <= a <= 3 * ref * (1 + hi))})
    res['quarterly_range'] = {'quarters': quarters, 'covered': sum(q['covered'] for q in quarters)}
    return res


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    rou, tot = defaultdict(float), defaultdict(float)
    for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
        tot[r['period']] += float(r['net_php'])
        if r['large'] == '0': rou[r['period']] += float(r['net_php'])
    out = {'rules_sha256': RULES_SHA, 'routine': run(rou), 'total': run(tot), 'forecast_approved': False}
    (HERE / 'results.json').write_text(json.dumps(out, indent=2, default=float) + '\n', encoding='utf-8')
    for n in ('routine', 'total'):
        r = out[n]; print(n, f"actual Jan-Sep 2026 ₱{r['actual_total_php'] / 1e6:.1f}M, growth ratio {r['growth_ratio_2025_vs_2024']:.3f}")
        for k in ('REF', 'M12', 'SN', 'G'):
            print(f"  {k:4s} WAPE {r[k]['wape_pct']:5.1f}%  bias {r[k]['bias_pct']:6.1f}%  9-month total {r[k]['nine_month_total_error_pct']:6.1f}%  {'' if k == 'REF' else ('PASS' if r[k]['PASS'] else 'fail')}")
        print('  quarterly range covered', r['quarterly_range']['covered'], 'of 3')
