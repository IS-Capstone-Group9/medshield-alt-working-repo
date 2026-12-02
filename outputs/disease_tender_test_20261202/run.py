"""PRE-REGISTERED (2 Dec 2026, written and committed before the single run): do public medicine tenders follow disease?

Question: decision 017 found weather -> dengue (passed) but disease -> MedShield sales (failed, 0 of 64). The client says
buying is contract-driven (2 Dec 2026). The untested middle link is disease -> public procurement of medicines.
Earlier studies tested tenders -> MedShield large orders (both FAIL, 29 Nov); they did not test disease -> tenders.

Inputs (read-only): ../rain_disease_test_20261118/doh_cases.csv (DOH monthly dengue cases per province);
../regional_open_data_20261128/philgeps_monthly_province_summary.csv (PhilGEPS awards by award month and province).
Provinces: the 7 with DOH coverage (Batangas, Camarines Norte, Camarines Sur, Cavite, Laguna, Marinduque, Quezon).
Window: award months 2022-01..2025-09 (complete PhilGEPS months, as in philgeps_tender_lag_20261129), 45 months.

Series: X = total dengue cases in the 7 provinces in month t - lag; Y = total Drugs and Medicines award lines
(drugs_lines) in the 7 provinces in month t. Lags 0, 1, 2, 3 months (4 primary tests).
Statistic: Spearman rho after removing each calendar year's mean from X and Y (within-year), so a shared trend
cannot pass. p-value: 10,000 permutations shuffling Y months within each year (seed 20261202), one-sided (rho > 0).
Holm correction across the 4 lags.
PASS rule: at least one lag with Holm p < 0.05 AND rho > 0 in both halves (2022-01..2023-10 and 2023-11..2025-09).
Descriptive only (not tests): the same for supplies_lines and contract_amount_php; share of drug award lines in
Jul-Nov vs the 5/12 expected with no season.
Consequence: a pass supports the chain disease -> public tenders as an explanation in Chapter 4 only. It changes no
forecast (decision 017) and authorizes no purchase. A fail means public tenders do not follow dengue either.
Output: results.json
"""
import csv, hashlib, json, random
from collections import defaultdict
from pathlib import Path
H = Path(__file__).parent; O = H.parent
PROV = {'Batangas', 'Camarines Norte', 'Camarines Sur', 'Cavite', 'Laguna', 'Marinduque', 'Quezon'}
PID = {'PH-PROVINCE-' + p.upper().replace(' ', '-'): p for p in PROV}
mi = lambda ym: int(ym[:4]) * 12 + int(ym[5:7]) - 1
ym = lambda i: f'{i // 12}-{i % 12 + 1:02d}'
A, B = mi('2022-01'), mi('2025-09'); LAGS = (0, 1, 2, 3)
f_dz = O / 'rain_disease_test_20261118' / 'doh_cases.csv'; f_pg = O / 'regional_open_data_20261128' / 'philgeps_monthly_province_summary.csv'
cases = defaultdict(float)
for r in csv.DictReader(open(f_dz, encoding='utf-8')):
    if r['disease'] == 'Dengue' and r['territory_id'] in PID: cases[mi(r['month'])] += float(r['cases'] or 0)
pg = defaultdict(lambda: defaultdict(float))
for r in csv.DictReader(open(f_pg, encoding='utf-8')):
    if r['province'] in PROV and r['date_basis'] == 'award_date' and r['year_month'][:4].isdigit():
        for k in ('drugs_lines', 'supplies_lines', 'contract_amount_php'): pg[k][mi(r['year_month'])] += float(r[k] or 0)
T = list(range(A, B + 1))

def detrend(v, idx):
    by = defaultdict(list)
    for x, i in zip(v, idx): by[i // 12].append(x)
    m = {y: sum(a) / len(a) for y, a in by.items()}
    return [x - m[i // 12] for x, i in zip(v, idx)]

def rank(v):
    o = sorted(range(len(v)), key=lambda i: v[i]); rk = [0.0] * len(v); i = 0
    while i < len(o):
        j = i
        while j + 1 < len(o) and v[o[j + 1]] == v[o[i]]: j += 1
        for k in range(i, j + 1): rk[o[k]] = (i + j) / 2
        i = j + 1
    return rk

def rho(a, b):
    ra, rb = rank(a), rank(b); n = len(a); ma, mb = sum(ra) / n, sum(rb) / n
    c = sum((x - ma) * (y - mb) for x, y in zip(ra, rb)); d = (sum((x - ma) ** 2 for x in ra) * sum((y - mb) ** 2 for y in rb)) ** .5
    return c / d if d else 0.0

def test(key, lag, idx, perm=True):
    x = detrend([cases[t - lag] for t in idx], idx); y = detrend([pg[key][t] for t in idx], idx)
    r = rho(x, y)
    if not perm: return r, None
    rnd = random.Random(20261202); years = defaultdict(list)
    for k, t in enumerate(idx): years[t // 12].append(k)
    hit = 0
    for _ in range(10000):
        yy = y[:]
        for ks in years.values():
            vals = [y[k] for k in ks]; rnd.shuffle(vals)
            for k, v in zip(ks, vals): yy[k] = v
        hit += rho(x, yy) >= r
    return r, (hit + 1) / 10001

H1, H2 = [t for t in T if t <= mi('2023-10')], [t for t in T if t > mi('2023-10')]
prim = []
for lag in LAGS:
    r, p = test('drugs_lines', lag, T)
    prim.append({'lag': lag, 'rho': round(r, 3), 'p_raw': round(p, 4), 'rho_half1': round(test('drugs_lines', lag, H1, False)[0], 3),
                 'rho_half2': round(test('drugs_lines', lag, H2, False)[0], 3)})
order = sorted(range(len(prim)), key=lambda i: prim[i]['p_raw']); run = 0
for k, i in enumerate(order):
    run = max(run, min(1, prim[i]['p_raw'] * (len(prim) - k))); prim[i]['p_holm'] = round(run, 4)
for x in prim: x['pass'] = x['p_holm'] < .05 and x['rho_half1'] > 0 and x['rho_half2'] > 0
desc = {k: {f'lag{l}': round(test(k, l, T, False)[0], 3) for l in LAGS} for k in ('supplies_lines', 'contract_amount_php')}
jn = sum(pg['drugs_lines'][t] for t in T if t % 12 in (6, 7, 8, 9, 10)); tot = sum(pg['drugs_lines'][t] for t in T)
dz_jn = sum(cases[t] for t in T if t % 12 in (6, 7, 8, 9, 10)); dz_tot = sum(cases[t] for t in T)
out = {'preregistered': True, 'rules_sha256': hashlib.sha256(__doc__.encode('utf-8')).hexdigest(),
       'inputs_sha256': {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in (f_dz, f_pg)},
       'window': [ym(A), ym(B)], 'months': len(T), 'dengue_cases_total': round(dz_tot), 'drug_award_lines_total': round(tot),
       'primary': prim, 'verdict': 'PASS' if any(x['pass'] for x in prim) else 'FAIL',
       'descriptive_within_year_rho': desc,
       'jul_nov_share_pct': {'dengue_cases': round(100 * dz_jn / dz_tot, 1), 'drug_award_lines': round(100 * jn / tot, 1), 'no_season_expected': 41.7}}
json.dump(out, open(H / 'results.json', 'w'), indent=2); print(json.dumps(out, indent=1))
