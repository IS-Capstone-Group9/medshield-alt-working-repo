"""Margin and shrinkage drivers for five families, 2 Dec 2026. Offline, read-only, descriptive. Rules fixed before the run.

Client answers (2 Dec 2026): Total TP is the full landed purchase cost after discounts (YES). The client does not know why
SPEEDA and ZINACARE margins fell or why SPEEDA, EVAPROST, EUROXONE and LACTAMOX shrank. This study looks for the most
likely explanation in the sales records. It is evidence for a hypothesis, not proof of cause.

Data: canonical loader (638,015,351.53 PHP check), contracts excluded, eligible rows; family mapping v1.1 candidate;
generic mapping v1 (outputs/generic_mapping_20261118). Years 2017..2026 (2026 = Jan-Sep).
Families: SPEEDA, ZINACARE (margin fell); SPEEDA, EVAPROST, EUROXONE, LACTAMOX (shrank).

Q1 Price or cost? For the dominant label of each family (most margin-eligible lines; avoids strength mix), per year on
   margin-eligible rows with recorded_quantity > 0: price/unit = net/qty, cost/unit = (net - gross margin)/qty,
   discount % = discount/gross sales, margin %. Margin change first->last year with sales split into a PRICE effect and
   a COST effect by symmetric (Shapley) attribution of m = 1 - c/p. Medians of line unit price/cost are reported as a
   check against quantity-unit noise.
Q2 Who stopped buying? Per family and year: net, lines, receipts, large-order share (receipt-month docs >= PHP 500k),
   buyer-label shares (area field), last sale month.
Q3 Substitution? Per generic (same active ingredient), yearly net of the family vs all OTHER brands MedShield sells.
   If other brands grow while the family shrinks, the buyer likely switched brand (tender/price), not stopped needing it.
Q4 Context: each family's share of all margin-eligible sales by year (shows how much the margin effect depends on it).
Run from repo root:  python -X utf8 outputs/margin_drivers_20261202/run.py
"""
from pathlib import Path
from collections import defaultdict, Counter
from decimal import Decimal
from datetime import date
import csv, hashlib, importlib.util, io, json, statistics as st

ROOT = Path.cwd(); OUT = ROOT / 'outputs/margin_drivers_20261202'
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
bundle = m.original_bundle(ROOT / 'databricks_updated_2/medshield_project_csv'); assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
master = list(csv.DictReader(io.StringIO((pkg / 'accepted_product_master.csv').read_text(encoding='utf-8-sig'))))
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes()); contract = json.loads((pkg / 'publication_contract.json').read_bytes())
m.validate_inputs(master, receipt, contract)
el = [r for r in m.gold_candidates(assessed, receipt, bundle['files'])['itemized'] if r['is_net_sales_technically_eligible']]
assert sum(Decimal(str(r['net_sales'])) for r in el) == Decimal('638015351.53')
family = {r['recorded_label']: r['family_v1'] for r in csv.DictReader((ROOT / 'outputs/product_family_draft_20261111/family_mapping_v1_1_candidate.csv').open(encoding='utf-8'))}
generic = {}
for r in csv.DictReader((ROOT / 'outputs/generic_mapping_20261118/generic_mapping_v1.csv').open(encoding='utf-8')):
    if r['generic_key']: generic.setdefault(r['product_label'], r['generic_key'])

FAMS = ('SPEEDA', 'ZINACARE', 'EVAPROST', 'EUROXONE', 'LACTAMOX')
f2g = {'SPEEDA': 'purified rabies vaccine', 'ZINACARE': 'cefuroxime', 'EVAPROST': 'carboprost', 'EUROXONE': 'ceftriaxone', 'LACTAMOX': 'co-amoxiclav'}
num = lambda v: float(v) if v not in (None, '') else None
rows = []
for r in el:
    d = r['date_delivered']; d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
    gm_ok = r['is_gross_margin_technically_eligible'] and r['gross_margin_amount'] is not None
    rows.append(dict(y=d.year, ym=f'{d.year}-{d.month:02d}', dr=r['dr_number'], lab=r['normalized_product'], fam=family[r['normalized_product']],
                     gen=generic.get(r['normalized_product']), net=float(r['net_sales']), gross=num(r['gross_sales']), disc=num(r['discount_amount']),
                     qty=num(r['recorded_quantity']), gm=float(r['gross_margin_amount']) if gm_ok else None,
                     buyer=(r['area'] or 'UNLABELLED').strip().upper()))
doc = defaultdict(float)
for x in rows:
    if x['dr']: doc[(x['ym'], x['dr'])] += x['net']
large = {k for k, v in doc.items() if v >= 500_000}
years = list(range(2017, 2027))
res = dict(rules_sha256=hashlib.sha256(__doc__.encode('utf-8')).hexdigest(), client_answer_total_tp_is_landed_cost=True)

# Q4 share of margin-eligible sales
me_tot = defaultdict(float)
for x in rows:
    if x['gm'] is not None: me_tot[x['y']] += x['net']

out = {}
for F in FAMS:
    fr = [x for x in rows if x['fam'] == F]
    dom = Counter(x['lab'] for x in fr if x['gm'] is not None).most_common(1)[0][0]
    q1 = {}
    for y in years:
        d = [x for x in fr if x['y'] == y and x['lab'] == dom and x['gm'] is not None and x['qty'] and x['qty'] > 0]
        if not d: continue
        net = sum(x['net'] for x in d); gm = sum(x['gm'] for x in d); qty = sum(x['qty'] for x in d)
        gs = sum(x['gross'] or 0 for x in d); ds = sum(x['disc'] or 0 for x in d)
        q1[y] = dict(lines=len(d), qty=round(qty), price=round(net / qty, 2), cost=round((net - gm) / qty, 2), margin_pct=round(100 * gm / net, 1),
                     median_price=round(st.median(x['net'] / x['qty'] for x in d), 2), median_cost=round(st.median((x['net'] - x['gm']) / x['qty'] for x in d), 2),
                     discount_pct=round(100 * ds / gs, 1) if gs else None)
    ys = sorted(q1); split = None
    if len(ys) >= 2:
        a, b = q1[ys[0]], q1[ys[-1]]; p0, c0, p1, c1 = a['price'], a['cost'], b['price'], b['cost']
        mm = lambda p, c: 1 - c / p
        price_eff = ((mm(p1, c0) - mm(p0, c0)) + (mm(p1, c1) - mm(p0, c1))) / 2
        cost_eff = ((mm(p0, c1) - mm(p0, c0)) + (mm(p1, c1) - mm(p1, c0))) / 2
        split = dict(from_year=ys[0], to_year=ys[-1], margin_change_pts=round(100 * (mm(p1, c1) - mm(p0, c0)), 1),
                     price_effect_pts=round(100 * price_eff, 1), cost_effect_pts=round(100 * cost_eff, 1),
                     price_change_pct=round(100 * (p1 / p0 - 1), 1), cost_change_pct=round(100 * (c1 / c0 - 1), 1))
    q2 = {}
    for y in years:
        d = [x for x in fr if x['y'] == y]
        if not d: continue
        net = sum(x['net'] for x in d); b = defaultdict(float)
        for x in d: b[x['buyer']] += x['net']
        me = [x for x in d if x['gm'] is not None]
        q2[y] = dict(net=round(net), lines=len(d), receipts=len({x['dr'] for x in d if x['dr']}),
                     large_order_share_pct=round(100 * sum(x['net'] for x in d if x['dr'] and (x['ym'], x['dr']) in large) / net, 1) if net else None,
                     share_of_margin_eligible_sales_pct=round(100 * sum(x['net'] for x in me) / me_tot[y], 2) if me_tot[y] else None,
                     margin_pct=round(100 * sum(x['gm'] for x in me) / sum(x['net'] for x in me), 1) if me and sum(x['net'] for x in me) else None,
                     buyers={k: round(100 * v / net, 1) for k, v in sorted(b.items(), key=lambda kv: -kv[1])[:4]})
    g = f2g[F]; q3 = {}
    for y in years:
        fam_net = sum(x['net'] for x in rows if x['y'] == y and x['fam'] == F)
        oth = defaultdict(float)
        for x in rows:
            if x['y'] == y and x['gen'] == g and x['fam'] != F: oth[x['fam']] += x['net']
        q3[y] = dict(family=round(fam_net), other_brands=round(sum(oth.values())), top_other={k: round(v) for k, v in sorted(oth.items(), key=lambda kv: -kv[1])[:3]})
    out[F] = dict(generic=g, dominant_label=dom, last_sale_month=max(x['ym'] for x in fr), Q1_unit_economics=q1, Q1_split=split, Q2_buyers=q2, Q3_substitution=q3)
res['families'] = out
(OUT / 'results.json').write_text(json.dumps(res, indent=1, ensure_ascii=False)); print('ok')
