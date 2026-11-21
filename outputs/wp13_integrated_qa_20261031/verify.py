"""Checks retained role/rollback receipts; no network or application imports."""
from pathlib import Path
import json,hashlib
P=Path(__file__).resolve().parent
load=lambda name:json.loads((P/name).read_text(encoding='utf-8-sig'))
r=load('role-matrix-final.json');assert r['status']=='PASS';assert len(r['observations'])==287;assert r['counts']['external']==0;assert r['counts']['auditAppend']==0
routes=['/api/sales/'+s for s in ['regional-source-review','regional-stl-review','regional-decision-board','current-source-research','rolling-source-research','tournament-research','abc-research','regional-php-research']]
observations=r['observations']
for route in routes+['/api/sales/planning-dated-review','/api/sales/planning-dated-select']:
 for actor in ['absent','invalid','unlinked','inactive','reset']:
  rows=[o for o in observations if o['actor']==actor and o['route']==route];assert len(rows)==1;assert rows[0]['status']==(403 if actor=='reset' else 401)
for route in routes:
 for actor in ['admin','manager','analyst','viewer','metadata_admin']:
  rows=[o for o in observations if o['actor']==actor and o['route']==route];assert len(rows)==1 and rows[0]['status']==503
  rows=[o for o in observations if o['actor']==actor and o['route']==route+'?year=2026'];assert len(rows)==1 and rows[0]['status']==400
rollback=load('rollback-final.json');assert rollback['status']=='PASS_ISOLATED_CODE_ROLLBACK_REAPPLY';assert rollback['real_external_writes']==0;assert len(rollback['observations'])==8
for phase,available in [('baseline',False),('upgrade',True),('rollback',False),('reapply',True)]:
 for actor in ['admin','viewer']:
  rows=[o for o in rollback['observations'] if o['phase']==phase and o['actor']==actor];assert len(rows)==1
  row=rows[0];assert row['existing_route_status']==503;assert row['regional_route_status']==(503 if available else 404)
  assert row['server_sha256']==rollback['current_sha256' if available else 'baseline_sha256']
checks=load('checks.json')
for name,digest in checks['checked_files_sha256'].items():assert hashlib.sha256((P.parent.parent/name).read_bytes()).hexdigest()==digest,name
assert load('browser-access.json')['final_repaired_native_scope_verified'] is False
print(json.dumps({'status':'PASS_RETAINED_QA_RECEIPT_RECONCILIATION','http_observations':287,'rollback_phases':4,'checked_workspace_files':len(checks['checked_files_sha256']),'live_role_or_native_acceptance':False}))
