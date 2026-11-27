"""Scores the pre-registered candidates in PREREGISTRATION.md (hash in registration.sha256). Retrospective only.
Run from repo root: python -B -X utf8 outputs/predictive_strengthening_20261127/run.py"""
import csv, hashlib, json, random, sys
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
reg = (HERE / 'registration.sha256').read_text().split()[0]
if hashlib.sha256((HERE / 'PREREGISTRATION.md').read_bytes()).hexdigest() != reg: sys.exit('Pre-registration changed after hashing')

counts = {r['period']: r for r in csv.DictReader(open(ROOT / 'outputs/count_target_20261123/monthly_counts.csv', encoding='utf-8'))}
large, routine_check = defaultdict(float), defaultdict(float)
for r in csv.DictReader(open(ROOT / 'outputs/whole_catalog_alias_review_20261122/monthly-peso-sales.csv', encoding='utf-8')):
    (large if r['large_document'] == '1' else routine_check)[r['period']] += float(r['net_php'])

def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b: out.append(f'{y}-{m:02d}'); m += 1; y, m = (y + 1, 1) if m == 13 else (y, m)
    return out
P = months('2020-01', '2026-09')
if any(p not in counts for p in P): sys.exit('Missing month in contiguous span')
rec = [float(counts[p]['routine_receipts']) for p in P]
rphp = [float(counts[p]['routine_php']) for p in P]
for p, v in zip(P, rphp):
    if abs(v - routine_check[p]) > 1: sys.exit(f'Routine pesos do not reconcile in {p}')
lphp = [large.get(p, 0.0) for p in P]
tot = [a + b for a, b in zip(rphp, lphp)]

mean = lambda xs: sum(xs) / len(xs)
def growth(y, o, w):  # forecast origin index o is the last known period; w = 12 months or 4 quarters
    a, b = sum(y[o - w + 1:o + 1]), sum(y[o - 2 * w + 1:o - w + 1])
    return 1.0 if b <= 0 else min(1.3, max(0.7, 1 + 0.5 * (a / b - 1)))

def split(o): return mean(rec[o - 5:o + 1]) * (sum(rphp[o - 2:o + 1]) / sum(rec[o - 2:o + 1])) + mean(lphp[o - 11:o + 1])
def routine_part(o): return mean(rec[o - 5:o + 1]) * (sum(rphp[o - 2:o + 1]) / sum(rec[o - 2:o + 1]))

def score(act, fc):
    den = sum(act); return {'wape_pct': 100 * sum(abs(f - a) for a, f in zip(act, fc)) / den, 'bias_pct': 100 * sum(f - a for a, f in zip(act, fc)) / den, 'n': len(act)}

def win_rule(periods, act, cand, ref, block):
    d = [abs(c - a) - abs(r - a) for a, c, r in zip(act, cand, ref)]
    rng, n, boots = random.Random(20261127), len(d), []
    for _ in range(2000):
        s = []
        while len(s) < n: i = rng.randrange(0, n - block + 1); s += d[i:i + block]
        boots.append(mean(s[:n]))
    boots.sort(); lo, hi = boots[int(0.05 * 2000)], boots[int(0.95 * 2000) - 1]
    h = n // 2
    halves = [score(act[:h], cand[:h])['wape_pct'] < score(act[:h], ref[:h])['wape_pct'], score(act[h:], cand[h:])['wape_pct'] < score(act[h:], ref[h:])['wape_pct']]
    sc = score(act, cand)
    checks = {'bootstrap_90_interval': [lo, hi], 'bootstrap_below_zero': hi < 0, 'abs_bias_le_15': abs(sc['bias_pct']) <= 15, 'better_both_halves': all(halves)}
    return {**checks, 'wins': checks['bootstrap_below_zero'] and checks['abs_bias_le_15'] and checks['better_both_halves']}

def yearly(periods, act, fc):
    out = {}
    for y in sorted({p[:4] for p in periods}):
        ix = [i for i, p in enumerate(periods) if p.startswith(y)]
        out[y] = score([act[i] for i in ix], [fc[i] for i in ix])
    return out

def study(periods, act, cand, ref, block, names):
    return {'candidate': names[0], 'reference': names[1], 'targets': [periods[0], periods[-1]],
            'candidate_score': score(act, cand), 'reference_score': score(act, ref), 'win_rule': win_rule(periods, act, cand, ref, block),
            'yearly': {'candidate': yearly(periods, act, cand), 'reference': yearly(periods, act, ref)}}

T = [i for i, p in enumerate(P) if '2022-01' <= p <= '2026-09']
tp = [P[i] for i in T]
res = {'study': 'predictive_strengthening_20261127', 'registration_sha256': reg, 'evidence': 'retrospective_inspected_months',
       'reconciliation': {'months': len(P), 'total_php_2020_2026': sum(tot)}}
res['A_split_total_pesos'] = study(tp, [tot[i] for i in T], [split(i - 1) for i in T], [mean(tot[i - 6:i]) for i in T], 3, ['receipts_mean6 x value_per_receipt_3m + large_mean12', 'total mean_6'])
res['A_secondary_routine_part'] = study(tp, [rphp[i] for i in T], [routine_part(i - 1) for i in T], [mean(rphp[i - 6:i]) for i in T], 3, ['receipts_mean6 x value_per_receipt_3m', 'routine mean_6'])
res['B1_growth_receipts_monthly'] = study(tp, [rec[i] for i in T], [mean(rec[i - 6:i]) * growth(rec, i - 1, 12) for i in T], [mean(rec[i - 6:i]) for i in T], 3, ['growth-adjusted receipts mean_6', 'receipts mean_6'])

# Quarters (full only), routine receipts.
Q = sorted({f'{p[:4]}Q{(int(p[5:]) - 1) // 3 + 1}' for p in P})
RQ = [sum(rec[i] for i, p in enumerate(P) if f'{p[:4]}Q{(int(p[5:]) - 1) // 3 + 1}' == q) for q in Q]
QT = [i for i, q in enumerate(Q) if '2024Q1' <= q <= '2026Q3']
res['B2_growth_receipts_quarterly'] = study([Q[i] for i in QT], [RQ[i] for i in QT], [mean(RQ[i - 2:i]) * growth(RQ, i - 1, 4) for i in QT], [mean(RQ[i - 2:i]) for i in QT], 2, ['growth-adjusted receipts mean_2', 'receipts mean_2'])

o = len(P) - 1; oq = len(Q) - 1
res['forecasts_from_2026_09_unverified'] = {
    'oct_2026_total_php': {'split': split(o), 'mean_6': mean(tot[-6:]), 'split_parts': {'routine': routine_part(o), 'large_expected': mean(lphp[-12:])}},
    'oct_2026_routine_receipts': {'growth_adjusted': mean(rec[-6:]) * growth(rec, o, 12), 'mean_6': mean(rec[-6:]), 'growth_factor': growth(rec, o, 12)},
    'q4_2026_routine_receipts': {'growth_adjusted': mean(RQ[-2:]) * growth(RQ, oq, 4), 'mean_2': mean(RQ[-2:]), 'growth_factor': growth(RQ, oq, 4)},
}
if abs(res['B2_growth_receipts_quarterly']['reference_score']['wape_pct'] - 9.9936) > 0.01: sys.exit('Quarterly reference does not reproduce 9.9936%')
(HERE / 'results.json').write_text(json.dumps(res, indent=2), encoding='utf-8')
for k in ['A_split_total_pesos', 'A_secondary_routine_part', 'B1_growth_receipts_monthly', 'B2_growth_receipts_quarterly']:
    s = res[k]; w = s['win_rule']
    print(f"{k}: cand {s['candidate_score']['wape_pct']:.2f}% (bias {s['candidate_score']['bias_pct']:+.1f}) vs ref {s['reference_score']['wape_pct']:.2f}% (bias {s['reference_score']['bias_pct']:+.1f}) | CI [{w['bootstrap_90_interval'][0]:.0f}, {w['bootstrap_90_interval'][1]:.0f}] halves {w['better_both_halves']} -> {'WIN' if w['wins'] else 'no win'}")
print(json.dumps(res['forecasts_from_2026_09_unverified'], indent=1))
