"""Workbook-control reconciliation and the Contracts effect on the sales series.

Read-only, no model fitted, aggregates only. Footer totals are read from each
source file as recorded; they are source-stated figures, not verified totals, and
the file for each year may contain records dated in another year. Contract rows are
the reviewed-label candidates from the canonical parser. Whether they overlap
itemized rows is unverified (economic additivity stays open), so every combined
figure here is an arithmetic sum, not a corrected sales total.

Run from the repository root:
    python -X utf8 outputs/analytical_improvement_plan_20261106/signal_profile_controls.py
"""
from collections import defaultdict
from datetime import date
from decimal import Decimal
from pathlib import Path
import csv, importlib.util, json, re

ROOT = Path.cwd()
OUT = ROOT / 'outputs/analytical_improvement_plan_20261106'
SOURCE = ROOT / 'databricks_updated_2/medshield_project_csv'
CODE = ROOT / 'databricks_updated_2/medshield_project/original_source_20261026/02_original_sales_silver_20261026.py'
spec = importlib.util.spec_from_file_location('canonical', CODE)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
bundle = m.original_bundle(SOURCE)
assessed = m.assess_bundle(bundle['raw'])
pkg = ROOT / 'databricks_updated_2/category_releases/category_b160d6aad4376d64'
receipt = json.loads((pkg / 'category_acceptance.json').read_bytes())
gold = m.gold_candidates(assessed, receipt, bundle['files'])
print('gold keys', list(gold.keys()), {k: len(v) for k, v in gold.items() if hasattr(v, '__len__')})


def num(text):
    return Decimal(text.strip().replace(',', ''))


# Footer or header control in each file: the largest money-shaped value in the Net CP column
footers = {}
for path in sorted(SOURCE.glob('medshield_data_*.csv')):
    rows = list(csv.reader(path.open(encoding='utf-8-sig', errors='replace')))
    y = path.stem[-4:]
    if y == '2026':
        footers[y] = dict(net=num(rows[4][12]), position='header row')
        continue
    candidates = [(i, r) for i, r in list(enumerate(rows))[-8:] if len(r) > 8 and re.fullmatch(r'\s*[\d,]+\.\d+\s*', r[8] or '')]
    if candidates:
        i, r = max(candidates, key=lambda t: num(t[1][8]))
        footers[y] = dict(net=num(r[8]), position='footer row')
    else:
        footers[y] = dict(net=None, position='no footer found')

by_file = defaultdict(lambda: dict(itemized=Decimal(0), contract=Decimal(0), contract_rows=0, itemized_rows=0))
for r in gold['itemized']:
    if r['is_net_sales_technically_eligible']:
        y = r['source_workbook'][-8:-4]
        by_file[y]['itemized'] += Decimal(str(r['net_sales']))
        by_file[y]['itemized_rows'] += 1
contract_rows = gold.get('contract_summaries') or gold.get('contracts') or []
contract_dates = defaultdict(Decimal)
contract_year = defaultdict(lambda: dict(net=Decimal(0), rows=0))
dec31 = 0
for r in contract_rows:
    if r.get('net_sales') is None:
        continue
    v = Decimal(str(r['net_sales']))
    y = r['source_workbook'][-8:-4]
    by_file[y]['contract'] += v
    by_file[y]['contract_rows'] += 1
    d = r['date_delivered']
    d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
    contract_dates[f'{d.year}-{d.month:02d}'] += v
    contract_year[str(d.year)]['net'] += v
    contract_year[str(d.year)]['rows'] += 1
    if d.month == 12 and d.day == 31:
        dec31 += 1

controls = []
for y in sorted(footers):
    f, b = footers[y], by_file[y]
    both = b['itemized'] + b['contract']
    controls.append(dict(workbook=y, position=f['position'], stated_net_php=float(f['net']) if f['net'] else None,
                         itemized_eligible_php=float(b['itemized']), contract_rows=b['contract_rows'], contract_php=float(b['contract']),
                         itemized_plus_contract_php=float(both), gap_php=float(f['net'] - both) if f['net'] else None,
                         gap_share=float((f['net'] - both) / f['net']) if f['net'] else None))

# Effect on the monthly series and the transparent baseline. Same origin rule as the rolling study.
item = defaultdict(float)
for r in gold['itemized']:
    if r['is_net_sales_technically_eligible']:
        d = r['date_delivered']
        d = d if isinstance(d, date) else date.fromisoformat(str(d)[:10])
        item[f'{d.year}-{d.month:02d}'] += float(r['net_sales'])
months = sorted(p for p in item if '2020-01' <= p <= '2026-09')
assert len(months) == 81
incl = {p: item[p] + float(contract_dates.get(p, 0)) for p in months}


def wape(series, lead, window=6, first_target=None):
    y = [series[p] for p in months]
    e = a = b = 0.0
    n = 0
    for o in range(23, len(y) - lead):
        if first_target and months[o + lead] < first_target:
            continue
        f = sum(y[o - window + 1:o + 1]) / window
        e += abs(f - y[o + lead])
        a += abs(y[o + lead])
        b += f - y[o + lead]
        n += 1
    return dict(cases=n, wape=e / a, bias=b / a)


def trailing(series, h):
    y = [series[p] for p in months]
    e = a = b = 0.0
    n = 0
    for o in range(23, len(y) - h):
        f = sum(y[o - h + 1:o + 1])
        t = sum(y[o + 1:o + 1 + h])
        e += abs(f - t)
        a += abs(t)
        b += f - t
        n += 1
    return dict(cases=n, wape=e / a, bias=b / a)


out = {
    'evidence_class': 'retrospective profile; stated footers unverified; contract overlap unverified; no model fitted',
    'workbook_controls': controls,
    'contract_candidates_by_delivery_year': {k: dict(net=float(v['net']), rows=v['rows']) for k, v in sorted(contract_year.items())},
    'contract_rows_total': sum(v['rows'] for v in contract_year.values()),
    'contract_net_total': float(sum(v['net'] for v in contract_year.values())),
    'contract_rows_on_dec_31': dec31,
    'contract_month_concentration': sorted(((p, float(v)) for p, v in contract_dates.items()), key=lambda t: -t[1])[:6],
    'baseline_effect': {
        'itemized': {'lead1': wape(item, 1), 'lead3': wape(item, 3), 'total_3m': trailing(item, 3), 'total_12m': trailing(item, 12)},
        'itemized_plus_contract': {'lead1': wape(incl, 1), 'lead3': wape(incl, 3), 'total_3m': trailing(incl, 3), 'total_12m': trailing(incl, 12)},
    },
}
(OUT / 'signal_profile_controls.json').write_text(json.dumps(out, indent=1, default=str), encoding='utf-8')
print(json.dumps(out, indent=1, default=str))
