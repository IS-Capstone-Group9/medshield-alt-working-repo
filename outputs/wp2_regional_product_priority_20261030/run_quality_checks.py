import json
import subprocess
from datetime import datetime,timezone,timedelta
from pathlib import Path
p=Path(__file__).resolve().parent
root=p.parent.parent
now=lambda:datetime.now(timezone(timedelta(hours=8))).isoformat()
commands=[
 ('quality-backend-tests',['node','--import','tsx','--test','tests/regionalProductPriority.test.ts','tests/regionalDecisionBoard.test.ts','tests/regionalSalesReview.test.ts','tests/regionalStlReview.test.ts','tests/regionalStrength.test.ts','tests/sourceMetadataHistory.test.ts'],root/'backend'),
 ('quality-backend-types',['node','backend/node_modules/typescript/bin/tsc','-p','backend/tsconfig.json','--noEmit'],root),
 ('quality-script-types',['node','backend/node_modules/typescript/bin/tsc','-p','backend/tsconfig.scripts.json'],root),
 ('quality-frontend-types',['node','frontend/node_modules/typescript/bin/tsc','-p','frontend/tsconfig.json','--noEmit'],root),
 ('quality-frontend-lint',['node','node_modules/eslint/bin/eslint.js','app','components','hooks','lib','services','proxy.ts','next.config.mjs'],root/'frontend'),
 ('quality-compiled-v2',['node','frontend/e2e/regional-decision-board-contracts.cjs','outputs/wp2_regional_product_priority_20261030/live-final/board.json','outputs/wp2_regional_product_priority_20261030/compiled-quality'],root),
 ('quality-compiled-v1',['node','frontend/e2e/regional-decision-board-contracts.cjs'],root),
 ('quality-independent',['python','-X','utf8','outputs/wp2_regional_product_priority_20261030/verify.py'],root),
]
receipts=[]
for name,cmd,cwd in commands:
 start=now()
 r=subprocess.run(cmd,cwd=cwd,capture_output=True)
 (p/(name+'.txt')).write_bytes(r.stdout+r.stderr)
 receipts.append(dict(name=name,command=cmd,cwd=str(cwd.relative_to(root)),started_at=start,finished_at=now(),exit_code=r.returncode,evidence=name+'.txt'))
 (p/'quality-checks.json').write_text(json.dumps(receipts,indent=2),encoding='utf-8')
 print(name+': exit '+str(r.returncode),flush=True)
 if r.returncode:raise SystemExit(r.returncode)
