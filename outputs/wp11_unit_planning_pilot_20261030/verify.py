"""Independent source, conservation, policy and Monte Carlo summary arithmetic."""
from collections import defaultdict
from decimal import Decimal
import csv,hashlib,json,math
from pathlib import Path
from statistics import mean,median

HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
checks=0
def check(value,message):
    global checks
    if not value:raise AssertionError(message)
    checks+=1
def close(a,b,tolerance=1e-10):
    return a is None and b is None or a is not None and b is not None and abs(a-b)<=tolerance*max(1,abs(b))
def quantile(values,p):
    ordered=sorted(values);position=(len(ordered)-1)*p;low=math.floor(position);high=math.ceil(position)
    return ordered[low]+(position-low)*(ordered[high]-ordered[low])

registration=json.loads((HERE/'execution/registration.json').read_bytes())
for name,expected in registration['code_sha256'].items():check(hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==expected,'code '+name)
check(hashlib.sha256((ROOT/'config/planning_assumptions.json').read_bytes()).hexdigest()==registration['register_sha256'],'register')
source_path=HERE/'inherited/source.json';source=json.loads(source_path.read_bytes())
check(hashlib.sha256(source_path.read_bytes()).hexdigest()==registration['source_sha256'],'source')
check(hashlib.sha256((HERE/'inherited/user-confirmation.json').read_bytes()).hexdigest()==registration['confirmation_sha256'],'confirmation')
pilot=json.loads((HERE/'execution/pilot.json').read_bytes())
result=json.loads((HERE/'execution/results.json').read_bytes())
monthly=defaultdict(Decimal)
labels={'BUPIRIGHT','BUPIRIGHT 5MG/ML 0.5% IN 8% 4ML'}
for row in source['queries']['detail']['rows']:
    if row['normalized_product'] in labels and row['raw_area']=='HOSPITAL' and '2025-04'<=row['date'][:7]<='2026-09':
        monthly[row['date'][:7]]+=Decimal(row['recorded_quantity'])
check({**pilot['training'],**pilot['evaluation']}=={p:int(v) for p,v in monthly.items()},'exact source months/quantities')
check(len(pilot['training'])==12 and len(pilot['evaluation'])==6,'split')
check(max(pilot['training'])<min(pilot['evaluation']),'temporal split')
initial=math.ceil(sum(pilot['training'].values())/12)
check(pilot['simulation_inputs']['initial_lots'][0]['units']==initial,'opening origin-only seed')
for policy in pilot['policy_origins']:
    history=[int(monthly[p]) for p in sorted(monthly) if p<policy['target_period']]
    check(close(policy['forecast_ampoules'],sum(history[-6:])/6),'origin-local mean6')
    check(policy['origin_period']<policy['target_period'],'origin precedes target')
raw=json.loads((HERE/'execution/run-metrics.json').read_bytes())['rows']
check(len(raw)==27000,'1000 runs x9 scenarios x3 policies')
groups=defaultdict(list)
for row in raw:
    evaluation=row['evaluation'];totals=row['totals'];days=row['evaluated_days']
    check(totals['initial']+totals['receipts']-totals['consumed']-totals['expired']>=0,'run final-stock conservation nonnegative')
    expected_stock=evaluation['closing_sum']/days
    check(close(row['mean_daily_closing_stock'],expected_stock),'mean daily inventory')
    supply=evaluation['opening']+evaluation['receipts']
    measures=dict(wastage_pct=100*evaluation['expired']/supply if supply else None,
        unit_fill_rate_pct=100*evaluation['consumed']/evaluation['demand'] if evaluation['demand'] else None,
        annualized_turnover=evaluation['consumed']*365/days/expected_stock if expected_stock else None,
        stockout_days_per_year=evaluation['stockout_days']*365/days)
    for name,value in measures.items():check(close(row[name],value),'per-run '+name)
    check(evaluation['demand']==sum(pilot['evaluation'].values()),'monthly aggregate preserved in daily disaggregation')
    groups[(row['shelf_days'],row['lead_days'],row['policy'])].append(row)
for summary in result['rows']:
    rows=groups[(summary['shelf_days'],summary['lead_days'],summary['policy'])]
    values=[r[summary['metric']] for r in rows if r[summary['metric']] is not None]
    check(summary['runs']==1000 and summary['defined_runs']==len(values),'support')
    for name,expected in [('mean',mean(values)),('median',median(values)),('simulation_p025',quantile(values,.025)),('simulation_p975',quantile(values,.975))]:
        check(close(summary[name],expected),'independent summary '+name)
ledgers=json.loads((HERE/'execution/sample-ledgers.json').read_bytes())['rows']
for sample in ledgers:
    monthly_daily=defaultdict(int)
    for day,row in zip(sample['dates'],sample['daily']):
        check(row['opening']+row['receipts']-row['consumed']-row['expired']==row['closing'],'sample exact daily conservation')
        check(row['demand']==row['consumed']+row['lost_sales_units'],'sample demand accounting')
        monthly_daily[day[:7]]+=row['demand']
    check(dict(monthly_daily)==pilot['evaluation'],'sample month conservation')
    for row in sample['lot_ledger']:
        check(row['opening']+row['receipts']-row['consumed']-row['expired']==row['closing'],'sample exact lot conservation')
    check(sample['totals']['initial']+sample['totals']['receipts']-sample['totals']['consumed']-sample['totals']['expired']==sample['daily'][-1]['closing'],'sample run conservation')
for filename,expected_rows in [('T11.1_policy_comparison_simulation_quantiles.csv',12),('T11.2_shelf_lead_sensitivity.csv',108)]:
    with (HERE/'execution'/filename).open(encoding='utf-8-sig',newline='') as handle:rows=list(csv.DictReader(handle))
    check(len(rows)==expected_rows,'CSV population')
    for row in rows:
        summary=next(r for r in result['rows'] if str(r['shelf_days'])==row['shelf_days'] and str(r['lead_days'])==row['lead_days'] and r['policy']==row['policy'] and r['metric']==row['metric'])
        check(close(float(row['mean']),summary['mean']),'CSV numerical parity')
        check(row['dataset_id']==pilot['dataset_id'] and row['evidence_label']=='Simulated','CSV provenance')
check(result['operational_approval'] is False and result['runs']==1000,'no approval')
receipt=dict(status='PASS_BOUNDED_UNIT_PILOT_ARITHMETIC',checks=checks,runs_per_policy_cell=1000,policy_runs=27000,
             real_company_inventory_outcome=False,source='retained_Gold_and_scoped_user_unit_confirmation')
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8');print(json.dumps(receipt))
