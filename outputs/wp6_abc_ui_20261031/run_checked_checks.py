"""Timestamped scoped checks; preserve occupied destinations."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
import hashlib
import json
from pathlib import Path
import subprocess
from zoneinfo import ZoneInfo

p=Path(__file__).resolve().parent;root=p.parent.parent
jobs=[('python-abc','.', ['python','-X','utf8','-m','unittest','services.tests.test_abc_protocol','services.tests.test_abc_evaluation','services.tests.test_package_abc_research','-v']),('backend-tests','backend',['node','--import','tsx','--test','tests/abcResearch.test.ts','tests/tournamentResearch.test.ts','tests/originalResearch.test.ts','tests/forecastEvidence.test.ts','tests/regionalDecisionBoard.test.ts','tests/regionalProductPriority.test.ts']),
 ('backend-types','.', ['node','backend/node_modules/typescript/bin/tsc','-p','backend/tsconfig.json','--noEmit']),
 ('script-types','.', ['node','backend/node_modules/typescript/bin/tsc','-p','backend/tsconfig.scripts.json']),
 ('frontend-types','.', ['node','frontend/node_modules/typescript/bin/tsc','-p','frontend/tsconfig.json','--noEmit']),
 ('frontend-lint','frontend',['node','node_modules/eslint/bin/eslint.js','app','components','hooks','lib','services','proxy.ts','next.config.mjs']),
 ('compiled-checked','.', ['node','frontend/e2e/abc-research-contracts.cjs','outputs/wp6_abc_ui_20261031/stage-final/response.json','outputs/wp6_abc_ui_20261031/compiled-checked']),
 ('board-regression','.', ['node','frontend/e2e/regional-decision-board-contracts.cjs','outputs/wp2_regional_product_priority_20261030/live-final/board.json'])]
now=lambda:datetime.now(ZoneInfo('Asia/Manila')).isoformat()
def run(job):
 name,cwd,command=job;started=now();result=subprocess.run(command,cwd=root/cwd,capture_output=True,text=True,encoding='utf-8')
 target=p/('checked-'+name+'.txt')
 with target.open('x',encoding='utf-8') as stream:stream.write(result.stdout+'\n'+result.stderr)
 print(name+': '+str(result.returncode),flush=True)
 return dict(name=name,cwd=cwd,command=command,started_at=started,finished_at=now(),exit_code=result.returncode,log=target.name)
assert not (p/'checked-checks.json').exists()
with ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(run,jobs))
code=['frontend/services/api/descriptive-products-runtime.ts', 'backend/src/abcResearch.ts', 'backend/src/server.ts', 'backend/scripts/stage-abc-research.ts', 'backend/tests/abcResearch.test.ts', 'frontend/services/api/abc-research-model.ts', 'frontend/services/api/abc-research-panel.ts', 'frontend/hooks/use-dashboard-runtime.ts', 'frontend/e2e/abc-research-contracts.cjs', 'services/analytics_service/jobs/package_abc_research.py', 'services/tests/test_package_abc_research.py']
with (p/'checked-checks.json').open('x',encoding='utf-8') as stream:json.dump(dict(results=results,code_sha256={name:hashlib.sha256((root/name).read_bytes()).hexdigest() for name in code}),stream,indent=2)
assert all(r['exit_code']==0 for r in results)
