"""Box-size corroboration from public prices (21 November 2026). Rules fixed before any price was viewed.

Inputs: quezon_medical_awards.csv (PhilGEPS Quezon core line items, 2023-2026), the unit breakdown and strength check
(../catalog_standardization_20261119/product_unit_breakdown.csv, unit_strength_check.csv).
Products: the 10 standard products with the largest net value whose unit status is not 'approved (strong)'.
Matching: a PhilGEPS line in 'Drugs and Medicines' or 'Medical Supplies and Laboratory Instrument' matches when its item
name + description contains every word of the generic name and, when the product has a strength, the strength written
with or without spaces (case-insensitive; e.g. '750mg', '750 mg'; '2.5iu/0.5ml' or '2.5 iu').
Government price per piece = item budget / quantity, only for lines whose UOM is a single piece (vial, ampoule, ampule,
amp, piece, pc, pcs, bottle, btl, tablet, tab, capsule, cap, pre-filled syringe, prefilled syringe, pfs, sachet, unit,
nebule, neb) with quantity >= 1 and budget > 0. Median over matched lines; at least 3 lines needed, otherwise 'insufficient
public evidence'. (Item budget is the approved ceiling, so it tends to sit above negotiated prices.)
Implied pieces per recorded unit for each MedShield period (label x years in the breakdown) = MedShield price per
recorded unit / government median price per piece, assigned to the nearest of 1, 5, 10, 20, 25, 30, 50, 100 by relative
deviation, if within 35%; otherwise 'inconclusive'. A period is 'corroborated' when this equals the price-based estimate,
'conflict' when both exist and differ, else 'inconclusive'.
Upgrade: a product becomes 'approved for analysis (public price corroborated)' when corroborated periods carry >= 80% of
its value with a determined price-based unit and conflicting periods carry <= 10% of its total value.
Not client confirmation; not procurement quantities.
"""
import csv
import json
import re
import statistics
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
CS = HERE.parent / 'catalog_standardization_20261119'
CORE = {'Drugs and Medicines', 'Medical Supplies and Laboratory Instrument'}
PIECE = {'vial', 'vials', 'ampoule', 'ampoules', 'ampule', 'ampules', 'amp', 'amps', 'piece', 'pieces', 'pc', 'pcs', 'bottle', 'bottles', 'btl',
         'tablet', 'tablets', 'tab', 'tabs', 'capsule', 'capsules', 'cap', 'caps', 'pre-filled syringe', 'prefilled syringe', 'pfs', 'sachet', 'sachets',
         'unit', 'units', 'nebule', 'nebules', 'neb'}
PACKS = (1, 5, 10, 20, 25, 30, 50, 100)
RULES = __doc__


def norm(s): return re.sub(r'\s+', '', s.lower())


def main():
    chk = list(csv.DictReader(open(CS / 'unit_strength_check.csv', encoding='utf-8')))
    targets = [r['standard_product_label'] for r in chk if r['unit_status'] != 'approved (strong)'][:10]
    lines = [r for r in csv.DictReader(open(HERE / 'quezon_medical_awards.csv', encoding='utf-8')) if r['business_category'] in CORE]
    br = defaultdict(list)
    for r in csv.DictReader(open(CS / 'product_unit_breakdown.csv', encoding='utf-8')): br[r['standard_product_label']].append(r)
    out = []
    for sp in targets:
        g, s, f = sp.split(' | '); words = re.findall(r'[a-z0-9]+', g.lower()); strength = '' if 'not stated' in s else norm(s)
        prices = []
        for r in lines:
            text = (r['item_name'] + ' ' + r['item_description']).lower()
            if not all(re.search(rf'\b{re.escape(w)}\b', text) for w in words): continue
            if strength and strength.split('/')[0] not in norm(text): continue
            uom = r['uom'].strip().lower(); q, b = float(r['quantity'] or 0), float(r['item_budget_php'] or 0)
            if uom in PIECE and q >= 1 and b > 0: prices.append(b / q)
        gov = statistics.median(prices) if len(prices) >= 3 else None
        periods, val = [], defaultdict(float)
        for p in br[sp]:
            q, n = float(p['recorded_quantity'] or 0), float(p['net_php'] or 0)
            if q <= 0 or n <= 0: continue
            mprice = n / q; est = int(p['pieces_per_recorded_unit']) if p['pieces_per_recorded_unit'] else None
            implied = None
            if gov:
                k = min(PACKS, key=lambda x: abs(mprice / gov / x - 1))
                implied = k if abs(mprice / gov / k - 1) <= 0.35 else None
            status = 'corroborated' if implied and est and implied == est else 'conflict' if implied and est else 'inconclusive'
            val[status] += n; val['total'] += n
            if est: val['determined'] += n
            if est and status == 'corroborated': val['corroborated_determined'] += n
            periods.append({'label': p['recorded_label'], 'years': p['years'], 'medshield_price_per_unit': round(mprice, 2), 'price_based_estimate': est,
                            'public_implied': implied, 'status': status, 'net_php': round(n)})
        upgrade = bool(gov) and val['determined'] > 0 and val['corroborated_determined'] / val['determined'] >= 0.80 and val['conflict'] / max(val['total'], 1) <= 0.10
        out.append({'standard_product_label': sp, 'public_matched_piece_lines': len(prices), 'government_median_price_per_piece': round(gov, 2) if gov else None,
                    'value_share_pct': {k: round(100 * v / max(val['total'], 1), 1) for k, v in val.items() if k in ('corroborated', 'conflict', 'inconclusive')},
                    'decision': 'approved for analysis (public price corroborated)' if upgrade else ('insufficient public evidence' if not gov else 'not upgraded'),
                    'periods': periods})
    (HERE / 'box_size_check.json').write_text(json.dumps({'rules': RULES, 'products': out}, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
    for o in out:
        print(f"{o['standard_product_label'][:44]:44s} public lines {o['public_matched_piece_lines']:3d}  gov/piece {o['government_median_price_per_piece']}  {o['value_share_pct']}  -> {o['decision']}")


if __name__ == '__main__':
    main()
