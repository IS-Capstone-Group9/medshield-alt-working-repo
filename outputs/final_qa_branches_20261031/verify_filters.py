from pathlib import Path
from decimal import Decimal
import csv,json,re,hashlib,datetime
p=Path('outputs/final_qa_branches_20261031');f=p/'custom-ten-day-actual.csv';rows=list(csv.DictReader(f.open(encoding='utf-8-sig',newline='')));assert len(rows)==10
assert [r['period'] for r in rows]==['2025-01-'+str(n).zfill(2) for n in range(1,11)]
assert [r['prior_period'] for r in rows]==['2024-01-'+str(n).zfill(2) for n in range(1,11)]
for r in rows:
 assert r['sector']=='All' and r['comparison_mode']=='yoy' and r['Financial scope']=='itemized' and r['Contracts excluded']=='true' and r['Financial release approved']=='false' and r['Forecast approval']=='false'
 assert r['study_scope']=='Study 2017–2025' and r['selected_period']=='Jan 1, 2025 – Jan 10, 2025'
 assert bool(r['net_sales'])==(r['observation_status']=='actual')
filters=json.loads((p/'filters.json').read_text());short=next(x['observed'] for x in filters if x['case'].startswith('ten-day'))
sums={}
for field,index in [('net_sales',0),('gross_profit',1)]:
 total=sum((Decimal(r[field]) for r in rows if r[field]),Decimal(0));display=Decimal(re.sub(r'[^0-9.-]','',short['kpis'][index]));assert abs(total-display)<=Decimal('.5'),(field,total,display);sums[field]={'csv_sum':str(total),'ui_rounded_value':str(display),'tolerance_php':'.5'}
valid=filters[1]['observed']
for i in [2,3]:
 row=filters[i]['observed'];assert row['error'] and row['start']==valid['start'] and row['end']==valid['end'] and row['summary']==valid['summary'] and row['kpis']==valid['kpis']
assert '1 Oct 2025 – 31 Dec 2025' in filters[0]['observed']['summary']
assert filters[-1]['observed']['kpis'][0]=='No observations' and filters[-1]['observed']['kpis'][1]=='Unavailable'
(p/'filter-download-verification.json').write_text(json.dumps({'status':'PASS_SCOPED_NATIVE_FILTER_EXPORT','at':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).isoformat(),'filter_cases':len(filters),'actual_export_rows':len(rows),'calendar_dates_and_prior_year':True,'candidate_approval_scope_metadata':True,'blank_missing_not_zero':True,'ui_export_rounded_total_comparison':sums,'csv_sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'limit':'Actual UI/download parity and scope checks; not new backend/model or business acceptance.'},indent=2),encoding='utf8');print('Six native filter cases and10 actual CSV rows pass scope, missing-data, metadata and rounded-total parity checks.')
