"""Independent Decimal source reconciliation and statistics-based STL checks."""
from decimal import Decimal
from pathlib import Path
from statistics import pvariance
import hashlib,json
root=Path('outputs/area_stl_verification_20261102')
data=json.loads((root/'live-source.json').read_text(encoding='utf-8-sig'))
original=json.loads(Path('outputs/area_coverage_20261102/live-source.json').read_text(encoding='utf-8-sig'))
analysis=json.loads((root/'stl-analysis.json').read_text(encoding='utf-8-sig'))
rows=data['area_months'];checks=0
D=lambda v:Decimal(v) if v is not None else Decimal(0)
for source in original['rows']:
    actual=next(r for r in rows if r['area']==source['normalized_area'] and r['period']==source['period'])
    for key in ['records','net_eligible_records','margin_eligible_records','unreviewed_records']:
        assert actual[key]==int(source[key]);checks+=1
    for key in ['net_sales_php','gross_profit_php','margin_revenue_basis_php']:
        assert actual[key]==source[key];checks+=1
comparisons=[]
for area in ['QUEZON','BATANGAS']:
    target=[r for r in rows if r['area']==area and '2026-01'<=r['period']<='2026-09']
    prior=[r for r in rows if r['area']==area and '2025-01'<=r['period']<='2025-09']
    assert len(target)==len(prior)==9;checks+=1
    amounts={k:str(sum((D(r[k]) for r in target),Decimal(0))) for k in ['net_sales_php','gross_profit_php','margin_revenue_basis_php']}
    previous=sum((D(r['net_sales_php']) for r in prior),Decimal(0));current=Decimal(amounts['net_sales_php'])
    comparisons.append(dict(area=area,**amounts,previous_net_sales_php=str(previous),change_php=str(current-previous),growth_pct=str(100*(current-previous)/previous),gross_margin_pct=str(100*Decimal(amounts['gross_profit_php'])/Decimal(amounts['margin_revenue_basis_php']))))
for s in analysis['series']:
    members=s['members']
    for month in s['calendar']:
        values=[r['net_sales_php'] for r in rows if r['area'] in members and r['period']==month['period'] and r['net_sales_php'] is not None]
        expected=sum(map(Decimal,values)) if values else None
        assert (Decimal(month['net_sales_php']) if month['net_sales_php'] is not None else None)==expected;checks+=1
    for segment in s['fitted_segments']:
        points=[p for p in s['components'] if p['segment_start']==segment['start'] and p['segment_end']==segment['end']]
        assert len(points)==segment['months']>=36;checks+=1
        for p in points:
            assert abs(Decimal(p['observed_net_sales_php'])-sum((Decimal(str(p[k])) for k in ['trend_php','seasonal_php','residual_php']),Decimal(0)))<Decimal('0.000001');checks+=1
        residual=pvariance(p['residual_php'] for p in points)
        for key,field in [('trend_strength','trend_php'),('seasonal_strength','seasonal_php')]:
            denominator=pvariance(p[field]+p['residual_php'] for p in points)
            expected=None if denominator==0 else max(0,1-residual/denominator)
            assert expected is None and segment[key] is None or abs(expected-segment[key])<1e-12;checks+=1
# The saved model binds its original serialized input, not this freshly formatted read.
staged_path=Path('outputs/delivery_area_20261102/live-source.json')
assert analysis['input_sha256']==hashlib.sha256(staged_path.read_bytes()).hexdigest();checks+=1
staged=json.loads(staged_path.read_text(encoding='utf-8-sig'))
# New API coverage summaries are not inputs to the frozen fit. The numerical
# input arrays, source/mapping contract and comparison/rollup policy must match.
for key in ['area_months','regional','comparison_policy','rollup']:
    assert staged[key]==data[key];checks+=1
for coverage in data['coverage']:
    members=coverage['members']
    selected=[r for r in rows if r['area'] in members]
    observed=sorted({r['period'] for r in selected if r['net_sales_php'] is not None})
    assert coverage['observed_months']==len(observed);checks+=1
    assert coverage['first_observed']==(observed[0] if observed else None);checks+=1
    assert coverage['latest_observed']==(observed[-1] if observed else None);checks+=1
    for key in ['net_sales_php','gross_profit_php','margin_revenue_basis_php']:
        values=[Decimal(r[key]) for r in selected if r[key] is not None]
        assert coverage['summary'][key]==(format(sum(values),'f') if values else None);checks+=1
result=dict(status='PASS_INDEPENDENT_DECIMAL',checks=checks,source_row_groups=len(rows),reconstruction_tolerance_php='0.000001',strength_tolerance=1e-12,comparisons=comparisons)
(root/'independent-checks.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(json.dumps(result))

# Actual browser-downloaded bytes: compare every monthly amount/count and STL point.
import csv,io
export_checks=0
export_root=root/'after-wait-browser'
assert export_root.is_dir()
for path in export_root.glob('*/area-monthly.csv'):
    exported=list(csv.DictReader(io.StringIO(path.read_text(encoding='utf-8-sig'))))
    assert len(exported)==24
    for r in exported:
        source=next((v for v in rows if v['area']==r['area'] and v['period']==r['period']),None)
        for target,key in [('records','records'),('net_eligible_records','net_eligible_records'),('net_sales_php','net_sales_php'),('supported_gross_profit_php','gross_profit_php'),('paired_margin_revenue_php','margin_revenue_basis_php'),('margin_eligible_records','margin_eligible_records')]:
            expected=source[key] if source else None
            assert r[target]==('' if expected is None else str(expected));export_checks+=1
        assert r['included_common_period']==r['included_matched_yoy']==str(r['period']<='2026-09').lower();export_checks+=1
for path in export_root.glob('*/area-stl.csv'):
    exported=list(csv.DictReader(io.StringIO(path.read_text(encoding='utf-8-sig'))));assert len(exported)==18
    for r in exported:
        p=next(p for s in analysis['series'] if s['area']==r['area'] for p in s['components'] if p['period']==r['period'])
        for key in ['observed_net_sales_php','trend_php','seasonal_php','residual_php']:
            assert abs(Decimal(r[key])-Decimal(str(p[key])))<Decimal('0.000001');export_checks+=1
result['downloaded_csv_checks']=export_checks
assert export_checks==480, 'Both current desktop/mobile native exports must be checked'
(root/'independent-checks.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(json.dumps(dict(downloaded_csv_checks=export_checks)))

