"""Disease alert -> large institutional order early-warning test, 17 Nov 2026. Offline, read-only. Rules fixed before the
first run; this docstring is hashed into results.json.

Question: does the original paper's disease alert (CapstonePaper_1.pdf eq. 15, cases > mu + 2 sigma) give advance warning
of large institutional orders in the medicine categories matched to that disease?

Inputs (same as outputs/category_disease_test_20261115): original itemized sales (contracts excluded), family mapping
v1.1, category mapping v0 (H/M confidence), DOH weekly reported cases 2021-2025. Week w of year y -> month of the
Thursday of ISO week w. Disease groups and the 16 disease -> category pairs are copied unchanged from that test.

Alert (origin-safe version of eq. 15): for each disease, weekly territory cases (IV-A + MIMAROPA + V) are compared with
mu + 2 sigma of ALL PRIOR weeks (expanding window, minimum 52 prior weeks, population sigma). An alert month is a month
with at least one alerting week. An EPISODE START is an alert month whose previous month was not an alert month.
Evaluation months: 2022-01 .. 2025-12 (48 months).

Event: large order in category c in month m = net sales of category c inside documents whose total net that month is
>= PHP 500,000 is >= PHP 100,000.
Hit: an episode start in month m for disease d is a hit for pair (d, c) if a large order in c occurs in months m+1..m+3.
Base rate for (d, c): share of the 48 evaluation months m with a large order in c in m+1..m+3.

Primary statistic (pooled over the 16 pairs, territory geography): total hits across all episode starts.
Null: circular shift of every disease's episode-start sequence by the same k = 1..47 months within the 48-month window
(keeps episode counts and the order clustering in sales). p = (1 + #shifts with stat >= observed) / 48.
Lift = observed hit rate / pooled base rate (episode-weighted).
SUPPORTED only if p < 0.05 AND lift >= 1.5. Otherwise NOT SUPPORTED.
Also reported (descriptive, not tests): per-pair hits, base rate, lift and shift p (minimum attainable p is 1/48, so no
pair can pass a 16-way Holm correction; pair rows are descriptive only); recall = share of large-order months in matched
categories (2022-02..2026-03) preceded by an episode start 1-3 months earlier; median warning in months.
Sensitivities (not tests, reported regardless of outcome): national geography; windows m+0..m+2 and m+1..m+6.
Retrospective: these months were inspected by earlier studies, so the result is exploratory. Authorizes no purchase.
Run from repo root:  python -X utf8 outputs/disease_alert_large_order_20261117/run.py
"""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
from datetime import date
import csv, hashlib, importlib.util, io, json, math, statistics
import openpyxl

ROOT = Path.cwd(); OUT = ROOT / 'outputs/disease_alert_large_order_20261117'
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
cmap_path = ROOT / 'outputs/category_mapping_20261115/category_mapping_v0_top200.csv'
cat = {r['family_v1']: r['category'] for r in csv.DictReader(cmap_path.open(encoding='utf-8')) if r['confidence'] in ('H', 'M')}

def ym_of(d): d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10]); return f'{d.year}-{d.month:02d}'
docs = defaultdict(float); rows = []
for r in el:
    ym = ym_of(r['date_delivered']); rows.append((ym, r['dr_number'], float(r['net_sales']), cat.get(family[r['normalized_product']])))
    if r['dr_number']: docs[(ym, r['dr_number'])] += float(r['net_sales'])
large_cat = defaultdict(lambda: defaultdict(float))
for ym, dr, net, c in rows:
    if c and dr and docs[(ym, dr)] >= 500_000: large_cat[c][ym] += net
def large(c, ym): return large_cat[c].get(ym, 0.0) >= 100_000

TERR = {'REGION IV-A (CALABARZON)', 'MIMAROPA REGION', 'REGION V (BICOL REGION)'}
SHEETS = {'ILI': ['Pan-respi_ILI'], 'SARI': ['Pan-respi_SARI'], 'COVID-19': ['Pan-respi_COVID-19'], 'Dengue': ['MBD_Dengue'],
          'Typhoid': ['FWBD_Typhoid'], 'Diarrhoeal': ['FWBD_ABD', 'FWBD_Rotavirus', 'FWBD_Cholera'], 'Leptospirosis': ['Zoo_Leptospirosis'],
          'Rabies': ['Zoo_Rabies'], 'Chikungunya': ['MBD_Chikungunya']}
PAIRS = [('ILI', 'RESPIRATORY'), ('ILI', 'ANTIBACTERIAL'), ('SARI', 'RESPIRATORY'), ('SARI', 'ANTIBACTERIAL'), ('SARI', 'CRITICAL_CARE'),
         ('COVID-19', 'PPE_INFECTION_CONTROL'), ('COVID-19', 'CRITICAL_CARE'), ('COVID-19', 'ANTICOAGULANT'),
         ('Dengue', 'ANALGESIC_ANTIPYRETIC'), ('Dengue', 'CRITICAL_CARE'), ('Typhoid', 'ANTIBACTERIAL'),
         ('Diarrhoeal', 'ANTIPROTOZOAL'), ('Diarrhoeal', 'ANTIBACTERIAL'), ('Leptospirosis', 'ANTIBACTERIAL'),
         ('Rabies', 'VACCINE_IMMUNE_SERUM'), ('Chikungunya', 'ANALGESIC_ANTIPYRETIC')]
wb = openpyxl.load_workbook(ROOT / 'datasources/raw/doh/[#DOH-313647129213] Weekly Reported Cases 2021-2025 (1).xlsx', read_only=True)
weekly = {k: {'territory': defaultdict(float), 'national': defaultdict(float)} for k in SHEETS}
for k, sheets in SHEETS.items():
    for s in sheets:
        for r in wb[s].iter_rows(min_row=2, values_only=True):
            if not r or not isinstance(r[0], (int, float)) or not isinstance(r[1], (int, float)) or not isinstance(r[4], (int, float)): continue
            y, w = int(r[0]), int(r[1])
            weekly[k]['national'][(y, w)] += r[4]
            if (r[2] or '').strip().upper() in TERR: weekly[k]['territory'][(y, w)] += r[4]

def week_month(y, w):
    try: th = date.fromisocalendar(y, w, 4)
    except ValueError: th = date.fromisocalendar(y, 52, 4)
    return f'{th.year}-{th.month:02d}'
def add(ym, k): y, mo = int(ym[:4]), int(ym[5:]) + k; y += (mo - 1) // 12; mo = (mo - 1) % 12 + 1; return f'{y}-{mo:02d}'
EVAL = [f'{y}-{mo:02d}' for y in range(2022, 2026) for mo in range(1, 13)]

def episode_starts(d, geo):
    ser = weekly[d][geo]; keys = sorted(ser); alert_months = set(); prior = []
    for k in keys:
        v = ser[k]
        if len(prior) >= 52 and v > statistics.fmean(prior) + 2 * statistics.pstdev(prior): alert_months.add(week_month(*k))
        prior.append(v)
    return [mm for mm in EVAL if mm in alert_months and add(mm, -1) not in alert_months], sorted(alert_months)

def run(geo, lo, hi):
    starts = {d: episode_starts(d, geo)[0] for d in SHEETS}
    fut = {c: [any(large(c, add(mm, k)) for k in range(lo, hi + 1)) for mm in EVAL] for _, c in PAIRS}
    idx = {mm: i for i, mm in enumerate(EVAL)}
    def stat(shift):
        tot = 0; per = []
        for d, c in PAIRS:
            h = sum(fut[c][(idx[mm] + shift) % 48] for mm in starts[d]); tot += h; per.append(h)
        return tot, per
    obs, per = stat(0); null = [stat(k)[0] for k in range(1, 48)]
    p = (1 + sum(s >= obs for s in null)) / 48
    n_ep = sum(len(starts[d]) for d, _ in PAIRS)
    base_w = sum(len(starts[d]) * sum(fut[c]) / 48 for d, c in PAIRS) / n_ep if n_ep else float('nan')
    rate = obs / n_ep if n_ep else float('nan'); lift = rate / base_w if base_w else float('nan')
    pairs = []
    for i, (d, c) in enumerate(PAIRS):
        n = len(starts[d]); br = sum(fut[c]) / 48
        nulls = [stat(k)[1][i] for k in range(1, 48)]
        pairs.append(dict(disease=d, category=c, episode_starts=n, hits=per[i], hit_rate=round(per[i] / n, 3) if n else None,
                          base_rate=round(br, 3), lift=round(per[i] / n / br, 2) if n and br else None,
                          shift_p=round((1 + sum(x >= per[i] for x in nulls)) / 48, 3)))
    # recall and warning: large-order months in matched categories, preceded by a start of a matched disease lo..hi months earlier
    rec_months = [mm for mm in [f'{y}-{mo:02d}' for y in range(2022, 2027) for mo in range(1, 13)] if '2022-02' <= mm <= '2026-03']
    caught = total = 0; warn = []
    for c in sorted({c for _, c in PAIRS}):
        ds = [d for d, cc in PAIRS if cc == c]
        for mm in rec_months:
            if not large(c, mm): continue
            total += 1; leads = [k for k in range(lo, hi + 1) for d in ds if add(mm, -k) in starts[d]]
            if leads: caught += 1; warn.append(min(leads))
    return dict(geography=geo, window=f'm+{lo}..m+{hi}', episode_starts=n_ep, hits=obs, hit_rate=round(rate, 3), base_rate=round(base_w, 3),
                lift=round(lift, 2), p=round(p, 4), supported=bool(p < 0.05 and lift >= 1.5),
                recall=round(caught / total, 3) if total else None, large_order_months=total, median_warning_months=statistics.median(warn) if warn else None,
                pairs=pairs, starts=starts)

primary = run('territory', 1, 3)
sens = [run('national', 1, 3), run('territory', 0, 2), run('territory', 1, 6)]
for s in sens: s.pop('starts'); s['pairs'] = [p for p in s['pairs'] if p['hits']]
res = dict(rules_sha256=hashlib.sha256(__doc__.encode('utf-8')).hexdigest(), category_mapping_sha256=hashlib.sha256(cmap_path.read_bytes()).hexdigest(),
           primary=primary, sensitivities=sens)
OUT.mkdir(parents=True, exist_ok=True); (OUT / 'results.json').write_text(json.dumps(res, indent=1, ensure_ascii=False))
print('rules', res['rules_sha256'][:12])
for r in [primary] + sens:
    print(f"{r['geography']:9} {r['window']:9} starts {r['episode_starts']:3} hits {r['hits']:3} rate {r['hit_rate']:.3f} base {r['base_rate']:.3f} lift {r['lift']:.2f} p {r['p']:.3f} SUPPORTED {r['supported']} | recall {r['recall']} of {r['large_order_months']} warn {r['median_warning_months']}")
print('\nprimary pairs')
for p in primary['pairs']: print(f"  {p['disease']:13} -> {p['category']:22} starts {p['episode_starts']:2} hits {p['hits']:2} rate {p['hit_rate']} base {p['base_rate']} lift {p['lift']} p {p['shift_p']}")
print('\nepisode starts', {d: v for d, v in primary['starts'].items()})
