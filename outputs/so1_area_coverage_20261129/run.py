"""SO1 delivery-area coverage and representativeness (29 November 2026). Descriptive only.

Input: ../business_line_location_20261120/mix.json (itemized net sales by area label, year and product, with the
decision 021/022 province classification; read from Gold v2 on 20 Nov 2026) and
../catalog_standardization_20261119/catalog_standardized_v2.csv (reporting category per product label).
Groups: KNOWN = area label has a confirmed province (decisions 021/022); UNRESOLVED = business lines, region-only
labels and place-unstated labels. No estimated province is used. Output: results.json.
"""
import csv, json
from collections import defaultdict
from pathlib import Path
H = Path(__file__).parent; O = H.parent
rows = json.load(open(O / 'business_line_location_20261120' / 'mix.json', encoding='utf-8'))
cat = {r['product_label'].strip().upper(): (r.get('reporting_category') or 'unclassified') for r in
       csv.DictReader(open(O / 'catalog_standardization_20261119' / 'catalog_standardized_v2.csv', encoding='utf-8'))}
BUYER = {'GOVERNMENT': 'government', 'HOSPITAL': 'hospital'}
g = lambda r: 'KNOWN' if r['province'] else 'UNRESOLVED'
tot = defaultdict(float); year = defaultdict(lambda: defaultdict(float)); mix = defaultdict(lambda: defaultdict(float))
label = defaultdict(float); buyer = defaultdict(lambda: defaultdict(float)); prov = defaultdict(float)
for r in rows:
    v = float(r['net']); k = g(r); tot[k] += v; year[r['y']][k] += v; label[(k, r['area_label'])] += v
    mix[k][cat.get(r['normalized_product'].strip().upper(), 'unmatched')] += v
    buyer[k][BUYER.get(r['area_label'], 'private/route' if r['province'] else 'business line / unstated')] += v
    if r['province']: prov[r['province']] += v
T = sum(tot.values()); pct = lambda d: {k: round(100 * v / sum(d.values()), 1) for k, v in sorted(d.items(), key=lambda kv: -kv[1])}
cats = sorted(set(mix['KNOWN']) | set(mix['UNRESOLVED']))
mk, mu = pct(mix['KNOWN']), pct(mix['UNRESOLVED'])
res = {
    'total_net_php': round(T, 2),
    'province_known_pct': round(100 * tot['KNOWN'] / T, 1),
    'unresolved_pct': round(100 * tot['UNRESOLVED'] / T, 1),
    'province_known_by_year_pct': {y: round(100 * d['KNOWN'] / sum(d.values()), 1) for y, d in sorted(year.items())},
    'province_share_of_known_pct': pct(prov),
    'unresolved_labels_pct_of_total': {l: round(100 * v / T, 2) for (k, l), v in sorted(label.items(), key=lambda kv: -kv[1]) if k == 'UNRESOLVED'},
    'category_mix_pct': {'KNOWN': mk, 'UNRESOLVED': mu},
    'category_mix_dissimilarity_pct': round(sum(abs(mk.get(c, 0) - mu.get(c, 0)) for c in cats) / 2, 1),
    'buyer_type_pct': {k: pct(d) for k, d in buyer.items()},
    'note': 'Descriptive. Dissimilarity = half the sum of absolute share gaps (0 = same mix, 100 = disjoint). '
            'Mix total differs slightly from the eligible Gold control because mix.json is the 20 Nov extract.',
}
json.dump(res, open(H / 'results.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
print(json.dumps({k: res[k] for k in ('total_net_php', 'province_known_pct', 'unresolved_pct', 'province_known_by_year_pct', 'category_mix_pct', 'category_mix_dissimilarity_pct', 'buyer_type_pct', 'unresolved_labels_pct_of_total')}, indent=1, ensure_ascii=False))
