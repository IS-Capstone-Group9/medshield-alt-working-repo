"""Decision-grain study (23 Nov 2026): which grain of the sales data gives each planning decision the lowest error.

Why: error depends strongly on scale (company routine monthly 32.7%, quarterly about 29-32%, drug group 53.9%, ingredient
86.2%). This study scores four grains not tested before, each against its own simple reference, and selects any
challenger on development periods only. Results are reported as the best grain for each decision; mean_6 stays the
company monthly reference (decision 017). Same test window as earlier rounds, so results are retrospective.

Input: cells_grain.csv (extract.ts; approved sales view, decision 030), ROUTINE only (large = 0: delivery receipts under
PHP 500,000 in the month), 2020-01..2026-09; it reproduces forecast_second_chance cells.csv routine totals exactly.
Catalog v2 (catalog_standardized_v2.csv) for ingredients: reporting_category medicine with a generic_inn.
Quarters 2020Q1..2026Q3. A quarter's forecast is made at the end of the previous quarter with quarters before it only.
Development target quarters 2022Q1..2023Q4 (8); test 2024Q1..2026Q3 (11); halves first 5 / last 6.
Grains and methods:
  A REGION_Q  series = region (Region IV-A (CALABARZON), Region V (Bicol), MIMAROPA, Unassigned), quarterly routine.
  B BUYER_Q   series = buyer type government, hospital, private_accounts, other (every remaining buyer type).
              Candidates for A and B: NAIVE (last quarter), MEAN2 (mean of last 2 quarters; the reference), MEAN4,
              SNAIVE (same quarter a year earlier), SES (alpha 0.3, level initialised at the 2020Q1 value).
              Selected = lowest pooled development WAPE (sum |error| over series and quarters / sum |actual|); ties keep
              the reference. If MEAN2 is selected there is no challenger and the reference is reported.
  C ROLL3     company routine 3-month total: target = sum of months s+1..s+3, made at the end of month s.
              Candidates 3 x mean of the last k months (k = 3, 6 (reference), 12) and 3 x last month.
              Development targets whose first month is 2022-01..2023-10 (22); test 2024-01..2026-07 (31); halves 15 / 16.
  D ING_Q     medicine ingredient x quarter (every ingredient with a generic). Reference: each ingredient's own MEAN2.
              Challenger (fixed, no selection): top-down = (sum over ingredients of MEAN2) x the ingredient's share of the
              ingredient total over the last 4 quarters (share 0 if that total is <= 0). Signed routine sales.
Check for each grain with a challenger (standard rule, Bonferroni over 4 grains): moving-block bootstrap (block 2 for
quarterly grains, 3 for C; 2,000 resamples; seed 20261117) of the per-target-period sum over series of |error challenger|
- |error reference|, 98.75% interval (0.625th to 99.375th percentile) entirely below 0; |normalized bias| <= 5%; lower
total absolute error than the reference in both halves. PASS = all three.
Reported for every grain: reference and all candidates, test and development WAPE and bias; and the decision-grain table
(reference test WAPE per grain beside company routine monthly mean_6 and company routine quarterly MEAN2).
Retrospective; no forecast approval, no model activation; disease and weather are not used.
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
REGIONS = ['Region IV-A (CALABARZON)', 'Region V (Bicol)', 'MIMAROPA', 'Unassigned']
BUYERS = ['government', 'hospital', 'private_accounts', 'other']


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); MI = {m: i for i, m in enumerate(M)}
Q = [f'{y}Q{q}' for y in range(2020, 2027) for q in range(1, 5)][:27]  # 2020Q1..2026Q3
QI = {q: i for i, q in enumerate(Q)}
qof = lambda m: f"{m[:4]}Q{(int(m[5:]) - 1) // 3 + 1}"
DEVQ = [q for q in Q if '2022Q1' <= q <= '2023Q4']; TESTQ = [q for q in Q if q >= '2024Q1']


def fc(method, y, i):
    """Forecast for index i from y[:i]."""
    h = y[:i]
    if method == 'NAIVE': return h[-1]
    if method == 'MEAN2': return h[-2:].mean()
    if method == 'MEAN4': return h[-4:].mean()
    if method == 'SNAIVE': return h[-4]
    if method == 'SES':
        lvl = h[0]
        for v in h[1:]: lvl += 0.3 * (v - lvl)
        return lvl
    raise ValueError(method)


def score(act, pred):
    den = sum(abs(a) for a in act)
    return {'wape_pct': 100 * sum(abs(p - a) for a, p in zip(act, pred)) / den, 'bias_pct': 100 * sum(p - a for a, p in zip(act, pred)) / den}


def bootstrap(diffs, block, reps=2000, seed=20261117, lo=0.00625, hi=0.99375):
    rng = random.Random(seed); n = len(diffs); means = []
    for _ in range(reps):
        s = []
        while len(s) < n:
            k = rng.randrange(0, n - block + 1); s.extend(diffs[k:k + block])
        means.append(sum(s[:n]) / n)
    means.sort(); return means[int(lo * reps)], means[int(hi * reps) - 1]


def check(act_by_period, ch_by_period, ref_by_period, block, half):
    """Inputs: per target period, lists over series of actual, challenger, reference."""
    d = [sum(abs(c - a) for a, c in zip(A, C)) - sum(abs(r - a) for a, r in zip(A, R)) for A, C, R in zip(act_by_period, ch_by_period, ref_by_period)]
    lo, hi = bootstrap(d, block)
    flat = lambda xs: [v for x in xs for v in x]
    bias = score(flat(act_by_period), flat(ch_by_period))['bias_pct']
    e = lambda P, sl: sum(abs(p - a) for A, Pp in zip(act_by_period[sl], P[sl]) for a, p in zip(A, Pp))
    halves = e(ch_by_period, slice(0, half)) < e(ref_by_period, slice(0, half)) and e(ch_by_period, slice(half, None)) < e(ref_by_period, slice(half, None))
    return {'interval_98_75': [lo, hi], 'interval_below_0': hi < 0, 'bias_pct': bias, 'bias_within_5': abs(bias) <= 5,
            'both_halves': halves, 'PASS': bool(hi < 0 and abs(bias) <= 5 and halves)}


def series_grain(series, cands, ref='MEAN2'):
    """series: dict name -> quarterly np.array over Q. Returns per-method scores, selection and check."""
    out = {'methods': {}}
    preds = {m: {} for m in cands}
    for m in cands:
        for per in DEVQ + TESTQ:
            i = QI[per]; preds[m][per] = [fc(m, series[s], i) for s in series]
    act = {per: [series[s][QI[per]] for s in series] for per in DEVQ + TESTQ}
    flat = lambda ps, mm: ([v for p in ps for v in act[p]], [v for p in ps for v in preds[mm][p]])
    for m in cands:
        out['methods'][m] = {'development': score(*flat(DEVQ, m)), 'test': score(*flat(TESTQ, m))}
    best = min(cands, key=lambda m: (round(out['methods'][m]['development']['wape_pct'], 9), m != ref))
    out['selected'] = best
    if best != ref:
        out['check'] = check([act[p] for p in TESTQ], [preds[best][p] for p in TESTQ], [preds[ref][p] for p in TESTQ], 2, 5)
    else:
        out['check'] = None
    return out


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    if (HERE / 'results.json').exists():
        sys.exit('results.json exists; one execution only')
    cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    reg = {s: np.zeros(len(Q)) for s in REGIONS}; buy = {s: np.zeros(len(Q)) for s in BUYERS}
    comp_m = np.zeros(len(M)); ing = defaultdict(lambda: np.zeros(len(Q)))
    for r in csv.DictReader(open(HERE / 'cells_grain.csv', encoding='utf-8')):
        if r['large'] != '0' or r['period'] not in MI: continue
        v = float(r['net_php']); q = QI[qof(r['period'])]
        if r['region'] not in reg: sys.exit('Unexpected region ' + r['region'])
        reg[r['region']][q] += v
        buy[r['buyer_type'] if r['buyer_type'] in BUYERS[:3] else 'other'][q] += v
        comp_m[MI[r['period']]] += v
        c = cat.get(r['normalized_product'].strip().upper(), {})
        if c.get('reporting_category') == 'medicine' and c.get('generic_inn', '').strip():
            ing[c['generic_inn'].strip().lower()][q] += v
    res = {'rules_sha256': RULES_SHA, 'grains': {}}
    cands = ['NAIVE', 'MEAN2', 'MEAN4', 'SNAIVE', 'SES']
    res['grains']['A_REGION_Q'] = series_grain(reg, cands)
    res['grains']['B_BUYER_Q'] = series_grain(buy, cands)

    # C rolling 3-month total
    dev_s = [MI[m] - 1 for m in months('2022-01', '2023-10')]; test_s = [MI[m] - 1 for m in months('2024-01', '2026-07')]
    target = lambda s: comp_m[s + 1:s + 4].sum()
    cm = {'MEAN3x3': lambda s: 3 * comp_m[s - 2:s + 1].mean(), 'MEAN6x3': lambda s: 3 * comp_m[s - 5:s + 1].mean(),
          'MEAN12x3': lambda s: 3 * comp_m[s - 11:s + 1].mean(), 'NAIVEx3': lambda s: 3 * comp_m[s]}
    C = {'methods': {}}
    for k, f in cm.items():
        C['methods'][k] = {'development': score([target(s) for s in dev_s], [f(s) for s in dev_s]),
                           'test': score([target(s) for s in test_s], [f(s) for s in test_s])}
    bestC = min(cm, key=lambda k: (round(C['methods'][k]['development']['wape_pct'], 9), k != 'MEAN6x3'))
    C['selected'] = bestC
    C['check'] = None if bestC == 'MEAN6x3' else check([[target(s)] for s in test_s], [[cm[bestC](s)] for s in test_s], [[cm['MEAN6x3'](s)] for s in test_s], 3, 15)
    res['grains']['C_ROLL3'] = C

    # D ingredient x quarter, top-down split vs own MEAN2
    names = sorted(ing); D = {'ingredients': len(names)}
    act, ref, td = [], [], []
    for per in DEVQ + TESTQ:
        i = QI[per]; own = [ing[g][i - 2:i].mean() for g in names]; total = sum(own)
        last4 = [ing[g][i - 4:i].sum() for g in names]; t4 = sum(last4)
        act.append([ing[g][i] for g in names]); ref.append(own); td.append([total * (x / t4) if t4 > 0 else 0.0 for x in last4])
    nd = len(DEVQ); flat = lambda xs: [v for x in xs for v in x]
    D['methods'] = {'OWN_MEAN2': {'development': score(flat(act[:nd]), flat(ref[:nd])), 'test': score(flat(act[nd:]), flat(ref[nd:]))},
                    'TOPDOWN_SHARE4': {'development': score(flat(act[:nd]), flat(td[:nd])), 'test': score(flat(act[nd:]), flat(td[nd:]))}}
    D['selected'] = 'TOPDOWN_SHARE4'
    D['check'] = check(act[nd:], td[nd:], ref[nd:], 2, 5)
    res['grains']['D_ING_Q'] = D

    # context references on the same data
    comp_q = np.array([comp_m[[MI[m] for m in M if qof(m) == q]].sum() for q in Q])
    res['context'] = {
        'company_routine_quarterly_MEAN2_test': score([comp_q[QI[p]] for p in TESTQ], [fc('MEAN2', comp_q, QI[p]) for p in TESTQ]),
        'company_routine_monthly_mean6_test': score([comp_m[MI[m]] for m in months('2024-01', '2026-09')], [comp_m[MI[m] - 6:MI[m]].mean() for m in months('2024-01', '2026-09')]),
    }
    res['forecast_approved'] = False
    (HERE / 'results.json').write_text(json.dumps(res, indent=1, default=float), encoding='utf-8')
    print(json.dumps(res, indent=1, default=float))
