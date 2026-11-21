"""Reconciles workbook-stated totals to retained and withheld rows, and tests series consistency.

Read-only and aggregate only: no DR numbers, buyer names or row-level records are
written. Rows the parser withheld are summed as parsed, to size what explains a gap.
This does not say any withheld row should be restored. Whether contract or withheld
rows overlap itemized rows is unverified, so a combined series is an arithmetic
sensitivity, never a corrected sales total. No model is fitted.

Run from the repository root:
    python -X utf8 outputs/analytical_improvement_plan_20261106/signal_profile_gaps.py
"""
from collections import Counter, defaultdict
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
controls = {c['workbook']: c for c in json.loads((OUT / 'signal_profile_controls.json').read_text(encoding='utf-8'))['workbook_controls']}


def as_date(value):
    if value is None:
        return None
    return value if isinstance(value, date) else date.fromisoformat(str(value)[:10])


table = defaultdict(lambda: defaultdict(lambda: dict(rows=0, net=Decimal(0))))
withheld_identity = []
for r in assessed:
    y = r['source_workbook'][-8:-4]
    key = r['disposition'] + ('' if r['is_analysis_candidate'] else ' (withheld)')
    table[y][key]['rows'] += 1
    if r.get('net_sales') is not None:
        table[y][key]['net'] += Decimal(str(r['net_sales']))
    if r['disposition'] == 'REVIEW_INVALID_TRANSACTION_IDENTITY':
        withheld_identity.append(r)

rec = []
for y, c in sorted(controls.items()):
    stated = Decimal(str(c['stated_net_php'])) if c['stated_net_php'] is not None else None
    d = table[y]
    kept = sum((v['net'] for k, v in d.items() if '(withheld)' not in k), Decimal(0))
    identity = d.get('REVIEW_INVALID_TRANSACTION_IDENTITY (withheld)', dict(rows=0, net=Decimal(0)))
    dup = d.get('REVIEW_POSSIBLE_DUPLICATE (withheld)', dict(rows=0, net=Decimal(0)))
    # In footer files the identity bucket holds the footer row itself; 2026 states its total in a header row.
    footer_in_bucket = stated if (stated is not None and y != '2026' and identity['net'] >= stated) else Decimal(0)
    identity_rows = identity['rows'] - (1 if footer_in_bucket else 0)
    identity_net = identity['net'] - footer_in_bucket
    other = sum((v['net'] for k, v in d.items() if '(withheld)' in k and not k.startswith(('REVIEW_INVALID', 'REVIEW_POSSIBLE'))), Decimal(0))
    residual = stated - kept - identity_net - dup['net'] - other if stated is not None else None
    item = Decimal(str(c['itemized_eligible_php']))
    rec.append(dict(workbook=y, stated=float(stated) if stated is not None else None, kept_all_candidates=float(kept),
                    itemized_eligible=float(item), contract=c['contract_php'], identity_review_rows=identity_rows, identity_review_net=float(identity_net),
                    possible_duplicate_rows=dup['rows'], possible_duplicate_net=float(dup['net']), other_withheld_net=float(other),
                    residual=float(residual) if residual is not None else None,
                    itemized_share_of_stated=float(item / stated) if stated else None))

# What the identity-review rows are (2023-2026), excluding footer-sized values
profile = defaultdict(Counter)
amount = defaultdict(Decimal)
values = []
footers = {str(v['stated']) for v in rec}
dated = defaultdict(Decimal)
for r in withheld_identity:
    y = r['source_workbook'][-8:-4]
    if y not in ('2023', '2024', '2025', '2026') or r.get('net_sales') is None:
        continue
    v = Decimal(str(r['net_sales']))
    c = controls[y]['stated_net_php']
    if y != '2026' and c is not None and abs(float(v) - c) < .01:
        continue
    d = as_date(r.get('date_delivered'))
    missing = []
    if not (r.get('dr_number') or '').strip():
        missing.append('no_dr')
    if d is None:
        missing.append('no_date')
    if not (r.get('product') or '').strip():
        missing.append('no_product')
    if not (r.get('area') or '').strip():
        missing.append('no_area')
    tag = '+'.join(missing) or 'all_fields_present'
    profile[y][tag] += 1
    amount[tag] += v
    values.append(float(v))
    area = (r.get('area') or 'NONE').strip().upper()
    profile['area'][area] += 1
    amount['area:' + area] += v
    if d is not None:
        dated[f'{d.year}-{d.month:02d}'] += v
values.sort(reverse=True)

# Series consistency sensitivity, by delivery month, 2020-01..2026-09
item = defaultdict(float)
for r in gold['itemized']:
    if r['is_net_sales_technically_eligible']:
        d = as_date(r['date_delivered'])
        item[f'{d.year}-{d.month:02d}'] += float(r['net_sales'])
contract = defaultdict(float)
for r in gold.get('contract_summaries') or gold.get('contracts') or []:
    if r.get('net_sales') is not None:
        d = as_date(r['date_delivered'])
        contract[f'{d.year}-{d.month:02d}'] += float(r['net_sales'])
months = sorted(p for p in item if '2020-01' <= p <= '2026-09')
full = {p: item[p] + contract.get(p, 0.0) + float(dated.get(p, 0)) for p in months}


def score(series, lead=1, window=6, targets=None):
    y = [series[p] for p in months]
    e = a = b = 0.0
    n = 0
    for o in range(23, len(y) - lead):
        t = months[o + lead]
        if targets and not (targets[0] <= t <= targets[1]):
            continue
        f = sum(y[o - window + 1:o + 1]) / window
        e += abs(f - y[o + lead])
        a += abs(y[o + lead])
        b += f - y[o + lead]
        n += 1
    return dict(cases=n, wape=e / a, bias=b / a)


windows = {'all_cases': None, 'targets_2022_2024': ('2022-01', '2024-12'), 'targets_2025': ('2025-01', '2025-12'), 'targets_2026': ('2026-01', '2026-09')}
sens = {name: {'itemized': score(item, targets=w), 'all_recorded_rows': score(full, targets=w)} for name, w in windows.items()}
yearly = {str(Y): dict(itemized=sum(item[p] for p in months if p[:4] == str(Y)),
                       all_recorded=sum(full[p] for p in months if p[:4] == str(Y))) for Y in range(2020, 2027)}
out = dict(evidence_class='retrospective reconciliation; stated totals unverified; overlap unverified; no model fitted',
           reconciliation=rec,
           identity_review_profile={k: dict(v) for k, v in profile.items() if k != 'area'},
           identity_review_by_missing_field={k: float(v) for k, v in amount.items() if not k.startswith('area:')},
           identity_review_top_areas={k[5:]: float(v) for k, v in sorted(((k, v) for k, v in amount.items() if k.startswith('area:')), key=lambda t: -abs(t[1]))[:6]},
           identity_review_row_count=len(values), identity_review_largest_values=[round(v, 2) for v in values[:5]],
           identity_review_rows_at_least_500k=sum(1 for v in values if v >= 500_000),
           series_consistency_sensitivity=sens, yearly_series=yearly)
(OUT / 'signal_profile_gaps.json').write_text(json.dumps(out, indent=1, default=str), encoding='utf-8')
print(json.dumps(out, indent=1, default=str))
