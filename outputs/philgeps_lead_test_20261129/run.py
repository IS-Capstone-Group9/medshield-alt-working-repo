"""PhilGEPS lead test, 29 Nov 2026. Implements PREREGISTRATION.md in this folder exactly. Run once, offline, read-only.
Nothing here changes mean_6 (decision 017) or any dashboard output (decision 040).

Y(t): monthly large-order value (DR net >= 500,000 PHP), loader identical to outputs/pipeline_value_planning_20261123.
X(t): monthly contract_amount_php, business_category 'Drugs and Medicines', award_published_date present, eight
MedShield delivery provinces, month of award_published_date. Targets 2022-04..2026-09 (54). Lags 1..3.
Primary: within-year centred-rank correlation, one-sided permutation within year (10,000, seed 20261129), Holm.
Pass: Holm p < 0.05 AND rho > 0 in both halves (2022-04..2024-06 / 2024-07..2026-09) AND rho >= 0.20.

Run from repo root:  python -X utf8 outputs/philgeps_lead_test_20261129/run.py
"""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
from datetime import date
import csv, hashlib, importlib.util, io, json, random, sys

ROOT = Path.cwd(); OUT = ROOT / 'outputs/philgeps_lead_test_20261129'
PREREG = OUT / 'PREREGISTRATION.md'
SEED, NPERM, ALPHA, MIN_RHO = 20261129, 10_000, 0.05, 0.20
PROVINCES = {'Albay', 'Batangas', 'Camarines Norte', 'Camarines Sur', 'Cavite', 'Laguna', 'Marinduque', 'Quezon'}
LAGS = (1, 2, 3)

# ---------- Y: identical loader to pipeline_value_planning_20261123 ----------
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv'); assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes()); contract = json.loads((pkg / 'publication_contract.json').read_bytes())
m.validate_inputs(master, receipt, contract)
items = m.gold_candidates(assessed, receipt, bundle['files'])['itemized']
el = [r for r in items if r['is_net_sales_technically_eligible']]
total = sum(Decimal(str(r['net_sales'])) for r in el)
if len(items) != 40171 or total != Decimal('638015351.53'):
    sys.exit(f'SELF-CHECK FAILED: items {len(items)}, eligible net {total}')

doc, nodr = defaultdict(float), defaultdict(float)
for r in el:
    d = r['date_delivered']; d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
    ym = f'{d.year}-{d.month:02d}'
    if not ('2020-01' <= ym <= '2026-09'): continue
    if r['dr_number']: doc[(ym, r['dr_number'])] += float(r['net_sales'])
    else: nodr[ym] += float(r['net_sales'])
months_all = sorted({p for p, _ in doc} | set(nodr))
if len(months_all) != 81: sys.exit(f'SELF-CHECK FAILED: {len(months_all)} months')
large, net_all = defaultdict(float), defaultdict(float, nodr)
for (p, _), v in doc.items():
    net_all[p] += v
    if v >= 500_000: large[p] += v

# ---------- X: PhilGEPS awards ----------
AWARDS = ROOT / 'outputs/regional_open_data_20261128/philgeps_regions_4a_4b_5_awards.csv'
def signal(category):
    s = defaultdict(float)
    with AWARDS.open(encoding='utf-8') as f:
        for r in csv.DictReader(f):
            pub = r['award_published_date'].strip()
            if r['business_category'] != category or not pub or r['province'] not in PROVINCES: continue
            try: amt = float(r['contract_amount_php'] or 0)
            except ValueError: amt = 0.0
            s[pub[:7]] += max(amt, 0.0)
    return s
X_drugs = signal('Drugs and Medicines'); X_supplies = signal('Medical Supplies and Laboratory Instrument')

def shift(ym, k):
    y, mo = map(int, ym.split('-')); i = y * 12 + mo - 1 - k
    return f'{i // 12}-{i % 12 + 1:02d}'

TARGETS = [p for p in months_all if '2022-04' <= p <= '2026-09']
assert len(TARGETS) == 54, len(TARGETS)
HALVES = (TARGETS[:27], TARGETS[27:])
assert HALVES[0][-1] == '2024-06' and HALVES[1][0] == '2024-07'

# ---------- statistics ----------
def ranks(vals):
    order = sorted(range(len(vals)), key=lambda i: vals[i]); r = [0.0] * len(vals); i = 0
    while i < len(order):
        j = i
        while j + 1 < len(order) and vals[order[j + 1]] == vals[order[i]]: j += 1
        for t in range(i, j + 1): r[order[t]] = (i + j) / 2 + 1
        i = j + 1
    return r

def centred(months, vals):
    out = [0.0] * len(months); byy = defaultdict(list)
    for i, p in enumerate(months): byy[p[:4]].append(i)
    for idx in byy.values():
        rk = ranks([vals[i] for i in idx]); mu = sum(rk) / len(rk)
        for i, v in zip(idx, rk): out[i] = v - mu
    return out, byy

def pearson(a, b):
    sa = sum(x * x for x in a) ** 0.5; sb = sum(x * x for x in b) ** 0.5
    return sum(x * y for x, y in zip(a, b)) / (sa * sb) if sa and sb else 0.0

def rho(months, X, Y, k):
    xs = [X.get(shift(p, k), 0.0) for p in months]; ys = [Y.get(p, 0.0) for p in months]
    cx, byy = centred(months, xs); cy, _ = centred(months, ys)
    return pearson(cx, cy), cx, cy, byy

def perm_p(cx, cy, byy, rng):
    obs = pearson(cx, cy); hits = 0
    for _ in range(NPERM):
        z = cy[:]
        for idx in byy.values():
            vals = [cy[i] for i in idx]; rng.shuffle(vals)
            for i, v in zip(idx, vals): z[i] = v
        if pearson(cx, z) >= obs - 1e-12: hits += 1
    return (hits + 1) / (NPERM + 1)

def holm(ps):
    order = sorted(range(len(ps)), key=lambda i: ps[i]); adj = [0.0] * len(ps); run = 0.0
    for rank, i in enumerate(order):
        run = max(run, min(1.0, (len(ps) - rank) * ps[i])); adj[i] = run
    return adj

rng = random.Random(SEED)
primary = []
for k in LAGS:
    r, cx, cy, byy = rho(TARGETS, X_drugs, large, k)
    primary.append({'lag': k, 'rho': r, 'p_raw': perm_p(cx, cy, byy, rng),
                    'rho_half1': rho(HALVES[0], X_drugs, large, k)[0], 'rho_half2': rho(HALVES[1], X_drugs, large, k)[0]})
for row, a in zip(primary, holm([r['p_raw'] for r in primary])):
    row['p_holm'] = a
    row['pass'] = a < ALPHA and row['rho_half1'] > 0 and row['rho_half2'] > 0 and row['rho'] >= MIN_RHO
passed = [r for r in primary if r['pass']]
best = min(passed, key=lambda r: (r['p_holm'], r['lag'])) if passed else None

secondary = None
if best:
    k = best['lag']; flagged, unflagged = defaultdict(list), defaultdict(list)
    for p in TARGETS:
        hist = [X_drugs.get(shift(p, k + j), 0.0) for j in range(1, 13)]
        if shift(p, k + 12) < '2022-01': continue
        med = sorted(hist)[5:7]; med = sum(med) / 2
        half = 'half1' if p <= '2024-06' else 'half2'
        for key in ('all', half):
            (flagged if X_drugs.get(shift(p, k), 0.0) > med else unflagged)[key].append(large.get(p, 0.0))
    def mid(v): v = sorted(v); n = len(v); return None if not n else (v[n // 2] if n % 2 else (v[n // 2 - 1] + v[n // 2]) / 2)
    secondary = {key: {'flagged_n': len(flagged[key]), 'flagged_median_Y': mid(flagged[key]),
                       'unflagged_n': len(unflagged[key]), 'unflagged_median_Y': mid(unflagged[key])}
                 for key in ('all', 'half1', 'half2')}

descriptive = {
    'supplies_vs_large_rho': {k: rho(TARGETS, X_supplies, large, k)[0] for k in LAGS},
    'drugs_vs_all_net_rho': {k: rho(TARGETS, X_drugs, net_all, k)[0] for k in LAGS},
}

sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
res = {'prereg_sha256': sha(PREREG), 'script_sha256': sha(Path(__file__)), 'awards_sha256': sha(AWARDS),
       'eligible_net_php': str(total), 'targets': [TARGETS[0], TARGETS[-1], len(TARGETS)],
       'signal_months_nonzero': sum(1 for v in X_drugs.values() if v > 0),
       'Y_large_total_php_in_targets': sum(large.get(p, 0.0) for p in TARGETS),
       'X_drugs_total_php_signal_window': sum(v for p, v in X_drugs.items() if '2022-01' <= p <= '2026-08'),
       'primary': primary, 'verdict': 'PASS' if best else 'FAIL', 'best_lag': best['lag'] if best else None,
       'secondary': secondary, 'descriptive': descriptive}
(OUT / 'results.json').write_text(json.dumps(res, indent=2), encoding='utf-8')
print(json.dumps({k: res[k] for k in ('verdict', 'best_lag', 'primary', 'descriptive', 'secondary')}, indent=2))
