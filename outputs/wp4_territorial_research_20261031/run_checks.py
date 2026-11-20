from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
import hashlib
import json
from pathlib import Path
import subprocess
from zoneinfo import ZoneInfo

p=Path(__file__).resolve().parent;root=p.parent.parent
jobs=[('python-tests',['python','-X','utf8','-m','unittest','services.tests.test_territorial_forecast','services.tests.test_sales_external_tournament',
    'services.tests.test_predictive_sales_external_metrics','services.tests.test_unit_gold_extraction','services.tests.test_unit_prospective_issue','-v']),
    ('script-types',['node','backend/node_modules/typescript/bin/tsc','-p','backend/tsconfig.scripts.json'])]
now=lambda:datetime.now(ZoneInfo('Asia/Manila')).isoformat()
def run(job):
    name,command=job;started=now();result=subprocess.run(command,cwd=root,capture_output=True,text=True,encoding='utf-8')
    with (p/(name+'.txt')).open('x',encoding='utf-8') as stream:stream.write(result.stdout+'\n'+result.stderr)
    print(name+': '+str(result.returncode),flush=True)
    return dict(command=command,started_at=started,finished_at=now(),exit_code=result.returncode,log=name+'.txt')
assert not (p/'checks.json').exists()
with ThreadPoolExecutor(max_workers=2) as pool:results=list(pool.map(run,jobs))
files=['backend/scripts/capture-territorial-forecast-source.ts','services/analytics_service/territorial_forecast.py',
    'services/analytics_service/jobs/run_territorial_forecast.py','services/tests/test_territorial_forecast.py']
with (p/'checks.json').open('x',encoding='utf-8') as stream:json.dump(dict(results=results,code_sha256={name:hashlib.sha256((root/name).read_bytes()).hexdigest() for name in files}),stream,indent=2)
assert all(r['exit_code']==0 for r in results)
