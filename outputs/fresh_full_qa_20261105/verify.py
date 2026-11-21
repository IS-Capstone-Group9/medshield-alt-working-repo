from pathlib import Path
import json,re,hashlib
from datetime import datetime,timezone
p=Path(__file__).resolve().parent;root=p.parent.parent;out=p/'full'
read=lambda f:json.loads(f.read_text(encoding='utf-8'))
before=read(out/'source-before.json');after=read(out/'source-after.json')
assert before==after and all(hashlib.sha256((root/f).read_bytes()).hexdigest()==h for f,h in before.items())
execution=read(out/'execution.json');assert 'finished_at' in execution
assert re.search(r'^DATABRICKS_QUERY_CONCURRENCY=6\s*$',(root/'backend/.env').read_text(encoding='utf-8'),re.M)
recovery=read(root/'outputs/capacity_fix_20261105/verification.json')
assert all(hashlib.sha256((root/'outputs/capacity_fix_20261105'/f).read_bytes()).hexdigest()==h for f,h in recovery['compiled_sha256'].items())
counts={}
for name in ['browser-core','browser']:
 log=(out/(name+'.log')).read_text(encoding='utf-8')
 counts[name]={'passed':len(re.findall(r'^\s*ok\s+\d+ ',log,re.M)),'failed':len(re.findall(r'^\s*x\s+\d+ ',log,re.M))}
 assert re.search(r'\d+ passed',log)
assert sum(sum(v.values()) for v in counts.values())==43
source=read(out/'source-reads.json');assert len(source['reads'])==4 and all(r['status']==200 for r in source['reads']) and source['anonymous_research_status']==401
gateway=(p/'gateway-tests.log').read_text(encoding='utf-8');assert '# pass 148' in gateway and '# fail 0' in gateway
independent=read(out/'independent-verification.json');assert independent['checks']==11283 and independent['historical_csv_downloads']==18
runs={r['name']:r['exit_code'] for r in execution['runs']}
for name in ['frontend-types','frontend-lint','csv-binding-regression']:assert runs[name]==0
plan=read(out/'plan.json');assert plan['inherited_build_execution']=={'frontend':True,'gateway':True}
report={'checked_at':datetime.now(timezone.utc).isoformat(),'status':'PASS_FULL_BROWSER_AND_GATEWAY' if all(v['failed']==0 for v in counts.values()) and all(v==0 for v in runs.values()) else 'NEEDS_REVIEW','browser':counts,'planned_browser_cases':43,'gateway_tests_passed':148,'independent_checks_passed':11283,'application_test_config_hashes_checked':len(before),'source_dataset':independent['dataset_id'],'source_fact_version':independent['fact_version'],'builds':'inherited source-matched isolated production frontend and compiled gateway; test executions fresh','runs':runs,'source_reads':source,'local_admission_slots':6,'review_mode':'self-review','new_runtime_changes':False,'full_production_readiness':False,'limitations':['43 named browser cases, not every repository test','Browser run includes live-source and isolated fixture/pure cases','Sustained multi-user load and latency target acceptance not established','No hosted deployment, client acceptance, model promotion or accuracy improvement'],'evidence':['full/execution.json','full/browser-core.log','full/browser.log','gateway-tests.log','full/independent-verification.json']}
load=read(p/'bounded-load.json');assert 'finished_at' in load
report['bounded_load']=load
retry=p/'bounded-load-retry.json'
if retry.exists():
 diagnostic=read(retry);assert 'finished_at' in diagnostic;report['bounded_load_diagnostic_retry']=diagnostic
if load['status']!='PASS_BOUNDED_TWO_CLIENT_READS':report['status']='NEEDS_REVIEW_BOUNDED_LOAD'
(p/'verification.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8');print(json.dumps(report))
