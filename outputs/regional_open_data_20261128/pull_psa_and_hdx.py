"""Pull PSA OpenSTAT (Population 2010-2024 & Monthly Medicines/Health CPI 2021-2026)
and filter downloaded HDX Health Facility datasets for Regions IV-A, IV-B, and V.

Usage:
    python -I outputs/regional_open_data_20261128/pull_psa_and_hdx.py
"""
import csv
import json
import re
import ssl
import time
import urllib.request
from pathlib import Path

ctx = ssl.create_default_context()
OUT = Path('outputs/regional_open_data_20261128')
RAW = Path('data/medshield/raw/open_data_20261128')
OUT.mkdir(parents=True, exist_ok=True)
RAW.mkdir(parents=True, exist_ok=True)

TARGET_GEO_TOKENS = [
    'calabarzon', 'region iv-a', 'batangas', 'cavite', 'laguna', 'quezon', 'rizal', 'lucena',
    'mimaropa', 'region iv-b', 'marinduque', 'occidental mindoro', 'oriental mindoro', 'palawan', 'puerto princesa', 'romblon',
    'bicol', 'region v', 'albay', 'camarines norte', 'camarines sur', 'catanduanes', 'masbate', 'sorsogon', 'naga', 'legazpi',
]

# Avoid matching "Quezon City" (NCR) when filtering for Quezon Province
EXCLUDE_TOKENS = ['quezon city', 'region vi', 'region vii', 'region viii']


def matches_target(name: str) -> bool:
    s = re.sub(r'\s+', ' ', (name or '')).strip().lower()
    if any(ex in s for ex in EXCLUDE_TOKENS):
        return False
    # Exact check for "region v" so it doesn't match "region vi/vii/viii"
    for tok in TARGET_GEO_TOKENS:
        if tok == 'region v':
            if re.search(r'region v\b', s):
                return True
        elif tok in s:
            return True
    return False


def http_get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={'User-Agent': 'MedShield-DataAnalyst/1.0'})
    with urllib.request.urlopen(req, timeout=30, context=ctx) as r:
        return r.read()


def http_post_json(url: str, payload: dict) -> bytes:
    data = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request(url, data=data, headers={
        'User-Agent': 'MedShield-DataAnalyst/1.0',
        'Content-Type': 'application/json',
    })
    with urllib.request.urlopen(req, timeout=45, context=ctx) as r:
        return r.read()


def pull_psa_population():
    url = 'https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/1A/PO_2024/0211A6DAPG0.px'
    payload = {
        'query': [
            {'code': 'Parameter', 'selection': {'filter': 'item', 'values': ['0', '1', '2', '3']}}
        ],
        'response': {'format': 'csv'},
    }
    raw_csv = http_post_json(url, payload).decode('utf-8-sig', errors='replace')
    (RAW / 'psa_0211A6DAPG0_all.csv').write_text(raw_csv, encoding='utf-8')
    rows = list(csv.reader(raw_csv.splitlines()))
    header = rows[0]
    kept = [r for r in rows[1:] if r and matches_target(r[0])]
    out_path = OUT / 'psa_population_regions_4a_4b_5.csv'
    with open(out_path, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(kept)
    print(f'[PSA POP] Saved {len(kept)} rows to {out_path}')
    return len(kept)


def pull_psa_cpi():
    url = 'https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/2M/PI/CPI/2018NEW/0012M4ACP22.px'
    meta = json.loads(http_get(url).decode('utf-8', errors='replace'))
    time.sleep(1.5)

    geo_var = meta['variables'][0]
    comm_var = meta['variables'][1]
    year_var = meta['variables'][2]
    per_var = meta['variables'][3]

    geo_codes = [c for c, t in zip(geo_var['values'], geo_var['valueTexts']) if matches_target(t)]
    comm_codes = ['0', '180', '181', '182', '183', '184', '185']
    year_codes = [c for c, t in zip(year_var['values'], year_var['valueTexts']) if t in {'2021', '2022', '2023', '2024', '2025', '2026'}]
    per_codes = [c for c, t in zip(per_var['values'], per_var['valueTexts']) if t != 'Annual']

    payload = {
        'query': [
            {'code': geo_var['code'], 'selection': {'filter': 'item', 'values': geo_codes}},
            {'code': comm_var['code'], 'selection': {'filter': 'item', 'values': comm_codes}},
            {'code': year_var['code'], 'selection': {'filter': 'item', 'values': year_codes}},
            {'code': per_var['code'], 'selection': {'filter': 'item', 'values': per_codes}},
        ],
        'response': {'format': 'csv'},
    }
    raw_csv = http_post_json(url, payload).decode('utf-8-sig', errors='replace')
    (RAW / 'psa_cpi_0012M4ACP22_raw.csv').write_text(raw_csv, encoding='utf-8')

    # Convert wide PXWeb CSV into tidy long CSV: geolocation, commodity_group, year, month, cpi_2018_100
    rows = list(csv.reader(raw_csv.splitlines()))
    header = rows[0]
    out_rows = []
    for r in rows[1:]:
        if len(r) < 3:
            continue
        geo = r[0].lstrip('.').strip()
        comm = r[1].strip()
        for col_name, val in zip(header[2:], r[2:]):
            val = val.strip()
            if not val or val in ('..', '-', '...'):
                continue
            parts = col_name.strip().split()
            yr = parts[0] if len(parts) >= 1 else ''
            mo = parts[1] if len(parts) >= 2 else ''
            out_rows.append([geo, comm, yr, mo, val])

    out_path = OUT / 'psa_medicines_health_cpi_regions_4a_4b_5_2021_2026.csv'
    with open(out_path, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(['geolocation', 'commodity_group', 'year', 'month', 'cpi_2018_100'])
        w.writerows(out_rows)
    print(f'[PSA CPI] Saved {len(out_rows)} rows ({len(geo_codes)} geolocations) to {out_path}')
    return len(out_rows), len(geo_codes)


def process_hdx_facilities():
    # 1. PHL_ADM2_facilities.csv (2026-10-14)
    p1 = RAW / 'hdx_phl_adm2_facilities_20261014.csv'
    if p1.exists():
        rows = list(csv.reader(p1.read_text(encoding='utf-8-sig', errors='replace').splitlines()))
        header = rows[0]
        kept = [r for r in rows[1:] if any(matches_target(cell) for cell in r[:4])]
        out1 = OUT / 'hdx_adm2_facilities_regions_4a_4b_5_2026.csv'
        with open(out1, 'w', newline='', encoding='utf-8') as f:
            w = csv.writer(f)
            w.writerow(header)
            w.writerows(kept)
        print(f'[HDX ADM2] Saved {len(kept)} rows to {out1} (cols: {header})')

    # 2. DOH health facility type by municipality xlsx
    p2 = RAW / 'hdx_doh_health_facility_type_by_municipality.xlsx'
    if p2.exists():
        import openpyxl
        wb = openpyxl.load_workbook(p2, read_only=True, data_only=True)
        print('[HDX DOH XLSX] Sheets:', wb.sheetnames)
        ws = wb[wb.sheetnames[0]]
        all_rows = list(ws.iter_rows(values_only=True))
        # Find header row
        hdr_idx = 0
        for i, r in enumerate(all_rows[:10]):
            if r and any(str(c or '').lower() in ('region', 'province', 'municipality', 'adm1_en', 'adm2_en') for c in r):
                hdr_idx = i
                break
        header = [str(c).strip() if c is not None else '' for c in all_rows[hdr_idx]]
        kept = []
        for r in all_rows[hdr_idx + 1:]:
            if r and any(matches_target(str(c or '')) for c in r[:6]):
                kept.append(['' if c is None else c for c in r])
        out2 = OUT / 'hdx_doh_health_facilities_by_municipality_regions_4a_4b_5.csv'
        with open(out2, 'w', newline='', encoding='utf-8') as f:
            w = csv.writer(f)
            w.writerow(header)
            w.writerows(kept)
        print(f'[HDX DOH XLSX] Saved {len(kept)} rows to {out2} (cols: {header[:10]})')


if __name__ == '__main__':
    pull_psa_population()
    time.sleep(1.5)
    pull_psa_cpi()
    process_hdx_facilities()
