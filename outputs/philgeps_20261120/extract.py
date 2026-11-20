"""Extract Quezon Province medicine and medical-supply awards from PhilGEPS quarterly open-data exports (20 November 2026).
Run from the repo root:  python -I outputs/philgeps_20261120/extract.py data/medshield/raw/philgeps

Source: PhilGEPS Open Data, Bids and Awards quarterly CSV exports (public; one row per line item), downloaded by Adrian on
20-21 November 2026: 2023 Q1-Q4, 2024 Q1-Q4, 2025 Q1-Q4 and 2026 Q1-Q3. The 2026 files use the modernized layout, where
'Business Category' is 'Procurement Category' and 'Funding Source' is 'Source of Funds'; both names are read. The raw files stay out of git (data/medshield/raw/philgeps/.gitignore).
Read as data only (cp1252; one file is tab-separated).

Keep a line item when Province = Quezon (Lucena City is recorded under Quezon) AND it is a medicine or medical supply:
Business Category 'Drugs and Medicines' or 'Medical Supplies and Laboratory Instrument', or UNSPSC segment 51 (drugs and
pharmaceutical products) or 42 (medical equipment, accessories and supplies).
Privacy: procuring entities are replaced by coded IDs (QZ-PE-###, by first appearance in sorted order); the name key is
written to a local, git-ignored file. Supplier (awardee) names are dropped, so no supplier, including MedShield, can be
identified from the extract.
Duplicates: the same line item (award reference, line item number, item name) can appear in several quarterly files; the
copy from the latest file is kept. Dates are dd/mm/yyyy in the source and written as yyyy-mm-dd.
"""
import csv
import glob
import json
import os
import sys
from collections import Counter
from pathlib import Path

csv.field_size_limit(10 ** 9)
HERE = Path(__file__).resolve().parent
MED_CATS = {'Drugs and Medicines', 'Medical Supplies and Laboratory Instrument'}
QUARTER_TOKENS = [('JAN-MAR',), ('APR-JUN', 'APRIL-JUNE'), ('JUL-SEP',), ('OCT-DEC',)]
ALIASES = {'Business Category': 'Procurement Category', 'Funding Source': 'Source of Funds'}


def file_key(p):
    import re
    name = os.path.basename(p).upper(); year = re.search(r'20\d\d', name).group(0)
    q = next((i for i, toks in enumerate(QUARTER_TOKENS) if any(t in name.replace('JULY', 'JUL').replace('MARCH', 'MAR') for t in toks)), 9)
    return (year, q)


def iso(d):
    d = (d or '').strip()
    if not d or d.upper() == 'NULL': return ''
    try:
        dd, mm, yy = d.split(' ')[0].split('/'); return f'{int(yy):04d}-{int(mm):02d}-{int(dd):02d}'
    except ValueError:
        return ''


def num(v):
    try: return float(v)
    except (TypeError, ValueError): return None


def main(raw_dir):
    files = sorted(glob.glob(os.path.join(raw_dir, '*.csv')), key=file_key)
    kept, seen, stats = {}, Counter(), {}
    for p in files:
        with open(p, encoding='cp1252', errors='replace', newline='') as f:
            first = f.readline(); f.seek(0)
            r = csv.reader(f, delimiter='\t' if '\t' in first else ',')
            h = [c.replace('ï»¿', '').lstrip('﻿').strip() for c in next(r)]; ix = {c: i for i, c in enumerate(h)}
            for old, new in ALIASES.items():
                if old not in ix and new in ix: ix[old] = ix[new]
            g = lambda row, c: row[ix[c]] if ix[c] < len(row) else ''
            n = k = 0
            for row in r:
                n += 1
                if g(row, 'Province') != 'Quezon': continue
                cat, unspsc = g(row, 'Business Category'), g(row, 'UNSPSC Code')
                if not (cat in MED_CATS or unspsc[:2] in ('51', '42')): continue
                key = (g(row, 'Award Reference No.'), g(row, 'Line Item No'), g(row, 'Item Name'))
                k += 1; seen[key] += 1
                kept[key] = {'source_file': os.path.basename(p), 'pe_name': g(row, 'Procuring Entity (PE)'),
                             'pe_type': g(row, 'PE Organization Type'), 'city_municipality': g(row, 'City/Municipality'),
                             'award_reference': key[0], 'bid_reference': g(row, 'Bid Reference No.'), 'notice_title': g(row, 'Notice Title'), 'line_item_no': key[1], 'business_category': cat, 'unspsc_code': unspsc,
                             'unspsc_description': g(row, 'UNSPSC Description'), 'item_name': g(row, 'Item Name'),
                             'item_description': g(row, 'Item Description'), 'quantity': num(g(row, 'Quantity')), 'uom': g(row, 'UOM'),
                             'item_budget_php': num(g(row, 'Item Budget')), 'approved_budget_php': num(g(row, 'Approved Budget of the Contract')),
                             'contract_amount_php': num(g(row, 'Contract Amount')), 'procurement_mode': g(row, 'Procurement Mode'),
                             'funding_source': g(row, 'Funding Source'), 'bid_notice_status': g(row, 'Bid Notice Status'),
                             'award_notice_status': g(row, 'Award Notice Status'), 'bid_published_date': iso(g(row, 'Published Date')),
                             'award_date': iso(g(row, 'Award Date')), 'award_published_date': iso(g(row, 'Published Date(Award)')),
                             'notice_to_proceed_date': iso(g(row, 'Notice to Proceed Date')), 'contract_effectivity_date': iso(g(row, 'Contract Effectivity Date')),
                             'contract_end_date': iso(g(row, 'Contract End Date'))}
            stats[os.path.basename(p)] = {'rows': n, 'quezon_medical_rows': k}
    names = sorted({v['pe_name'] for v in kept.values()}); code = {nm: f'QZ-PE-{i + 1:03d}' for i, nm in enumerate(names)}
    rows = sorted(kept.values(), key=lambda v: (v['award_date'], v['award_reference'], v['line_item_no']))
    cols = ['pe_code'] + [c for c in rows[0] if c != 'pe_name']
    with open(HERE / 'quezon_medical_awards.csv', 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=cols); w.writeheader()
        for v in rows: w.writerow({'pe_code': code[v['pe_name']], **{c: v[c] for c in cols[1:]}})
    local = Path(raw_dir) / 'pe_code_key.local.json'
    local.write_text(json.dumps(code, indent=1, ensure_ascii=False), encoding='utf-8')
    awards = {v['award_reference'] for v in rows}
    summary = {'files': stats, 'line_items': len(rows), 'duplicates_dropped': sum(c - 1 for c in seen.values()), 'awards': len(awards),
               'procuring_entities': len(names), 'by_pe_type': Counter(v['pe_type'] for v in rows).most_common(),
               'by_category': Counter(v['business_category'] for v in rows).most_common(),
               'award_date_range': [min(v['award_date'] for v in rows if v['award_date']), max(v['award_date'] for v in rows if v['award_date'])],
               'item_budget_php': round(sum(v['item_budget_php'] or 0 for v in rows), 2), 'name_key': 'local only (git-ignored): ' + str(local)}
    (HERE / 'extract_summary.json').write_text(json.dumps(summary, indent=1) + '\n', encoding='utf-8')
    print(json.dumps({k: v for k, v in summary.items() if k != 'files'}, indent=1))


if __name__ == '__main__':
    main(sys.argv[1])
