"""Exploratory checks: more clients vs same clients buying more (2023-2026). Counts only, no identities.
Reproduce: python -X utf8 outputs/client_inference_20261124/driver_checks.py
"""
import csv, re, json
from collections import defaultdict
from pathlib import Path

D = Path(__file__).parent
rows = list(csv.DictReader(open(D / 'all_baskets.csv', encoding='utf-8')))
def parse(s):
    m = re.match(r'^(?:DR-?)?([A-Z]*)[- ]?0*(\d+)(?:-(\d+))?$', s.strip().upper())
    return (m.group(1) or '', int(m.group(2))) if m else (None, None)
out = {}

# 1. DR serial advance per year (MS and RT series, all buyer types): numbers spanned vs receipts recorded
dr = {}
for r in rows: dr.setdefault(r['dr'], (r['y'], r['b'], r['d']))
ser = defaultdict(list)
for s, (y, b, d) in dr.items():
    p, n = parse(s)
    if p in ('MS', 'RT'): ser[(p, y)].append(n)
out['serial'] = {}
for (p, y), v in sorted(ser.items()):
    if y < '2022': continue
    v = sorted(v); lo, hi = v[int(0.02 * len(v))], v[int(0.98 * len(v)) - 1]  # trim stray out-of-order numbers
    out['serial'][f'{p} {y}'] = {'recorded_receipts': len(v), 'numbers_spanned_p2_p98': hi - lo + 1, 'recorded_share_pct': round(100 * len(v) / max(hi - lo + 1, 1), 1)}

# 2. separate delivery blocks per date (gaps in consecutive DR numbers within a buyer type and date)
blocks = defaultdict(lambda: defaultdict(int)); events = defaultdict(lambda: defaultdict(int))
grp = defaultdict(list)
for s, (y, b, d) in dr.items():
    p, n = parse(s)
    if n is not None: grp[(y, b, d, p)].append(n)
for (y, b, d, p), v in grp.items():
    v = sorted(set(v)); blocks[b][y] += 1 + sum(1 for a, c in zip(v, v[1:]) if c - a > 1); events[b][y] += 1
out['delivery_blocks'] = {b: {y: {'date_events': events[b][y], 'blocks': blocks[b][y]} for y in sorted(blocks[b]) if y >= '2022'} for b in ('government', 'hospital', 'private_accounts')}

# 3. product novelty and 4. breadth, by buyer type
seen = defaultdict(set); first = {}
for r in sorted(rows, key=lambda r: r['d']):
    k = (r['b'], r['product'])
    first.setdefault(k, r['y'])
nov = defaultdict(lambda: defaultdict(lambda: [0.0, 0.0])); breadth = defaultdict(lambda: defaultdict(set))
for r in rows:
    t = nov[r['b']][r['y']]; t[1] += float(r['net'])
    if first[(r['b'], r['product'])] == r['y']: t[0] += float(r['net'])
    breadth[r['b']][r['y']].add(r['product'])
out['new_products'] = {b: {y: {'net_m': round(nov[b][y][1] / 1e6, 2), 'share_in_products_new_to_buyer_type_pct': round(100 * nov[b][y][0] / nov[b][y][1], 1) if nov[b][y][1] else None,
                              'distinct_products': len(breadth[b][y])} for y in sorted(nov[b]) if y >= '2022'} for b in ('government', 'hospital', 'private_accounts')}
(D / 'driver_checks.json').write_text(json.dumps(out, indent=2) + '\n')
print(json.dumps(out, indent=1))
