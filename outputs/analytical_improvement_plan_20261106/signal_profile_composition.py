"""Composition of large delivery documents. Read-only, no model, aggregates only.

Answers three questions for the plan: which channels and categories make up
documents of PHP 500,000 or more, whether they carry a different gross margin,
and what changed in 2025-2026. A DR is a delivery document, not a verified order
or customer. Gross margin uses the paired margin-eligible population only.

Run from the repository root:
    python -X utf8 outputs/analytical_improvement_plan_20261106/signal_profile_composition.py
"""
from pathlib import Path
from collections import defaultdict, Counter
from datetime import date
import csv, importlib.util, io, json

ROOT = Path.cwd()
OUT = ROOT / 'outputs/analytical_improvement_plan_20261106'
SOURCE = ROOT / 'databricks_updated_2/medshield_project_csv'
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
bundle = m.original_bundle(SOURCE)
assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes())
items = m.gold_candidates(assessed, receipt, bundle['files'])['itemized']
rows = []
for r in items:
    if not r['is_net_sales_technically_eligible']:
        continue
    d = r['date_delivered']
    d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
    if not ((d.year, d.month) >= (2020, 1) and (d.year, d.month) <= (2026, 9)):
        continue
    rows.append(dict(ym=f'{d.year}-{d.month:02d}', y=d.year, dr=r['dr_number'], area=(r['area'] or '').strip().upper(),
                     cat=r['product_category'] or 'UNKNOWN', net=float(r['net_sales']),
                     margin=float(r['gross_margin_amount']) if r['is_gross_margin_technically_eligible'] else None))
doc_total = defaultdict(float)
for r in rows:
    doc_total[(r['ym'], r['dr'])] += r['net']
for r in rows:
    r['band'] = 'large_500k_plus' if doc_total[(r['ym'], r['dr'])] >= 500_000 else 'base'

agg = lambda key, flt=lambda r: True: Counter()
chan, cat = Counter(), Counter()
chan_y, tot_y = defaultdict(Counter), Counter()
for r in rows:
    tot_y[r['y']] += r['net']
    if r['band'] == 'large_500k_plus':
        chan[r['area']] += r['net']
        cat[r['cat']] += r['net']
        chan_y[r['y']][r['area']] += r['net']
lt = sum(chan.values())
out = {
    'evidence_class': 'retrospective profile; no model fitted; DR is not a verified order key',
    'large_by_channel_share': {k: v / lt for k, v in chan.most_common(6)},
    'large_by_category_share': {k: v / lt for k, v in cat.most_common(6)},
    'large_share_of_year_net': {str(y): sum(chan_y[y].values()) / tot_y[y] for y in sorted(tot_y)},
    'year_net_php': {str(y): round(tot_y[y], 2) for y in sorted(tot_y)},
    'large_by_channel_by_year': {str(y): {k: round(v, 2) for k, v in chan_y[y].most_common(3)} for y in sorted(chan_y)},
}
margin = {}
for band in ('base', 'large_500k_plus'):
    part = [r for r in rows if r['band'] == band and r['margin'] is not None]
    den = sum(r['net'] for r in part)
    margin[band] = dict(margin_rate=sum(r['margin'] for r in part) / den, eligible_net_php=round(den, 2),
                        share_of_band_net_eligible=den / sum(r['net'] for r in rows if r['band'] == band))
out['gross_margin_paired'] = margin
(OUT / 'signal_profile_composition.json').write_text(json.dumps(out, indent=1), encoding='utf-8')
print(json.dumps(out, indent=1))
