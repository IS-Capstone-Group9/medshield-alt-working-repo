"""Pre-fills the verification form (v2 -> v3) with EVIDENCE ONLY, for the client to confirm. Never invents client facts.
Sources: original itemized sales (observed price and cost per recorded quantity, last 12 months 2025-10..2026-09),
sales catalog review 2017-2026 (registry/catalog presentation, scoped billed-unit evidence), public registry searches
(17 Nov 2026) for the three unresolved generic names. Lead time, minimum order, supplier, holding cost and the billed
unit itself are left as 'Client to confirm'. Every pre-filled value is green and marked PROPOSED with its source.
Run from repo root:  python -X utf8 outputs/client_product_verification_20261117/prefill_v3.py
"""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
from datetime import date
import csv, importlib.util, json, statistics
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

ROOT = Path('.'); DIR = ROOT / 'outputs/client_product_verification_20261117'
spec = importlib.util.spec_from_file_location('c', ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
b = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv'); a = m.assess_bundle(b['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'; rc = json.loads((pkg / 'category_acceptance.json').read_bytes())
el = [r for r in m.gold_candidates(a, rc, b['files'])['itemized'] if r['is_net_sales_technically_eligible']]
assert sum(Decimal(str(r['net_sales'])) for r in el) == Decimal('638015351.53')
fam = {r['recorded_label']: r['family_v1'] for r in csv.DictReader((ROOT / 'outputs/product_family_draft_20261111/family_mapping_v1_candidate.csv').open(encoding='utf-8'))}
def d(v): return v if isinstance(v, date) else date.fromisoformat(str(v)[:10])

obs = defaultdict(lambda: {'p': [], 'c': [], 'labels': defaultdict(float)})
for r in el:
    q = float(r['recorded_quantity'] or 0); dt = d(r['date_delivered'])
    if q <= 0 or not (date(2025, 10, 1) <= dt <= date(2026, 9, 30)): continue
    o = obs[fam.get(r['normalized_product'])]
    if r['gross_sales'] is not None and float(r['gross_sales']) > 0: o['p'].append(float(r['gross_sales']) / q)
    if r['is_acquisition_cost_technically_eligible'] and r['acquisition_cost'] is not None and float(r['acquisition_cost']) > 0: o['c'].append(float(r['acquisition_cost']) / q)
    o['labels'][r['normalized_product']] += float(r['net_sales'])

cr = openpyxl.load_workbook(ROOT / 'outputs/sales_catalog_review_20261117/MedShield Sales Catalog Review 2017-2026.xlsx', read_only=True, data_only=True)
prows = list(cr['Products'].iter_rows(values_only=True)); H = {h: i for i, h in enumerate(prows[0])}
review = {r[H['Recorded product label']]: r for r in prows[1:] if r and r[0]}
def ev(label, col):
    r = review.get(label); return None if r is None else r[H[col]]
def presentation(label):
    parts = [ev(label, 'Package or unit wording'), ev(label, 'Contained item or form')]
    cpp = ev(label, 'Containers per pack'); pres = ev(label, 'Presentation and caveats')
    s = ' · '.join(str(p) for p in parts if p)
    if cpp: s += f' · {cpp} per pack'
    if pres: s += (' · ' if s else '') + str(pres).split(' · ')[0]
    return s or None

PROP = PatternFill('solid', fgColor='E2F0D9'); NOTE = Font(name='Arial', size=10, italic=True, color='45647B')
wb = openpyxl.load_workbook(DIR / 'MedShield Product Verification v2.xlsx')
start = wb['Start here']; r0 = start.max_row + 2
for i, t in enumerate(['Pre-filled draft (v3)', 'Green cells were pre-filled by the project team from MedShield sales records, the 2026 price list and public registries. They are PROPOSED and need your confirmation or correction. Cells marked "Client to confirm" can only come from your records.']):
    c = start.cell(row=r0 + i, column=1, value=t); c.font = Font(name='Arial', size=12 if i == 0 else 11, bold=i == 0, color='17324A'); c.alignment = Alignment(wrap_text=True)
    start.row_dimensions[r0 + i].height = 32 if i else 22

ws = wb['Costs and lead times']
ws.cell(row=2, column=1, value='Prices and costs are observed per RECORDED quantity in your sales records (Oct 2025–Sep 2026); what one recorded quantity counts is not yet confirmed.').font = NOTE
filled = 0
for i in range(4, ws.max_row + 1):
    f = ws.cell(row=i, column=1).value
    if not f: continue
    o = obs.get(f); top = max(o['labels'].items(), key=lambda kv: kv[1])[0] if o and o['labels'] else None
    pres = presentation(top) if top else None; scoped = ev(top, 'Scoped billed-unit evidence') if top else None
    ws.cell(row=i, column=2, value=scoped or 'Client to confirm')
    if o and o['c']: ws.cell(row=i, column=4, value=round(statistics.median(o['c']), 2)).fill = PROP; filled += 1
    if o and o['p']: ws.cell(row=i, column=5, value=round(statistics.median(o['p']), 2)).fill = PROP
    for j in (6, 7, 8): ws.cell(row=i, column=j, value='Client to confirm')
    note = ['PROPOSED: median per recorded quantity, Oct 2025–Sep 2026' + (f', {len(o["p"])} lines, main label {top}' if o and o['p'] else ', no sales in the last 12 months')]
    if o and len(o['p']) > 1 and max(o['p']) > 1.5 * min(o['p']): note.append(f'price varied ₱{min(o["p"]):,.0f}–₱{max(o["p"]):,.0f}, so the unit or pack may differ by line')
    if pres: note.append(f'registry/catalog presentation: {pres}')
    ws.cell(row=i, column=9, value='; '.join(note)).alignment = Alignment(wrap_text=True, vertical='top')
    ws.row_dimensions[i].height = 60
ws.column_dimensions['I'].width = 70

ws = wb['Billed units']; Hu = {c.value: c.column for c in ws[1]}; bu = 0
for i in range(2, ws.max_row + 1):
    label = ws.cell(row=i, column=Hu['Recorded product label']).value
    if not label: continue
    scoped = ev(label, 'Scoped billed-unit evidence'); pres = presentation(label)
    if ws.cell(row=i, column=Hu['Billed unit']).value in (None, ''): ws.cell(row=i, column=Hu['Billed unit'], value=scoped or 'Client to confirm')
    cpp = ev(label, 'Containers per pack'); item = ev(label, 'Contained item or form')
    if cpp: ws.cell(row=i, column=Hu['Items per pack'], value=cpp).fill = PROP
    if item: ws.cell(row=i, column=Hu['Item inside the pack'], value=item).fill = PROP; bu += 1
    src = ev(label, 'Generic source and CPR') or ''
    if pres or src:
        ws.cell(row=i, column=Hu['Evidence reference'], value='PROPOSED from catalog review: ' + (pres or '') + (f' | {str(src)[:160]}' if src else '')).alignment = Alignment(wrap_text=True, vertical='top')
        ws.row_dimensions[i].height = 48

ws = wb['Generic names']
GEN = {'CEPROTRON': ('Not found in public PH sources (likely ciprofloxacin; client to confirm)', '500 mg', 'Tablet', None, None,
                     'Searched PH FDA verification and MedPath 17 Nov 2026: no CEPROTRON record'),
       'CEFZIME': ('Not found (likely cefuroxime; client to confirm)', '750 mg', 'Powder for injection (IM/IV)', None, None,
                   'No PH CEFZIME 750 mg IM/IV record; registered 750 mg cefuroxime IM/IV products exist (e.g. Fin-Cfu 750 DRP-13990, Zefuxim DR-XY35661)'),
       'SYVIR': ('Not found (likely aciclovir; client to confirm)', 'as labelled (200 mg / 400 mg)', 'Tablet', None, None,
                 'No PH SYVIR record; closest PH aciclovir 400 mg: Virest DR-XY28738')}
for i in range(2, ws.max_row + 1):
    f = ws.cell(row=i, column=1).value
    if f in GEN:
        for j, v in enumerate(GEN[f], start=3):
            c = ws.cell(row=i, column=j, value=v if v is not None else 'Client to confirm')
            if v is not None: c.fill = PROP
        ws.cell(row=i, column=8).alignment = Alignment(wrap_text=True, vertical='top'); ws.row_dimensions[i].height = 48

out = DIR / 'MedShield Product Verification v3 prefilled.xlsx'; wb.save(out)
print(f'Saved {out}: cost rows with observed cost {filled}/25; billed-unit rows with presentation evidence {bu}')
