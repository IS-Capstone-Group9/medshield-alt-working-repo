"""MedShield RSI v1 validation — rules fixed before the first run (18 November 2026).

RSI v1 was built by build.py (rules in its docstring) without looking at disease data. This checks it.

CHECK 1 (gauge agreement, decides PASS together with check 2): Spearman correlation between RSI v1 and approved PAGASA
station monthly rainfall (warehouse, 4 territories, 2017-01..2024-12), within each territory and calendar month (pooled
within-group Spearman, so the usual seasonal cycle is removed). PASS when rho >= 0.5.
CHECK 2 (disease, replicates the pre-registered rain -> disease test): RSI v1 (month t) vs leptospirosis and dengue DII
(t+1), within territory and year, 7 decision-020 territories, signal months 2018-01..2026-08; one-sided permutation p
(5,000, seed 20261118) and Holm over the 2 tests, using the rain test's functions. PASS when both have rho > 0 and
Holm p < 0.05.
COMPARISON (reported, no rule): the same two correlations for the old NASA proxy RSI on its months (2021-2025) and for
RSI v1 restricted to those same months.
"""
import csv
import hashlib
import importlib.util
import json
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
spec = importlib.util.spec_from_file_location('rain', ROOT / 'rain_disease_test_20261118' / 'run.py')
rain = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rain)


def read(p):
    return list(csv.DictReader(open(p, encoding='utf-8')))


def groups(sig, dii, disease, lag, window, key):
    g = defaultdict(lambda: ([], []))
    for (t, m), v in sig.items():
        o = (t, disease, rain.shift(m, lag))
        if window[0] <= m <= window[1] and o in dii:
            k = key(t, m)
            g[k][0].append(v)
            g[k][1].append(dii[o])
    return [(np.array(a), np.array(b)) for a, b in g.values()]


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'RSI_PREREGISTRATION.md').read_text(encoding='utf-8'):
        sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    v1 = {(r['territory_id'], r['month']): float(r['rsi_v1']) for r in read(ROOT / 'external_sources_20261118' / 'clean' / 'rsi_v1_monthly.csv')}
    station = {(r['territory_id'], r['month']): float(r['value']) for r in read(ROOT / 'rain_disease_test_20261118' / 'rain.csv')}
    old = {(r['territory_id'], r['month']): float(r['value']) for r in read(ROOT / 'rain_disease_test_20261118' / 'rsi.csv')}
    dii, _, _ = rain.load()
    out = {'rules_sha256': RULES_SHA}
    g1 = defaultdict(lambda: ([], []))
    for k, s in station.items():
        if k in v1 and '2017-01' <= k[1] <= '2024-12':
            g1[(k[0], k[1][5:])][0].append(v1[k])
            g1[(k[0], k[1][5:])][1].append(s)
    rho1, n1 = rain.pooled_rho([(np.array(a), np.array(b)) for a, b in g1.values()])
    out['check1_gauge'] = {'rho': rho1, 'pairs': n1, 'pass': rho1 >= 0.5}
    terr = {t for (t, _, _) in dii}
    v1t = {k: v for k, v in v1.items() if k[0] in terr}
    res = []
    for d in ('Leptospirosis', 'Dengue'):
        r = rain.test(groups(v1t, dii, d, 1, ('2018-01', '2026-08'), lambda t, m: (t, m[:4])))
        r.update(disease=d, lag=1)
        res.append(r)
    out['check2_disease'] = rain.holm(res)
    c2 = all(r['rho'] > 0 and r['p_holm'] < 0.05 for r in res)
    out['PASS'] = bool(out['check1_gauge']['pass'] and c2)
    comp = []
    v1_same = {k: v for k, v in v1t.items() if k in old}
    for d in ('Leptospirosis', 'Dengue'):
        for name, sig in (('old NASA proxy', old), ('RSI v1, same months', v1_same)):
            comp.append({'index': name, 'disease': d, 'rho': rain.pooled_rho(groups(sig, dii, d, 1, ('2021-01', '2025-12'), lambda t, m: (t, m[:4])))[0]})
    out['comparison_2021_2025'] = comp
    (HERE.parent / 'clean' / 'rsi_v1_validation.json').write_text(json.dumps(out, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(out, indent=1))
