"""Activity breakdown forecasts — runs the rules in PREREGISTRATION.md once.
Reproduce: python -X utf8 outputs/activity_breakdown_20261123/run.py   (inputs: the three CSVs from extract.ts)
"""
import csv, hashlib, json
from collections import defaultdict
from pathlib import Path
import numpy as np

D = Path(__file__).parent
RULES = hashlib.sha256((D / 'PREREGISTRATION.md').read_bytes()).hexdigest()
assert RULES == (D / 'rules_sha256.txt').read_text().split()[0], 'pre-registration changed'

months = [f'{y}-{m:02d}' for y in range(2020, 2027) for m in range(1, 13) if f'{y}-{m:02d}' <= '2026-09']
quarters = sorted({f'{m[:4]}Q{(int(m[5:]) - 1) // 3 + 1}' for m in months})
qof = lambda m: f'{m[:4]}Q{(int(m[5:]) - 1) // 3 + 1}'
TQ = [q for q in quarters if '2024Q1' <= q <= '2026Q3']
TM = [m for m in months if '2024-01' <= m <= '2026-09']
read = lambda f: list(csv.DictReader(open(D / f, encoding='utf-8')))

def methods(kind):
    if kind == 'q':
        return {'reference_mean2': lambda h: np.mean(h[-2:]) if len(h) >= 2 else None, 'last': lambda h: h[-1] if h else None,
                'same_last_year': lambda h: h[-4] if len(h) >= 4 else None, 'mean4': lambda h: np.mean(h[-4:]) if len(h) >= 4 else None}
    return {'reference_mean6': lambda h: np.mean(h[-6:]) if len(h) >= 6 else None, 'last': lambda h: h[-1] if h else None,
            'same_last_year': lambda h: h[-12] if len(h) >= 12 else None, 'mean12': lambda h: np.mean(h[-12:]) if len(h) >= 12 else None}

def evaluate(series, periods, test, kind, additive=False):
    """series: dict period -> value. Returns per-method scores; ranges for the reference only."""
    vals = [series[p] for p in periods]
    ms, ref = methods(kind), list(methods(kind))[0]
    min_err = 8 if kind == 'q' else 24
    out = {}
    for name, fn in ms.items():
        rows, errs = [], []
        for i, p in enumerate(periods):
            f = fn(vals[:i]); a = vals[i]
            if f is None: continue
            rng = None
            if name == ref and p in test and len(errs) >= min_err:
                lo, hi = np.percentile(errs, 10), np.percentile(errs, 90)
                rng = (f + lo, f + hi) if additive else (f * (1 + lo), f * (1 + hi))
            if p in test: rows.append((p, a, f, rng))
            if additive: errs.append(a - f)
            elif f > 0: errs.append(a / f - 1)
        half = 6 if kind == 'q' else 17
        def score(rs):
            A = np.array([r[1] for r in rs]); F = np.array([r[2] for r in rs])
            if additive: return {'mae_pts': float(np.mean(np.abs(A - F))), 'mean_error_pts': float(np.mean(F - A))}
            return {'wape_pct': float(100 * np.abs(A - F).sum() / A.sum()) if A.sum() else None, 'bias_pct': float(100 * (F.sum() - A.sum()) / A.sum()) if A.sum() else None}
        res = {**score(rows), 'scored': len(rows), 'first_half': score(rows[:half]), 'second_half': score(rows[half:])}
        if name == ref:
            ranged = [r for r in rows if r[3]]
            res['coverage_pct'] = float(100 * np.mean([r[3][0] <= r[1] <= r[3][1] for r in ranged])) if ranged else None
            res['ranged'] = len(ranged)
        out[name] = res
    key, tol = ('mae_pts', 1.0) if additive else ('wape_pct', 5.0)
    bkey = 'mean_error_pts' if additive else 'bias_pct'
    r = out[ref]
    for name, res in out.items():
        if name == ref: continue
        res['wins'] = bool(all(res[h][key] is not None and r[h][key] is not None and res[h][key] < r[h][key] for h in ('first_half', 'second_half'))
                           and res[bkey] is not None and abs(res[bkey]) <= tol)
    usable_limit = 3.0 if additive else 15.0
    r['usable'] = bool(r[key] is not None and r[key] <= usable_limit and r['coverage_pct'] is not None and 70 <= r['coverage_pct'] <= 90)
    best = min(out, key=lambda n: out[n][key] if out[n][key] is not None else 1e9)
    winners = [n for n in out if out[n].get('wins')]
    return {'methods': out, 'reference': ref, 'best_observed': best, 'winner': winners[0] if winners else None, 'usable': r['usable'],
            'test_values': {p: series[p] for p in test}}

results = {'rules_sha256': RULES, 'data': json.loads((D / 'extract_receipt.json').read_text()), 'targets': {}}

# T1 routine receipts by group (quarterly)
for tid, f, groups in [('T1a_buyer', 'buyer_monthly.csv', ['government', 'hospital', 'private_accounts', 'house_accounts']),
                       ('T1b_area', 'area_monthly.csv', ['QUEZON', 'BATANGAS', 'CAM SUR', 'CAM NORTE', 'MARINDUQUE', 'CAVITE'])]:
    cells = defaultdict(float)
    for r in read(f): cells[(r['grp'], qof(r['m']))] += float(r['routine_receipts'])
    results['targets'][tid] = {}
    for g in groups:
        s = {q: cells[(g, q)] for q in quarters}
        active = sum(1 for q in TQ if s[q] > 0)
        results['targets'][tid][g] = {'too_sparse': True, 'active_test_quarters': active} if active < 8 else evaluate(s, quarters, TQ, 'q')

# T2 company monthly
co = {r['m']: r for r in read('company_monthly.csv')}
assert list(co) == months and len(months) == 81
results['targets']['T2a_lines_per_receipt'] = evaluate({m: float(co[m]['lines']) / float(co[m]['receipts']) for m in months}, months, TM, 'm')
results['targets']['T2b_distinct_products'] = evaluate({m: float(co[m]['products']) for m in months}, months, TM, 'm')

# T3 large-order chance by buyer type
bm = defaultdict(lambda: {'routine': 0.0, 'large': 0.0})
for r in read('buyer_monthly.csv'): bm[(r['grp'], r['m'])] = {'routine': float(r['routine_receipts']), 'large': float(r['large_receipts'])}
results['targets']['T3_large_chance'] = {}
for g in ['government', 'hospital', 'private_accounts', 'house_accounts']:
    y = [1.0 if bm[(g, m)]['large'] > 0 else 0.0 for m in months]
    active = sum(1 for m in TM if bm[(g, m)]['routine'] + bm[(g, m)]['large'] > 0)
    if active < 8: results['targets']['T3_large_chance'][g] = {'too_sparse': True, 'active_test_months': active}; continue
    idx = [months.index(m) for m in TM]
    p = np.array([np.mean(y[:i]) for i in idx]); o = np.array([y[i] for i in idx]); last = np.array([y[i - 1] for i in idx])
    brier, brier_last = float(np.mean((p - o) ** 2)), float(np.mean((last - o) ** 2))
    results['targets']['T3_large_chance'][g] = {'brier': brier, 'brier_last_month': brier_last, 'brier_coin': 0.25,
        'mean_predicted_pct': float(100 * p.mean()), 'observed_pct': float(100 * o.mean()), 'months_with_large_in_test': int(o.sum()),
        'passes': bool(brier < 0.25 and brier < brier_last and abs(p.mean() - o.mean()) <= 0.10)}

# T4 gross margin % quarterly
gm, rev = defaultdict(float), defaultdict(float)
for m in months: gm[qof(m)] += float(co[m]['gm'] or 0); rev[qof(m)] += float(co[m]['gm_rev'] or 0)
results['targets']['T4_margin_pct'] = evaluate({q: 100 * gm[q] / rev[q] for q in quarters}, quarters, TQ, 'q', additive=True)

assert RULES == hashlib.sha256((D / 'PREREGISTRATION.md').read_bytes()).hexdigest()
(D / 'results.json').write_text(json.dumps(results, indent=2) + '\n')

def line(name, r):
    if r.get('too_sparse'): return f'{name}: too sparse'
    ref = r['methods'][r['reference']]; k = 'mae_pts' if 'mae_pts' in ref else 'wape_pct'
    return f"{name}: ref {k} {ref[k]:.1f} cov {ref['coverage_pct']} usable={r['usable']} best={r['best_observed']} ({r['methods'][r['best_observed']][k]:.1f}) winner={r['winner']}"
for t, v in results['targets'].items():
    if t.startswith('T1'):
        for g, r in v.items(): print(t, line(g, r))
    elif t == 'T3_large_chance':
        for g, r in v.items(): print(t, g, {k: (round(x, 3) if isinstance(x, float) else x) for k, x in r.items()})
    else: print(line(t, v))
