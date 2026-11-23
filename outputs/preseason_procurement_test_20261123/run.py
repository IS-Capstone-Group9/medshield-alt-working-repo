"""Pre-season procurement test (anticipatory buying), 23 Nov 2026. Offline, read-only. Rules fixed before the first run.

Question: do MedShield's infection-related medicine sales rise AHEAD of the Jul-Nov disease season (H1) or DURING its
Jul-Oct peak (H2)?
Earlier tests asked whether disease cases come before sales (lag 0/1): not supported (category_disease_test_20261115,
quezon_disease_sales_test_20261118). Institutional buyers order on budget/tender cycles, so a link, if any, should show
as sales concentrated in the pre-season window, not as sales reacting to this month's cases.

Inputs: original itemized sales (pinned total PHP 638,015,351.53 asserted), family mapping v1.1, category mapping v0.1
(top 200 families, H/M confidence only). DOH weekly cases from the same workbook and month rule as
category_disease_test_20261115 (territory = CALABARZON + MIMAROPA + Bicol), secondary/descriptive only.
Window: 2020-01..2026-09, recorded months only (missing months are not filled).
Groups: INFECTION = categories whose driver is INFECTION in mapping v0.1 (antibacterial, antiviral, antiprotozoal,
  respiratory, analgesic/antipyretic). CONTROL = driver CHRONIC (cardiovascular, diabetes, renal anaemia, CNS).
Series: TOTAL monthly net (large orders included, because pre-season buying is expected to arrive as tender orders);
  ROUTINE monthly net (documents >= PHP 500k removed) as secondary.
Two hypotheses, each with its own window W; REST = all other recorded months of the same year:
  H1 PRE-SEASON (anticipatory institutional buying): W = Apr, May, Jun.
  H2 IN-SEASON (retail-style demand peak, dengue/leptospirosis/diarrhoeal/respiratory season): W = Jul, Aug, Sep, Oct.
  Disclosure: H2 was added after the analyst had seen exploratory rainy-vs-dry charts
  (outputs/weather_disease_descriptive_20261123: antibiotics 0.82x, respiratory 0.74x rainy vs dry), which point against
  H2; H1 was written before those charts.

Statistic S_W(series) = mean over years of [mean log(1 + net) in W months - mean log(1 + net) in REST months]; a year
  counts only if it has at least one W and three REST recorded months.
Null: permute months within each year, 5000 draws, seed 20261123; one-sided p = (count(S_perm >= S_obs) + 1) / 5001.

PRIMARY (two tests, H1 and H2): INFECTION, TOTAL series. Holm correction over the two hypotheses is applied separately
  to the p of (a) and to the p of (c). A hypothesis PASSES only if all hold:
  (a) Holm-adjusted p < 0.05 and S > 0;
  (b) both halves positive: S on years 2020-2022 > 0 and S on years 2023-2026 > 0;
  (c) specific to infection lines: S(INFECTION) - S(CONTROL) > 0 with Holm-adjusted one-sided p < 0.05, where the null
      permutes months within year jointly for both groups (same permutation applied to both) and recomputes the difference.
  If (a) passes but (c) fails, report "company-wide seasonal pattern (budget calendar), not infection-specific".
SECONDARY (Holm over all listed, both windows together): INFECTION ROUTINE series; each INFECTION category and
  CRITICAL_CARE, TOTAL series, for categories with >= PHP 1M total net in the window. Same statistic and null.
DESCRIPTIVE ONLY (not tests): Spearman rho of month-over-month change in log(1 + value) between INFECTION TOTAL sales at
  month t and territory dengue, ILI, leptospirosis cases at t+1, t+2, t+3 (2021-2025); calendar-month profile of
  INFECTION sales vs disease.
Governed by decision 017: a pass supports pre-season preparedness timing only; it never makes disease or weather a
forecast input, and authorizes no purchase. Mapping is an AI-inferred candidate, so results are candidate evidence.
Run from repo root:  python -X utf8 outputs/preseason_procurement_test_20261123/run.py
"""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
from datetime import date
import csv, hashlib, importlib.util, io, json, math, random, sys
import openpyxl
from scipy.stats import spearmanr

ROOT = Path.cwd(); OUT = ROOT / 'outputs/preseason_procurement_test_20261123'
RULES_SHA256 = '0ca823c7b8cea52abfaae9f93b145a8b3b97156d29413a41734f14c68ae652c2'
rules_hash = hashlib.sha256(__doc__.encode('utf-8')).hexdigest()
if rules_hash != RULES_SHA256:
    sys.exit(f'rules hash {rules_hash} does not match registered {RULES_SHA256}; refusing to run')

CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv'); assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes()); contract = json.loads((pkg / 'publication_contract.json').read_bytes())
m.validate_inputs(master, receipt, contract)
el = [r for r in m.gold_candidates(assessed, receipt, bundle['files'])['itemized'] if r['is_net_sales_technically_eligible']]
assert sum(Decimal(str(r['net_sales'])) for r in el) == Decimal('638015351.53')
family = {r['recorded_label']: r['family_v1'] for r in csv.DictReader((ROOT / 'outputs/product_family_draft_20261111/family_mapping_v1_1_candidate.csv').open(encoding='utf-8'))}
cmap_path = ROOT / 'outputs/category_mapping_20261115/category_mapping_v0_1_top200.csv'
cmap = [r for r in csv.DictReader(cmap_path.open(encoding='utf-8')) if r['confidence'] in ('H', 'M')]
cat = {r['family_v1']: r['category'] for r in cmap}; driver = {r['category']: r['driver'] for r in cmap}

docs = defaultdict(float); rows = []
for r in el:
    d = r['date_delivered']; d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10]); ym = f'{d.year}-{d.month:02d}'
    rows.append((ym, r['dr_number'], float(r['net_sales']), cat.get(family[r['normalized_product']])))
    if r['dr_number']: docs[(ym, r['dr_number'])] += float(r['net_sales'])
recorded = sorted({ym for ym, *_ in rows if '2020-01' <= ym <= '2026-09'})
total = defaultdict(lambda: defaultdict(float)); routine = defaultdict(lambda: defaultdict(float))
for ym, dr, net, c in rows:
    if c is None or ym not in recorded: continue
    keys = [c] + (['INFECTION'] if driver[c] == 'INFECTION' else []) + (['CONTROL'] if driver[c] == 'CHRONIC' else [])
    for k in keys:
        total[k][ym] += net
        if not (dr and docs[(ym, dr)] >= 500_000): routine[k][ym] += net

WINDOWS = {'H1_PRE_SEASON_APR_JUN': {'04', '05', '06'}, 'H2_IN_SEASON_JUL_OCT': {'07', '08', '09', '10'}}
PRE = None  # set per hypothesis below
byyear = defaultdict(list)
for ym in recorded: byyear[ym[:4]].append(ym)

def stat(vals, years=None):
    diffs = []
    for y, ks in byyear.items():
        if years and y not in years: continue
        pre = [vals[k] for k in ks if k[5:] in PRE]; rest = [vals[k] for k in ks if k[5:] not in PRE]
        if len(pre) >= 1 and len(rest) >= 3: diffs.append(sum(pre) / len(pre) - sum(rest) / len(rest))
    return sum(diffs) / len(diffs)

def logs(series): return {k: math.log1p(max(series.get(k, 0.0), 0.0)) for k in recorded}

def permute(vals_list, rng):
    out = [dict() for _ in vals_list]
    for ks in byyear.values():
        idx = list(range(len(ks))); rng.shuffle(idx)
        for o, v in zip(out, vals_list):
            o.update({ks[i]: v[ks[j]] for i, j in enumerate(idx)})
    return out

def perm_test(vals, seed=20261123, n=5000):
    rng = random.Random(seed); obs = stat(vals); ge = sum(stat(permute([vals], rng)[0]) >= obs for _ in range(n))
    return obs, (ge + 1) / (n + 1)

def holm(ps):
    order = sorted(range(len(ps)), key=lambda i: ps[i]); out = [0.0] * len(ps); running = 0.0
    for rank, i in enumerate(order): running = min(1.0, max(running, (len(ps) - rank) * ps[i])); out[i] = running
    return out

inf, ctl = logs(total['INFECTION']), logs(total['CONTROL'])
primary = {}
for hyp, W in WINDOWS.items():
    PRE = W
    s_obs, p_obs = perm_test(inf)
    h1, h2 = stat(inf, {'2020', '2021', '2022'}), stat(inf, {'2023', '2024', '2025', '2026'})
    rng = random.Random(20261123); d_obs = stat(inf) - stat(ctl); ge = 0
    for _ in range(5000):
        a, b = permute([inf, ctl], rng)
        if stat(a) - stat(b) >= d_obs: ge += 1
    primary[hyp] = dict(S=s_obs, window_vs_rest_ratio=round(math.exp(s_obs), 3), p=p_obs, S_2020_2022=round(h1, 4),
                        S_2023_2026=round(h2, 4), S_control=round(stat(ctl), 4), diff_vs_control=round(d_obs, 4), p_diff=(ge + 1) / 5001)
hyps = list(WINDOWS)
pa, pc = holm([primary[h]['p'] for h in hyps]), holm([primary[h]['p_diff'] for h in hyps])
for h, a_adj, c_adj in zip(hyps, pa, pc):
    r = primary[h]; r['p_holm'] = round(a_adj, 4); r['p_diff_holm'] = round(c_adj, 4)
    a_ok, b_ok, c_ok = (a_adj < 0.05 and r['S'] > 0), (r['S_2020_2022'] > 0 and r['S_2023_2026'] > 0), (r['diff_vs_control'] > 0 and c_adj < 0.05)
    r.update(a=a_ok, b=b_ok, c=c_ok, S=round(r['S'], 4), p=round(r['p'], 4), p_diff=round(r['p_diff'], 4),
             verdict='PASS' if a_ok and b_ok and c_ok else ('COMPANY_WIDE_SEASONAL_NOT_INFECTION_SPECIFIC' if a_ok and not c_ok else 'FAIL'))

sec = []
cands = [('INFECTION', 'ROUTINE', routine['INFECTION'])] + [(c, 'TOTAL', total[c]) for c in sorted(total)
         if c not in ('INFECTION', 'CONTROL') and (driver.get(c) == 'INFECTION' or c == 'CRITICAL_CARE')
         and sum(total[c].values()) >= 1_000_000]
for hyp, W in WINDOWS.items():
    PRE = W
    for name, kind, s in cands:
        o, p = perm_test(logs(s)); sec.append(dict(hypothesis=hyp, group=name, series=kind, S=round(o, 4), ratio=round(math.exp(o), 3), p=p, net=round(sum(s.values()))))
sec.sort(key=lambda r: r['p']); running = 0.0
for rank, r in enumerate(sec):
    adj = min(1.0, max(running, (len(sec) - rank) * r['p'])); running = adj; r['p_holm'] = round(adj, 4); r['p'] = round(r['p'], 4)

TERR = {'REGION IV-A (CALABARZON)', 'MIMAROPA REGION', 'REGION V (BICOL REGION)'}
SHEETS = {'Dengue': ['MBD_Dengue'], 'ILI': ['Pan-respi_ILI'], 'Leptospirosis': ['Zoo_Leptospirosis']}
wb = openpyxl.load_workbook(ROOT / 'datasources/raw/doh/[#DOH-313647129213] Weekly Reported Cases 2021-2025 (1).xlsx', read_only=True)
dis = {k: defaultdict(float) for k in SHEETS}
for k, sheets in SHEETS.items():
    for s in sheets:
        for r in wb[s].iter_rows(min_row=2, values_only=True):
            if not r or not isinstance(r[0], (int, float)) or not isinstance(r[1], (int, float)) or not isinstance(r[4], (int, float)): continue
            y, w = int(r[0]), int(r[1])
            try: th = date.fromisocalendar(y, w, 4)
            except ValueError: th = date.fromisocalendar(y, 52, 4)
            if (r[2] or '').strip().upper() in TERR: dis[k][f'{th.year}-{th.month:02d}'] += r[4]
months = [f'{y}-{mo:02d}' for y in range(2021, 2026) for mo in range(1, 13)]
def dlog(series): v = [math.log1p(max(series.get(k, 0.0), 0.0)) for k in months]; return [v[i] - v[i - 1] for i in range(1, len(v))]
desc = []
for k in SHEETS:
    x, y = dlog(total['INFECTION']), dlog(dis[k])
    for lead in (1, 2, 3):
        desc.append(dict(disease=k, sales_leads_by=lead, rho=round(spearmanr(x[:-lead], y[lead:]).statistic, 3), n=len(x) - lead))

res = dict(rules_sha256=rules_hash, category_mapping_sha256=hashlib.sha256(cmap_path.read_bytes()).hexdigest(),
           recorded_months=len(recorded), primary=primary, secondary=sec, descriptive_sales_lead_rho=desc)
(OUT / 'results.json').write_text(json.dumps(res, indent=1, ensure_ascii=False))
print('rules', rules_hash[:12], '| months', len(recorded), '| PRIMARY', primary)
for r in sec: print('  ', r)
for r in desc: print('  ', r)
