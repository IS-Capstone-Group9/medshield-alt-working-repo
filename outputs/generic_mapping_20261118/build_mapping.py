"""Builds the candidate generic-name mapping from the Sales Catalog Review workbook (outputs/sales_catalog_review_20261117).
Run from the repo root:  python outputs/generic_mapping_20261118/build_mapping.py

One row per recorded (normalized) product label: generic name candidate, a grouping key and the evidence level.
generic_key = generic name lower-cased, text in brackets removed, the words "hydrochloride"/"hcl"/"sodium" kept, runs of
spaces collapsed, and a trailing "in <n>% dextrose"/"in dextrose" removed so the same active ingredient groups together.
Evidence levels keep the workbook's wording. Candidates are research-matched (PH FDA, secondary registry, catalogs),
not client-confirmed; units are not verified by this mapping.
"""
import csv
import hashlib
import json
import re
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'sales_catalog_review_20261117' / 'MedShield Sales Catalog Review 2017-2026.xlsx'
OUT = Path(__file__).resolve().parent


def key(g):
    if not isinstance(g, str) or not g.strip():
        return ''
    k = re.sub(r'\([^)]*\)', ' ', g.lower())
    k = re.sub(r'\bin\s+(\d+(\.\d+)?%\s*)?dextrose\b', ' ', k)
    k = re.sub(r'[^a-z0-9%./+ -]', ' ', k)
    return re.sub(r'\s+', ' ', k).strip()


p = pd.read_excel(SRC, sheet_name='Products')
rows = []
for _, r in p.iterrows():
    g = r['Generic name or lead'] if isinstance(r['Generic name or lead'], str) else ''
    rows.append({'product_label': str(r['Recorded product label']), 'reporting_category': r['Reporting category'] if isinstance(r['Reporting category'], str) else '',
                 'generic_name': g.strip(), 'generic_key': key(g), 'generic_evidence': r['Generic evidence'] if isinstance(r['Generic evidence'], str) else '',
                 'eligible_net_lines': int(r['Eligible net lines']) if pd.notna(r['Eligible net lines']) else 0})
with open(OUT / 'generic_mapping_v1.csv', 'w', newline='', encoding='utf-8') as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0]))
    w.writeheader()
    w.writerows(rows)
with_generic = [r for r in rows if r['generic_key']]
summary = {'source': str(SRC.relative_to(ROOT.parent)).replace('\\', '/'), 'source_sha256': hashlib.sha256(SRC.read_bytes()).hexdigest(),
           'labels': len(rows), 'labels_with_generic': len(with_generic), 'generic_keys': len({r['generic_key'] for r in with_generic}),
           'eligible_lines_with_generic': sum(r['eligible_net_lines'] for r in with_generic), 'eligible_lines_total': sum(r['eligible_net_lines'] for r in rows),
           'top_merges': sorted(((k, sum(1 for r in with_generic if r['generic_key'] == k)) for k in {r['generic_key'] for r in with_generic}), key=lambda x: -x[1])[:10]}
json.dump(summary, open(OUT / 'mapping_summary.json', 'w', encoding='utf-8'), indent=2)
print(json.dumps(summary, indent=1))
