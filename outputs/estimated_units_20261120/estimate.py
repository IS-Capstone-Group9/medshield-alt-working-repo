"""Estimated physical units per active ingredient (20 November 2026). ESTIMATED FROM PRICE, NOT VERIFIED.
Pieces = recorded quantity x items per billed unit, where the price-based estimate (catalog v2,
../catalog_standardization_20261119/billed_unit_estimates_by_year.csv) gives 'per piece' (x1) or 'per pack of N' (xN)
for that label and year; 'undetermined' label-years are left out and their value share is reported.
Per ingredient (INN) and month. Estimate for October-December 2026: mean_6 of estimated pieces (April-September 2026),
the project's reference rule. Accuracy check on known months: the same rule one month ahead over January-September 2026
(WAPE on pieces) for each of the top 20 ingredients by 2026 value. Not purchase quantities.
"""
import csv, json, statistics
from collections import defaultdict
from pathlib import Path
H = Path(__file__).parent; O = H.parent
unit = {(r['product_label'], r['year']): (r['billed_unit_estimate'], r['items_per_billed_unit'], r['group_inn'])
        for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'billed_unit_estimates_by_year.csv', encoding='utf-8'))}
pcs, val, valall = defaultdict(lambda: defaultdict(float)), defaultdict(float), defaultdict(float)
det_val = und_val = 0.0
for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
    u = unit.get((r['normalized_product'], r['period'][:4]))
    if not u: continue
    net, q = float(r['net_php']), float(r['qty'] or 0)
    if u[0] == 'undetermined' or not u[1]: und_val += net; continue
    det_val += net; pcs[u[2]][r['period']] += q * float(u[1]); val[u[2]] += net if r['period'] >= '2026' else 0
M = [f'2026-{m:02d}' for m in range(1, 10)]
def prev(m, k):
    y, mm = int(m[:4]), int(m[5:]); out = []
    for _ in range(k):
        mm -= 1
        if mm == 0: y, mm = y - 1, 12
        out.append(f'{y}-{mm:02d}')
    return out
rows = []
for inn in sorted(val, key=val.get, reverse=True)[:20]:
    s = pcs[inn]; est = statistics.mean(s.get(m, 0) for m in prev('2026-10', 6))
    act = [s.get(m, 0) for m in M]; fc = [statistics.mean(s.get(p, 0) for p in prev(m, 6)) for m in M]
    w = 100 * sum(abs(f - a) for f, a in zip(fc, act)) / sum(act) if sum(act) else None
    rows.append({'generic_inn': inn, 'net_php_2026_jan_sep': round(val[inn]), 'pieces_2026_jan_sep': round(sum(act)),
                 'estimate_pieces_per_month_oct_dec_2026': round(est), 'one_month_ahead_wape_2026_pct': None if w is None else round(w, 1)})
summary = {'value_with_determined_unit_pct': round(100 * det_val / (det_val + und_val), 1), 'top20': rows,
           'status': 'estimated from price, not verified; not purchase quantities'}
json.dump(summary, open(H / 'estimate.json', 'w', encoding='utf-8'), indent=1)
with open(H / 'estimated_pieces_by_month.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['generic_inn', 'month', 'estimated_pieces'])
    for inn, s in sorted(pcs.items()):
        for m, v in sorted(s.items()): w.writerow([inn, m, round(v, 1)])
print('value with a determined unit:', summary['value_with_determined_unit_pct'], '%')
for r in rows: print(f"{r['generic_inn'][:34]:34s} ₱{r['net_php_2026_jan_sep']/1e6:5.1f}M  pcs {r['pieces_2026_jan_sep']:7d}  est/mo {r['estimate_pieces_per_month_oct_dec_2026']:6d}  WAPE {r['one_month_ahead_wape_2026_pct']}")
