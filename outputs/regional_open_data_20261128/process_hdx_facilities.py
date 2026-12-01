"""Parse downloaded HDX Philippines health facility datasets (stdlib-only, no openpyxl)
and filter to Region IV-A (CALABARZON), Region IV-B (MIMAROPA), and Region V (Bicol).

Usage:
    python -I outputs/regional_open_data_20261128/process_hdx_facilities.py
"""
import csv
import re
import xml.etree.ElementTree as ET
import zipfile
from collections import defaultdict
from pathlib import Path

OUT = Path('outputs/regional_open_data_20261128')
RAW = Path('data/medshield/raw/open_data_20261128')

# PSGC ADM2_PCODE -> (region, province) (7-char PSGC: PH + 2-digit region + 3-digit province)
PCODE_MAP = {
    'PH04010': ('Region IV-A (CALABARZON)', 'Batangas'),
    'PH04021': ('Region IV-A (CALABARZON)', 'Cavite'),
    'PH04034': ('Region IV-A (CALABARZON)', 'Laguna'),
    'PH04056': ('Region IV-A (CALABARZON)', 'Quezon'),
    'PH04058': ('Region IV-A (CALABARZON)', 'Rizal'),
    'PH17040': ('Region IV-B (MIMAROPA)', 'Marinduque'),
    'PH17051': ('Region IV-B (MIMAROPA)', 'Occidental Mindoro'),
    'PH17052': ('Region IV-B (MIMAROPA)', 'Oriental Mindoro'),
    'PH17053': ('Region IV-B (MIMAROPA)', 'Palawan'),
    'PH17059': ('Region IV-B (MIMAROPA)', 'Romblon'),
    'PH05005': ('Region V (Bicol)', 'Albay'),
    'PH05016': ('Region V (Bicol)', 'Camarines Norte'),
    'PH05017': ('Region V (Bicol)', 'Camarines Sur'),
    'PH05020': ('Region V (Bicol)', 'Catanduanes'),
    'PH05041': ('Region V (Bicol)', 'Masbate'),
    'PH05062': ('Region V (Bicol)', 'Sorsogon'),
}


def process_adm2_csv():
    src = RAW / 'hdx_phl_adm2_facilities_20261014.csv'
    rows = list(csv.reader(src.read_text(encoding='utf-8-sig').splitlines()))
    header = rows[0]
    out_rows = []
    for r in rows[1:]:
        if not r:
            continue
        pcode = r[0].strip()
        prefix = pcode[:7]
        if prefix in PCODE_MAP:
            reg, prov = PCODE_MAP[prefix]
            out_rows.append([reg, prov] + r)
    out_path = OUT / 'hdx_adm2_facilities_regions_4a_4b_5_2026.csv'
    with open(out_path, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(['region', 'province'] + header)
        w.writerows(sorted(out_rows))
    print(f'[HDX ADM2 2026] Saved {len(out_rows)} provinces to {out_path}')
    for r in sorted(out_rows):
        print(f'  {r[0]:26s} | {r[1]:18s} | hospitals={r[5]} | primary_hc={r[6]}')


def col_to_idx(col_ref: str) -> int:
    letters = ''.join(ch for ch in col_ref if ch.isalpha())
    idx = 0
    for ch in letters:
        idx = idx * 26 + (ord(ch.upper()) - ord('A') + 1)
    return idx - 1


def read_xlsx_sheet(xlsx_path: Path, sheet_index: int = 1):
    ns = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
    with zipfile.ZipFile(xlsx_path) as z:
        shared = []
        if 'xl/sharedStrings.xml' in z.namelist():
            root = ET.fromstring(z.read('xl/sharedStrings.xml'))
            for si in root.findall('m:si', ns):
                txt = ''.join(t.text or '' for t in si.findall('.//m:t', ns))
                shared.append(txt)
        sheet_xml = f'xl/worksheets/sheet{sheet_index}.xml'
        root = ET.fromstring(z.read(sheet_xml))
        table = []
        for row_el in root.findall('.//m:sheetData/m:row', ns):
            row_dict = {}
            max_col = 0
            for c in row_el.findall('m:c', ns):
                ref = c.attrib.get('r', '')
                idx = col_to_idx(ref) if ref else len(row_dict)
                max_col = max(max_col, idx)
                t = c.attrib.get('t')
                v = c.find('m:v', ns)
                if t == 's' and v is not None and v.text is not None:
                    val = shared[int(v.text)]
                elif t == 'inlineStr':
                    is_el = c.find('m:is', ns)
                    val = ''.join(x.text or '' for x in is_el.findall('.//m:t', ns)) if is_el is not None else ''
                elif v is not None and v.text is not None:
                    val = v.text
                else:
                    val = ''
                row_dict[idx] = val
            if row_dict:
                table.append([row_dict.get(i, '') for i in range(max_col + 1)])
        return table


def process_doh_xlsx():
    src = RAW / 'hdx_doh_health_facility_type_by_municipality.xlsx'
    rows = read_xlsx_sheet(src, sheet_index=3)
    # Find header row containing Region/Province/Municipality
    hdr_idx = 0
    for i, r in enumerate(rows[:10]):
        joined = ' '.join(str(x).lower() for x in r)
        if 'pcode' in joined or ('region' in joined and 'province' in joined) or 'municipality' in joined:
            hdr_idx = i
            break
    header = [str(c).strip() for c in rows[hdr_idx]]
    print(f'[HDX DOH XLSX] Header (row {hdr_idx}): {header[:12]} (total cols: {len(header)})')

    kept = []
    for r in rows[hdr_idx + 1:]:
        # Check PSGC code or region/province text in first 6 columns
        matched = False
        for cell in r[:6]:
            s = str(cell).strip()
            if s[:4] in ('PH04', 'PH17', 'PH05'):
                matched = True
                break
            sl = s.lower()
            if any(k in sl for k in ('calabarzon', 'mimaropa', 'bicol', 'region iv-a', 'region iv-b', 'region 4a', 'region 4b', 'region 5')) or re.search(r'region v\b', sl):
                matched = True
                break
        if matched:
            kept.append(r + [''] * (len(header) - len(r)))

    out_path = OUT / 'hdx_doh_health_facilities_by_municipality_regions_4a_4b_5.csv'
    with open(out_path, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(header)
        w.writerows(kept)
    print(f'[HDX DOH XLSX] Saved {len(kept)} municipality rows to {out_path}')


if __name__ == '__main__':
    process_adm2_csv()
    process_doh_xlsx()
