"""Billed-unit estimate v2 (20 November 2026). ESTIMATED FROM PRICE, NOT VERIFIED.
Run from the repo root:  python outputs/catalog_standardization_20261119/billed_unit_v2.py

Why v2: v1 grouped labels by generic + strength written in the label, so a bare brand label (e.g. SPEEDA) and its
strength-bearing sibling (SPEEDA 2.5IU/0.5ML) fell in different groups, and v1 only knew packs of 10-100. SPEEDA at about
PHP 7,000 per unit was therefore called 'per piece' although single vials sold for about PHP 1,500.
Changes: (1) a label with no strength takes the strength of its brand family (generic_evidence_labels.csv family) when
all strength-bearing labels of that family and generic share one strength; (2) pack sizes 5, 10, 20, 25, 30, 50, 100;
the closest size by relative deviation is chosen; tolerance 15% for packs >= 10 and 20% below 10; (3) everything else as
v1: per (generic, strength) group, reference single-item price = median of label-years within 1.5x of the group's 20th
percentile unit price; ratio 0.8-1.25 = per piece; confidence high if the group's reference cluster has >= 3 label-years
and deviation <= 10%, medium if deviation <= 20%, else low. Generic names: verified catalog (catalog_standardized_v2.csv).
(4) Checked against the one confirmed case (BUPIRIGHT, one ampoule per box): a pack of 2 was dropped because ordinary
price changes of about 2x across years mimic it (it mislabelled 'BUPIRIGHT 1'S VIALS' as a pack of 2); a label stating
1'S is one piece; a pack of 5 is 'low' confidence unless within 5% (then 'medium').
"""
import csv
import json
import statistics
from collections import defaultdict
from pathlib import Path

H = Path(__file__).resolve().parent
O = H.parent
cat = {r['product_label']: r for r in csv.DictReader(open(H / 'catalog_standardized_v2.csv', encoding='utf-8'))}
fam = {r['normalized_product']: r['family_candidate'] for r in csv.DictReader(open(O / 'sales_catalog_review_20261117' / 'generic_evidence_labels.csv', encoding='utf-8'))}
fam_str = defaultdict(set)
for lab, r in cat.items():
    if r['generic_inn'] and r['strength_from_label'] and fam.get(lab):
        fam_str[(fam[lab], r['generic_inn'])].add(r['strength_from_label'])
def strength(lab):
    r = cat[lab]
    if r['strength_from_label']: return r['strength_from_label'], 'label'
    s = fam_str.get((fam.get(lab), r['generic_inn']), set())
    return (next(iter(s)), 'family') if len(s) == 1 else ('', 'none')

net, qty = defaultdict(float), defaultdict(float)
for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
    k = (r['normalized_product'], r['period'][:4]); net[k] += float(r['net_php']); qty[k] += float(r['qty'] or 0)
groups = defaultdict(list)
for (lab, y), n in net.items():
    if n > 0 and qty[(lab, y)] > 0 and cat.get(lab, {}).get('generic_inn'):
        s, src = strength(lab); groups[(cat[lab]['generic_inn'], s)].append((lab, y, n / qty[(lab, y)], src))
PACKS = (5, 10, 20, 25, 30, 50, 100)
rows = []
for (inn, s), items in groups.items():
    prices = sorted(p for _, _, p, _ in items); p20 = prices[max(0, int(0.2 * (len(prices) - 1)))]
    base = [p for p in prices if p <= 1.5 * p20]; ref = statistics.median(base)
    for lab, y, p, src in items:
        ratio = p / ref; cls, val, dev = 'undetermined', None, 1.0
        if "1'S" in lab.upper(): cls, val, dev = 'per piece (label states 1)', 1, 0.0
        elif 0.8 <= ratio <= 1.25: cls, val, dev = 'per piece', 1, abs(ratio - 1)
        else:
            n = min(PACKS, key=lambda k: abs(ratio / k - 1)); d = abs(ratio / n - 1)
            if d <= (0.15 if n >= 10 else 0.20): cls, val, dev = f'per pack of {n}', n, d
        conf = 'high' if val and len(base) >= 3 and dev <= 0.10 else 'medium' if val and dev <= 0.20 else 'low'
        if val == 5: conf = 'medium' if dev <= 0.05 else 'low'
        rows.append({'product_label': lab, 'year': y, 'unit_price_php': round(p, 2), 'group_inn': inn, 'group_strength': s, 'strength_source': src,
                     'reference_piece_price_php': round(ref, 2), 'ratio': round(ratio, 3), 'billed_unit_estimate': cls, 'items_per_billed_unit': val or '', 'confidence': conf})
with open(H / 'billed_unit_estimates_by_year_v2.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)

# Brand families whose labels are billed differently (piece vs pack) — the SPEEDA pattern — ranked by value.
byfam = defaultdict(lambda: {'labels': set(), 'classes': set(), 'net': 0.0})
for r in rows:
    f = fam.get(r['product_label']) or r['product_label']; b = byfam[(f, r['group_inn'])]
    b['labels'].add(r['product_label']); b['net'] += net[(r['product_label'], r['year'])]
    if r['billed_unit_estimate'] != 'undetermined': b['classes'].add(r['billed_unit_estimate'])
mixed = sorted(((k, v) for k, v in byfam.items() if len(v['classes']) > 1), key=lambda kv: -kv[1]['net'])
spe = [r for r in rows if r['product_label'].startswith('SPEEDA')]
det = sum(net[(r['product_label'], r['year'])] for r in rows if r['items_per_billed_unit']); alln = sum(net[(r['product_label'], r['year'])] for r in rows)
summary = {'label_years': len(rows), 'value_with_determined_unit_pct': round(100 * det / alln, 1),
           'classes': {c: sum(r['billed_unit_estimate'] == c for r in rows) for c in sorted({r['billed_unit_estimate'] for r in rows})},
           'strength_filled_from_family_label_years': sum(r['strength_source'] == 'family' for r in rows),
           'families_billed_both_ways': len(mixed),
           'top_families_billed_both_ways': [{'family': k[0], 'generic': k[1], 'labels': sorted(v['labels']), 'classes': sorted(v['classes']), 'net_php': round(v['net'])} for k, v in mixed[:25]],
           'speeda_check': [{k: r[k] for k in ('product_label', 'year', 'unit_price_php', 'ratio', 'billed_unit_estimate', 'confidence')} for r in sorted(spe, key=lambda r: (r['year'], r['product_label']))],
           'status': 'estimated from price, not verified'}
json.dump(summary, open(H / 'billed_unit_v2_summary.json', 'w', encoding='utf-8'), indent=1)
print(json.dumps({k: v for k, v in summary.items() if k not in ('top_families_billed_both_ways',)}, indent=1, ensure_ascii=False))
for m in summary['top_families_billed_both_ways'][:12]: print(f"  {m['family'][:28]:28s} {m['generic'][:22]:22s} ₱{m['net_php'] / 1e6:5.1f}M  {m['classes']}  labels {len(m['labels'])}")
