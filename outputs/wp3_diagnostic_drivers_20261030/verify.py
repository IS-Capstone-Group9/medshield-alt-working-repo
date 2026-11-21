"""Separate statistics/Decimal verification of retained regional residual exceptions."""
from datetime import datetime
from decimal import Decimal
import csv
import hashlib
import json
import math
from pathlib import Path
from statistics import median
from zoneinfo import ZoneInfo

ROOT=Path(__file__).resolve().parent
checks=0


def require(ok,message):
    global checks
    checks+=1
    if not ok:raise ValueError(message)


def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()


def table(name):
    with (ROOT/name).open(encoding='utf-8',newline='') as handle:return list(csv.DictReader(handle))


def main():
    manifest=json.loads((ROOT/'manifest.json').read_text(encoding='utf-8'))
    for name,expected in manifest['inputs'].items():require(sha(Path(name))==expected,'Retained input hash')
    for name,expected in manifest['code'].items():require(sha(Path(name))==expected,'Checked implementation hash')
    for name,expected in manifest['files'].items():require(sha(ROOT/name)==expected,'Output hash '+name)
    require(set(manifest['inputs'].values())=={
        '946a0e92017e64720a36bf3845162821991dc0e2989e4a35cabe1c0e985e740e',
        'b681c59b6fa1365d82c5a5b04d740ff43b6c3bdba661d6877b158f5b5d0e712f'},'Pinned retained source/analysis')
    result=json.loads((ROOT/'results.json').read_text(encoding='utf-8'))
    source=json.loads(Path(result['source_path']).read_text(encoding='utf-8'))
    analysis=json.loads(Path(result['analysis_path']).read_text(encoding='utf-8'))
    require(result['source']==analysis['source']==source['source'],'Regional dataset/policy/mapping source binding')
    require(analysis['input_sha256']==result['source_sha256'],'Analysis/source identity')
    region=next(s for s in analysis['series'] if s['region']=='CALABARZON')
    components=region['components']
    require(len(components)==81 and len(region['fitted_segments'])==1,'Exactly one 81-month retained fit')
    values=[float(r['residual_php']) for r in components]
    center=median(values);mad=median(abs(value-center) for value in values);scale=mad*1.4826
    require(scale>0,'Robust scale is available')
    rows=table('T3.2_stl_residual_anomaly_dr_log.csv')
    require(len(rows)==81 and len({r['period'] for r in rows})==81,'Unique monthly residual output')
    source_months={(r['region'],r['period']):r for r in source['months']}
    flagged=[];errors=[]
    for row,component in zip(rows,components):
        require(row['period']==component['period'] and row['region']=='CALABARZON','Monthly source identity')
        require(row['segment_start']=='2020-01' and row['segment_end']=='2026-09','Retained fit scope')
        expected=(float(component['residual_php'])-center)/scale
        require(math.isclose(float(row['robust_z']),expected,rel_tol=0,abs_tol=1e-12),'Separate robust z arithmetic')
        is_flagged=abs(expected)>3
        require((row['anomaly']=='True')==is_flagged,'Strict anomaly threshold')
        if is_flagged:flagged.append(row['period'])
        require(row['dr_number']=='' and row['dr_linkage_status']=='UNAVAILABLE_NOT_EXTRACTED','No fabricated transaction link')
        require(row['evidence_label']=='Derived' and row['dataset_id']==source['source']['dataset_id']
                and row['policy_version']==source['source']['policy_version'],'Diagnostic provenance')
        observed=Decimal(component['observed_net_sales_php'])
        require(observed==Decimal(source_months['CALABARZON',row['period']]['net_sales_php']),'Monthly observed source reconciliation')
        error=abs(observed-sum((Decimal(str(component[k])) for k in ('trend_php','seasonal_php','residual_php')),Decimal(0)))
        errors.append(error);require(error<Decimal('.000001'),'Retained STL component reconstruction')
    require(result['flagged_periods']==flagged and result['flagged_points']==len(flagged),'Machine-readable anomaly summary')
    require(math.isclose(result['median_residual_php'],center,abs_tol=1e-9)
            and math.isclose(result['mad_php'],mad,abs_tol=1e-9),'Median/MAD summary')
    readiness=table('T3.0_regional_residual_readiness.csv')
    for row in readiness:
        series=next(s for s in analysis['series'] if s['region']==row['region'])
        require(int(row['residual_points'])==len(series['components']),'Regional fitted-point availability')
        if not series['components']:require(row['status']=='UNAVAILABLE_NO_QUALIFYING_CONTIGUOUS_SEGMENT','Missing regional fits stay unavailable')
    pvm=table('T3.1_pvm_readiness.csv');ccf=table('T3.3_ccf_disease_rainfall_readiness.csv')
    require(len(pvm)==1 and pvm[0]['status']=='UNAVAILABLE' and all(pvm[0][key]=='' for key in
        ('price_effect','volume_effect','interaction_effect')),'No fabricated PVM effects')
    require(len(ccf)==1 and ccf[0]['status']=='UNAVAILABLE' and all(ccf[0][key]=='' for key in
        ('pearson_r','spearman_rho','q_value')),'No fabricated external correlations')
    require(result['pvm_available'] is False and result['ccf_available'] is False
            and result['dr_linkage_available'] is False and result['publication_approved'] is False,'Unverified work and approval stay unavailable')
    report=dict(status='PASS_INDEPENDENT_RETAINED_RESIDUAL_RECONCILIATION',
        checked_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),checks=checks,
        residual_points=len(rows),flagged_points=len(flagged),flagged_periods=flagged,
        maximum_reconstruction_error_php=str(max(errors)),new_stl_fits=0,warehouse_queries_this_run=0,
        publication_approved=False,manifest_sha256=sha(ROOT/'manifest.json'))
    (ROOT/'verification.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(report))


if __name__=='__main__':main()
