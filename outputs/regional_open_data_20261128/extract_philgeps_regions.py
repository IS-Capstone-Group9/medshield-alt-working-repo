"""Extract Region IV-A (CALABARZON), Region IV-B (MIMAROPA), and Region V (Bicol)
medicine and medical-supply awards from PhilGEPS quarterly open-data exports.

Usage:
    python -I outputs/regional_open_data_20261128/extract_philgeps_regions.py data/medshield/raw/philgeps

Privacy & MedShield rules (decisions 026, 036 & PHILGEPS_TENDER_SIGNAL_SCOPE.md):
- Supplier (awardee) names are dropped so no supplier (including MedShield) can be identified.
- Procuring entity names are replaced by coded IDs (R4A/R4B/R5-PE-####); the name key is
  written only to a local git-ignored file in data/medshield/raw/philgeps/.
- Deduplication keeps the copy from the latest quarterly file per
  (Award Reference No., Line Item No, Item Name).
"""
import csv
import glob
import json
import os
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

csv.field_size_limit(10 ** 9)
HERE = Path(__file__).resolve().parent
MED_CATS = {'Drugs and Medicines', 'Medical Supplies and Laboratory Instrument'}
QUARTER_TOKENS = [('JAN-MAR',), ('APR-JUN', 'APRL-JUN', 'APRIL-JUNE'), ('JUL-SEP',), ('OCT-DEC',)]
ALIASES = {'Business Category': 'Procurement Category', 'Funding Source': 'Source of Funds'}

# Standard 46-column PhilGEPS 1.5 schema for headerless quarterly exports (e.g. 2021 Q4 & 2022 Q1-Q4)
STANDARD_46_HEADER = [
    'Procuring Entity (PE)', 'Region', 'Province', 'City/Municipality', 'Government Branch',
    'PE Organization Type', 'PE Organization Type (Grouped)', 'Bid Reference No.', 'Notice Title',
    'Classification', 'Procurement Mode', 'Business Category', 'Funding Source', 'Funding Instrument',
    'Trade Agreement', 'Approved Budget of the Contract', 'Published Date', 'Closing Date',
    'Area of Delivery', 'Contract Duration', 'Calendar Type', 'Line Item No', 'Item Name',
    'Item Description', 'Quantity', 'UOM', 'Item Budget', 'Bid Notice Status',
    'Award Reference No.', 'Award Title', 'UNSPSC Code', 'UNSPSC Description',
    'Published Date(Award)', 'Award Date', 'Contract Amount', 'Award Notice Status',
    'Notice to Proceed Date', 'Contract Effectivity Date', 'Contract End Date',
    'Awardee Organization Name', 'Country of Awardee', 'Region of Awardee',
    'Province of Awardee', 'City/Municipality of Awardee', 'Awardee Size', 'Awardee Joint Venture',
]

# Canonical province -> region mapping (case-insensitive normalized keys)
PROVINCE_TO_REGION = {
    # Region IV-A (CALABARZON)
    'batangas': ('Region IV-A (CALABARZON)', 'Batangas'),
    'cavite': ('Region IV-A (CALABARZON)', 'Cavite'),
    'laguna': ('Region IV-A (CALABARZON)', 'Laguna'),
    'quezon': ('Region IV-A (CALABARZON)', 'Quezon'),
    'rizal': ('Region IV-A (CALABARZON)', 'Rizal'),
    # Region IV-B (MIMAROPA)
    'marinduque': ('Region IV-B (MIMAROPA)', 'Marinduque'),
    'occidental mindoro': ('Region IV-B (MIMAROPA)', 'Occidental Mindoro'),
    'oriental mindoro': ('Region IV-B (MIMAROPA)', 'Oriental Mindoro'),
    'palawan': ('Region IV-B (MIMAROPA)', 'Palawan'),
    'romblon': ('Region IV-B (MIMAROPA)', 'Romblon'),
    # Region V (Bicol)
    'albay': ('Region V (Bicol)', 'Albay'),
    'camarines norte': ('Region V (Bicol)', 'Camarines Norte'),
    'camarines sur': ('Region V (Bicol)', 'Camarines Sur'),
    'catanduanes': ('Region V (Bicol)', 'Catanduanes'),
    'masbate': ('Region V (Bicol)', 'Masbate'),
    'sorsogon': ('Region V (Bicol)', 'Sorsogon'),
}


def file_key(p):
    name = os.path.basename(p).upper()
    m = re.search(r'20\d\d', name)
    year = m.group(0) if m else '9999'
    norm = name.replace('JULY', 'JUL').replace('MARCH', 'MAR').replace('SEPT', 'SEP')
    q = next((i for i, toks in enumerate(QUARTER_TOKENS) if any(t in norm for t in toks)), 9)
    return (year, q, name)


def iso(d):
    d = (d or '').strip()
    if not d or d.upper() == 'NULL':
        return ''
    part = d.split(' ')[0]
    if re.match(r'^\d{4}-\d{2}-\d{2}$', part):
        return part
    try:
        dd, mm, yy = part.split('/')
        return f'{int(yy):04d}-{int(mm):02d}-{int(dd):02d}'
    except ValueError:
        return ''


def num(v):
    if v is None:
        return None
    s = str(v).strip().replace(',', '')
    if not s or s.upper() == 'NULL':
        return None
    try:
        return float(s)
    except ValueError:
        return None


def main(raw_dir):
    files = sorted(glob.glob(os.path.join(raw_dir, '*.csv')), key=file_key)
    if not files:
        raise SystemExit(f'No CSV files found in {raw_dir}')

    kept = {}
    seen = Counter()
    stats = {}
    unmatched_provinces = Counter()

    for p in files:
        with open(p, 'rb') as fb:
            raw_head = fb.read(4)
        enc = 'utf-8-sig' if raw_head.startswith(b'\xef\xbb\xbf') else 'cp1252'
        with open(p, encoding=enc, errors='replace', newline='') as f:
            first = f.readline()
            f.seek(0)
            delim = '\t' if '\t' in first else ','
            r = csv.reader(f, delimiter=delim)
            first_row = [c.replace('ï»¿', '').lstrip('\ufeff').strip() for c in next(r)]
            has_header = any('Procuring Entity' in c for c in first_row[:3])
            if has_header:
                h = first_row
                row_iter = r
            else:
                h = STANDARD_46_HEADER
                def _chain(first_r, rest):
                    yield first_r
                    yield from rest
                row_iter = _chain(first_row, r)
            ix = {c: i for i, c in enumerate(h)}
            for old, new in ALIASES.items():
                if old not in ix and new in ix:
                    ix[old] = ix[new]

            def g(row, c):
                pos = ix.get(c)
                return row[pos].strip() if pos is not None and pos < len(row) else ''

            n = k = 0
            file_pub_dates = []
            for row in row_iter:
                n += 1
                if n <= 50:
                    pd = iso(g(row, 'Published Date'))
                    if pd:
                        file_pub_dates.append(pd)
                prov_raw = g(row, 'Province')
                prov_norm = re.sub(r'\s+', ' ', prov_raw).strip().lower()
                match = PROVINCE_TO_REGION.get(prov_norm)
                if not match:
                    if any(tok in prov_norm for tok in ('mindoro', 'camarines', 'lucena', 'puerto princesa', 'naga', 'legazpi', 'calabarzon', 'mimaropa', 'bicol')):
                        unmatched_provinces[prov_raw] += 1
                    continue

                cat = g(row, 'Business Category')
                unspsc = g(row, 'UNSPSC Code')
                if not (cat in MED_CATS or unspsc[:2] in ('51', '42')):
                    continue

                region, province = match
                key = (g(row, 'Award Reference No.'), g(row, 'Line Item No'), g(row, 'Item Name'))
                k += 1
                seen[key] += 1
                kept[key] = {
                    'source_file': os.path.basename(p),
                    'region': region,
                    'province': province,
                    'pe_name': g(row, 'Procuring Entity (PE)'),
                    'pe_type': g(row, 'PE Organization Type'),
                    'city_municipality': g(row, 'City/Municipality'),
                    'award_reference': key[0],
                    'bid_reference': g(row, 'Bid Reference No.'),
                    'notice_title': g(row, 'Notice Title'),
                    'line_item_no': key[1],
                    'business_category': cat,
                    'unspsc_code': unspsc,
                    'unspsc_description': g(row, 'UNSPSC Description'),
                    'item_name': g(row, 'Item Name'),
                    'item_description': g(row, 'Item Description'),
                    'quantity': num(g(row, 'Quantity')),
                    'uom': g(row, 'UOM'),
                    'item_budget_php': num(g(row, 'Item Budget')),
                    'approved_budget_php': num(g(row, 'Approved Budget of the Contract')),
                    'contract_amount_php': num(g(row, 'Contract Amount')),
                    'procurement_mode': g(row, 'Procurement Mode'),
                    'funding_source': g(row, 'Funding Source'),
                    'bid_notice_status': g(row, 'Bid Notice Status'),
                    'award_notice_status': g(row, 'Award Notice Status'),
                    'bid_published_date': iso(g(row, 'Published Date')),
                    'award_date': iso(g(row, 'Award Date')),
                    'award_published_date': iso(g(row, 'Published Date(Award)')),
                    'notice_to_proceed_date': iso(g(row, 'Notice to Proceed Date')),
                    'contract_effectivity_date': iso(g(row, 'Contract Effectivity Date')),
                    'contract_end_date': iso(g(row, 'Contract End Date')),
                }
            stats[os.path.basename(p)] = {
                'total_rows': n,
                'regional_medical_rows': k,
                'has_header': has_header,
                'sample_pub_date_range': [min(file_pub_dates), max(file_pub_dates)] if file_pub_dates else [],
            }

    names = sorted({v['pe_name'] for v in kept.values()})
    code = {nm: f'REG-PE-{i + 1:04d}' for i, nm in enumerate(names)}
    rows = sorted(kept.values(), key=lambda v: (v['region'], v['province'], v['award_date'] or v['bid_published_date'], v['award_reference'], v['line_item_no']))

    cols = ['pe_code'] + [c for c in rows[0] if c != 'pe_name']
    out_csv = HERE / 'philgeps_regions_4a_4b_5_awards.csv'
    with open(out_csv, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        for v in rows:
            w.writerow({'pe_code': code[v['pe_name']], **{c: v[c] for c in cols[1:]}})

    local_key = Path(raw_dir) / 'regional_pe_code_key.local.json'
    local_key.write_text(json.dumps(code, indent=1, ensure_ascii=False), encoding='utf-8')

    # Build monthly aggregate summary by region, province, month (using award_date, falling back to bid_published_date)
    monthly = defaultdict(lambda: {'line_items': 0, 'awards': set(), 'drugs_lines': 0, 'supplies_lines': 0, 'item_budget_php': 0.0, 'contract_amount_php': 0.0})
    prov_totals = defaultdict(lambda: {'line_items': 0, 'awards': set(), 'item_budget_php': 0.0})
    for v in rows:
        dt = v['award_date'] or v['bid_published_date']
        ym = dt[:7] if len(dt) >= 7 else 'unknown'
        dt_basis = 'award_date' if v['award_date'] else ('bid_published_date' if v['bid_published_date'] else 'missing')
        mkey = (v['region'], v['province'], ym, dt_basis)
        m = monthly[mkey]
        m['line_items'] += 1
        if v['award_reference']:
            m['awards'].add(v['award_reference'])
        if v['business_category'] == 'Drugs and Medicines' or v['unspsc_code'][:2] == '51':
            m['drugs_lines'] += 1
        else:
            m['supplies_lines'] += 1
        m['item_budget_php'] += v['item_budget_php'] or 0.0
        m['contract_amount_php'] += v['contract_amount_php'] or 0.0

        pt = prov_totals[(v['region'], v['province'])]
        pt['line_items'] += 1
        if v['award_reference']:
            pt['awards'].add(v['award_reference'])
        pt['item_budget_php'] += v['item_budget_php'] or 0.0

    monthly_csv = HERE / 'philgeps_monthly_province_summary.csv'
    with open(monthly_csv, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(['region', 'province', 'year_month', 'date_basis', 'line_items', 'unique_awards', 'drugs_lines', 'supplies_lines', 'item_budget_php', 'contract_amount_php'])
        for (reg, prov, ym, basis), m in sorted(monthly.items()):
            w.writerow([reg, prov, ym, basis, m['line_items'], len(m['awards']), m['drugs_lines'], m['supplies_lines'], round(m['item_budget_php'], 2), round(m['contract_amount_php'], 2)])

    award_dates = [v['award_date'] for v in rows if v['award_date']]
    bid_dates = [v['bid_published_date'] for v in rows if v['bid_published_date']]
    summary = {
        'files_processed': len(files),
        'files': stats,
        'line_items': len(rows),
        'duplicates_dropped': sum(c - 1 for c in seen.values()),
        'unique_awards': len({v['award_reference'] for v in rows if v['award_reference']}),
        'procuring_entities': len(names),
        'award_date_range': [min(award_dates), max(award_dates)] if award_dates else [],
        'bid_published_date_range': [min(bid_dates), max(bid_dates)] if bid_dates else [],
        'total_item_budget_php': round(sum(v['item_budget_php'] or 0 for v in rows), 2),
        'by_province': [
            {
                'region': reg,
                'province': prov,
                'line_items': pt['line_items'],
                'unique_awards': len(pt['awards']),
                'item_budget_php': round(pt['item_budget_php'], 2),
            }
            for (reg, prov), pt in sorted(prov_totals.items())
        ],
        'unmatched_related_provinces': dict(unmatched_provinces),
        'name_key': 'local only (git-ignored): ' + str(local_key),
    }
    (HERE / 'philgeps_extract_summary.json').write_text(json.dumps(summary, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({k: v for k, v in summary.items() if k != 'files'}, indent=2))


if __name__ == '__main__':
    main(sys.argv[1])
