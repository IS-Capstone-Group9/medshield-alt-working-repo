"""Activity vs value: orders, order size and range breadth by year, 23 Nov 2026. Descriptive, offline, read-only.
Every month was inspected before; this registers measures, not a test. Nothing here changes a forecast or decision.

Data: retained itemized sales, contracts excluded, eligible rows only (canonical loader, 638,015,351.53 PHP check),
years 2020..2026 (2026 = January to September). Per calendar year:
  pesos = sum of net sales; receipts = distinct delivery receipt numbers (all receipts, routine and large);
  pesos_per_receipt = net sales on rows with a receipt / receipts; lines_per_receipt = rows with a receipt / receipts;
  large_orders = (month, receipt) documents with net >= 500,000 PHP; large_share = their net / pesos;
  products = distinct recorded product labels; no_receipt_share = net on rows without a receipt / pesos.
Monthly variability (2020-01..2026-09, 81 months): coefficient of variation of monthly pesos, receipts and
pesos_per_receipt.
Registered statements, each reported TRUE/FALSE:
  S1 monthly receipts vary less than monthly pesos (CV receipts < CV pesos).
  S2 pesos_per_receipt in 2026 is at least twice its 2020 value.
  S3 receipts in 2026 (annualized x 12/9) are within +/-25% of the 2020-2023 yearly mean.
  S4 large_orders in 2026 exceed every earlier year.
SELF-CHECK (stop on failure): yearly pesos sum to the 2020-01..2026-09 total, and 81 months are present.
Caveats carried into every output: 2024-2025 company itemization is partial; 2026 is nine months; product labels are
recorded labels (aliases not merged); receipts count documents, not customers.

Run from repo root:  python -X utf8 outputs/activity_value_20261123/run.py
"""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
from datetime import date
import csv, hashlib, importlib.util, io, json, statistics as st, sys

RULES = __doc__.split('Run from')[0]
ROOT = Path.cwd(); OUT = ROOT / 'outputs/activity_value_20261123'
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv'); assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes()); contract = json.loads((pkg / 'publication_contract.json').read_bytes())
m.validate_inputs(master, receipt, contract)
el = [r for r in m.gold_candidates(assessed, receipt, bundle['files'])['itemized'] if r['is_net_sales_technically_eligible']]
assert sum(Decimal(str(r['net_sales'])) for r in el) == Decimal('638015351.53')

Y = defaultdict(lambda: dict(pesos=0.0, rec=set(), rec_net=0.0, rec_lines=0, prods=set(), nodr=0.0))
Mo = defaultdict(lambda: dict(pesos=0.0, rec=set(), rec_net=0.0)); doc = defaultdict(float); window_total = 0.0
for r in el:
    d = r['date_delivered']; d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
    ym = f'{d.year}-{d.month:02d}'
    if not ('2020-01' <= ym <= '2026-09'): continue
    n = float(r['net_sales']); y = Y[d.year]; mo = Mo[ym]; window_total += n
    y['pesos'] += n; y['prods'].add(r['normalized_product']); mo['pesos'] += n
    if r['dr_number']:
        y['rec'].add(r['dr_number']); y['rec_net'] += n; y['rec_lines'] += 1; doc[(ym, r['dr_number'])] += n
        mo['rec'].add(r['dr_number']); mo['rec_net'] += n
    else: y['nodr'] += n
check = len(Mo) == 81 and abs(sum(v['pesos'] for v in Y.values()) - window_total) < 1e-3
res = dict(rules_sha256=hashlib.sha256(RULES.encode('utf-8')).hexdigest(), self_check=dict(passed=check, months=len(Mo)))
if not check: (OUT / 'results.json').write_text(json.dumps(res, indent=1)); sys.exit('SELF-CHECK FAILED')

years = []
for yr in sorted(Y):
    v = Y[yr]; R = len(v['rec']); large = [x for (p, _), x in doc.items() if p.startswith(str(yr)) and x >= 500_000]
    years.append(dict(year=yr, months=12 if yr < 2026 else 9, pesos=round(v['pesos'], 2), receipts=R,
                      pesos_per_receipt=round(v['rec_net'] / R, 2), lines_per_receipt=round(v['rec_lines'] / R, 2),
                      large_orders=len(large), large_share_pct=round(100 * sum(large) / v['pesos'], 1),
                      products=len(v['prods']), no_receipt_share_pct=round(100 * v['nodr'] / v['pesos'], 1)))
ms = sorted(Mo); cv = lambda xs: st.pstdev(xs) / st.mean(xs)
P = [Mo[p]['pesos'] for p in ms]; Rm = [len(Mo[p]['rec']) for p in ms]; V = [Mo[p]['rec_net'] / len(Mo[p]['rec']) for p in ms]
by = {y['year']: y for y in years}
base = st.mean(by[y]['receipts'] for y in (2020, 2021, 2022, 2023)); ann = by[2026]['receipts'] * 12 / 9
res.update(years=years, monthly_cv=dict(pesos=round(cv(P), 3), receipts=round(cv(Rm), 3), pesos_per_receipt=round(cv(V), 3)),
           statements=dict(S1_receipts_steadier=cv(Rm) < cv(P),
                           S2_order_value_doubled=by[2026]['pesos_per_receipt'] >= 2 * by[2020]['pesos_per_receipt'],
                           S3_receipts_flat=abs(ann / base - 1) <= .25,
                           S4_large_orders_record=all(by[2026]['large_orders'] > y['large_orders'] for y in years if y['year'] < 2026)),
           s3_detail=dict(receipts_2026_annualized=round(ann, 1), mean_2020_2023=round(base, 1)))
(OUT / 'results.json').write_text(json.dumps(res, indent=1)); print(json.dumps(res, indent=1))
