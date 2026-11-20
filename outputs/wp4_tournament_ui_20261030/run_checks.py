"""Timestamped scoped checks; preserve occupied destinations."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
import hashlib
import json
from pathlib import Path
import subprocess
from zoneinfo import ZoneInfo

p=Path(__file__).resolve().parent;root=p.parent.parent
jobs=[('backend-tests','backend',['node','--import','tsx','--test','tests/tournamentResearch.test.ts','tests/originalResearch.test.ts','tests/forecastEvidence.test.ts','tests/regionalDecisionBoard.test.ts','tests/regionalProductPriority.test.ts']),
 ('backend-types','.', ['node','backend/node_modules/typescript/bin/tsc','-p','backend/tsconfig.json','--noEmit']),
 ('script-types','.', ['node','backend/node_modules/typescript/bin/tsc','-p','backend/tsconfig.scripts.json']),
 ('frontend-types','.', ['node','frontend/node_modules/typescript/bin/tsc','-p','frontend/tsconfig.json','--noEmit']),
 ('frontend-lint','frontend',['node','node_modules/eslint/bin/eslint.js','app','components','hooks','lib','services','proxy.ts','next.config.mjs']),
 ('compiled-final','.', ['node','frontend/e2e/tournament-research-contracts.cjs','outputs/wp4_tournament_ui_20261030/staging/response.json','outputs/wp4_tournament_ui_20261030/compiled-final']),
 ('board-regression','.', ['node','frontend/e2e/regional-decision-board-contracts.cjs','outputs/wp2_regional_product_priority_20261030/live-final/board.json'])]
now=lambda:datetime.now(ZoneInfo('Asia/Manila')).isoformat()
def run(job):
 name,cwd,command=job;started=now();result=subprocess.run(command,cwd=root/cwd,capture_output=True,text=True,encoding='utf-8')
 target=p/(name+'.txt')
 with target.open('x',encoding='utf-8') as stream:stream.write(result.stdout+'\n'+result.stderr)
 print(name+': '+str(result.returncode),flush=True)
 return dict(name=name,cwd=cwd,command=command,started_at=started,finished_at=now(),exit_code=result.returncode,log=target.name)
assert not (p/'checks.json').exists()
with ThreadPoolExecutor(max_workers=3) as pool:results=list(pool.map(run,jobs))
code=['backend/src/tournamentResearch.ts','backend/src/server.ts','backend/scripts/stage-tournament-research.ts','backend/tests/tournamentResearch.test.ts','frontend/services/api/tournament-research.ts','frontend/hooks/use-dashboard-runtime.ts','frontend/e2e/tournament-research-contracts.cjs']
with (p/'checks.json').open('x',encoding='utf-8') as stream:json.dump(dict(results=results,code_sha256={name:hashlib.sha256((root/name).read_bytes()).hexdigest() for name in code}),stream,indent=2)
assert all(r['exit_code']==0 for r in results)
