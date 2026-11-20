"""Independent arithmetic against retained, hash-pinned source/components."""
import csv
from datetime import datetime
from decimal import Decimal
import hashlib
import json
from pathlib import Path
from statistics import pvariance
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
checks = 0


def check(condition, message):
    global checks
    if not condition:
        raise AssertionError(message)
    checks += 1


source_path = ROOT/'outputs/so1_regional_stl_20261028/source.json'
analysis_path = ROOT/'outputs/so1_regional_stl_20261028/analysis.json'
check(hashlib.sha256(source_path.read_bytes()).hexdigest() == '946a0e92017e64720a36bf3845162821991dc0e2989e4a35cabe1c0e985e740e', 'source hash')
check(hashlib.sha256(analysis_path.read_bytes()).hexdigest() == 'b681c59b6fa1365d82c5a5b04d740ff43b6c3bdba661d6877b158f5b5d0e712f', 'component hash')
source, analysis = (json.loads(p.read_bytes()) for p in (source_path,analysis_path))
result = json.loads((HERE/'results.json').read_bytes())
check(result['input_sha256'] == hashlib.sha256(source_path.read_bytes()).hexdigest(), 'result input')
check(result['source'] == source['source'] and result['publication_approved'] is False, 'binding and approval')
check(sum(Decimal(r['net_sales_php']) for r in result['annual'] if r['net_sales_php'] is not None) == Decimal(source['company']['net_sales_php']), 'annual conservation')
for out in result['annual']:
    rows = [r for r in source['months'] if r['region']==out['region'] and r['period'][:4]==out['year']]
    for original, reported in [('net_sales_php','net_sales_php'),('gross_profit_php','gross_margin_php'),('margin_revenue_basis_php','margin_revenue_basis_php')]:
        values = [Decimal(r[original]) for r in rows if r[original] is not None]
        check((sum(values,Decimal(0)) if values else None) == (Decimal(out[reported]) if out[reported] is not None else None), reported)
    prior = {r['period'][5:]:Decimal(r['net_sales_php']) for r in source['months'] if r['region']==out['region'] and r['period'][:4]==str(int(out['year'])-1) and r['net_sales_php'] is not None}
    current = {r['period'][5:]:Decimal(r['net_sales_php']) for r in rows if r['net_sales_php'] is not None}
    common = sorted(set(prior)&set(current))
    check(out['matched_months']==';'.join(common), 'exact matched months')
    b = sum((prior[m] for m in common),Decimal(0))
    a = sum((current[m] for m in common),Decimal(0))
    expected = 100*(a-b)/b if common and b else None
    check(expected==(Decimal(out['matched_yoy_pct']) if out['matched_yoy_pct'] is not None else None), 'matched YoY')
    if out['region']=='CALABARZON' and out['year']=='2026':
        check(abs(expected-Decimal('2.21'))<Decimal('.005'), 'retained known YoY')
for out in result['strengths']:
    series = next(s for s in analysis['series'] if s['region']==out['region'])
    points = series['components']
    if not points:
        check(out['trend_strength'] is None and out['seasonal_strength'] is None, 'short series stays unavailable')
        continue
    residual = [r['residual_php'] for r in points]
    for field, output in [('trend_php','trend_strength'),('seasonal_php','seasonal_strength')]:
        denominator = pvariance([r[field]+r['residual_php'] for r in points])
        expected = max(0,1-pvariance(residual)/denominator) if denominator else None
        check(abs(expected-out[output])<1e-12, 'independent variance strength')
    for row in points:
        check(abs(float(row['observed_net_sales_php'])-row['trend_php']-row['seasonal_php']-row['residual_php'])<1e-6, 'reconstruction')
check(len(result['coverage'])==351, 'complete regional calendar')
for field, name in [('annual','T1.1_regional_annual_summary.csv'),('coverage','T1.2_calendar_coverage_matrix.csv'),('strengths','T1.3_stl_strength_and_peaks.csv')]:
    with (HERE/name).open(encoding='utf-8',newline='') as handle:
        rows = list(csv.DictReader(handle))
    check(len(rows)==len(result[field]), 'CSV population')
    for a,b in zip(rows,result[field]):
        check(a=={k:'' if v is None else str(v) for k,v in b.items()}, 'JSON/CSV parity')
for name in ['F1.1_regional_monthly_trends.png','F1.2_stl_decomposition_panels.png','F1.3_seasonal_index_heatmap.png']:
    check((HERE/name).read_bytes().startswith(b'\x89PNG'), 'figure PNG')
receipt = dict(status='PASS_OFFLINE_REGIONAL_ARITHMETIC', checks=checks,
               checked_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),
               dataset_id=source['source']['dataset_id'], policy_version=source['source']['policy_version'],
               evidence_label='Derived', tolerance_php=1e-6,
               limitations=['Retained capture, no fresh Databricks query.', 'New strength API/UI publication and full WP1 acceptance remain unverified.'])
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
print(json.dumps(receipt))
