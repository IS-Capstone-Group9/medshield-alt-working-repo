import csv
import json
import xml.etree.ElementTree as E
import zipfile
from decimal import Decimal
from pathlib import Path

out = Path(__file__).resolve().parent
records = json.loads((out/'records.json').read_text(encoding='utf-8'))
n = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with zipfile.ZipFile(out/'contract_rows_2017_2026.xlsx') as z:
    root = E.fromstring(z.read('xl/worksheets/sheet1.xml'))
    shared = E.fromstring(z.read('xl/sharedStrings.xml'))
    strings = [''.join(x.itertext()) for x in shared]
    rows = root.findall('s:sheetData/s:row', n)
    data = [r for r in rows if 8 <= int(r.attrib['r']) <= 359]
    assert len(data) == len(records) == 352
    cells = {c.attrib['r']: c for c in root.findall('.//s:c', n)}
    assert not any(c.get('t') == 'e' for c in cells.values())
    def value(ref):
        cell = cells[ref]
        v = cell.find('s:v', n)
        if cell.get('t') == 's': return strings[int(v.text)]
        if cell.get('t') == 'inlineStr': return ''.join(cell.find('s:is', n).itertext())
        return v.text if v is not None else None
    for i, r in enumerate(records, 8):
        assert value(f'B{i}') == r['product']
        assert value(f'N{i}') == r['source_record_id']
        assert abs(Decimal(value(f'G{i}'))-Decimal(r['net_sales'])) < Decimal('0.000001')
    assert cells['G361'].find('s:f',n).text == 'SUM(G8:G359)'
    assert abs(Decimal(value('G361'))-Decimal('118330249.95')) < Decimal('0.005')
print('PASS saved XLSX: 352 labels, source IDs and net amounts match extraction; total formula/cache match; no cell errors.')
