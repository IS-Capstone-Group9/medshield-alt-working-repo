"""Independent source-coverage and saved-workbook reconciliation, without fitting."""
from collections import defaultdict
import csv
from datetime import date, datetime
from decimal import Decimal
import hashlib
import json
from pathlib import Path
import xml.etree.ElementTree as ET
from zipfile import ZipFile

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
SOURCE = ROOT / 'outputs/sarima_comparison_20261118/payload.json'
payload_bytes = SOURCE.read_bytes()
p = json.loads(payload_bytes)
build = json.loads((OUT / 'build-verification.json').read_text())
assert hashlib.sha256(payload_bytes).hexdigest() == build['source_payload_sha256']
csv_path = ROOT / 'outputs/forecast_second_chance_20261118/cells.csv'
assert hashlib.sha256(csv_path.read_bytes()).hexdigest() == p['identity']['input_manifest']['cells_sha256']
monthly = defaultdict(Decimal)
lines = defaultdict(int)
source_total = Decimal(0)
with csv_path.open(encoding='utf-8', newline='') as stream:
    for r in csv.DictReader(stream):
        source_total += Decimal(r['net_php'])
        lines[r['period']] += int(r['lines'])
        if r['large'] == '0':
            monthly[r['period']] += Decimal(r['net_php'])
assert abs(source_total - Decimal(str(p['identity']['input_manifest']['total_net_php']))) < Decimal('.01')
for h in p['history']:
    assert h['recorded'] == (lines[h['period']] >= 50)
    assert (h['actual'] is None) == (not h['recorded'])
    if h['recorded']:
        assert abs(Decimal(str(h['actual'])) - monthly[h['period']]) < Decimal('.00001')

ns = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with ZipFile(OUT / 'SARIMA historical sales input.xlsx') as z:
    workbook = ET.fromstring(z.read('xl/workbook.xml'))
    assert [s.attrib['name'] for s in workbook.findall('m:sheets/m:sheet', ns)] == ['SARIMA sales input']
    shared = []
    if 'xl/sharedStrings.xml' in z.namelist():
        shared = [''.join(si.itertext()) for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', ns)]
    cells = {c.attrib['r']: c for c in ET.fromstring(z.read('xl/worksheets/sheet1.xml')).findall('.//m:sheetData/m:row/m:c', ns)}
    def read(ref):
        c = cells.get(ref)
        if c is None:
            return None
        assert c.attrib.get('t') != 'e', ref
        if c.attrib.get('t') == 'inlineStr':
            return ''.join(c.find('m:is', ns).itertext())
        v = c.find('m:v', ns)
        if v is None or v.text is None:
            return None
        return shared[int(v.text)] if c.attrib.get('t') == 's' else v.text
    for i, h in enumerate(p['history'], 14):
        year, month = map(int, h['period'].split('-'))
        if cells[f'A{i}'].attrib.get('t') == 'd':
            assert datetime.fromisoformat(read(f'A{i}').replace('Z', '+00:00')).date() == date(year, month, 1)
        else:
            assert Decimal(read(f'A{i}')) == (date(year, month, 1) - date(1899, 12, 30)).days
        assert cells[f'A{i}'].attrib.get('t') not in ('s', 'str', 'inlineStr')
        amount = read(f'B{i}')
        if h['recorded']:
            assert amount is not None
            assert abs(Decimal(amount) - Decimal(str(h['actual']))) < Decimal('.000001')
            assert read(f'C{i}') == 'Recorded'
        else:
            assert amount is None
            assert read(f'C{i}') == 'Missing (<50 lines)'
        stage = 'History before evaluation' if h['period'] < '2022-01' else 'Development target' if h['period'] < '2024-01' else 'Assessment target'
        assert read(f'D{i}') == stage
    assert Decimal(read('B7')) == 104
    assert Decimal(read('D7')) == 13
    assert all(c.attrib.get('t') != 'e' for c in cells.values())
    assert cells['B7'].find('m:f', ns) is not None and cells['D7'].find('m:f', ns) is not None
    assert ET.fromstring(z.read('xl/tables/table1.xml')).attrib['ref'] == 'A13:D130'

order_dir = ROOT / 'outputs/forecast_review_20261118_302c48f2'
review = json.loads((order_dir / 'technical-review.json').read_text())
assert hashlib.sha256((order_dir / 'Forecast review and dated order log.xlsx').read_bytes()).hexdigest() == review['workbook_sha256']
result = dict(status='passed', source_hashes_match=True, source_financial_and_coverage_reconstruction_passed=True, calendar_rows_checked=117, recorded_values_checked=104, missing_values_checked=13, saved_value_tolerance_php='0.000001', typed_dates_and_stages_passed=True, formula_error_cells=0, original_order_workbook_unchanged=True, no_order_records_created=True, no_model_fit=True, native_excel_verified=False)
(OUT / 'independent-verification.json').write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(result))
