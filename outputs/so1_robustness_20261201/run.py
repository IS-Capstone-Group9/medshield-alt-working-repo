"""SO1 robustness checks, 1 Dec 2026. Offline, read-only, descriptive. Rules fixed before the first run.

Purpose: answer three review questions about the SO1 evaluation table without changing any earlier result.
Data: retained itemized sales, contracts excluded, eligible rows only (canonical loader, 638,015,351.53 PHP check).
Window: 2020-01..2026-09 (81 months), the same window as the large-order and activity studies.

R1 large-order threshold sensitivity. A document is (month, delivery receipt); large if its net >= T.
   T in {250,000; 500,000 (reference); 1,000,000} PHP. Report routine/large share, number of large documents and the
   calendar-timing p-value with the large_order_profile_20261115 method (variance of calendar-month means of monthly
   large net; null = permute months within each year; 5000 draws; seed 20261115). Statement R1: the split and the
   "no calendar" verdict (p >= 0.05) are robust if the reference verdict holds at all three thresholds.
R2 company seasonality, total vs routine (T = 500k). Two measures per series on log(1 + monthly net):
   (a) calendar permutation test as in category_disease_test_20261115 T2 (5000 draws, seed 20261115);
   (b) STL seasonal strength Fs = max(0, 1 - var(resid) / var(seasonal + resid)), statsmodels STL period 12, robust,
       seasonal window 13 (same settings as 06_sales_stl_2026.py). Weak if Fs < 0.4 (Hyndman & Athanasopoulos rule
       of thumb), moderate 0.4-0.64, strong >= 0.64. Statement R2: removing large orders does not reveal seasonality
       if routine p >= 0.05.
R3 pesos per receipt, mean vs median. Receipt = distinct delivery receipt within a calendar year; value = its net.
   Report mean, median and 2026/2020 ratio of each. Statement R3: order-size growth is not an outlier artifact if the
   median ratio is >= 2.
Retrospective; authorizes no purchase and changes no forecast.
Run from repo root:  python -X utf8 outputs/so1_robustness_20261201/run.py
"""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
from datetime import date
import csv, hashlib, importlib.util, io, json, math, random, statistics as st
import numpy as np
from statsmodels.tsa.seasonal import STL

ROOT = Path.cwd(); OUT = ROOT / 'outputs/so1_robustness_20261201'
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv'); assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes()); contract = json.loads((pkg / 'publication_contract.json').read_bytes())
m.validate_inputs(master, receipt, contract)
el = [r for r in m.gold_candidates(assessed, receipt, bundle['files'])['itemized'] if r['is_net_sales_technically_eligible']]
assert sum(Decimal(str(r['net_sales'])) for r in el) == Decimal('638015351.53')

months = [f'{y}-{mo:02d}' for y in range(2020, 2027) for mo in range(1, 13) if f'{y}-{mo:02d}' <= '2026-09']
total = defaultdict(float); doc = defaultdict(float); nodoc = defaultdict(float); yrec = defaultdict(float)
for r in el:
    d = r['date_delivered']; d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
    ym = f'{d.year}-{d.month:02d}'
    if ym not in months: continue
    n = float(r['net_sales']); total[ym] += n
    if r['dr_number']: doc[(ym, r['dr_number'])] += n; yrec[(d.year, r['dr_number'])] += n
    else: nodoc[ym] += n
assert len([k for k in months if k in total]) == 81
grand = sum(total.values())

def cal_stat(vals):
    cm = defaultdict(list)
    for k, v in vals.items(): cm[k[5:]].append(v)
    means = [sum(v) / len(v) for v in cm.values()]; mu = sum(means) / len(means)
    return sum((a - mu) ** 2 for a in means) / len(means)
def perm_p(vals):
    obs = cal_stat(vals); rng = random.Random(20261115); byy = defaultdict(list); ge = 0
    for k in months: byy[k[:4]].append(k)
    for _ in range(5000):
        perm = {}
        for ks in byy.values():
            v = [vals[k] for k in ks]; rng.shuffle(v); perm.update(zip(ks, v))
        if cal_stat(perm) >= obs: ge += 1
    return (ge + 1) / 5001

r1 = []
for T in (250_000, 500_000, 1_000_000):
    L = defaultdict(float); cnt = 0
    for (ym, _), v in doc.items():
        if v >= T: L[ym] += v; cnt += 1
    lg = sum(L.values())
    r1.append(dict(threshold=T, large_documents=cnt, large_share_pct=round(100 * lg / grand, 1),
                   routine_share_pct=round(100 * (grand - lg) / grand, 1),
                   calendar_p=round(perm_p({k: L[k] for k in months}), 4)))
ref = next(x for x in r1 if x['threshold'] == 500_000)

def fs(series):
    res = STL(np.array(series), period=12, seasonal=13, robust=True).fit()
    return max(0.0, 1 - np.var(res.resid) / np.var(res.seasonal + res.resid))
def band(f): return 'weak' if f < 0.4 else 'moderate' if f < 0.64 else 'strong'
L5 = defaultdict(float)
for (ym, _), v in doc.items():
    if v >= 500_000: L5[ym] += v
routine = {k: total[k] - L5[k] for k in months}
r2 = {}
for name, s in (('total', total), ('routine', routine)):
    vals = {k: math.log1p(max(s[k], 0.0)) for k in months}; f = fs([vals[k] for k in months])
    r2[name] = dict(calendar_p=round(perm_p(vals), 4), stl_strength=round(f, 3), band=band(f))

r3 = []
for yr in range(2020, 2027):
    v = [x for (y, _), x in yrec.items() if y == yr]
    r3.append(dict(year=yr, receipts=len(v), mean=round(st.mean(v)), median=round(st.median(v))))
b = {x['year']: x for x in r3}
ratios = dict(mean=round(b[2026]['mean'] / b[2020]['mean'], 2), median=round(b[2026]['median'] / b[2020]['median'], 2))

res = dict(rules_sha256=hashlib.sha256(__doc__.encode('utf-8')).hexdigest(), window='2020-01..2026-09', grand_total=round(grand, 2),
           R1=r1, R1_robust=all((x['calendar_p'] >= 0.05) == (ref['calendar_p'] >= 0.05) for x in r1),
           R2=r2, R2_no_hidden_seasonality=r2['routine']['calendar_p'] >= 0.05,
           R3=r3, R3_ratio_2026_vs_2020=ratios, R3_growth_not_outlier_artifact=ratios['median'] >= 2)
(OUT / 'results.json').write_text(json.dumps(res, indent=1)); print(json.dumps(res, indent=1))
