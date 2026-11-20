"""Applied decompositions (20 November 2026). Rules fixed before results were viewed. Run from the repo root.
Input: cells.csv (label x year x month x buyer type; pinned Gold v0 + area classification v2), the standard product label
and pieces per recorded unit from ../catalog_standardization_20261119/product_unit_breakdown.csv (decision 023).
Products: standard product label; a label without one is its own product. 2026 = January-September; any pair with 2026
compares January-September of both years.

A. Margin mix vs rate, 2019->2025 and 2025->2026. Product margin uses recorded cost where valid; missing-cost net gets the
   same product's cost ratio from the nearest year with >= PHP 10,000 valid-cost net, else that year's company ratio
   (labelled imputed). With shares s and margins m:  dM = sum (s1 - s0)(m_ref - M0)  [mix]  +  sum_continuing s1 (m1 - m0)
   [rate], m_ref = m0 if sold in the base year else m1. Exact. Top 10 products by each part reported.
B. Price vs volume by buyer type, 2024->2025 and 2025->2026. Pieces: estimated (decision 023) else imputed from the
   product's price per piece in the nearest year with a determined unit; else no unit. Per buyer type and product:
   continuing with pieces both years -> volume = p0 (q1 - q0), price = q1 (p1 - p0); new / lost / no-unit separately.
C. Top 10 products by contribution to volume, new and lost effects (all buyers), same pairs as B.
Descriptive identities under stated unit and cost assumptions; not causal, not forecasts.
ADDED AFTER VIEWING (disclosed, 20 Nov 2026): in B, a continuing product whose price per piece changes by more than 1.5x
between the two years is reported as 'unit_inconsistent' instead of volume and price, because such a jump reflects a
billing-unit error (e.g. eperisone 50 mg: PHP 878 vs PHP 44 per estimated piece), the same 1.5x threshold as the unit
strength check.
"""
import csv
import json
from collections import defaultdict
from pathlib import Path

H = Path(__file__).resolve().parent
O = H.parent
br = list(csv.DictReader(open(O / 'catalog_standardization_20261119' / 'product_unit_breakdown.csv', encoding='utf-8')))
std = {r['recorded_label']: r['standard_product_label'] for r in br}
unit, pp = {}, defaultdict(lambda: defaultdict(list))
for r in br:
    ys = range(int(r['years'][:4]), int(r['years'][-4:]) + 1)
    if r['pieces_per_recorded_unit']:
        for y in ys: unit[(r['recorded_label'], y)] = float(r['pieces_per_recorded_unit'])
    if r['estimated_pieces'] not in ('', '0') and float(r['net_php']) > 0:
        for y in ys: pp[r['standard_product_label']][y].append(float(r['net_php']) / float(r['estimated_pieces']))
pp = {k: {y: sum(v) / len(v) for y, v in d.items()} for k, d in pp.items()}
F = lambda v: float(v or 0)
cells = list(csv.DictReader(open(H / 'cells.csv', encoding='utf-8')))
prod = lambda lab: std.get(lab) or lab
def keep(y, m, pair): return not (2026 in pair and m > 9)

# cost ratios per product-year and company-year
cr, comp = defaultdict(lambda: defaultdict(lambda: [0.0, 0.0])), defaultdict(lambda: [0.0, 0.0])
for c in cells:
    y = int(c['year']); cr[prod(c['label'])][y][0] += F(c['net_with_cost']); cr[prod(c['label'])][y][1] += F(c['cost'])
    comp[y][0] += F(c['net_with_cost']); comp[y][1] += F(c['cost'])
def ratio(p, y):
    ys = [yy for yy, (n, c) in cr[p].items() if n >= 10000 and 0 <= c / n <= 1.5]
    if ys: yy = min(ys, key=lambda v: (abs(v - y), v)); return cr[p][yy][1] / cr[p][yy][0]
    return comp[y][1] / comp[y][0]

def margin_mix_rate(y0, y1):
    pair = (y0, y1); acc = {y: defaultdict(lambda: [0.0, 0.0]) for y in pair}
    for c in cells:
        y, m = int(c['year']), int(c['month'])
        if y not in pair or not keep(y, m, pair): continue
        p = prod(c['label']); net, nc, cost = F(c['net']), F(c['net_with_cost']), F(c['cost'])
        if net <= 0: continue
        acc[y][p][0] += net; acc[y][p][1] += cost + max(net - nc, 0) * ratio(p, y)
    T = {y: sum(v[0] for v in acc[y].values()) for y in pair}
    s = {y: {p: v[0] / T[y] for p, v in acc[y].items()} for y in pair}; mg = {y: {p: 1 - v[1] / v[0] for p, v in acc[y].items()} for y in pair}
    M = {y: sum(s[y][p] * mg[y][p] for p in s[y]) for y in pair}
    mix, rate = {}, {}
    for p in set(s[y0]) | set(s[y1]):
        mref = mg[y0].get(p, mg[y1].get(p)); mix[p] = (s[y1].get(p, 0) - s[y0].get(p, 0)) * (mref - M[y0])
        if p in s[y0] and p in s[y1]: rate[p] = s[y1][p] * (mg[y1][p] - mg[y0][p])
    top = lambda d: [(k, round(100 * v, 2)) for k, v in sorted(d.items(), key=lambda kv: kv[1])[:10]]
    return {'pair': f'{y0}->{y1}', 'margin_from_pct': round(100 * M[y0], 1), 'margin_to_pct': round(100 * M[y1], 1),
            'mix_pts': round(100 * sum(mix.values()), 1), 'rate_pts': round(100 * sum(rate.values()), 1),
            'check_pts': round(100 * (M[y1] - M[y0] - sum(mix.values()) - sum(rate.values())), 6),
            'top_negative_mix': top(mix), 'top_negative_rate': top(rate)}

def pieces(lab, y, net, qty):
    p = prod(lab)
    if (lab, y) in unit and qty > 0: return qty * unit[(lab, y)]
    if p in pp: near = min(pp[p], key=lambda v: (abs(v - y), v)); return net / pp[p][near]
    return None

def price_volume(y0, y1):
    pair = (y0, y1); acc = defaultdict(lambda: [0.0, 0.0])
    for c in cells:
        y, m = int(c['year']), int(c['month'])
        if y not in pair or not keep(y, m, pair) or F(c['net']) <= 0: continue
        pc = pieces(c['label'], y, F(c['net']), F(c['qty']))
        key = (c['buyer'], prod(c['label']) if pc is not None else '__nounit__', y); acc[key][0] += F(c['net']); acc[key][1] += pc or 0
    out, contrib = defaultdict(lambda: defaultdict(float)), {k: defaultdict(float) for k in ('volume', 'new', 'lost')}
    for b, p in {(k[0], k[1]) for k in acc}:
        a, z = acc.get((b, p, y0)), acc.get((b, p, y1))
        if p == '__nounit__': out[b]['no_unit'] += (z[0] if z else 0) - (a[0] if a else 0); continue
        if a and z:
            p0, p1 = a[0] / a[1], z[0] / z[1]
            if max(p0, p1) / min(p0, p1) > 1.5: out[b]['unit_inconsistent'] += z[0] - a[0]; continue
            v = p0 * (z[1] - a[1]); out[b]['volume'] += v; out[b]['price'] += z[1] * (p1 - p0); contrib['volume'][p] += v
        elif z: out[b]['new'] += z[0]; contrib['new'][p] += z[0]
        else: out[b]['lost'] -= a[0]; contrib['lost'][p] -= a[0]
    tops = {k: [(p, round(v / 1e6, 2)) for p, v in sorted(d.items(), key=lambda kv: -abs(kv[1]))[:10]] for k, d in contrib.items()}
    return {'pair': f'{y0}->{y1}', 'by_buyer_php_m': {b: {k: round(v / 1e6, 2) for k, v in d.items()} for b, d in out.items()}, 'top_products_php_m': tops}

res = {'margin_mix_rate': [margin_mix_rate(2019, 2025), margin_mix_rate(2025, 2026)], 'price_volume': [price_volume(2024, 2025), price_volume(2025, 2026)],
       'status': 'descriptive identities under estimated units (decision 023) and imputed costs; not causal'}
json.dump(res, open(H / 'results.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
for m in res['margin_mix_rate']:
    print(f"\nMARGIN {m['pair']}: {m['margin_from_pct']}% -> {m['margin_to_pct']}%  mix {m['mix_pts']} pts  rate {m['rate_pts']} pts  (check {m['check_pts']})")
    print('  mix drags :', '; '.join(f'{p[:38]} {v}' for p, v in m['top_negative_mix'][:6]))
    print('  rate drags:', '; '.join(f'{p[:38]} {v}' for p, v in m['top_negative_rate'][:6]))
for r in res['price_volume']:
    print(f"\nPRICE/VOLUME {r['pair']} (₱M)")
    for b, d in sorted(r['by_buyer_php_m'].items(), key=lambda kv: -sum(abs(x) for x in kv[1].values())): print(f"  {b:24s}", {k: d.get(k, 0) for k in ('volume', 'price', 'new', 'lost', 'unit_inconsistent', 'no_unit')})
    for k, t in r['top_products_php_m'].items(): print(f"  top {k:6s}:", '; '.join(f'{p[:30]} {v}' for p, v in t[:5]))
