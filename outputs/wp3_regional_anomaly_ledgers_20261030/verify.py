"""Independent signed ledger/group arithmetic; no report implementation import."""
import csv,hashlib,json
from decimal import Decimal
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
source=json.loads((HERE/'source.json').read_bytes());result=json.loads((HERE/'results.json').read_bytes());checks=0
assert hashlib.sha256((HERE/'source.json').read_bytes()).hexdigest()==result['capture_sha256']
assert hashlib.sha256((ROOT/'services/analytics_service/jobs/report_anomaly_ledgers.py').read_bytes()).hexdigest()==result['report_code_sha256']
assert hashlib.sha256((ROOT/'backend/scripts/extract-regional-anomaly-ledgers.ts').read_bytes()).hexdigest()==source['extractor_sha256']
assert hashlib.sha256((ROOT/'outputs/wp3_diagnostic_drivers_20261030/results.json').read_bytes()).hexdigest()==source['anomaly_report_sha256']
assert source['source']==result['source'] and source['source']['fact_version']==0 and source['warehouse_writes']==0
assert len({r['source_record_id'] for c in source['captures'] for r in c['rows']})==len(result['ledger'])==863
for capture,control in zip(source['captures'],result['controls']):
    rows=capture['rows'];eligible=[r for r in rows if r['net_eligible']=='true'];groups={}
    assert hashlib.sha256(capture['sql'].encode()).hexdigest()==capture['sql_sha256'];checks+=1
    total=sum((Decimal(r['net_sales']) for r in eligible),Decimal(0));negative=sum((Decimal(r['net_sales']) for r in eligible if Decimal(r['net_sales'])<0),Decimal(0))
    assert total==Decimal(capture['expected']['net_sales_php'])==Decimal(control['eligible_net_sales']);checks+=1
    assert len(rows)==control['records']==capture['expected']['records'] and len(eligible)==control['net_eligible_records'];checks+=1
    assert negative==Decimal(control['negative_eligible_net_sales']) and total-negative==Decimal(control['nonnegative_eligible_net_sales']);checks+=1
    for row in rows:
        ledger=next(r for r in result['ledger'] if r['source_record_id']==row['source_record_id'])
        assert all(ledger[k]==v for k,v in row.items());checks+=1
        assert ledger['eligible_net_sales']==(str(Decimal(row['net_sales'])) if row['net_eligible']=='true' else None);checks+=1
    for row in eligible:
        dr=row['dr_number'];key=json.dumps(['missing_dr',row['source_record_id']] if dr is None or not dr.strip() else ['area_dr',row['area'],dr],ensure_ascii=False,separators=(',',':'))
        net,ids=groups.setdefault(key,[Decimal(0),[]]);groups[key][0]=net+Decimal(row['net_sales']);ids.append(row['source_record_id'])
    ranked=sorted(groups,key=lambda key:(-abs(groups[key][0]),key))[:5]
    actual=[g for g in result['top5_groups'] if g['period']==capture['period']]
    assert ranked==[g['group_key'] for g in actual];checks+=1
    for i,g in enumerate(actual,1):
        assert Decimal(g['eligible_net_sales'])==groups[g['group_key']][0] and set(g['source_record_ids'])==set(groups[g['group_key']][1]);checks+=1
        assert g['rank_abs_signed_net']==i;checks+=1
    top=sum((groups[k][0] for k in ranked),Decimal(0));absolute=sum((abs(g[0]) for g in groups.values()),Decimal(0))
    assert Decimal(control['top5_signed_net'])==top and Decimal(control['other_signed_net'])==total-top;checks+=1
    assert Decimal(control['absolute_group_net_sales'])==absolute;checks+=1
    assert Decimal(control['top5_absolute_group_net_share'])==sum((abs(groups[k][0]) for k in ranked),Decimal(0))/absolute;checks+=1
with (HERE/'T3.2_anomaly_month_controls.csv').open(encoding='utf-8-sig',newline='') as f:csvcontrols=list(csv.DictReader(f))
assert [r['eligible_net_sales'] for r in csvcontrols]==[r['eligible_net_sales'] for r in result['controls']]
with (HERE/'T3.2b_source_ledger.csv').open(encoding='utf-8-sig',newline='') as f:csvledger=list(csv.DictReader(f))
assert len(csvledger)==863 and {r['source_record_id'] for r in csvledger}=={r['source_record_id'] for r in result['ledger']}
assert result['causal_attribution'] is False and result['customer_identity_verified'] is False and result['business_publication_approved'] is False
receipt=dict(status='PASS_ANOMALY_GOLD_LEDGER_INDEPENDENT_RECONCILIATION',checks=checks,months=len(source['captures']),records=863,warehouse_writes=0,customer_or_causal_claim=False)
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
