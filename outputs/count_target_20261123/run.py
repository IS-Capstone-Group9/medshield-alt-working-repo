"""Count-target study (23 Nov 2026): is routine order activity more predictable than routine pesos?

Why: 77% of the variance of log monthly sales is mean document value and 10% document count
(analytical_improvement_plan_20261106). If counts are steadier, MedShield can forecast demand activity (lines, receipts)
and treat peso size as a range. This compares the same simple method on three routine targets for the same months.

Input: monthly_counts.csv (extract.ts; approved sales view, decision 030): per month, routine lines, distinct routine
delivery receipts and routine net PHP (routine = receipts whose month total is under PHP 500,000). It reproduces the
routine pesos and lines of forecast_second_chance_20261118/cells.csv exactly. Months 2020-01..2026-09.
Forecast for month T made at the end of T-1 with months <= T-1. Development targets 2022-01..2023-12 (24, reported only);
test 2024-01..2026-09 (33); halves first 16 / last 17.
Targets: LINES (routine lines), RECEIPTS (distinct routine receipts), PESOS (routine net PHP).
Primary method for all three: mean_6 (mean of the last 6 months), so the comparison isolates the target.
Primary hypotheses (Bonferroni over two):
  H_LINES    test WAPE(LINES) < test WAPE(PESOS);  H_RECEIPTS  test WAPE(RECEIPTS) < test WAPE(PESOS).
  Evidence: moving-block bootstrap over test months (blocks of 3, 2,000 resamples, seed 20261117) of the WAPE difference
  (count minus pesos), each resample recomputing both WAPEs on the same resampled months; 97.5% interval (1.25th to
  98.75th percentile) entirely below 0. SUPPORTED = interval below 0 and the count WAPE lower in both halves.
Secondary (per count target, reported, standard rule): candidates mean_3, mean_6, mean_12, naive (last month),
SES (alpha 0.3, initialised at 2020-01); selected = lowest development WAPE (ties keep mean_6); if not mean_6, the
standard win rule vs mean_6 (bootstrap of mean |error| difference, 95% interval below 0; |bias| <= 5%; better in both
halves). Also reported: test bias of each target, and the identity pesos = receipts x mean receipt value per month.
Retrospective (the test window was used before); no approval; disease and weather not used.
"""
import csv
import hashlib
import json
import random
import sys
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); MI = {m: i for i, m in enumerate(M)}
DEV = [MI[m] for m in months('2022-01', '2023-12')]; TEST = [MI[m] for m in months('2024-01', '2026-09')]


def fc(method, y, t):
    h = y[:t]
    if method == 'mean_3': return h[-3:].mean()
    if method == 'mean_6': return h[-6:].mean()
    if method == 'mean_12': return h[-12:].mean()
    if method == 'naive': return h[-1]
    if method == 'ses':
        lvl = h[0]
        for v in h[1:]: lvl += 0.3 * (v - lvl)
        return lvl
    raise ValueError(method)


def wape(a, p): return 100 * np.abs(p - a).sum() / np.abs(a).sum()
def bias(a, p): return 100 * (p - a).sum() / np.abs(a).sum()


def blocks(n, block, reps, seed):
    rng = random.Random(seed); out = []
    for _ in range(reps):
        s = []
        while len(s) < n:
            k = rng.randrange(0, n - block + 1); s.extend(range(k, k + block))
        out.append(s[:n])
    return out


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    if (HERE / 'results.json').exists():
        sys.exit('results.json exists; one execution only')
    rows = {r['period']: r for r in csv.DictReader(open(HERE / 'monthly_counts.csv', encoding='utf-8'))}
    if any(m not in rows for m in M): sys.exit('Missing months')
    Y = {'LINES': np.array([float(rows[m]['routine_lines']) for m in M]),
         'RECEIPTS': np.array([float(rows[m]['routine_receipts']) for m in M]),
         'PESOS': np.array([float(rows[m]['routine_php']) for m in M])}
    res = {'rules_sha256': RULES_SHA, 'targets': {}}
    pred = {}
    for name, y in Y.items():
        cand = {}
        for mth in ('mean_3', 'mean_6', 'mean_12', 'naive', 'ses'):
            pd_ = np.array([fc(mth, y, t) for t in DEV]); pt = np.array([fc(mth, y, t) for t in TEST])
            cand[mth] = {'development': {'wape_pct': wape(y[DEV], pd_), 'bias_pct': bias(y[DEV], pd_)},
                         'test': {'wape_pct': wape(y[TEST], pt), 'bias_pct': bias(y[TEST], pt)}}
            if mth == 'mean_6': pred[name] = pt
        sel = min(cand, key=lambda k: (round(cand[k]['development']['wape_pct'], 9), k != 'mean_6'))
        entry = {'methods': cand, 'selected': sel, 'secondary_check': None,
                 'test_cv': float(y[TEST].std() / y[TEST].mean())}
        if sel != 'mean_6':
            pc = np.array([fc(sel, y, t) for t in TEST]); a = y[TEST]
            d = np.abs(pc - a) - np.abs(pred[name] - a)
            means = sorted(float(d[idx].mean()) for idx in blocks(len(TEST), 3, 2000, 20261117))
            lo, hi = means[int(0.025 * 2000)], means[int(0.975 * 2000) - 1]
            halves = np.abs(pc - a)[:16].sum() < np.abs(pred[name] - a)[:16].sum() and np.abs(pc - a)[16:].sum() < np.abs(pred[name] - a)[16:].sum()
            b = bias(a, pc)
            entry['secondary_check'] = {'interval_95': [lo, hi], 'interval_below_0': hi < 0, 'bias_pct': b, 'bias_within_5': abs(b) <= 5,
                                        'both_halves': bool(halves), 'PASS': bool(hi < 0 and abs(b) <= 5 and halves)}
        res['targets'][name] = entry
    # primary hypotheses
    ap = Y['PESOS'][TEST]; samples = blocks(len(TEST), 3, 2000, 20261117)
    res['hypotheses'] = {}
    for name in ('LINES', 'RECEIPTS'):
        ac = Y[name][TEST]
        diffs = sorted(wape(ac[i], pred[name][i]) - wape(ap[i], pred['PESOS'][i]) for i in map(np.array, samples))
        lo, hi = diffs[int(0.0125 * 2000)], diffs[int(0.9875 * 2000) - 1]
        h1 = wape(ac[:16], pred[name][:16]) < wape(ap[:16], pred['PESOS'][:16]); h2 = wape(ac[16:], pred[name][16:]) < wape(ap[16:], pred['PESOS'][16:])
        res['hypotheses']['H_' + name] = {'count_wape_pct': wape(ac, pred[name]), 'pesos_wape_pct': wape(ap, pred['PESOS']),
                                          'difference_interval_97_5': [lo, hi], 'interval_below_0': hi < 0, 'lower_in_both_halves': bool(h1 and h2),
                                          'SUPPORTED': bool(hi < 0 and h1 and h2)}
    # identity check: pesos = receipts x mean receipt value (receipt-less lines excluded from the value)
    res['identity_note'] = 'mean routine receipt value = routine pesos / routine receipts; reported per test month'
    res['test_months'] = [{'month': M[t], 'lines': Y['LINES'][t], 'receipts': Y['RECEIPTS'][t], 'pesos': Y['PESOS'][t],
                           'php_per_receipt': Y['PESOS'][t] / Y['RECEIPTS'][t] if Y['RECEIPTS'][t] else None} for t in TEST]
    res['forecast_approved'] = False
    (HERE / 'results.json').write_text(json.dumps(res, indent=1, default=float), encoding='utf-8')
    print(json.dumps({k: res[k] for k in ('targets', 'hypotheses')}, indent=1, default=float))
