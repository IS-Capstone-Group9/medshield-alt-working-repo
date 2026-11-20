import json,re,hashlib
from pathlib import Path
from datetime import datetime,timezone
p=Path(__file__).resolve().parent
root=p.parent.parent
read=lambda n: json.loads((p/n).read_text(encoding='utf-8'))
checks=[]
def check(label,value):
 checks.append({'check':label,'pass':bool(value)})
 assert value,label
before=read('live/source-before.json')
check('427 initial source hashes unchanged',len(before)==427 and all(hashlib.sha256((root/f).read_bytes()).hexdigest()==h for f,h in before.items()))
check('initial execution source stable',before==read('live/source-after.json'))
check('remaining execution source stable',before==read('remaining/source-before.json')==read('remaining/source-after.json'))
for run in ['live','remaining']:
 plan=read(run+'/plan.json')
 check(run+' compiled sources bound',plan['checked_frontend_sources']==150 and plan['checked_gateway_sources']==82)
 exec=read(run+'/execution.json')
 for r in exec['runs']:
  if r['name'] in ['frontend-types','frontend-lint','csv-binding-regression']:
   check(run+' '+r['name'],r['exit_code']==0)
build=(p/'production/frontend/production-build.log').read_text(encoding='utf-8')
check('fresh production optimized build completed','Compiled successfully' in build and 'Generating static pages' in build)
gateway=(p/'gateway-tests.log').read_text(encoding='utf-8')
check('146 gateway tests pass','# pass 146' in gateway and '# fail 0' in gateway)
independent=read('live/independent-verification.json')
check('11283 independent reconciliation checks',independent['checks']==11283 and independent['historical_csv_downloads']==18)
counts={}
for label,file in [('core','live/browser-core.log'),('remaining','remaining/browser.log')]:
 log=(p/file).read_text(encoding='utf-8')
 counts[label]={'passed':len(re.findall(r'^\s*ok\s+\d+ ',log,re.M)),'failed':len(re.findall(r'^\s*x\s+\d+ ',log,re.M))}
 check(label+' final test summary exists',bool(re.search(r'\d+ passed',log)))
check('original core failure retained',counts['core']=={'passed':5,'failed':1})
check('37 remaining cases accounted',sum(counts['remaining'].values())==37)
profile=read('data-reliability-review.json')
check('107 observed months retained',profile['observed_months']==107 and profile['last_month']=='2026-09')
target=read('accuracy-target-review.json')
check('90 historical groups zero meet illustrative screen',target['complete_development_groups']==90 and target['qualifying_groups']==0)
client=read('client-review.json')
check('no fabricated client responses/acceptance',not client['business_approval'] and all(t['actual_response'] is None and t['accepted'] is None for t in client['tasks']))
pilot=read('pilot-protocol.json')
check('no pilot execution or assumed real inputs',pilot['purchase_execution'] is False and all(pilot[k] is None for k in ['inventory_snapshot','supplier_evidence','lead_time_evidence','expiry_lot_evidence','cost_pack_evidence','decision_error_limits','approved_by','actual_start','observed_outcomes']))
probe=read('isolated-source-probe.json')
report={'checked_at':datetime.now(timezone.utc).isoformat(),'report_integrity':'PASS','operational_readiness':'NEEDS_FIX_LIVE_CAPACITY','checks':checks,'browser':counts,'gateway_tests_passed':146,'independent_numerical_checks':11283,'client_acceptance':'NOT_EXECUTED','pilot':'NOT_EXECUTED','new_model_fits':0,'accuracy_improvement_established':False,'production_deployment':False,'source_probe_evidence':'isolated-source-probe.json','next_action':'Backend/operations resolve source admission/warehouse capacity and rerun failed live checks; client/operations supply actual acceptance and compatible pilot inputs.'}
(p/'verification.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='checks'}))
