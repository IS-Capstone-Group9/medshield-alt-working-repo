"""Independent source-row aggregation and financial classification reconciliation."""
from collections import defaultdict
import csv
from datetime import datetime
from decimal import Decimal
import hashlib
import json
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT=Path(__file__).resolve().parent
checks=0


def require(ok,message):
    global checks
    checks+=1
    if not ok:raise ValueError(message)


def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()


def read_csv(name):
    with (ROOT/name).open(encoding='utf-8',newline='') as f:return list(csv.DictReader(f))


def main():
    manifest=json.loads((ROOT/'manifest.json').read_text(encoding='utf-8'))
    source_path=Path(manifest['source_path'])
    require(digest(source_path)==manifest['source_sha256']=='9c48b9da2353d184420f1c5dea0713b7360d09130520e44d87384ef88f531673','Source identity')
    require(digest(Path(manifest['code_path']))==manifest['code_sha256'],'Checked report code')
    for name,expected in manifest['files'].items():require(digest(ROOT/name)==expected,'Artifact hash '+name)
    source=json.loads(source_path.read_text(encoding='utf-8'))
    result=json.loads((ROOT/'results.json').read_text(encoding='utf-8'))
    data=source['queries']['products']['rows']
    sums=defaultdict(Decimal)
    negative=defaultdict(Decimal)
    names={}
    for row in data:
        key=row['product_key'];names[key]=row['normalized_product']
        sums[key]+=Decimal(row['revenue'] or '0')
        negative[key]+=Decimal(row['negative_revenue'] or '0')
        require(Decimal(row['revenue'] or '0')==Decimal(row['positive_revenue'] or '0')+Decimal(row['negative_revenue'] or '0'),'Per-source signed components')
        require(int(row['quantity_records'])==0 and row['recorded_quantity'] is None,'No approved quantity in capture')
    total=sum(sums.values(),Decimal(0))
    controls=sum((Decimal(row['revenue'] or '0') for row in source['queries']['controls']['rows']),Decimal(0))
    require(total==controls==Decimal('638015351.53'),'Product/control signed conservation')
    require(sum(int(r['records']) for r in data)==40171,'Source record control')
    require(sum(int(r['revenue_records']) for r in data)==39286,'Revenue eligibility control')
    denominator=sum((value for value in sums.values() if value>0),Decimal(0))
    # Separate direct cumulative-cutoff implementation, with no report imports.
    classified={};running=Decimal(0)
    for key in sorted(sums,key=lambda k:(-sums[k],names[k])):
        amount=sums[key]
        classified[key]=('Unclassified' if amount<=0 else
                         'A' if running/denominator<Decimal('.8') else
                         'B' if running/denominator<Decimal('.95') else 'C')
        if amount>0:running+=amount
    rows=read_csv('T2.0_financial_product_classes.csv')
    require(len(rows)==len(sums)==5693,'One class per exact recorded label')
    require(len({r['product_key'] for r in rows})==len(rows),'Unique recorded-label output')
    observed=defaultdict(Decimal)
    counts=defaultdict(int)
    for row in rows:
        key=row['product_key'];require(row['abc']==classified[key],'ABC cutoff crossing')
        require(Decimal(row['net_sales'])==sums[key],'Per-label net amount')
        require(Decimal(row['negative_adjustments'])==negative[key],'Per-label adjustments')
        require(row['xyz']=='Unavailable_Unreviewed_Presentation_And_Quantity' and row['recorded_quantity']=='','No fabricated XYZ/quantity')
        require(row['evidence_label']=='Derived' and row['dataset_id']==source['release']['dataset_id'],'Product provenance')
        observed[row['abc']]+=Decimal(row['net_sales']);counts[row['abc']]+=1
    matrix=read_csv('T2.1_abc_xyz_matrix_summary.csv')
    require(len(matrix)==4,'Only available financial ABC classes')
    for row in matrix:
        require(Decimal(row['net_sales'])==observed[row['abc']],'Class conservation')
        require(int(row['recorded_label_count'])==counts[row['abc']],'Class count')
        require(row['mean_margin_pct']=='','No fabricated margin')
    require(sum(observed.values(),Decimal(0))==total,'All classes including Unclassified conserve signed net')
    months=source['queries']['company_months']['rows']
    common=sorted({r['month'][5:7] for r in months if r['month'][:4]=='2025'} &
                  {r['month'][5:7] for r in months if r['month'][:4]=='2026'})
    require(common==result['matched_months_2025_2026'],'Matched calendar-month intersection')
    change=defaultdict(lambda:defaultdict(Decimal))
    for row in source['queries']['comparison_months']['rows']:
        year=row['month'][:4]
        require(year in ('2025','2026'),'Comparison-year scope')
        if row['month'][5:7] in common:change[row['product_key']][year]+=Decimal(row['revenue'] or '0')
    top=read_csv('T2.2_top_products_and_matched_declines.csv')
    require(len(top)==40,'Top-contribution and decline tables')
    expected_top=sorted(sums,key=lambda k:(-sums[k],names[k]))[:20]
    require([r['product_key'] for r in top if r['section']=='top_20_full_history_contributors']==expected_top,'Top contributors')
    decline=sorted(change,key=lambda k:(change[k]['2026']-change[k]['2025'],k))[:20]
    require([r['product_key'] for r in top if r['section']=='largest_20_matched_2025_2026_recorded_declines']==decline,'Largest recorded declines')
    for row in top:
        if row['section']!='largest_20_matched_2025_2026_recorded_declines':continue
        values=change[row['product_key']]
        require(Decimal(row['matched_base_net'])==values['2025'] and Decimal(row['matched_target_net'])==values['2026'],'Matched amounts')
        require(Decimal(row['matched_delta_net'])==values['2026']-values['2025'],'Matched signed change')
    account=read_csv('T2.3_derived_account_readiness.csv')
    require(len(account)==1 and account[0]['status']=='UNAVAILABLE' and account[0]['derived_account_key']=='','No invented accounts')
    require(result['xyz_available'] is False and result['account_linkage_available'] is False and result['publication_approved'] is False,'Readiness/approval flags')
    require(result['signed_net_sales']==str(total) and result['abc_counts']==dict(counts),'Machine-readable totals')
    report=dict(status='PASS_INDEPENDENT_FINANCIAL_ABC_AND_READINESS_RECONCILIATION',
        checked_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),checks=checks,
        source_product_aggregates=len(data),recorded_labels=len(sums),signed_net_sales=str(total),
        class_counts=dict(counts),xyz_verified=False,accounts_verified=False,
        warehouse_queries_this_run=0,publication_approved=False,manifest_sha256=digest(ROOT/'manifest.json'))
    (ROOT/'verification.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
    print(json.dumps(report))


if __name__=='__main__':main()
