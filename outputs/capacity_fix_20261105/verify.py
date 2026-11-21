import json,hashlib,re
from pathlib import Path
from datetime import datetime,timezone
p=Path(__file__).resolve().parent;root=p.parent.parent
r=json.loads((p/'recovery-live.json').read_text(encoding='utf-8'))
assert r['status']=='PASS_FOCUSED_LIVE'
assert len(r['reads'])==3 and all(x['status']==200 for x in r['reads'])
assert r['anonymous_status']==401 and r['owned_servers_stopped']
assert all(hashlib.sha256((root/'backend/src'/f).read_bytes()).hexdigest()==h for f,h in r['source_hashes'].items())
tests=(p/'recovery-gateway-tests.log').read_text(encoding='utf-8');assert '# pass 148' in tests and '# fail 0' in tests
browser=(p/'recovery-focused-browser.log').read_text(encoding='utf-8');assert '3 passed' in browser and not re.search(r'^\s*x\s+\d+',browser,re.M)
hashfile=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
frontend=root/'outputs/operational_steps_20261105/production/frontend'
prior=json.loads((root/'outputs/operational_steps_20261105/live/source-before.json').read_text())
frontend_keys=[f for f in prior if f.startswith('frontend/') and not f.startswith('frontend/e2e/') and f!='frontend/playwright.config.ts']
assert all(hashfile(root/f)==prior[f]==hashfile(frontend/f[9:]) for f in frontend_keys)
report={'status':'PASS_FOCUSED_CAPACITY_RECOVERY','checked_at':datetime.now(timezone.utc).isoformat(),'gateway_tests':148,'focused_live_browser_cases':3,'cold_concurrent_reads':r['reads'],'source_files_checked':len(r['source_hashes']),'frontend_sources_checked':len(frontend_keys),'frontend_build':'inherited isolated production artifact, exact source hashes matched','gateway_build':'fresh TypeScript isolated compilation','compiled_sha256':{f.relative_to(p).as_posix():hashfile(f) for f in (p/'recovery-backend/dist').rglob('*') if f.is_file()},'changed_source_sha256':{f:hashfile(root/f) for f in ['backend/src/catalogPages.ts','backend/src/databricksDashboard.ts','backend/src/originalItemizedSource.ts','backend/tests/catalogPages.test.ts','backend/tests/originalItemizedSource.test.ts']},'review':'self-review','admission_profile':{'local_setting':6,'generic_unset_default':3,'catalog_workers':4,'page_rows':2000},'timeouts_relaxed':False,'warehouse_capacity_changed':False,'deployed':False,'limitation':'One cold concurrent trial plus three focused live cases; full 43-case suite and sustained multi-user load not rerun. Read timings are observations, not a latency guarantee. No model accuracy change.'}
(p/'verification.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8');print(json.dumps({k:v for k,v in report.items() if k not in ['compiled_sha256','changed_source_sha256']}))
