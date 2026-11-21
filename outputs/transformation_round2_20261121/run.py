"""Transformation round 2 (21 November 2026). Offline, retrospective. Transformations not tried in earlier rounds.

Target: company ROUTINE net PHP (large-order flag 0), monthly, lead 1; data ../forecast_second_chance_20261118/cells.csv (pinned
Gold v0) + catalog v2, 2020-01..2026-09. Development targets 2022-01..2023-12 (24), test 2024-01..2026-09 (33). A target T
is forecast from data <= T-1. Reference: MEAN6 (decision 017). Base models: MEAN6, SES (statsmodels SimpleExpSmoothing,
optimized), THETA (classic theta = 2, as in accuracy round 3).
Challengers; for each, the configuration with the lowest development WAPE is the only one assessed on test:
  BOXCOX   Box-Cox transform with lambda in {0.25, 0.5, 0.75} (0 = log and 1 = raw were tested in the preprocessing round),
           y' = (y^l - 1) / l on max(y, 1); base model on y'; plain inverse transform. 9 configurations (3 lambda x 3 base).
  STL      origin-local STL (statsmodels, period 12, robust) on the history; base model on the seasonally adjusted
           series; add back the seasonal component of the same month one year earlier. 3 configurations (base).
  QTYPRICE per normalized product: quantity forecast (mean of the last kq months of recorded quantity) x recent price (net /
           quantity summed over the last kp months, when that quantity sum > 0; otherwise the product's net mean6), summed
           over products. kq, kp in {3, 6}. 4 configurations.
  HIER     hierarchy: total routine = 13 ATC level-1 groups (medicines with a resolved generic and ATC) + one rest node; base
           model SES or THETA on every node (signed series); bottom-up (sum of the 14 bottom forecasts) or OLS
           reconciliation (bottom = (S'S)^-1 S' yhat over the 15 nodes, total = sum of bottom). 4 configurations.
Metrics: test WAPE and normalized bias; development WAPE; full configuration grid reported for transparency only.
Win rule vs MEAN6: per-month absolute-error difference; moving-block bootstrap, blocks of 3, 2,000 resamples, seed 20261117,
interval at 1 - 0.10/4 coverage entirely below 0; |bias| <= 5%; lower total absolute error in both test halves. A failed
fit (exception, non-finite, |forecast| > 10 x largest absolute history value) uses MEAN6 and is counted.
Data audit (descriptive, no pass/fail): month range and completeness, months with negative routine net, share of
product-months with negative net or quantity, routine growth by calendar year, months with robust z > 3 (median/MAD of
the monthly series), and the coefficient of variation of routine and total series.
Any pass is retrospective (eligible for a forward test only); mean_6 stays the reference. No disease or weather input.
"""
import csv, hashlib, json, math, random, sys, warnings
from collections import defaultdict
from pathlib import Path
import numpy as np

warnings.filterwarnings('ignore')
HERE = Path(__file__).resolve().parent; O = HERE.parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


M = months('2020-01', '2026-09'); IX = {m: i for i, m in enumerate(M)}; N = len(M)
DEV, TEST = [IX[m] for m in months('2022-01', '2023-12')], [IX[m] for m in months('2024-01', '2026-09')]


def theta(y):
    t = np.arange(len(y)); b, a = np.polyfit(t, y, 1); z = 2 * y - (a + b * t); best = None
    for alpha in np.arange(0.01, 1.0, 0.01):
        lvl, sse = z[0], 0.0
        for v in z[1:]: sse += (v - lvl) ** 2; lvl += alpha * (v - lvl)
        if best is None or sse < best[0]: best = (sse, lvl)
    return 0.5 * (a + b * len(y)) + 0.5 * best[1]


def base(model, h):
    if model == 'MEAN6': return float(np.mean(h[-6:]))
    if model == 'SES':
        from statsmodels.tsa.holtwinters import SimpleExpSmoothing
        return float(SimpleExpSmoothing(h, initialization_method='estimated').fit().forecast(1)[0])
    if model == 'THETA': return float(theta(h))
    raise KeyError(model)


FAILS = defaultdict(int)


def safe(key, fn, h):
    try:
        f = float(fn())
        if not math.isfinite(f) or abs(f) > 10 * np.max(np.abs(h)): raise ValueError('bad')
        return f
    except Exception:
        FAILS[key] += 1; return float(np.mean(h[-6:]))


def boxcox_fc(model, lam, h):
    z = (np.maximum(h, 1.0) ** lam - 1) / lam; f = base(model, z)
    return max(lam * f + 1, 0.0) ** (1 / lam)


def stl_fc(model, h):
    from statsmodels.tsa.seasonal import STL
    s = STL(h, period=12, robust=True).fit().seasonal
    return base(model, h - s) + s[len(h) - 12]


def wape(a, f): a, f = np.asarray(a), np.asarray(f); return 100 * np.abs(a - f).sum() / np.abs(a).sum(), 100 * (f - a).sum() / np.abs(a).sum()


def block_bootstrap(diffs, k, block=3, reps=2000, seed=20261117):
    rng = random.Random(seed); n = len(diffs); means = []
    for _ in range(reps):
        s = []
        while len(s) < n:
            j = rng.randrange(0, n - block + 1); s.extend(diffs[j:j + block])
        means.append(sum(s[:n]) / n)
    means.sort(); a = 0.10 / k
    return means[int(a / 2 * reps)], means[int((1 - a / 2) * reps) - 1]


def main():
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'): sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
    rows = list(csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')))
    LR, LT = np.zeros(N), np.zeros(N); NODE = defaultdict(lambda: np.zeros(N))
    PN, PQ = defaultdict(lambda: np.zeros(N)), defaultdict(lambda: np.zeros(N))
    neg_net = neg_qty = cells_r = 0
    for x in rows:
        if x['period'] not in IX: continue
        i, v, q = IX[x['period']], float(x['net_php']), float(x['qty'] or 0); LT[i] += v
        if x['large'] != '0': continue
        LR[i] += v; cells_r += 1; neg_net += v < 0; neg_qty += q < 0
        c = cat.get(x['normalized_product'].strip().upper(), {})
        atc = c.get('atc_level1', '').strip() if c.get('reporting_category') == 'medicine' and c.get('generic_inn', '').strip() else ''
        NODE[atc or 'REST'][i] += v; PN[x['normalized_product']][i] += v; PQ[x['normalized_product']][i] += q
    if [m for m in M if m not in {r['period'] for r in rows}]: sys.exit('Missing months')
    bottoms = sorted(NODE); assert abs(sum(NODE[b] for b in bottoms) - LR).max() < 1e-4
    targets = DEV + TEST; fc = defaultdict(dict)

    for t in targets:
        h = LR[:t]
        fc['MEAN6'][t] = float(np.mean(h[-6:]))
        for b in ('MEAN6', 'SES', 'THETA'):
            for lam in (0.25, 0.5, 0.75): fc[f'BOXCOX/{b}/l{lam}'][t] = safe('BOXCOX', lambda: boxcox_fc(b, lam, h), h)
            fc[f'STL/{b}'][t] = safe('STL', lambda: stl_fc(b, h), h)
        for kq in (3, 6):
            for kp in (3, 6):
                tot = 0.0
                for p in PN:
                    qs, ps = PQ[p][t - kp:t].sum(), PN[p][t - kp:t].sum()
                    tot += PQ[p][t - kq:t].mean() * (ps / qs) if qs > 0 else PN[p][t - 6:t].mean()
                fc[f'QTYPRICE/q{kq}/p{kp}'][t] = tot
        for b in ('SES', 'THETA'):
            yb = np.array([safe('HIER', lambda: base(b, NODE[n][:t]), NODE[n][:t]) for n in bottoms]); ytot = safe('HIER', lambda: base(b, h), h)
            fc[f'HIER/{b}/bottomup'][t] = float(yb.sum())
            S = np.vstack([np.ones(len(bottoms)), np.eye(len(bottoms))]); yh = np.concatenate([[ytot], yb])
            fc[f'HIER/{b}/ols'][t] = float((np.linalg.solve(S.T @ S, S.T @ yh)).sum())

    grid = {k: {'dev_wape': wape(LR[DEV], [v[t] for t in DEV])[0], 'test_wape': wape(LR[TEST], [v[t] for t in TEST])[0],
                'test_bias': wape(LR[TEST], [v[t] for t in TEST])[1]} for k, v in fc.items()}
    selected = {}
    for fam in ('BOXCOX', 'STL', 'QTYPRICE', 'HIER'):
        best = min((k for k in fc if k.startswith(fam + '/')), key=lambda k: grid[k]['dev_wape']); selected[fam] = best
    ref = [fc['MEAN6'][t] for t in TEST]; out = {}
    for fam, k in selected.items():
        f = [fc[k][t] for t in TEST]; e = np.abs(np.array(f) - LR[TEST]); r = np.abs(np.array(ref) - LR[TEST])
        lo, hi = block_bootstrap(list(e - r), len(selected)); h1 = len(TEST) // 2
        halves = bool(e[:h1].sum() < r[:h1].sum() and e[h1:].sum() < r[h1:].sum())
        out[fam] = {'config': k, **grid[k], 'interval': [lo, hi], 'halves': halves, 'PASS': bool(hi < 0 and abs(grid[k]['test_bias']) <= 5 and halves)}

    med = np.median(LR); mad = np.median(np.abs(LR - med)) * 1.4826
    years = sorted({m[:4] for m in M}); ysum = {y: float(sum(LR[IX[m]] for m in M if m[:4] == y)) for y in years}
    audit = {'months': [M[0], M[-1], N], 'months_negative_routine': [M[i] for i in range(N) if LR[i] < 0],
             'routine_product_months': cells_r, 'share_negative_net_pct': 100 * neg_net / cells_r, 'share_negative_qty_pct': 100 * neg_qty / cells_r,
             'routine_by_year_php': ysum, 'routine_growth_pct': {y: 100 * (ysum[y] / ysum[p] - 1) for p, y in zip(years, years[1:]) if y != '2026'},
             'robust_z_gt3_months': [M[i] for i in range(N) if mad > 0 and abs(LR[i] - med) / mad > 3],
             'cv_routine': float(LR.std() / LR.mean()), 'cv_total': float(LT.std() / LT.mean()), 'atc_nodes': len(bottoms) - 1}
    res = {'rules_sha256': RULES_SHA, 'reference': {'MEAN6': grid['MEAN6']}, 'selected': out, 'grid': grid,
           'failures': dict(FAILS), 'audit': audit, 'forecast_approved': False}
    (HERE / 'results.json').write_text(json.dumps(res, indent=1), encoding='utf-8'); print('saved')


if __name__ == '__main__':
    main()
