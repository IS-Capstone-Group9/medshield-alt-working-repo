"""SENSITIVITY (added after the primary run): identical to units_and_price_volume.py but with NO imputation (estimated pieces only), to check whether imputation forces the price effect toward zero.
Backward unit imputation and price-vs-volume breakdown (20 November 2026). Rules fixed before results were viewed.
Run from the repo root.  Inputs: ../catalog_standardization_20261119/product_unit_breakdown.csv (estimated pieces per
label and period, decision 023) and ../forecast_second_chance_20261118/cells.csv (pinned Gold v0, net and quantity).

A. Unit imputation (labelled 'imputed', never mixed silently with recorded or estimated pieces):
   For each standard product, price per piece is known in periods with a determined unit (net / estimated pieces).
   An undetermined label-year gets  pieces = net / price per piece of the same standard product in the nearest year with a
   determined unit (ties: the earlier year). Products with no determined period stay without pieces.
   Coverage reported as share of net value with estimated, imputed or no pieces.
B. Price-vs-volume breakdown per year pair (Y-1 -> Y), 2018->2019 ... 2025->2026, using pieces (estimated + imputed):
   continuing standard products (pieces in both years):  volume effect = sum p0 x (q1 - q0);  price effect = sum q1 x (p1 - p0)
   (exact: the two add to the continuing products' net change); new products (pieces in Y only) and lost products
   (Y-1 only) reported separately; products without pieces reported as 'no unit'. 2026 is January-September, so
   2025->2026 compares January-September of both years only. Description, not a forecast input.
   ADDED AFTER VIEWING (disclosed): a continuing product whose price per piece changes by more than 1.5x between the two
   years is reported as 'unit inconsistent' instead of volume and price (billing-unit error, e.g. eperisone 50 mg).
"""
import csv
import json
from collections import defaultdict
from pathlib import Path

H = Path(__file__).resolve().parent
O = H.parent
br = list(csv.DictReader(open(O / 'catalog_standardization_20261119' / 'product_unit_breakdown.csv', encoding='utf-8')))
std_of = {}
for r in br: std_of[r['recorded_label']] = r['standard_product_label']
ppp = defaultdict(dict)  # standard product -> year -> price per piece (from determined periods)
for r in br:
    if r['estimated_pieces'] not in ('', '0') and float(r['net_php']) > 0:
        y0, y1 = int(r['years'][:4]), int(r['years'][-4:])
        for y in range(y0, y1 + 1): ppp[r['standard_product_label']].setdefault(y, []).append(float(r['net_php']) / float(r['estimated_pieces']))
ppp = {k: {y: sum(v) / len(v) for y, v in d.items()} for k, d in ppp.items()}
unit = {}  # (label, year) -> pieces per recorded unit, from the breakdown periods
for r in br:
    if r['pieces_per_recorded_unit']:
        for y in range(int(r['years'][:4]), int(r['years'][-4:]) + 1): unit[(r['recorded_label'], y)] = float(r['pieces_per_recorded_unit'])

cells = defaultdict(lambda: [0.0, 0.0])
for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
    m = int(r['period'][5:]); y = int(r['period'][:4])
    if y == 2026 or True: cells[(r['normalized_product'], r['period'])][0] += float(r['net_php']); cells[(r['normalized_product'], r['period'])][1] += float(r['qty'] or 0)
agg = defaultdict(lambda: {'net': 0.0, 'pcs': 0.0})  # (std, year, jan_sep_only) -> totals
cov = defaultdict(float); rows = []
for (lab, per), (n, q) in cells.items():
    y, m = int(per[:4]), int(per[5:]); sp = std_of.get(lab)
    if n <= 0: continue
    if sp and (lab, y) in unit and q > 0: pcs, src = q * unit[(lab, y)], 'estimated'
    elif False:
        near = min(ppp[sp], key=lambda yy: (abs(yy - y), yy)); pcs, src = n / ppp[sp][near], 'imputed'
    else: pcs, src = None, 'no unit'
    cov[src] += n
    for js in (False, True):
        if js and m > 9: continue
        if pcs is not None: a = agg[(sp, y, js)]; a['net'] += n; a['pcs'] += pcs
        else: agg[('__nounit__', y, js)]['net'] += n
tot = sum(cov.values())
pvm = []
for y in range(2019, 2027):
    js = y == 2026; prev = {k[0]: v for k, v in agg.items() if k[1] == y - 1 and k[2] == js and k[0] != '__nounit__'}
    cur = {k[0]: v for k, v in agg.items() if k[1] == y and k[2] == js and k[0] != '__nounit__'}
    vol = price = new = lost = incons = 0.0
    for sp in set(prev) | set(cur):
        a, b = prev.get(sp), cur.get(sp)
        if a and b and a['pcs'] > 0 and b['pcs'] > 0:
            p0, p1 = a['net'] / a['pcs'], b['net'] / b['pcs']
            if max(p0, p1) / min(p0, p1) > 1.5: incons += b['net'] - a['net']; continue
            vol += p0 * (b['pcs'] - a['pcs']); price += b['pcs'] * (p1 - p0)
        elif b: new += b['net']
        else: lost -= a['net']
    nu0 = agg.get(('__nounit__', y - 1, js), {'net': 0})['net']; nu1 = agg.get(('__nounit__', y, js), {'net': 0})['net']
    pvm.append({'years': f'{y - 1}->{y}' + (' (Jan-Sep)' if js else ''), 'volume_effect_php': round(vol), 'price_effect_php': round(price),
                'new_products_php': round(new), 'lost_products_php': round(lost), 'unit_inconsistent_php': round(incons), 'no_unit_change_php': round(nu1 - nu0),
                'total_change_php': round(vol + price + new + lost + incons + nu1 - nu0)})
summary = {'value_share_pct': {k: round(100 * v / tot, 1) for k, v in cov.items()}, 'price_volume': pvm,
           'status': 'pieces estimated (decision 023) or imputed from the same product\'s price per piece; description only'}
json.dump(summary, open(H / 'units_and_price_volume_sensitivity_estimated_only.json', 'w', encoding='utf-8'), indent=1)
print(json.dumps(summary['value_share_pct']))
for r in pvm: print(f"{r['years']:20s} vol {r['volume_effect_php'] / 1e6:7.1f}M  price {r['price_effect_php'] / 1e6:6.1f}M  new {r['new_products_php'] / 1e6:6.1f}M  lost {r['lost_products_php'] / 1e6:6.1f}M  unit-incons {r['unit_inconsistent_php'] / 1e6:5.1f}M  no-unit {r['no_unit_change_php'] / 1e6:6.1f}M  total {r['total_change_php'] / 1e6:6.1f}M")
