"""Backward cost imputation for gross margin (20 November 2026). Rules fixed before results were viewed.
Run from the repo root after extract_costs.ts.  Input: costs_by_label_year.csv (per label and year: eligible net, net and
cost on rows whose cost passes quality checks).

Missing-cost net = eligible net - net with valid cost (per label and year, floored at 0).
Its cost is imputed with a cost-to-net ratio taken from the first available of:
  1. the same standard product (catalog v2 label) in the nearest year with valid cost (ties: earlier year), needing at
     least PHP 10,000 of valid-cost net in that year;
  2. the same generic (INN), nearest year, same threshold;
  3. the same reporting category in the same year;
  4. otherwise left missing.
Ratios outside 0-1.5 are not used (skip to the next level). Reported per year: recorded margin (valid-cost rows only, as
today), share of net with imputed cost and by which level, and margin with imputed costs included. Imputed costs are
labelled and kept separate from recorded costs; this is description, not a confirmed margin.
"""
import csv
import json
from collections import defaultdict
from pathlib import Path

H = Path(__file__).resolve().parent
O = H.parent
cat = {r['product_label']: r for r in csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
rows = list(csv.DictReader(open(H / 'costs_by_label_year.csv', encoding='utf-8')))
F = lambda v: float(v or 0)
pools = {k: defaultdict(lambda: defaultdict(lambda: [0.0, 0.0])) for k in ('sp', 'inn', 'cat')}
for r in rows:
    y, nc, c = int(r['year']), F(r['net_with_cost']), F(r['cost']); g = cat.get(r['label'], {})
    for k, key in (('sp', g.get('standard_product_label')), ('inn', g.get('generic_inn')), ('cat', r['category'])):
        if key: pools[k][key][y][0] += nc; pools[k][key][y][1] += c
def ratio(level, key, y):
    d = pools[level].get(key)
    if not key or not d: return None
    years = [yy for yy, (n, c) in d.items() if n >= 10000 and 0 <= c / n <= 1.5] if level != 'cat' else [y] if y in d and d[y][0] > 0 and 0 <= d[y][1] / d[y][0] <= 1.5 else []
    if not years: return None
    yy = min(years, key=lambda v: (abs(v - y), v)); return d[yy][1] / d[yy][0]
out = defaultdict(lambda: {'net': 0.0, 'net_rec': 0.0, 'cost_rec': 0.0, 'miss': 0.0, 'imp_cost': 0.0, 'by': defaultdict(float)})
for r in rows:
    y = int(r['year']); g = cat.get(r['label'], {}); o = out[y]
    net, nc, c = F(r['net']), F(r['net_with_cost']), F(r['cost'])
    o['net'] += net; o['net_rec'] += nc; o['cost_rec'] += c
    miss = max(net - nc, 0.0)
    if miss <= 0: continue
    o['miss'] += miss
    for level, key in (('sp', g.get('standard_product_label')), ('inn', g.get('generic_inn')), ('cat', r['category'])):
        rt = ratio(level, key, y)
        if rt is not None: o['imp_cost'] += miss * rt; o['by'][level] += miss; break
    else: o['by']['left_missing'] += miss
res = []
for y in sorted(out):
    o = out[y]; filled = o['miss'] - o['by']['left_missing']
    res.append({'year': y, 'net_php': round(o['net']), 'recorded_margin_pct': round(100 * (1 - o['cost_rec'] / o['net_rec']), 1) if o['net_rec'] else None,
                'missing_cost_share_pct': round(100 * o['miss'] / o['net'], 1) if o['net'] else 0,
                'imputed_share_pct': round(100 * filled / o['net'], 1) if o['net'] else 0,
                'imputed_by_level_pct': {k: round(100 * v / o['miss'], 1) for k, v in o['by'].items()} if o['miss'] else {},
                'margin_with_imputed_pct': round(100 * (1 - (o['cost_rec'] + o['imp_cost']) / (o['net_rec'] + filled)), 1) if o['net_rec'] + filled else None})
json.dump({'years': res, 'status': 'imputed costs labelled separately; description only, not a confirmed margin'}, open(H / 'cost_imputation.json', 'w', encoding='utf-8'), indent=1)
for r in res: print(f"{r['year']}  net ₱{r['net_php'] / 1e6:6.1f}M  missing cost {r['missing_cost_share_pct']:5.1f}%  imputed {r['imputed_share_pct']:5.1f}%  margin recorded {r['recorded_margin_pct']}% -> with imputed {r['margin_with_imputed_pct']}%  {r['imputed_by_level_pct']}")
