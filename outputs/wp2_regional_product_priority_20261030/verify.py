"""Separate Decimal/grouping reconciliation of fresh Gold aggregates, ranked labels and exports."""
import argparse
import csv
import hashlib
import json
from collections import defaultdict
from decimal import Decimal as D
from pathlib import Path

p=Path(__file__).resolve().parent
root=p.parent.parent
parser=argparse.ArgumentParser()
parser.add_argument('--execution',default='live-final')
args=parser.parse_args()
execution=p/args.execution
load=lambda name:json.loads((execution/name).read_text(encoding='utf-8-sig'))
financial,aggregate,priority,board,capture=[load(name+'.json') for name in ['financial','aggregate','priority','board','capture']]
checks=0
def check(ok):
    global checks
    assert ok
    checks+=1
compact=lambda value:json.dumps(value,ensure_ascii=False,separators=(',',':'))
sha=lambda value:hashlib.sha256(value.encode('utf-8')).hexdigest()
check(priority['source']==financial['source']==board['source'])
check(priority['query_sha256']==sha(aggregate['sql']))
check(priority['aggregate_sha256']==sha(compact(aggregate['rows'])))
check('VERSION AS OF 0' in aggregate['sql'])
for flag in ['product_identity_approved','units_approved','clinical_priority','financial_publication_approved','procurement_execution_approved']:
    check(priority[flag] is False)
for name,digest in capture['code_sha256'].items():
    check(hashlib.sha256((root/'backend'/name).read_bytes()).hexdigest()==digest)
mapping={r['recorded_label']:r['region'] for r in financial['mappings']}
controls=defaultdict(list)
keys=set()
for row in aggregate['rows']:
    check(row['area'] in mapping)
    key=(row['area'],row['period'],row['product'])
    check(key not in keys)
    keys.add(key)
    controls[(mapping[row['area']],row['period'])].append(row)
expected={(m['region'],m['period']):m for m in financial['months'] if m['region'] in set(mapping.values()) and int(m['period'][:4]) in [priority['base_year'],priority['target_year']]}
check(set(controls)==set(expected))
for key,rows in controls.items():
    m=expected[key]
    for field in ['records','net_eligible_records','margin_eligible_records','unreviewed_records']:
        check(sum(int(r[field]) for r in rows)==m[field])
    for field in ['net_sales_php','gross_profit_php','margin_revenue_basis_php']:
        values=[D(r[field]) for r in rows if r[field] is not None]
        check((sum(values) if values else None)==(D(m[field]) if m[field] is not None else None))
for region in priority['regions']:
    available={period[5:] for (r,period),m in expected.items() if r==region['region'] and int(period[:4])==priority['base_year'] and m['net_sales_php'] is not None}
    matched=sorted(period[5:] for (r,period),m in expected.items() if r==region['region'] and int(period[:4])==priority['target_year'] and m['net_sales_php'] is not None and period[5:] in available)
    check(region['matched_months']==matched)
    for year,field in [(priority['base_year'],'base_unreviewed_records'),(priority['target_year'],'target_unreviewed_records')]:
        expected_unreviewed=sum(m['unreviewed_records'] for (r,period),m in expected.items() if r==region['region'] and int(period[:4])==year and period[5:] in matched) if matched else None
        check(region[field]==expected_unreviewed)
    products=defaultdict(lambda:defaultdict(list))
    for (r,period),rows in controls.items():
        if r==region['region'] and period[5:] in matched:
            for row in rows:
                if int(row['net_eligible_records']):
                    products[row['product']][int(period[:4])].append(row)
    summaries={name:{year:dict(net=sum(D(row['net_sales_php']) for row in values),records=sum(int(row['net_eligible_records']) for row in values),months=len(set(row['period'] for row in values))) for year,values in by_year.items()} for name,by_year in products.items()}
    positive=sorted([name for name,s in summaries.items() if s.get(priority['target_year'],{}).get('net',D(0))>0],key=lambda name:(-summaries[name][priority['target_year']]['net'],name))
    check(region['recorded_products']==len(products))
    check(region['positive_products']==len(positive))
    check([r['product'] for r in region['top_products']]==positive[:5])
    if matched:
        pos=sum(summaries[name][priority['target_year']]['net'] for name in positive)
        neg=sum(s.get(priority['target_year'],{}).get('net',D(0)) for s in summaries.values() if s.get(priority['target_year'],{}).get('net',D(0))<=0)
        check(D(region['positive_product_net_sales_php'])==pos)
        check(D(region['nonpositive_product_net_sales_php'])==neg)
        check(pos+neg==D(region['target_net_sales_php']))
    else:
        check(region['status']=='unavailable' and region['target_net_sales_php'] is None)
    for row in region['top_products']:
        target=summaries[row['product']][priority['target_year']]
        base=summaries[row['product']].get(priority['base_year'])
        check(D(row['target_net_sales_php'])==target['net'])
        check(row['target_records']==target['records'] and row['target_observed_months']==target['months'])
        check((D(row['base_net_sales_php']) if row['base_net_sales_php'] is not None else None)==(base['net'] if base else None))
        check((D(row['change_php']) if row['change_php'] is not None else None)==(target['net']-base['net'] if base else None))
    board_row=next(r for r in board['rows'] if r['region']==region['region'] and r['domain']=='product_priority')
    check(board_row['status']==region['status'])
    check(board_row['matched_months']==matched)
    target_quality=region['target_unreviewed_records'] if region['target_unreviewed_records'] is not None else 'unavailable'
    base_quality=region['base_unreviewed_records'] if region['base_unreviewed_records'] is not None else 'unavailable'
    check(f'Unreviewed-export records in matched target/prior windows: {target_quality}/{base_quality}.' in board_row['reason'])
    for row in region['top_products']:
        check(row['product'] in board_row['findings'] and row['target_net_sales_php'] in board_row['findings'])
check(board['schema_version']=='regional_decision_board_v2')
check(len(board['rows'])==18 and len(board['columns'])==17)
for record in board['records']:
    check(record[-4:]==['regional_decision_board_v2',priority['policy'],priority['query_sha256'],priority['aggregate_sha256']])
for dirname in ['compiled-quality','native-final']:
    csvfile=p/dirname/'board.csv'
    check(csvfile.is_file())
    if csvfile.exists():
        with csvfile.open(encoding='utf-8-sig',newline='') as stream:
            records=list(csv.reader(stream))
        check(records[0]==board['columns'])
        check(records[1:]==board['records'])
        dom=p/dirname/('rendered-table.json' if dirname.startswith('compiled') else 'table.json')
        check(dom.is_file())
        if dom.exists():
            check(json.loads(dom.read_text(encoding='utf-8'))==board['records'])
print(json.dumps(dict(status='PASS_INDEPENDENT_GOLD_PRODUCT_PRIORITY_AND_BOARD',checks=checks,aggregate_groups=len(aggregate['rows']),source='fresh_read_only_Gold_capture',publication_approved=False,company_unit_or_clinical_priority=False)))
