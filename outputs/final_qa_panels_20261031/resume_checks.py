import os,subprocess,json,datetime,shutil
from pathlib import Path
root=Path.cwd();out=root/'outputs/final_qa_panels_20261031'; rows=[]
def run(label,args,cwd=root,extra=None):
 env=os.environ.copy();env.update(extra or {});start=datetime.datetime.now(datetime.timezone.utc).isoformat()
 r=subprocess.run(args,cwd=cwd,env=env,text=True,encoding='utf8',errors='replace',stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 (out/(label+'.log')).write_text(r.stdout,encoding='utf8');rows.append(dict(label=label,argv=args,cwd=str(cwd),environment=extra or {},start_utc=start,end_utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),exit=r.returncode));(out/'commands.json').write_text(json.dumps(rows,indent=2),encoding='utf8');print(label,r.returncode,flush=True)

rows=json.loads((out/'commands.json').read_text())
run('panels-final',['node','frontend/e2e/panel-request-lifetimes.cjs',str(out/'panels-final.json')])
run('abc-final',['node','frontend/e2e/abc-research-contracts.cjs','outputs/wp6_abc_ui_20261031/staging/response.json'])
run('common',['node','frontend/e2e/common-request-cancellation.cjs',str(out/'common.json')])
run('planning-client',['node','frontend/e2e/request-cancellation-contracts.cjs',str(out/'planning-client.json')])
run('hook',['node','frontend/e2e/dashboard-runtime-lifecycle.cjs',str(out/'hook.json')])
run('types',['cmd','/c','npx tsc --noEmit'],root/'frontend')
run('lint',['cmd','/c','npm run lint'],root/'frontend')
