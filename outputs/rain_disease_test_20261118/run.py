"""Rain -> disease test — rules fixed before the first run (18 November 2026).

Question: does rainfall severity in a territory come before higher dengue or leptospirosis there 1-2 months later?
Governed by decision 017: a pass makes rainfall an early-warning input for PLANNING context only, never a sales forecast input.

Inputs (frozen; input_manifest.json): RSI (NASA POWER rainfall severity proxy, approved, 7 territories, 2021-01..2025-12);
approved-station monthly rainfall (4 territories); DOH monthly cases per territory under the approved mapping (decision 020;
a month with no DOH row = 0 cases within each disease's coverage, dengue from 2017-01, others from 2018-01, to 2026-09);
PSA mid-year population per territory. DII = cases per 100,000 people (population of the case month's year).

Statistic (pooled within-group Spearman): within each group, rank the signal and the DII values (average ranks), centre
them, and compute the Pearson correlation of the pooled centred ranks. Pairs: signal in month t, DII in month t+L.
p-value: one-sided (positive association), from 5,000 permutations that shuffle DII values within each group,
p = (count of permuted rho >= observed + 1) / (5,000 + 1), seed 20261118.

PRIMARY (decides PASS): signal RSI; outcomes dengue DII and leptospirosis DII; lags 1 and 2 (4 tests); groups =
territory x year of the signal month (removes the multi-year trend that confounded the sales test). Holm correction over
the 4 tests at 0.05. PASS when at least one test has rho > 0 and Holm-adjusted p < 0.05.

STRICTER (reported; "beyond the usual season"): same 4 RSI tests on anomalies: from each series subtract its territory's
month-of-year mean over the analysis window; groups = territory. Holm over the 4 tests. Passing means unusually heavy rain
for the time of year comes before unusually high disease, i.e. RSI adds information beyond the seasonal calendar.

CONFIRMATION (reported): observed station rainfall (mm) instead of RSI, primary method, months 2018-01..2024-12,
4 territories, dengue and leptospirosis, lags 1 and 2, Holm over 4.

DESCRIPTIVE (no test): lag 0 for each disease, and typhoid fever at lags 0-2.
"""
import csv, hashlib, json, random, sys
from collections import defaultdict
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
SEED, PERMS = 20261118, 5000
COVER = {'Dengue': '2017-01', 'Leptospirosis': '2018-01', 'Typhoid Fever': '2018-01'}


def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out


def shift(p, k):
    y, m = map(int, p.split('-')); i = y * 12 + m - 1 + k; return f'{i // 12}-{i % 12 + 1:02d}'


def read(name): return list(csv.DictReader(open(HERE / name, encoding='utf-8')))


def load():
    pop = {(r['territory_id'], r['year']): float(r['population']) for r in read('population.csv')}
    raw = defaultdict(float)
    for r in read('doh_cases.csv'): raw[(r['territory_id'], r['disease'], r['month'])] += float(r['cases'])
    territories = sorted({r['territory_id'] for r in read('doh_cases.csv')})
    dii = {}
    for t in territories:
        for d, start in COVER.items():
            for p in months(start, '2026-09'):
                dii[(t, d, p)] = 1e5 * raw.get((t, d, p), 0.0) / pop[(t, p[:4])]
    rsi = {(r['territory_id'], r['month']): float(r['value']) for r in read('rsi.csv')}
    rain = {(r['territory_id'], r['month']): float(r['value']) for r in read('rain.csv')}
    return dii, rsi, rain


def ranks(v):
    v = np.asarray(v, dtype=float); order = v.argsort(); r = np.empty(len(v)); r[order] = np.arange(len(v)); out = r.copy()
    for val in np.unique(v):
        idx = np.where(v == val)[0]
        if len(idx) > 1: out[idx] = r[idx].mean()
    return out


def pooled_rho(groups):
    xs, ys = [], []
    for x, y in groups:
        if len(x) < 3: continue
        rx, ry = ranks(x), ranks(y); xs.extend(rx - rx.mean()); ys.extend(ry - ry.mean())
    xs, ys = np.array(xs), np.array(ys); den = np.sqrt((xs ** 2).sum() * (ys ** 2).sum())
    return float((xs * ys).sum() / den) if den else float('nan'), len(xs)


def test(groups):
    obs, n = pooled_rho(groups); rng = random.Random(SEED); hits = 0
    for _ in range(PERMS):
        perm = [(x, rng.sample(list(y), len(y))) for x, y in groups]
        if pooled_rho(perm)[0] >= obs: hits += 1
    return {'rho': obs, 'pairs': n, 'p_one_sided': (hits + 1) / (PERMS + 1)}


def holm(results):
    order = sorted(range(len(results)), key=lambda i: results[i]['p_one_sided']); m = len(results); running = 0.0
    for k, i in enumerate(order):
        running = max(running, min(1.0, (m - k) * results[i]['p_one_sided'])); results[i]['p_holm'] = running
    return results


def pairs(signal, dii, disease, lag, window, anomaly=False, by_year=True):
    keys = [(t, p) for (t, p) in signal if window[0] <= p <= window[1] and (t, disease, shift(p, lag)) in dii]
    sv = {k: signal[k] for k in keys}; dv = {k: dii[(k[0], disease, shift(k[1], lag))] for k in keys}
    if anomaly:
        for series in (sv, dv):
            clim = defaultdict(list)
            for (t, p), v in series.items(): clim[(t, p[5:])].append(v)
            mean = {k: sum(v) / len(v) for k, v in clim.items()}
            for (t, p) in list(series): series[(t, p)] -= mean[(t, p[5:])]
    g = defaultdict(lambda: ([], []))
    for (t, p) in keys:
        key = (t, p[:4]) if by_year else t; g[key][0].append(sv[(t, p)]); g[key][1].append(dv[(t, p)])
    return [(np.array(x), np.array(y)) for x, y in g.values()]


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'): sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    dii, rsi, rain = load(); RW = ('2021-01', '2025-12'); SW = ('2018-01', '2024-12'); out = {'rules_sha256': RULES_SHA}
    def block(signal, window, anomaly, by_year):
        res = []
        for d in ('Dengue', 'Leptospirosis'):
            for lag in (1, 2):
                r = test(pairs(signal, dii, d, lag, window, anomaly, by_year)); r.update(disease=d, lag=lag); res.append(r)
        return holm(res)
    out['primary_rsi_within_territory_year'] = block(rsi, RW, False, True)
    out['PASS'] = any(r['rho'] > 0 and r['p_holm'] < 0.05 for r in out['primary_rsi_within_territory_year'])
    out['stricter_rsi_anomalies'] = block(rsi, RW, True, False)
    out['stricter_pass'] = any(r['rho'] > 0 and r['p_holm'] < 0.05 for r in out['stricter_rsi_anomalies'])
    out['confirmation_station_rainfall'] = block(rain, SW, False, True)
    out['confirmation_pass'] = any(r['rho'] > 0 and r['p_holm'] < 0.05 for r in out['confirmation_station_rainfall'])
    out['descriptive'] = [dict(disease=d, lag=lag, rho=pooled_rho(pairs(rsi, dii, d, lag, RW))[0])
                          for d in ('Dengue', 'Leptospirosis', 'Typhoid Fever') for lag in (0, 1, 2)]
    out['territories'] = sorted({t for (t, _) in rsi}); out['forecast_input_approved'] = False
    (HERE / 'results.json').write_text(json.dumps(out, indent=2) + '\n', encoding='utf-8')
    show = lambda rs: [f"{r['disease']} lag {r['lag']}: rho {r['rho']:+.3f}, p {r['p_one_sided']:.4f}, Holm {r['p_holm']:.4f}, n {r['pairs']}" for r in rs]
    print(json.dumps({'PRIMARY': show(out['primary_rsi_within_territory_year']), 'PASS': out['PASS'],
                      'STRICTER': show(out['stricter_rsi_anomalies']), 'stricter_pass': out['stricter_pass'],
                      'STATION': show(out['confirmation_station_rainfall']), 'confirmation_pass': out['confirmation_pass'],
                      'DESCRIPTIVE': [f"{x['disease']} lag {x['lag']}: {x['rho']:+.3f}" for x in out['descriptive']]}, indent=1))
