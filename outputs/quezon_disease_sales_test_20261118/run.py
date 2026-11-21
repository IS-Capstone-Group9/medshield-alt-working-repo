"""Quezon disease -> sales test — rules fixed before the first run (18 November 2026).

Why a new test is legitimate: earlier disease/weather -> sales tests used company totals or the 18.1% of sales with a
confirmed territory label. Decision 021 places GOVERNMENT and HOSPITAL sales in Quezon Province, so Quezon now carries
80% of eligible net (98% in 2026) and has its own DOH disease data. This tests the same question on that new information.
Decision 017 stands unless this passes; even a pass would make disease a planning signal, not a forecast input.

Inputs: sales.csv (monthly eligible net PHP by province, therapeutic category and routine/big-order line, from the
decision-021 classified view); Quezon DII exactly as in ../rain_disease_test_20261118 (DOH cases per 100,000, decision-020
mapping); NASA POWER Quezon rainfall from ../climate_disease_test_20261118. Months 2018-01..2026-09; a month is used only
when the company has at least 50 eligible lines that month (others are missing, never zero). Within a used month a
category with no lines is 0.

Exposure (fixed, from the surge-preparedness mapping): dengue -> ANALGESIC_ANTIPYRETIC + CRITICAL_CARE;
leptospirosis -> ANTIBACTERIAL.

Statistic: pooled within-year Spearman (rank within each calendar year of the disease month, centre, correlate pooled
centred ranks), as in the rain test; pairs: DII in month t, sales in month t+L. One-sided (positive) p from 5,000
permutations of sales within each year, seed 20261118.

PRIMARY (decides PASS): Quezon ROUTINE sales (big-order lines excluded) of the exposed categories; dengue lags 0 and 1;
leptospirosis lags 0 and 1 (4 tests); Holm over 4. PASS when at least one test has rho > 0 and Holm-adjusted p < 0.05.
SECONDARY (reported, Holm over 4): the same with ALL Quezon sales of the exposed categories (routine + big orders).
DESCRIPTIVE (no test): Quezon total routine sales vs dengue and leptospirosis DII at lags 0-2; Quezon rainfall vs routine
exposed sales at lags 0-2.
"""
import csv, hashlib, importlib.util, json, sys
from collections import defaultdict
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent
RULES_SHA = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
spec = importlib.util.spec_from_file_location('rain', HERE.parent / 'rain_disease_test_20261118' / 'run.py')
rain = importlib.util.module_from_spec(spec); spec.loader.exec_module(rain)
Q = 'PH-PROVINCE-QUEZON'
EXPOSED = {'Dengue': {'ANALGESIC_ANTIPYRETIC', 'CRITICAL_CARE'}, 'Leptospirosis': {'ANTIBACTERIAL'}}
MONTHS = rain.months('2018-01', '2026-09')


def load_sales():
    lines = defaultdict(int); cell = defaultdict(float)
    for r in csv.DictReader(open(HERE / 'sales.csv', encoding='utf-8')):
        lines[r['month']] += int(r['lines'])
        if r['province'] == 'Quezon': cell[(r['month'], r['category'], r['large'])] += float(r['net_php'])
    used = {m for m in MONTHS if lines[m] >= 50}
    def series(categories, routine_only):
        return {m: sum(v for (mm, c, lg), v in cell.items() if mm == m and (categories is None or c in categories) and (lg == '0' or not routine_only)) for m in used}
    return used, series


def groups(signal, sales, lag):
    g = defaultdict(lambda: ([], []))
    for m, x in signal.items():
        t = rain.shift(m, lag)
        if t in sales and m[:4] >= '2018': g[m[:4]][0].append(x); g[m[:4]][1].append(sales[t])
    return [(np.array(a), np.array(b)) for a, b in g.values()]


def block(dii, series, routine_only):
    res = []
    for d, cats in EXPOSED.items():
        sales = series(cats, routine_only); sig = {m: dii[(Q, d, m)] for m in MONTHS if (Q, d, m) in dii}
        for lag in (0, 1):
            r = rain.test(groups(sig, sales, lag)); r.update(disease=d, lag=lag, categories=sorted(cats)); res.append(r)
    return rain.holm(res)


if __name__ == '__main__':
    if RULES_SHA not in (HERE / 'PREREGISTRATION.md').read_text(encoding='utf-8'): sys.exit('Rules changed after pre-registration: ' + RULES_SHA)
    dii, _, _ = rain.load(); used, series = load_sales(); out = {'rules_sha256': RULES_SHA, 'months_used': len(used)}
    out['primary_routine_exposed'] = block(dii, series, True); out['PASS'] = any(r['rho'] > 0 and r['p_holm'] < 0.05 for r in out['primary_routine_exposed'])
    out['secondary_all_exposed'] = block(dii, series, False); out['secondary_pass'] = any(r['rho'] > 0 and r['p_holm'] < 0.05 for r in out['secondary_all_exposed'])
    rainq = {r['month']: float(r['rain_mm']) for r in csv.DictReader(open(HERE.parent / 'climate_disease_test_20261118' / 'nasa_power.csv', encoding='utf-8')) if r['territory_id'] == Q}
    total_routine = series(None, True); desc = []
    for d in EXPOSED:
        sig = {m: dii[(Q, d, m)] for m in MONTHS if (Q, d, m) in dii}
        for lag in (0, 1, 2): desc.append({'what': f'{d} DII vs Quezon total routine sales', 'lag': lag, 'rho': rain.pooled_rho(groups(sig, total_routine, lag))[0]})
    for d, cats in EXPOSED.items():
        s = series(cats, True)
        for lag in (0, 1, 2): desc.append({'what': f'Quezon rainfall vs routine {"+".join(sorted(cats))} sales', 'lag': lag, 'rho': rain.pooled_rho(groups(rainq, s, lag))[0]})
    out['descriptive'] = desc
    shares = {d: sum(series(c, True).values()) for d, c in EXPOSED.items()}; out['routine_exposed_php'] = shares
    out['forecast_input_approved'] = False
    (HERE / 'results.json').write_text(json.dumps(out, indent=2) + '\n', encoding='utf-8')
    show = lambda rs: [f"{r['disease']} lag {r['lag']}: rho {r['rho']:+.3f}, p {r['p_one_sided']:.4f}, Holm {r['p_holm']:.4f}, n {r['pairs']}" for r in rs]
    print(json.dumps({'months_used': len(used), 'PRIMARY_routine': show(out['primary_routine_exposed']), 'PASS': out['PASS'],
                      'SECONDARY_all': show(out['secondary_all_exposed']), 'secondary_pass': out['secondary_pass'],
                      'DESCRIPTIVE': [f"{x['what']} lag {x['lag']}: {x['rho']:+.3f}" for x in desc], 'routine_exposed_php': shares}, indent=1))
