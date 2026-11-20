import os,subprocess,json,datetime,shutil
from pathlib import Path
root=Path.cwd();out=root/'outputs/final_qa_panels_20261031'; rows=[]
def run(label,args,cwd=root,extra=None):
 env=os.environ.copy();env.update(extra or {});start=datetime.datetime.now(datetime.timezone.utc).isoformat()
 r=subprocess.run(args,cwd=cwd,env=env,text=True,encoding='utf8',errors='replace',stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 (out/(label+'.log')).write_text(r.stdout,encoding='utf8');rows.append(dict(label=label,argv=args,cwd=str(cwd),environment=extra or {},start_utc=start,end_utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),exit=r.returncode));(out/'commands.json').write_text(json.dumps(rows,indent=2),encoding='utf8');print(label,r.returncode,flush=True)

rows=json.loads((out/'commands.json').read_text())
run('abc-correct-final-fixture',['node','frontend/e2e/abc-research-contracts.cjs','outputs/wp6_abc_ui_20261031/stage-final/response.json'])
