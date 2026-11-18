"""Adds a 'Costs and lead times' sheet to the product verification form (v2), for the top 25 product families by
recommended stock value (outputs/o4_prescriptive_policy_20261113/prescription_2026_09.csv). Leaves the original file
unchanged. Run from repo root:  python -X utf8 outputs/client_product_verification_20261117/add_costs_sheet.py"""
from pathlib import Path
import csv
import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table, TableStyleInfo

DIR = Path('outputs/client_product_verification_20261117'); ROOT = Path('.')
rows = list(csv.DictReader((ROOT / 'outputs/o4_prescriptive_policy_20261113/prescription_2026_09.csv').open(encoding='utf-8')))
top = sorted(rows, key=lambda r: -float(r['order_up_to_php']))[:25]
wb = openpyxl.load_workbook(DIR / 'MedShield Product Verification.xlsx')
NAVY, SLATE, EDIT = '17324A', '45647B', 'FFF4CE'

start = wb['Start here']
extra = ['Costs and lead times',
         'For the 25 products below, enter the current cost and selling price for one billed unit, the usual supplier lead time and the minimum order. These let MedShield turn stock levels from pesos into packs to order.',
         'One holding-cost question is at the top of that sheet. Estimates are fine; write "estimate" in Notes.']
r0 = start.max_row + 2
for i, text in enumerate(extra):
    c = start.cell(row=r0 + i, column=1, value=text)
    c.font = Font(name='Arial', size=12 if i == 0 else 11, bold=i == 0, color=NAVY if i == 0 else SLATE)
    c.alignment = Alignment(wrap_text=True, vertical='center')
    start.row_dimensions[r0 + i].height = 32

ws = wb.create_sheet('Costs and lead times'); ws.sheet_properties.tabColor = '2F6F5B'; ws.sheet_view.showGridLines = False
ws['A1'] = 'Yearly cost of holding stock (storage, capital, insurance), as a % of stock value:'
ws['A1'].font = Font(name='Arial', size=11, bold=True, color=NAVY)
ws['E1'].fill = PatternFill('solid', fgColor=EDIT); ws['E1'].number_format = '0%'
ws['F1'] = 'e.g. 25%'; ws['F1'].font = Font(name='Arial', size=10, italic=True, color=SLATE)
headers = ['Product family', 'Billed unit (box, vial, ampoule…)', 'Items per billed unit', 'Cost per billed unit (₱)', 'Selling price per billed unit (₱)',
           'Supplier lead time (days)', 'Minimum order (billed units)', 'Usual supplier', 'Notes']
for j, h in enumerate(headers, 1):
    c = ws.cell(row=3, column=j, value=h)
    c.font = Font(name='Arial', size=11, bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor=NAVY)
    c.alignment = Alignment(wrap_text=True, vertical='center')
ws.row_dimensions[3].height = 40
for i, r in enumerate(top, start=4):
    ws.cell(row=i, column=1, value=r['family']).font = Font(name='Arial', size=11, color=NAVY)
    for j in range(2, 10):
        c = ws.cell(row=i, column=j); c.fill = PatternFill('solid', fgColor=EDIT); c.font = Font(name='Arial', size=11, color=NAVY)
    ws.cell(row=i, column=3).number_format = '0'
    for j in (4, 5): ws.cell(row=i, column=j).number_format = '#,##0.00'
    for j in (6, 7): ws.cell(row=i, column=j).number_format = '0'
    ws.row_dimensions[i].height = 24
last = 3 + len(top)
dv = DataValidation(type='list', formula1='"Piece,Tablet,Capsule,Vial,Ampoule,Bottle,Syringe,Pair,Box,Pack,Kit,Set,Roll,Case,Varies,Other,Unknown"', allow_blank=True)
ws.add_data_validation(dv); dv.add(f'B4:B{last}')
for col, lo in (('C', 1), ('F', 0), ('G', 0)):
    v = DataValidation(type='whole', operator='greaterThanOrEqual', formula1=str(lo), allow_blank=True); ws.add_data_validation(v); v.add(f'{col}4:{col}{last}')
t = Table(displayName='CostReplies', ref=f'A3:I{last}'); t.tableStyleInfo = TableStyleInfo(name='TableStyleLight1', showRowStripes=False); ws.add_table(t)
for col, w in zip('ABCDEFGHI', (24, 22, 14, 16, 18, 14, 16, 22, 30)): ws.column_dimensions[col].width = w
ws.freeze_panes = 'A4'
out = DIR / 'MedShield Product Verification v2.xlsx'; wb.save(out)
print(f'Saved {out} with {len(top)} cost rows; covers {sum(float(r["order_up_to_php"]) for r in top) / sum(float(r["order_up_to_php"]) for r in rows):.1%} of recommended stock value')
