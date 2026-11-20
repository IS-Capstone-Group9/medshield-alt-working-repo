"""Catalog standardization, classification and price-based billed-unit estimation (19 November 2026).
Run from the repo root:  python outputs/catalog_standardization_20261119/standardize.py

Inputs: the Sales Catalog Review workbook (outputs/sales_catalog_review_20261117), its generic evidence file, the frozen
monthly sales cells with recorded quantity (outputs/forecast_second_chance_20261118/cells.csv), the WHO ATC/DDD list
(raw/who_atc_ddd.csv, 2024-07-31 edition, public GitHub mirror), and research_top200.py.

1. Generic name standardization: candidate generic text -> lower-case INN core(s) (salts, hydrates, esters and
   "as ..." moved to a salt field; "in <n>% dextrose" to a vehicle field); combinations split on '+', ',', ' and ', '/'
   (only when both sides are words) and sorted alphabetically, joined with ' + '.
2. Strength and dosage form parsed from the recorded label (first strength token such as 500MG, 5MG/ML, 2.5IU, 0.5%;
   form from keywords: TAB, CAP, SYR, SUS, AMP, VIAL, INJ, NEB, CREAM, OINT, DROPS, SOFTGEL, POWDER ...).
3. ATC classification: exact INN match to WHO ATC level-5 names (lower-case), with a small synonym table for INN vs ATC
   naming (e.g. co-amoxiclav -> amoxicillin and beta-lactamase inhibitor). Level 1 and 3 from the code. Non-drug items get
   a supply/equipment class instead of ATC.
4. Research: the 200 unresolved labels covering 80% of unresolved medicine value are resolved by family sibling first
   (another label of the same brand family has one registry-matched generic), then research_top200.py.
5. Billed unit (estimated): for each label and year with positive net and quantity, unit price = net / quantity. Within a
   group of the same INN and parsed strength, the reference single-item price is the median unit price of the lowest
   price cluster (label-years within 1.5x of the group's 20th percentile). Ratio = unit price / reference.
     ratio 0.8-1.25                         -> per piece (one vial, ampoule, tablet, bottle)
     ratio within 15% of 10, 20, 30, 50, 100 -> per pack of that many (pack size estimated)
     otherwise                               -> undetermined
   A label is 'changed over time' when its yearly classes differ. Confidence: high when the group has >= 3 label-years in
   the reference cluster and the ratio is within 10% of the class value; medium within 20%; otherwise low.
   Validation: BUPIRIGHT HOSPITAL sales are confirmed as one ampoule per box of one (expected: per piece).
Everything is labelled researched / estimated, user-reviewed, not client-confirmed.
"""
import csv
import json
import re
import statistics
from collections import defaultdict
from pathlib import Path

import pandas as pd

import importlib.util

HERE = Path(__file__).resolve().parent
O = HERE.parent
spec = importlib.util.spec_from_file_location('r200', HERE / 'research_top200.py')
r200 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(r200)
RESEARCH = r200.R

SALTS = r'hydrochloride|hcl|dihydrochloride|sodium succinate|sodium phosphate|sodium|potassium|calcium|magnesium|sulfate|sulphate|maleate|mesylate|mesilate|besilate|besylate|' \
        r'trihydrate|dihydrate|monohydrate|hemihydrate|anhydrous|axetil|proxetil|tromethamine|trometamol|succinate|phosphate|citrate|tartrate|bromide|' \
        r'acetate|fumarate|propionate|dipropionate|valerate|furoate|monomononitrate|mononitrate|nitrate|hyclate|disodium|decanoate|n-butylbromide|butylbromide|lactate|gluconate|digluconate|diguconate'
KEEP_WHOLE = {'magnesium sulfate', 'ferrous sulfate', 'zinc sulfate', 'potassium chloride', 'sodium chloride', 'calcium carbonate', 'sodium bicarbonate',
              'calcium gluconate', 'ferrous fumarate', 'aluminium hydroxide', 'magnesium hydroxide', 'isopropyl alcohol', 'water for injection', 'hyoscine butylbromide'}
SYN = {'co-amoxiclav': 'amoxicillin and beta-lactamase inhibitor', 'paracetamol': 'paracetamol', 'salbutamol': 'salbutamol', 'epoetin alfa': 'erythropoietin',
       'piperacillin + tazobactam': 'piperacillin and beta-lactamase inhibitor', 'ipratropium + salbutamol': 'salbutamol and ipratropium bromide',
       'ethanol': 'ethanol', 'isopropyl alcohol': 'isopropanol', 'insulin human (regular)': 'insulin (human)', 'insulin human (biphasic isophane 30/70)': 'insulin (human)',
       'hyoscine': 'butylscopolamine', 'hyoscine butylbromide': 'butylscopolamine', 'enoxaparin': 'enoxaparin', 'tetanus antitoxin': 'tetanus immunoglobulin',
       'hepatitis b vaccine': 'hepatitis b, purified antigen', 'tetanus toxoid vaccine': 'tetanus toxoid', 'bcg vaccine': 'tuberculosis, live attenuated',
       'influenza vaccine (quadrivalent)': 'influenza, inactivated, split virus or surface antigen', 'water for injection': 'water for injections',
       'colecalciferol': 'colecalciferol', 'calcium carbonate + colecalciferol': 'calcium, combinations with vitamin d and/or other drugs',
       'thiamine + pyridoxine + cyanocobalamin': 'vitamin b1 in combination with vitamin b6 and/or vitamin b12', 'iron sucrose': 'ferric oxide polymaltose complexes',
       'amlodipine + losartan': 'losartan and amlodipine', 'clotrimazole + lidocaine': 'clotrimazole', 'cefalexin': 'cefalexin', 'metamizole': 'metamizole sodium'}
FORMS = [('SOFTGEL', 'softgel capsule'), ('CHEWABLE', 'chewable tablet'), ('TAB', 'tablet'), ('CAP', 'capsule'), ('SYR', 'syrup'), ('SUS', 'suspension'),
         ('DROPS', 'drops'), ('NEB', 'nebule'), ('AMP', 'ampoule'), ('VIAL', 'vial'), ('PFS', 'prefilled syringe'), ('INJ', 'injection'), ('IV', 'injection'),
         ('IM', 'injection'), ('CREAM', 'cream'), ('OINT', 'ointment'), ('GEL', 'gel'), ('POWDER', 'powder for injection'), ('SPRAY', 'spray'), ('GARGLE', 'gargle'),
         ('WASH', 'wash'), ('SOL', 'solution')]


def std_generic(text):
    if not isinstance(text, str) or not text.strip():
        return '', '', ''
    t = text.lower().replace('&', '+')
    vehicle = ''
    m = re.search(r'\bin\s+((\d+(\.\d+)?%\s*)?dextrose)\b', t)
    if m:
        vehicle = m.group(1)
        t = t.replace(m.group(0), ' ')
    salts = re.findall(r'\((?:as\s+)?([^)]*)\)', t)
    t = re.sub(r'\([^)]*\)', ' ', t)
    parts = [p for p in re.split(r'\s*\+\s*|\s*,\s*|\s+and\s+|\s+with\s+', t) if p.strip()]
    cores = []
    for p in parts:
        p = re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 .%-]', ' ', p)).strip()
        if not p:
            continue
        if p in KEEP_WHOLE:
            cores.append(p)
            continue
        found = re.findall(rf'\b({SALTS})\b', p)
        core = re.sub(rf'\b({SALTS})\b', ' ', p)
        core = re.sub(r'\s+', ' ', core).strip()
        if core:
            cores.append(core)
            salts += found
        else:
            cores.append(p)
    cores = sorted(dict.fromkeys(cores))
    return ' + '.join(cores), ', '.join(dict.fromkeys(s.strip() for s in salts if s.strip())), vehicle


def strength_form(label):
    u = label.upper()
    m = re.search(r'(\d+(?:[.,]\d+)?\s*(?:MG|MCG|G|IU|ML|%|UNITS?)(?:\s*/\s*\d*(?:[.,]\d+)?\s*(?:ML|G|MG|L))?)', u)
    strength = re.sub(r'\s+', '', m.group(1)) if m else ''
    form = next((f for k, f in FORMS if re.search(rf'\b{k}\b', u)), '')
    if not form and re.search(r'MG/ML|MCG/ML|IU/ML', u):
        form = 'injection'
    return strength, form


def main():
    atc_rows = list(csv.DictReader(open(HERE / 'raw' / 'who_atc_ddd.csv', encoding='utf-8')))
    atc_name = {r['atc_name'].lower(): r['atc_code'] for r in atc_rows if len(r['atc_code']) == 7}
    atc_label = {r['atc_code']: r['atc_name'].title() for r in atc_rows}
    ev = {r['normalized_product']: r for r in csv.DictReader(open(O / 'sales_catalog_review_20261117' / 'generic_evidence_labels.csv', encoding='utf-8'))}
    wb = pd.read_excel(O / 'sales_catalog_review_20261117' / 'MedShield Sales Catalog Review 2017-2026.xlsx', sheet_name='Products')
    famgen = defaultdict(set)
    for r in ev.values():
        if r['generic_candidate']:
            famgen[r['family_candidate']].add(std_generic(r['generic_candidate'])[0])
    out = []
    for _, row in wb.iterrows():
        label = str(row['Recorded product label'])
        e = ev.get(label, {})
        cat = row['Reporting category'] if isinstance(row['Reporting category'], str) else ''
        cand = row['Generic name or lead'] if isinstance(row['Generic name or lead'], str) else ''
        inn, salt, vehicle = std_generic(cand)
        tier = ('registry: ' + str(row['Generic evidence'])) if inn else ''
        note = ''
        fam = e.get('family_candidate', '')
        if not inn and label in RESEARCH or (not inn and len(famgen.get(fam, set())) == 1):
            sib = famgen.get(fam, set())
            if len(sib) == 1 and next(iter(sib)):
                inn, tier, note = next(iter(sib)), 'family_sibling', f'same family {fam} has a registry-matched generic'
            elif label in RESEARCH:
                g, tier, note = RESEARCH[label]
                if tier == 'non_drug':
                    cat = 'medical_equipment' if g.startswith('equipment:') else 'medical_supply'
                    inn = ''
                    note = (g.split(':', 1)[1].strip() + ('; ' + note if note else '')).strip('; ')
                else:
                    inn, salt2, vehicle2 = std_generic(g) if '(' not in g else (g, '', '')
                    salt, vehicle = salt or salt2, vehicle or vehicle2
        strength, form = strength_form(label)
        code = ''
        key = SYN.get(inn, inn)
        if key in atc_name:
            code = atc_name[key]
        elif inn and ' + ' not in inn and inn.split(' ')[0] in atc_name:
            code = atc_name[inn.split(' ')[0]]
        out.append({'product_label': label, 'reporting_category': cat, 'generic_inn': inn, 'salt_or_ester': salt, 'vehicle': vehicle,
                    'strength_from_label': strength, 'dosage_form_from_label': form, 'atc_code': code,
                    'atc_level1': (code[:1] + ' ' + atc_label.get(code[:1], '')) if code else '', 'atc_level3': (code[:4] + ' ' + atc_label.get(code[:4], '')) if code else '',
                    'generic_evidence_tier': tier or ('non_drug' if cat in ('medical_supply', 'medical_equipment', 'non_medical') else 'unresolved'),
                    'research_note': note, 'status': 'researched/standardized candidate; user-reviewed; not client-confirmed'})
    df = pd.DataFrame(out)

    # 5. billed-unit estimation
    net, qty = defaultdict(float), defaultdict(float)
    for r in csv.DictReader(open(O / 'forecast_second_chance_20261118' / 'cells.csv', encoding='utf-8')):
        k = (r['normalized_product'], r['period'][:4])
        net[k] += float(r['net_php'])
        qty[k] += float(r['qty'] or 0)
    info = df.set_index('product_label')[['generic_inn', 'strength_from_label']].to_dict('index')
    groups = defaultdict(list)
    for (lab, y), n in net.items():
        q = qty[(lab, y)]
        g = info.get(lab, {})
        if n > 0 and q > 0 and g.get('generic_inn'):
            groups[(g['generic_inn'], g['strength_from_label'])].append((lab, y, n / q))
    unit_rows, by_label = [], defaultdict(list)
    for gk, items in groups.items():
        prices = sorted(p for _, _, p in items)
        p20 = prices[max(0, int(0.2 * (len(prices) - 1)))]
        base = [p for p in prices if p <= 1.5 * p20]
        ref = statistics.median(base)
        for lab, y, p in items:
            ratio = p / ref
            cls, val = 'undetermined', None
            if 0.8 <= ratio <= 1.25:
                cls, val = 'per piece', 1
            else:
                for n in (10, 20, 30, 50, 100):
                    if abs(ratio / n - 1) <= 0.15:
                        cls, val = f'per pack of {n}', n
                        break
            dev = abs(ratio / val - 1) if val else 1
            conf = 'high' if len(base) >= 3 and dev <= 0.10 else 'medium' if dev <= 0.20 and val else 'low'
            unit_rows.append({'product_label': lab, 'year': y, 'unit_price_php': round(p, 2), 'group_inn': gk[0], 'group_strength': gk[1],
                              'reference_piece_price_php': round(ref, 2), 'ratio': round(ratio, 3), 'billed_unit_estimate': cls, 'items_per_billed_unit': val or '',
                              'confidence': conf})
            by_label[lab].append((y, cls, conf, val))
    summ = []
    for lab, ys in by_label.items():
        classes = {c for _, c, _, _ in ys if c != 'undetermined'}
        latest = sorted(ys)[-1]
        summ.append({'product_label': lab, 'billed_unit_estimate': 'changed over time' if len(classes) > 1 else (classes.pop() if classes else 'undetermined'),
                     'items_per_billed_unit_latest': latest[3] or '', 'confidence_latest': latest[2], 'years_estimated': len(ys)})
    sdf = pd.DataFrame(summ)
    df = df.merge(sdf, on='product_label', how='left')
    df['billed_unit_estimate'] = df['billed_unit_estimate'].fillna('not estimated (no generic or no positive quantity)')
    df.to_csv(HERE / 'catalog_standardized_v2.csv', index=False)
    pd.DataFrame(unit_rows).to_csv(HERE / 'billed_unit_estimates_by_year.csv', index=False)

    # validation: BUPIRIGHT hospital labels expected per piece
    bup = [r for r in unit_rows if r['product_label'].startswith('BUPIRIGHT')]
    val = {'bupiright_label_years': len(bup), 'bupiright_per_piece': sum(r['billed_unit_estimate'] == 'per piece' for r in bup)}
    top = set(l for l in RESEARCH)
    rs = df[df.product_label.isin(top) | df.generic_evidence_tier.eq('family_sibling')]
    summary = {'labels': len(df), 'with_generic_inn': int((df.generic_inn != '').sum()), 'with_atc': int((df.atc_code != '').sum()),
               'distinct_inn': int(df.loc[df.generic_inn != '', 'generic_inn'].nunique()),
               'evidence_tiers': df.generic_evidence_tier.str.split(':').str[0].value_counts().to_dict(),
               'top200_resolution': rs.generic_evidence_tier.value_counts().to_dict(),
               'billed_unit_estimates': df.billed_unit_estimate.value_counts().to_dict(), 'validation': val}
    json.dump(summary, open(HERE / 'summary.json', 'w', encoding='utf-8'), indent=2, default=int)
    print(json.dumps(summary, indent=1, default=int))


if __name__ == '__main__':
    main()

# 20 November 2026 follow-up (applied to catalog_standardized_v2.csv and billed_unit_estimates_by_year.csv after this run):
# duplicate INN spellings merged ('purified rabies vaccine' -> 'rabies vaccine', 'nicardipine hydochloride' ->
# 'nicardipine'); status set to 'generic name verified by Adrian (client side) 2026-11-20' for rows with a generic,
# 'unresolved: no generic identified' for unresolved rows, and 'non-drug item (no generic)' for supplies and equipment.
