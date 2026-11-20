"""Per-product billing-unit breakdown and unique standard product label (20 November 2026). ESTIMATED, NOT VERIFIED.
Run from the repo root after billed_unit_v2.py:  python outputs/catalog_standardization_20261119/product_unit_breakdown.py

Standard product label (one per real item, shared by every recorded label of that item):
  generic INN | strength (label, else brand-family strength as in billed_unit_v2) | dosage form (label, else the most
  form implied by the item: 'injection' for vaccines, antitoxins, albumin, insulin, enoxaparin, epoetin, and strengths per
  mL, in IU or in whole grams; else the most common form among same-family labels; else 'form not stated')
  e.g. 'rabies vaccine | 2.5IU/0.5ML | injection' for SPEEDA and SPEEDA 2.5IU/0.5ML.
Breakdown rows: per recorded label, consecutive years with the same billing-unit estimate are joined into one period
(e.g. SPEEDA 2018-2019 box of 5; 2020 single; 2021 undetermined; 2026 single), with the price range per recorded unit,
pieces per recorded unit and confidence. Pieces = recorded quantity x pieces per unit; undetermined periods have no
pieces. Output: product_unit_breakdown.csv, standard_products.csv (one row per standard label with labels, years, net,
estimated pieces and the share of its value with a determined unit) and a summary.
"""
import csv
import json
from collections import Counter, defaultdict
from pathlib import Path

H = Path(__file__).resolve().parent
O = H.parent
cat = {r['product_label']: r for r in csv.DictReader(open(H / 'catalog_standardized_v2.csv', encoding='utf-8'))}
fam = {r['normalized_product']: r['family_candidate'] for r in csv.DictReader(open(O / 'sales_catalog_review_20261117' / 'generic_evidence_labels.csv', encoding='utf-8'))}
est = list(csv.DictReader(open(H / 'billed_unit_estimates_by_year_v2.csv', encoding='utf-8')))
net, qty = defaultdict(float), defaultdict(float)
for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
    k = (r['normalized_product'], r['period'][:4]); net[k] += float(r['net_php']); qty[k] += float(r['qty'] or 0)

forms = defaultdict(Counter)
for e in est:
    f = cat[e['product_label']]['dosage_form_from_label']
    if f: forms[(fam.get(e['product_label']), e['group_inn'], e['group_strength'])][f] += 1
INJ = ('vaccine', 'antitoxin', 'albumin', 'insulin', 'immunoglobulin', 'toxoid', 'epoetin', 'enoxaparin')
def inferred_form(e):
    s, inn = e['group_strength'].upper(), e['group_inn']
    if any(k in inn for k in INJ) or '/ML' in s or 'IU' in s or (s.endswith('G') and not s.endswith('MG') and not s.endswith('MCG')): return 'injection'
    return ''
def std_label(e):
    f = cat[e['product_label']]['dosage_form_from_label'] or inferred_form(e) or (forms[(fam.get(e['product_label']), e['group_inn'], e['group_strength'])].most_common(1) or [('form not stated',)])[0][0]
    return f"{e['group_inn']} | {e['group_strength'] or 'strength not stated'} | {f}"
NAME = lambda c: 'single piece' if c.startswith('per piece') else c.replace('per pack of ', 'box of ') if c.startswith('per pack') else 'undetermined'

periods, by_label = [], defaultdict(list)
for e in est: by_label[e['product_label']].append(e)
for lab, es in by_label.items():
    es.sort(key=lambda e: e['year']); cur = None
    for e in es:
        key = (e['billed_unit_estimate'], int(e['year']))
        if cur and cur['estimate'] == NAME(e['billed_unit_estimate']) and int(e['year']) == cur['_last'] + 1:
            cur['_last'] = int(e['year']); cur['_prices'].append(float(e['unit_price_php'])); cur['_years'].append(e['year']); cur['_conf'].append(e['confidence'])
        else:
            cur = {'standard_product_label': std_label(e), 'recorded_label': lab, 'estimate': NAME(e['billed_unit_estimate']), 'pieces_per_unit': e['items_per_billed_unit'],
                   '_last': int(e['year']), '_prices': [float(e['unit_price_php'])], '_years': [e['year']], '_conf': [e['confidence']]}
            periods.append(cur)
rows = []
for p in periods:
    ys = p['_years']; n = sum(net[(p['recorded_label'], y)] for y in ys); q = sum(qty[(p['recorded_label'], y)] for y in ys)
    conf = min(p['_conf'], key=['low', 'medium', 'high'].index)
    rows.append({'standard_product_label': p['standard_product_label'], 'recorded_label': p['recorded_label'], 'years': ys[0] if len(ys) == 1 else f'{ys[0]}–{ys[-1]}',
                 'price_per_recorded_unit_php': f'{min(p["_prices"]):,.0f}' if len(ys) == 1 else f'{min(p["_prices"]):,.0f}–{max(p["_prices"]):,.0f}',
                 'estimate': p['estimate'], 'pieces_per_recorded_unit': p['pieces_per_unit'], 'confidence': conf,
                 'recorded_quantity': round(q), 'estimated_pieces': round(q * float(p['pieces_per_unit'])) if p['pieces_per_unit'] else '', 'net_php': round(n)})
# Merge (20 Nov 2026, rule fixed before viewing): a standard product with 'strength not stated' joins the single product
# with the same generic and a stated strength (same form, or either form not stated); with several candidates it joins
# only if exactly one has a median price per piece within 1.5x of its own. Then the same for 'form not stated' (same
# generic and strength, one product with a stated form). Merges are listed in standard_label_merges.csv.
def _ppp(lab):
    v = sorted(float(r['net_php']) / float(r['estimated_pieces']) for r in rows if r['standard_product_label'] == lab and r['estimated_pieces'] not in ('', 0, '0') and float(r['net_php']) > 0)
    return v[len(v) // 2] if v else None
def _parts(l): g, s, f = l.split(' | '); return g, s, f
merges = {}
for field in ('strength', 'form'):
    labels = sorted({r['standard_product_label'] for r in rows})
    for lab in labels:
        g, s, f = _parts(lab)
        if field == 'strength' and s != 'strength not stated': continue
        if field == 'form' and (f != 'form not stated' or s == 'strength not stated'): continue
        if field == 'strength': cands = [l for l in labels if l != lab and _parts(l)[0] == g and _parts(l)[1] != 'strength not stated' and (f == 'form not stated' or _parts(l)[2] in (f, 'form not stated'))]
        else: cands = [l for l in labels if l != lab and _parts(l)[0] == g and _parts(l)[1] == s and _parts(l)[2] != 'form not stated']
        if len(cands) > 1:
            me = _ppp(lab); close = [l for l in cands if me and _ppp(l) and max(me, _ppp(l)) / min(me, _ppp(l)) <= 1.5]
            cands = close
        if len(cands) == 1:
            merges[lab] = cands[0]
            for r in rows:
                if r['standard_product_label'] == lab: r['standard_product_label'] = cands[0]
with open(H / 'standard_label_merges.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['merged_label', 'into_label']); w.writerows(sorted(merges.items()))
rows.sort(key=lambda r: (r['standard_product_label'], r['recorded_label'], r['years']))
with open(H / 'product_unit_breakdown.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
sp = defaultdict(lambda: {'labels': set(), 'years': set(), 'net': 0.0, 'det': 0.0, 'pieces': 0, 'estimates': set()})
for r in rows:
    s = sp[r['standard_product_label']]; s['labels'].add(r['recorded_label']); s['net'] += r['net_php']; s['estimates'].add(r['estimate'])
    s['years'].update(range(int(r['years'][:4]), int(r['years'][-4:]) + 1))
    if r['estimated_pieces'] != '': s['det'] += r['net_php']; s['pieces'] += r['estimated_pieces']
std = sorted(({'standard_product_label': k, 'recorded_labels': len(v['labels']), 'label_names': '; '.join(sorted(v['labels'])), 'years': f"{min(v['years'])}–{max(v['years'])}",
               'billing_units_seen': '; '.join(sorted(v['estimates'])), 'net_php': round(v['net']), 'estimated_pieces': v['pieces'],
               'value_with_determined_unit_pct': round(100 * v['det'] / v['net'], 1) if v['net'] else 0} for k, v in sp.items()), key=lambda r: -r['net_php'])
with open(H / 'standard_products.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(std[0])); w.writeheader(); w.writerows(std)
tot = sum(r['net_php'] for r in std)
summary = {'recorded_labels': len(by_label), 'standard_products': len(std), 'labels_merged': len(merges), 'breakdown_periods': len(rows),
           'standard_products_with_several_labels': sum(r['recorded_labels'] > 1 for r in std),
           'standard_products_billed_more_than_one_way': sum(len([u for u in r['billing_units_seen'].split('; ') if u != 'undetermined']) > 1 for r in std),
           'value_with_determined_unit_pct': round(100 * sum(r['net_php'] * r['value_with_determined_unit_pct'] / 100 for r in std) / tot, 1),
           'form_not_stated_value_pct': round(100 * sum(r['net_php'] for r in std if r['standard_product_label'].endswith('form not stated')) / tot, 1),
           'status': 'estimated from price, not verified'}
json.dump(summary, open(H / 'product_unit_breakdown_summary.json', 'w', encoding='utf-8'), indent=1)
print(json.dumps(summary, indent=1))
for r in std[:12]: print(f"{r['standard_product_label'][:52]:52s} labels {r['recorded_labels']:2d}  ₱{r['net_php'] / 1e6:5.1f}M  units {r['billing_units_seen']}  det {r['value_with_determined_unit_pct']}%")
