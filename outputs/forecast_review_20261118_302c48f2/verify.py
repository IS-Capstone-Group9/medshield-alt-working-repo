"""Independent saved-file, decimal arithmetic and canonical cutoff checks."""
from decimal import Decimal
import csv
import hashlib
import io
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[1]
sys.path.insert(0, str(ROOT))
from services.analytics_service.predictive.surge_investigation import as_of_events

checks = []


def require(label, condition):
    if not condition:
        raise AssertionError(label)
    checks.append(label)


def rejected(label, rows):
    try:
        as_of_events(rows, CUTOFF, SCOPE)
    except ValueError:
        checks.append(label)
    else:
        raise AssertionError(label)


raw = (ROOT / 'outputs/routine_error_diagnosis_20261118/results.json').read_bytes()
source = json.loads(raw)
authored = json.loads((OUT / 'verification.json').read_text())
require('source bytes unchanged', hashlib.sha256(raw).hexdigest() == authored['source_sha256'])
actual = sum((Decimal(r['actual_php']) for r in source['all_case_errors']), Decimal(0))
error = sum((abs(Decimal(r['actual_php']) - Decimal(r['prediction_php'])) for r in source['all_case_errors']), Decimal(0))
require('33-case denominator', actual == Decimal('122653894.460000'))
require('33-case absolute error', abs(error - Decimal('40074978.67')) < Decimal('.000001'))
require('independent WAPE', abs(error / actual * 100 - Decimal(source['wape_pct'])) < Decimal('.00000001'))
ranked = sorted(source['all_case_errors'], key=lambda r: Decimal(r['absolute_error_php']), reverse=True)[:5]
require('fixed top five identities', [r['period'] for r in ranked] == [r['period'] for r in source['findings']])
csv_raw = (OUT / 'advance_events.csv').read_bytes()
reader = csv.DictReader(io.StringIO(csv_raw.decode()))
original_header = (ROOT / 'outputs/surge_signal_investigation_20261101/advance_events.csv').read_text().strip()
require('exact canonical CSV header', ','.join(reader.fieldnames) == original_header)
require('no invented CSV records', list(reader) == [])

NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with ZipFile(OUT / 'Forecast review and dated order log.xlsx') as archive:
    workbook = ET.fromstring(archive.read('xl/workbook.xml'))
    require('two named worksheets', [s.attrib['name'] for s in workbook.findall('m:sheets/m:sheet', NS)] == ['Forecast review', 'Order log'])
    sheets = [ET.fromstring(archive.read(f'xl/worksheets/sheet{i}.xml')) for i in [1, 2]]
    cells = [{c.attrib['r']: c for c in sheet.findall('.//m:sheetData/m:row/m:c', NS)} for sheet in sheets]
    def stored(cell):
        return cell.find('m:v', NS) is not None or cell.find('m:is', NS) is not None
    require('20 Sales answers remain blank', all(not stored(cells[0][f'{col}{r}']) if f'{col}{r}' in cells[0] else True for r in range(20, 40) for col in ['C', 'D', 'E', 'F']))
    require('no real or test orders in workbook', all(not stored(cells[1][f'{col}{r}']) if f'{col}{r}' in cells[1] else True for r in range(13, 33) for col in 'ABCDEFGHIJKL'))
    require('dates exported as numeric cells', all(cells[0][f'A{r}'].attrib.get('t') not in ['s', 'str', 'inlineStr'] for r in range(9, 14)))
    require('workflow formulas exported', all(cells[0][f'G{r}'].find('m:f', NS) is not None for r in range(20, 40)) and all(cells[1][f'M{r}'].find('m:f', NS) is not None for r in range(13, 33)))
    require('no exported cell errors', all(c.attrib.get('t') != 'e' for sheet in cells for c in sheet.values()))
    require('order table exported', 'xl/tables/table1.xml' in archive.namelist())
    table = ET.fromstring(archive.read('xl/tables/table1.xml'))
    require('order table bounded as documented', table.attrib['ref'] == 'A12:M32')
    require('order timestamps formatted with timezone', '+08:00' in archive.read('xl/styles.xml').decode())
    require('synthetic strings removed', not any(b'TEST_EVENT' in archive.read(name) or b'TEST_REVIEWER' in archive.read(name) for name in archive.namelist() if name.endswith('.xml')))

SCOPE = 'original_itemized_sales_contracts_excluded'
CUTOFF = '2026-11-02T09:00:00+08:00'
base = dict(event_id='TEST_EVENT', revision=1, known_at='2026-11-01T08:00:00+08:00', captured_at='2026-11-01T09:00:00+08:00', planned_month='2026-12', population_scope=SCOPE, evidence_kind='confirmed_order', source_evidence_id='TEST_SOURCE', custody_verified=True, linkage_verified=True, status='confirmed', net_sales_basis_php='0')
require('verified genuine zero retained at cutoff', as_of_events([base], CUTOFF, SCOPE)[0]['net_sales_basis_php'] == '0')
require('later capture cannot establish earlier knowledge', as_of_events([dict(base, captured_at='2026-11-03T09:00:00+08:00')], CUTOFF, SCOPE) == [])
require('later known order excluded', as_of_events([dict(base, known_at='2026-11-03T08:00:00+08:00', captured_at='2026-11-03T09:00:00+08:00')], CUTOFF, SCOPE) == [])
cancelled = dict(base, revision=2, status='cancelled')
require('known cancellation removes earlier confirmed revision', as_of_events([base, cancelled], CUTOFF, SCOPE) == [])
require('future cancellation does not leak', as_of_events([base, dict(cancelled, captured_at='2026-11-03T09:00:00+08:00')], CUTOFF, SCOPE) == [base])
rescheduled = dict(base, revision=2, planned_month='2027-01')
selected = as_of_events([base, rescheduled], CUTOFF, SCOPE)
require('reschedule selected before target filtering', len(selected) == 1 and selected[0]['planned_month'] == '2027-01' and sum(r['planned_month'] == '2026-12' for r in selected) == 0)
rejected('duplicate event/revision rejected', [base, base])
rejected('capture before availability rejected', [dict(base, captured_at='2026-10-31T09:00:00+08:00')])
rejected('naive timestamp rejected', [dict(base, known_at='2026-11-01T08:00:00')])
rejected('unverified linkage rejected', [dict(base, linkage_verified=False)])
rejected('routine scope cannot be assumed company scope', [dict(base, population_scope='routine_only')])
result = dict(status='passed', assertions=len(checks), checks=checks, synthetic_fixtures_only=True, sales_confirmation_obtained=False, archive_receipt_obtained=False, native_excel_verified=False, new_model_fitted=False)
(OUT / 'independent-verification.json').write_text(json.dumps(result, indent=2) + '\n')
print(json.dumps(dict(status='passed', assertions=len(checks))))
