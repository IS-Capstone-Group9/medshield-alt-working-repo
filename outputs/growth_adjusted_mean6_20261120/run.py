"""Growth-adjusted mean_6 — rules fixed before the first run (20 November 2026).

Why: mean_6 under-forecast routine sales in 19 of 33 test months (bias about -20%) while sales grew; a six-month mean
lags a rising level. This tests one pre-specified growth correction.

Input: ../forecast_second_chance_20261118/cells.csv (pinned Gold v0 lines). Company ROUTINE (big-order flag 0, primary)
and TOTAL (secondary) net PHP per month, 2020-01..2026-09 (every month recorded, no gaps).
For each origin month T (target T+1):
  REF = mean of T-5..T (mean_6).
  g   = sum of T-11..T / sum of T-23..T-12 (year-on-year level ratio), clipped to [0.80, 1.25].
  G   = REF x g ** (3.5 / 12)     (PRIMARY: moves the six-month mean, centred 3.5 months before the target, forward
                                   by the yearly growth rate for 3.5 months)
  GF  = REF x g                   (SECONDARY, reported only: full yearly growth applied)
Test target months 2024-01..2026-09 (33). Development months 2022-01..2023-12 reported only.
PASS (primary G vs REF, routine): the standard win rule — 90% moving-block bootstrap (blocks of 3 consecutive target
months, 2,000 resamples, seed 20261117) of mean |error G| - |error REF| entirely below 0; |normalized bias of G| <= 5%;
lower total absolute error than REF in both halves of the test months (first 16, last 17).
TOTAL and GF are reported with the same checks but cannot produce a pass (no multiple-testing shopping).
Retrospective: these months were inspected before; a pass makes G eligible for the forward test only, and mean_6 stays
the reference (decision 017) until then.
"""
import csv
import hashlib
import json
import random
import sys
from collections import defaultdict
from pathlib import Path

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


def evaluate(series):
    M = months('2020-01', '2026-09'); x = [series[m] for m in M]; I = {m: i for i, m in enumerate(M)}; cases = []
    for p in months('2022-01', '2026-09'):
        t = I[p]; ref = sum(x[t - 6:t]) / 6
        g = min(max(sum(x[t - 12:t]) / sum(x[t - 24:t - 12]), 0.80), 1.25)
        cases.append({'month': p, 'actual': x[t], 'REF': ref, 'G': ref * g ** (3.5 / 12), 'GF': ref * g, 'g': g})
    def sc(cs, k):
        den = sum(abs(c['actual']) for c in cs)
        return {'wape_pct': 100 * sum(abs(c[k] - c['actual']) for c in cs) / den, 'bias_pct': 100 * sum(c[k] - c['actual'] for c in cs) / den}
    dev = [c for c in cases if c['month'] <= '2023-12']; test = [c for c in cases if c['month'] >= '2024-01']; h = len(test) // 2
    ae = lambda cs, k: sum(abs(c[k] - c['actual']) for c in cs); out = {'REF': {'development': sc(dev, 'REF'), 'test': sc(test, 'REF')}}
    for k in ('G', 'GF'):
        lo, hi = block_bootstrap([abs(c[k] - c['actual']) - abs(c['REF'] - c['actual']) for c in test]); t = sc(test, k)
        checks = {'bootstrap_below_zero': hi < 0, 'bias_within_5pct': abs(t['bias_pct']) <= 5,
                  'better_in_both_halves': ae(test[:h], k) < ae(test[:h], 'REF') and ae(test[h:], k) < ae(test[h:], 'REF')}
        out[k] = {'development': sc(dev, k), 'test': t, 'bootstrap_90pct_mean_abs_diff_php': [lo, hi], 'checks': checks, 'all_checks': all(checks.values())}
    out['cases'] = cases
    return out


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    rou, tot = defaultdict(float), defaultdict(float)
    for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
        tot[r['period']] += float(r['net_php'])
        if r['large'] == '0': rou[r['period']] += float(r['net_php'])
    res = {'rules_sha256': RULES_SHA, 'routine': evaluate(rou), 'total': evaluate(tot), 'forecast_approved': False}
    res['PASS'] = res['routine']['G']['all_checks']
    (HERE / 'results.json').write_text(json.dumps(res, indent=2) + '\n', encoding='utf-8')
    for name in ('routine', 'total'):
        r = res[name]; print(name, 'REF', {k: round(v, 1) for k, v in r['REF']['test'].items()})
        for k in ('G', 'GF'):
            print('  ', k, {a: round(v, 1) for a, v in r[k]['test'].items()}, r[k]['checks'])
    print('PRIMARY PASS' if res['PASS'] else 'PRIMARY FAIL')
