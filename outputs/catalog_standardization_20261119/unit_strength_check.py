"""Strength check and approval of the billing-unit estimate (20 November 2026). Rules fixed before results were viewed.
Run from the repo root after product_unit_breakdown.py.

Idea: if a billing-unit estimate is right, converting every period of a standard product to pieces gives one steady price
per piece across its labels and years; if a 'box of N' were really a price change, its price per piece would sit N times
below the other periods.
Per standard product (product_unit_breakdown.csv), over periods with a determined unit:
  price per piece = net / estimated pieces for each period.
  STRONG (approved) when ALL hold:
    (1) at least 2 periods with a determined unit (consistency is testable);
    (2) max / min price per piece across those periods <= 1.5;
    (3) at least 80% of the product's net value has a determined unit;
    (4) no period's confidence is 'low', unless the label itself states its pack (e.g. 1'S, 10'S, X10, BOX OF 10)
        matching the estimate.
  Otherwise: 'estimated, not strong' (kept as an estimate) or 'not testable' (fewer than 2 determined periods).
Also reported: the same spread computed on the raw price per recorded unit (before conversion), to show what the
conversion achieved, and the share of value approved.
Approval meaning: approved for analysis by Adrian (20 Nov 2026) on this check; NOT confirmed by the client and not for
procurement quantities.
"""
import csv
import json
import re
from collections import defaultdict
from pathlib import Path

H = Path(__file__).resolve().parent
rows = list(csv.DictReader(open(H / 'product_unit_breakdown.csv', encoding='utf-8')))
pack_re = re.compile(r"(?:\b(\d+)\s*'?S\b|\bX\s*(\d+)\b|\bBOX OF\s*(\d+)\b)")
def stated_pack(label):
    m = pack_re.search(label.upper()); return int(next(g for g in m.groups() if g)) if m else None

by = defaultdict(list)
for r in rows: by[r['standard_product_label']].append(r)
out = []
for sp, rs in by.items():
    tot = sum(float(r['net_php']) for r in rs)
    det = [r for r in rs if r['estimated_pieces'] not in ('', '0') and float(r['net_php']) > 0]
    pp = [float(r['net_php']) / float(r['estimated_pieces']) for r in det]
    raw = [float(r['net_php']) / float(r['recorded_quantity']) for r in rs if r['recorded_quantity'] not in ('', '0') and float(r['net_php']) > 0]
    det_share = sum(float(r['net_php']) for r in det) / tot if tot else 0
    spread = max(pp) / min(pp) if len(pp) >= 2 else None
    lowok = all(r['confidence'] != 'low' or stated_pack(r['recorded_label']) == int(r['pieces_per_recorded_unit'] or 0) for r in det)
    if len(det) < 2: status = 'not testable'
    elif spread <= 1.5 and det_share >= 0.80 and lowok: status = 'approved (strong)'
    else: status = 'estimated, not strong'
    out.append({'standard_product_label': sp, 'periods': len(rs), 'determined_periods': len(det), 'net_php': round(tot),
                'determined_value_pct': round(100 * det_share, 1), 'price_per_piece_spread': round(spread, 2) if spread else '',
                'raw_price_spread': round(max(raw) / min(raw), 2) if len(raw) >= 2 else '', 'estimated_pieces': sum(int(r['estimated_pieces']) for r in det),
                'median_price_per_piece_php': round(sorted(pp)[len(pp) // 2], 2) if pp else '', 'unit_status': status})
out.sort(key=lambda r: -r['net_php'])
with open(H / 'unit_strength_check.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(out[0])); w.writeheader(); w.writerows(out)
T = sum(r['net_php'] for r in out)
val = lambda s: round(100 * sum(r['net_php'] for r in out if r['unit_status'] == s) / T, 1)
testable = [r for r in out if r['price_per_piece_spread'] != '' and r['raw_price_spread'] != '']
summary = {'standard_products': len(out), 'by_status': {s: sum(r['unit_status'] == s for r in out) for s in ('approved (strong)', 'estimated, not strong', 'not testable')},
           'value_pct_by_status': {s: val(s) for s in ('approved (strong)', 'estimated, not strong', 'not testable')},
           'median_spread_raw_vs_converted': [sorted(r['raw_price_spread'] for r in testable)[len(testable) // 2], sorted(r['price_per_piece_spread'] for r in testable)[len(testable) // 2]] if testable else None,
           'approval': 'approved for analysis by Adrian 2026-11-20 on this check; not client-confirmed; not procurement quantities'}
json.dump(summary, open(H / 'unit_strength_check_summary.json', 'w', encoding='utf-8'), indent=1)
print(json.dumps(summary, indent=1))
for r in out[:15]: print(f"{r['standard_product_label'][:46]:46s} ₱{r['net_php'] / 1e6:5.1f}M  det {r['determined_value_pct']:5.1f}%  spread raw {r['raw_price_spread']} -> {r['price_per_piece_spread']}  {r['unit_status']}")
