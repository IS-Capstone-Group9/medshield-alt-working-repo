from pathlib import Path
import json,hashlib,csv
from collections import defaultdict
from decimal import Decimal
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent
live=OUT/'live-source.json'
p=live if live.exists() else ROOT/'outputs/so1_regional_connection_20261027/source.json'
s=json.loads(p.read_text(encoding='utf-8-sig'))
m=s.get('mappings') or json.loads((ROOT/'outputs/so1_regional_connection_20261027/mapping.json').read_text())['mappings']
m={x['recorded_label']:x for x in m}
by=defaultdict(list)
for r in s['rows']: by[r['normalized_area']].append(r)
assert len({(r['normalized_area'],r['period']) for r in s['rows']})==len(s['rows'])
results=[]
def mid(p): return int(p[:4])*12+int(p[5:])-1
for label,rs in sorted(by.items()):
 obs=sorted(r['period'] for r in rs if int(r['net_eligible_records'])>0)
 runs=[]
 for period in obs:
  if not runs or mid(period)!=mid(runs[-1][-1])+1:runs.append([])
  runs[-1].append(period)
 longest=max(runs,key=len,default=[])
 periods=set(obs)
 matched={str(y):sum(f'{y}-{mo:02d}' in periods and f'{y-1}-{mo:02d}' in periods for mo in range(1,13)) for y in [2025,2026]}
 current=[r for r in rs if r['period'].startswith('2026-')]
 results.append(dict(area=label,confirmed_delivery=label in m,province=m.get(label,{}).get('province'),region=m.get(label,{}).get('region'),records=sum(int(r['records']) for r in rs),net_sales_php=str(sum((Decimal(r['net_sales_php'] or '0') for r in rs),Decimal(0))),observed_months=len(obs),first=obs[0] if obs else None,last=obs[-1] if obs else None,longest_contiguous_months=len(longest),longest_start=longest[0] if longest else None,longest_end=longest[-1] if longest else None,stl_history_36_months=len(longest)>=36,matched_months_2025=matched['2025'],matched_months_2026=matched['2026'],records_2026=sum(int(r['records']) for r in current),net_sales_2026=str(sum((Decimal(r['net_sales_php'] or '0') for r in current),Decimal(0)))))
assert sum(x['records'] for x in results)==40171
assert sum((Decimal(x['net_sales_php']) for x in results),Decimal(0))==Decimal('638015351.53')
receipt=dict(source_file=str(p.relative_to(ROOT)),source_sha256=hashlib.sha256(p.read_bytes()).hexdigest(),live_read=live.exists(),area_month_groups=len(s['rows']),controls={'records':40171,'net_sales_php':'638015351.53','unique_area_months':True},areas=results,limitations=['STL history eligibility only; no area model fitted.','No missing-month zero imputation.','Matched-month counts are calendar availability, not approved financial publication.','Channel labels do not establish geography.'])
(OUT/'coverage.json').write_text(json.dumps(receipt,indent=2)+'\n')
with (OUT/'coverage.csv').open('w',newline='',encoding='utf-8-sig') as f:
 w=csv.DictWriter(f,fieldnames=list(results[0]));w.writeheader();w.writerows(results)
print(json.dumps({'live':live.exists(),'areas':results},indent=2))
