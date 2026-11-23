"""Billing-unit coverage assessment (22 Nov 2026). Descriptive, offline; changes no catalog value.

Scope rules (Adrian, 22 Nov 2026): generic names are already researched (catalog v2), unit prices come from the sales
data, and non-drug items are reported separately, not counted as a coverage gap.
Value: signed net PHP of itemized sales by label-year, pinned Gold v0 cells (forecast_second_chance_20261118/cells.csv).
Drug = label with a generic in catalog_standardized_v2.csv. Determined = billed_unit_estimate in
billed_unit_estimates_by_year_v2.csv is not 'undetermined'.
Reasons for an undetermined drug label-year, first that applies:
  no_estimate_row   no row in the estimate file (no positive quantity, so no unit price)
  no_strength       strength unknown from label or family, so the price group mixes strengths
  ambiguous_ratio   ratio to the group's single-piece price is outside 0.8-1.25 and not within tolerance of a pack size
Important products: top 50 generics by drug value, and labels making up the top 80% of drug value (A class by value).
"""
import csv
import json
from collections import defaultdict
from pathlib import Path

H = Path(__file__).resolve().parent
O = H.parent
C = O / 'catalog_standardization_20261119'
cat = {r['product_label'].strip().upper(): r for r in csv.DictReader(open(C / 'catalog_standardized_v2.csv', encoding='utf-8'))}
est = {(r['product_label'].strip().upper(), r['year']): r for r in csv.DictReader(open(C / 'billed_unit_estimates_by_year_v2.csv', encoding='utf-8'))}

value = defaultdict(float)
for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
    value[(r['normalized_product'].strip().upper(), r['period'][:4])] += float(r['net_php'])

rows = []
for (lab, yr), v in value.items():
    c = cat.get(lab, {}); generic = (c.get('generic_inn') or '').strip()
    e = est.get((lab, yr))
    if not generic: kind, reason = 'non_drug', ''
    elif e is None: kind, reason = 'drug_undetermined', 'no_estimate_row'
    elif e['billed_unit_estimate'] != 'undetermined': kind, reason = 'drug_determined', ''
    elif not e['group_strength']: kind, reason = 'drug_undetermined', 'no_strength'
    else: kind, reason = 'drug_undetermined', 'ambiguous_ratio'
    rows.append(dict(label=lab, year=yr, generic=generic, value=v, kind=kind, reason=reason,
                     ratio=e['ratio'] if e else '', confidence=e['confidence'] if e else ''))

tot = sum(r['value'] for r in rows); drug = [r for r in rows if r['kind'] != 'non_drug']; dv = sum(r['value'] for r in drug)
pct = lambda part, whole: round(100 * part / whole, 1) if whole else None
share = lambda sel: sum(r['value'] for r in sel)

# Important products
gv = defaultdict(float); lv = defaultdict(float)
for r in drug: gv[r['generic']] += r['value']; lv[r['label']] += r['value']
top50 = set(sorted(gv, key=gv.get, reverse=True)[:50])
acc, a_labels = 0.0, set()
for lab in sorted(lv, key=lv.get, reverse=True):
    if acc >= 0.8 * dv: break
    a_labels.add(lab); acc += lv[lab]

def cov(sel):
    v = share(sel); return {'value_php': round(v, 2), 'determined_pct': pct(share([r for r in sel if r['kind'] == 'drug_determined']), v)}

# Recoverable: ambiguous ratios close to a pack size beyond the current tolerance, and labels with a determined year elsewhere
PACKS = [1, 5, 10, 20, 25, 30, 50, 100]
def near(ratio, tol):
    try: x = float(ratio)
    except ValueError: return False
    return any(abs(x / k - 1) <= tol for k in PACKS)
determined_labels = {r['label'] for r in drug if r['kind'] == 'drug_determined'}
amb = [r for r in drug if r['reason'] == 'ambiguous_ratio']
out = {
    'total_itemized_php': round(tot, 2),
    'non_drug': {'value_php': round(share([r for r in rows if r['kind'] == 'non_drug']), 2),
                 'share_of_total_pct': pct(share([r for r in rows if r['kind'] == 'non_drug']), tot)},
    'drug': {'value_php': round(dv, 2), 'determined_pct_of_drug': pct(share([r for r in drug if r['kind'] == 'drug_determined']), dv),
             'label_years': len(drug)},
    'undetermined_by_reason_pct_of_drug': {k: pct(share([r for r in drug if r['reason'] == k]), dv)
                                           for k in ('no_estimate_row', 'no_strength', 'ambiguous_ratio')},
    'undetermined_by_reason_label_years': {k: sum(1 for r in drug if r['reason'] == k) for k in ('no_estimate_row', 'no_strength', 'ambiguous_ratio')},
    'top50_generics': cov([r for r in drug if r['generic'] in top50]),
    'a_class_labels_80pct_value': dict(cov([r for r in drug if r['label'] in a_labels]), labels=len(a_labels)),
    'by_year_determined_pct_of_drug': {y: cov([r for r in drug if r['year'] == y])['determined_pct'] for y in sorted({r['year'] for r in drug})},
    'recoverable_candidates_pct_of_drug': {
        'ambiguous_within_25pct_of_pack': pct(share([r for r in amb if near(r['ratio'], 0.25)]), dv),
        'undetermined_label_years_with_a_determined_year_same_label': pct(share([r for r in drug if r['kind'] == 'drug_undetermined' and r['label'] in determined_labels]), dv)},
}
(H / 'coverage.json').write_text(json.dumps(out, indent=1), encoding='utf-8')
with open(H / 'undetermined_drug_label_years.csv', 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader()
    w.writerows(sorted([r for r in drug if r['kind'] == 'drug_undetermined'], key=lambda r: -r['value']))
print(json.dumps(out, indent=1))
