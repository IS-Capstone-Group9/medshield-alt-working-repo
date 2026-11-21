"""Temperature and humidity -> disease follow-up test — rules fixed before the first run (18 November 2026).

Question (from the literature: Sumi 2016, Iguchi 2018, Seposo 2024): do mean temperature and relative humidity come before
higher dengue 1-2 months later in the same territory, and do they add information beyond rainfall?
Decision 017 applies: a pass adds planning early-warning context only, never a sales forecast input.

Inputs: NASA POWER monthly rainfall (mm), mean temperature (C) and mean relative humidity (%) for the seven decision-020
territories (nasa_power.csv); DII exactly as in ../rain_disease_test_20261118 (same DOH cases, population, mapping, and
the same pooled within-group Spearman statistic, 5,000-permutation one-sided p-values and Holm procedure, imported from
that study's run.py). Signal months 2018-01..2026-07 (so lag-2 outcomes stay within 2026-09).

PRIMARY (decides PASS): signals humidity and temperature; outcome dengue DII; lags 1 and 2 (4 tests); groups = territory x
year of the signal month; Holm over the 4 tests. PASS when at least one test has rho > 0 and Holm-adjusted p < 0.05.
(Direction: positive association. A negative association does not pass and is reported as found.)

BEYOND RAINFALL (reported): the same 4 tests on rainfall-adjusted values: within each group, the centred ranks of the signal
and of dengue DII are each regressed on the centred ranks of rainfall in the same signal month, and the residuals are
correlated; permutations shuffle the DII residuals within group. Holm over the 4 tests. Passing means the signal adds
information beyond rainfall.

DESCRIPTIVE (no test): the same primary correlations for leptospirosis, and rainfall vs dengue on this longer NASA window.
"""
import csv, hashlib, importlib.util, json, random, sys
from collections import defaultdict
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
spec = importlib.util.spec_from_file_location('rain', HERE.parent / 'rain_disease_test_20261118' / 'run.py')
rain = importlib.util.module_from_spec(spec); spec.loader.exec_module(rain)
WINDOW = ('2018-01', '2026-07')


def weather():
    w = defaultdict(dict)
    for r in csv.DictReader(open(HERE / 'nasa_power.csv', encoding='utf-8')):
        for k in ('rain_mm', 'temp_c', 'rh_pct'): w[k][(r['territory_id'], r['month'])] = float(r[k])
    return w


def grouped(signal, rainf, dii, disease, lag):
    keys = [(t, p) for (t, p) in signal if WINDOW[0] <= p <= WINDOW[1] and (t, disease, rain.shift(p, lag)) in dii and (t, p) in rainf]
    g = defaultdict(lambda: ([], [], []))
    for t, p in keys:
        x, y, z = g[(t, p[:4])]; x.append(signal[(t, p)]); y.append(dii[(t, disease, rain.shift(p, lag))]); z.append(rainf[(t, p)])
    return [(np.array(x), np.array(y), np.array(z)) for x, y, z in g.values()]


def residualize(groups):
    """Within each group: centred ranks of x and y, each minus its least-squares fit on centred ranks of z."""
    out = []
    for x, y, z in groups:
        if len(x) < 3: continue
        rx, ry, rz = (rain.ranks(v) for v in (x, y, z)); rx, ry, rz = rx - rx.mean(), ry - ry.mean(), rz - rz.mean()
        den = (rz ** 2).sum()
        bx = (rx * rz).sum() / den if den else 0.0; by = (ry * rz).sum() / den if den else 0.0
        out.append((rx - bx * rz, ry - by * rz))
    return out


def resid_test(groups):
    def rho(gs):
        xs = np.concatenate([a for a, _ in gs]); ys = np.concatenate([b for _, b in gs]); d = np.sqrt((xs ** 2).sum() * (ys ** 2).sum())
        return float((xs * ys).sum() / d) if d else float('nan')
    obs = rho(groups); rng = random.Random(rain.SEED); hits = 0
    for _ in range(rain.PERMS):
        if rho([(a, np.array(rng.sample(list(b), len(b)))) for a, b in groups]) >= obs: hits += 1
    return {'rho': obs, 'pairs': int(sum(len(a) for a, _ in groups)), 'p_one_sided': (hits + 1) / (rain.PERMS + 1)}


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'): sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    dii, _, _ = rain.load(); w = weather(); out = {'rules_sha256': RULES_SHA, 'window': WINDOW}
    names = {'rh_pct': 'Humidity', 'temp_c': 'Temperature'}
    prim, beyond = [], []
    for sig in ('rh_pct', 'temp_c'):
        for lag in (1, 2):
            g = grouped(w[sig], w['rain_mm'], dii, 'Dengue', lag)
            r = rain.test([(x, y) for x, y, _ in g]); r.update(signal=names[sig], lag=lag); prim.append(r)
            b = resid_test(residualize(g)); b.update(signal=names[sig], lag=lag); beyond.append(b)
    out['primary_dengue'] = rain.holm(prim); out['PASS'] = any(r['rho'] > 0 and r['p_holm'] < 0.05 for r in prim)
    out['beyond_rainfall_dengue'] = rain.holm(beyond); out['beyond_pass'] = any(r['rho'] > 0 and r['p_holm'] < 0.05 for r in beyond)
    desc = []
    for sig, label in (('rh_pct', 'Humidity'), ('temp_c', 'Temperature'), ('rain_mm', 'Rainfall (NASA, mm)')):
        for d in ('Dengue', 'Leptospirosis'):
            for lag in (0, 1, 2):
                g = grouped(w[sig], w['rain_mm'], dii, d, lag); desc.append({'signal': label, 'disease': d, 'lag': lag, 'rho': rain.pooled_rho([(x, y) for x, y, _ in g])[0]})
    out['descriptive'] = desc; out['forecast_input_approved'] = False
    (HERE / 'results.json').write_text(json.dumps(out, indent=2) + '\n', encoding='utf-8')
    show = lambda rs: [f"{r['signal']} lag {r['lag']}: rho {r['rho']:+.3f}, p {r['p_one_sided']:.4f}, Holm {r['p_holm']:.4f}, n {r['pairs']}" for r in rs]
    print(json.dumps({'PRIMARY': show(out['primary_dengue']), 'PASS': out['PASS'], 'BEYOND_RAIN': show(out['beyond_rainfall_dengue']), 'beyond_pass': out['beyond_pass'],
                      'DESCRIPTIVE': [f"{x['signal']} / {x['disease']} lag {x['lag']}: {x['rho']:+.3f}" for x in desc]}, indent=1))
