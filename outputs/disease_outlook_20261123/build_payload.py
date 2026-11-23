"""Builds outlook_table_payload.json (compact, sorted) for the hash-pinned Databricks table read by
GET /api/planning/disease-medicine-outlook. Run from repo root after build_outlook.py:
  python -X utf8 outputs/disease_outlook_20261123/build_payload.py
"""
from pathlib import Path
import csv, hashlib, json

OUT = Path.cwd() / 'outputs/disease_outlook_20261123'
src = json.loads((OUT / 'outlook_payload.json').read_text(encoding='utf-8'))
need = list(csv.DictReader((OUT / 'outlook_need.csv').open(encoding='utf-8')))
num = lambda r, ks: {k: float(r[k]) for k in ks}
payload = {
    'schema_version': 'disease_medicine_outlook_v1',
    'status': 'candidate_territory_need_outlook',
    'evidence': 'outputs/disease_outlook_20261123',
    'decision': '033',
    'month': src['month'],
    'label': src['label'],
    'stage1_sha256': src['stage1_sha256'],
    'protocol_sha256': src['protocol_sha256'],
    'protocol_status': 'source_checked_not_clinically_reviewed',
    'cases': [{k: c[k] for k in ('province', 'disease', 'basis', 'cases_low', 'cases_mid', 'cases_high', 'cases_per_100k_mid')} for c in src['cases']],
    'province_need': [{'province': r['province'], 'disease': r['disease'], 'generic': r['generic'], 'product': r['product'], 'unit': r['unit'],
                       'catalogue_status': r['catalogue_status'], 'protocol_verification': r['protocol_verification'],
                       **num(r, ('units_low', 'units_mid', 'units_high'))} for r in need],
    'evidence_types': {'dengue_cases': 'forecast_without_weather_skill', 'leptospirosis_cases': 'risk_calendar_scenario',
                       'typhoid_cases': 'risk_calendar_scenario', 'need': 'proxy_scenario'},
    'sales_forecast': False,
    'procurement_approved': False,
}
raw = json.dumps(payload, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
(OUT / 'outlook_table_payload.json').write_text(raw, encoding='utf-8')
print(hashlib.sha256(raw.encode('utf-8')).hexdigest())
