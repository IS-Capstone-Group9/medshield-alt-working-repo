"""Medicine-only analytics and forecast scope (21 November 2026). Offline, descriptive; no pass/fail test, no approval.

Filter: catalog v2 reporting_category == 'medicine' AND generic_inn resolved. Everything else is excluded and reported
(non-medicine categories; labels without a catalog row or without a generic). Categories: WHO ATC level 1, plus
'Medicine, no ATC group' so categories sum to the medicine total. Routine = documents under PHP 500k; large orders apart.
Forecast: mean_6 of the medicine routine total for 2026-10 (September 2026 is the final month), split across categories
by their share of the last 12 months. Retrospective check on 2024-01..2026-09 (months already inspected): medicine
routine total mean_6, and per category direct mean_6 vs top-down split (total mean_6 x trailing-12-month share).
Run from the repository root: python outputs/medicine_scope_20261121/run.py
"""
import csv, json
from collections import defaultdict
from pathlib import Path
import numpy as np

HERE = Path(__file__).resolve().parent; O = HERE.parent
def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while f'{y}-{m:02d}' <= b:
        out.append(f'{y}-{m:02d}'); m += 1
        if m == 13: y, m = y + 1, 1
    return out
M = months('2020-01', '2026-09'); IX = {m: i for i, m in enumerate(M)}; N = len(M)
TEST = [IX[m] for m in months('2024-01', '2026-09')]
NOATC = 'Medicine, no ATC group'

cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(O / 'catalog_standardization_20261119/catalog_standardized_v2.csv', encoding='utf-8'))}
excl = defaultdict(float); tot = 0.0
R = defaultdict(lambda: np.zeros(N)); L = defaultdict(lambda: np.zeros(N)); year = defaultdict(lambda: defaultdict(lambda: [0.0, 0.0]))
for c in csv.DictReader(open(O / 'forecast_second_chance_20261118/cells.csv', encoding='utf-8')):
    if c['period'] not in IX: continue
    v = float(c['net_php']); tot += v; k = cat.get(c['normalized_product'].strip().upper())
    if k is None: excl['No catalog row'] += v; continue
    if k.get('reporting_category') != 'medicine': excl[f"Not a medicine: {k.get('reporting_category') or 'unclassified'}"] += v; continue
    if not k.get('generic_inn', '').strip(): excl['Medicine label, generic not identified'] += v; continue
    g = k.get('atc_level1', '').strip() or NOATC; i = IX[c['period']]
    (R if c['large'] == '0' else L)[g][i] += v; year[c['period'][:4]][g][0 if c['large'] == '0' else 1] += v

groups = sorted(set(R) | set(L), key=lambda g: -(R[g].sum() + L[g].sum()))
med_r = sum(R[g] for g in groups); med_l = sum(L[g] for g in groups); med = med_r.sum() + med_l.sum()

# Scope
with open(HERE / 'scope.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['part', 'net_php_2020_2026', 'share_pct'])
    w.writerow(['Medicines (kept)', round(med, 2), round(100 * med / tot, 2)])
    for k, v in sorted(excl.items(), key=lambda kv: -kv[1]): w.writerow([f'Excluded: {k}', round(v, 2), round(100 * v / tot, 2)])

# Category breakdown by year
with open(HERE / 'category_by_year.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['year', 'atc_group', 'routine_php', 'large_order_php', 'total_php', 'share_of_medicines_pct'])
    for y in sorted(year):
        yt = sum(sum(v) for v in year[y].values())
        for g in groups:
            r, l = year[y][g] if g in year[y] else (0.0, 0.0); w.writerow([y, g, round(r, 2), round(l, 2), round(r + l, 2), round(100 * (r + l) / yt, 2)])

# Forecast for 2026-10 and retrospective check
share = lambda g, t: R[g][t - 12:t].sum() / med_r[t - 12:t].sum()
t_next = N; total_fc = med_r[N - 6:].mean()
fc_rows = [[g, round(100 * share(g, t_next), 2), round(total_fc * share(g, t_next), 2)] for g in groups]
with open(HERE / 'forecast_2026_10.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['atc_group', 'share_last_12_months_pct', 'routine_forecast_php']); w.writerows(fc_rows)
    w.writerow(['Medicine routine total (mean_6)', 100.0, round(total_fc, 2)])
def wape(a, f): a, f = np.asarray(a), np.asarray(f); return 100 * np.abs(a - f).sum() / np.abs(a).sum(), 100 * (f - a).sum() / np.abs(a).sum()
tot_m6 = wape(med_r[TEST], [med_r[t - 6:t].mean() for t in TEST])
act = [R[g][t] for g in groups for t in TEST]
direct = wape(act, [R[g][t - 6:t].mean() for g in groups for t in TEST])
topdown = wape(act, [med_r[t - 6:t].mean() * share(g, t) for g in groups for t in TEST])
per = [[g, *wape(R[g][TEST], [R[g][t - 6:t].mean() for t in TEST]), *wape(R[g][TEST], [med_r[t - 6:t].mean() * share(g, t) for t in TEST])] for g in groups if R[g][TEST].sum() > 0]
with open(HERE / 'category_error_2024_2026.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['atc_group', 'direct_mean6_wape_pct', 'direct_bias_pct', 'topdown_wape_pct', 'topdown_bias_pct'])
    w.writerows([[p[0]] + [round(x, 2) for x in p[1:]] for p in per])
res = {'scope': {'total_php': tot, 'medicine_php': med, 'medicine_share_pct': 100 * med / tot, 'excluded_php': dict(excl)},
       'medicine_routine_share_pct': 100 * med_r.sum() / med, 'categories': len(groups),
       'test_2024_01_2026_09': {'medicine_routine_total_mean6': tot_m6, 'categories_direct_mean6': direct, 'categories_topdown': topdown},
       'forecast_2026_10': {'medicine_routine_total_php': total_fc}, 'forecast_approved': False}
(HERE / 'results.json').write_text(json.dumps(res, indent=1), encoding='utf-8')
print(json.dumps(res, indent=1)); print(*fc_rows, sep='\n'); print(*[[p[0]] + [round(x, 1) for x in p[1:]] for p in per], sep='\n')
