from pathlib import Path
import subprocess,json,datetime
r=Path.cwd();o=r/'outputs/final_qa_branches_20261031';rows=[]
for label,args,cwd in [('types',['cmd','/c','npx tsc --noEmit'],r/'frontend'),('lint',['cmd','/c','npm run lint'],r/'frontend'),('navigation',['node','frontend/e2e/dashboard-navigation-contracts.cjs'],r),('hook',['node','frontend/e2e/dashboard-runtime-lifecycle.cjs',str(o/'hook.json')],r)]:
 start=datetime.datetime.now(datetime.timezone.utc).isoformat();p=subprocess.run(args,cwd=cwd,text=True,encoding='utf8',errors='replace',stdout=subprocess.PIPE,stderr=subprocess.STDOUT);(o/(label+'.log')).write_text(p.stdout,encoding='utf8');rows.append({'label':label,'argv':args,'cwd':str(cwd),'start_utc':start,'end_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'exit':p.returncode});(o/'repair-commands.json').write_text(json.dumps(rows,indent=2),encoding='utf8');print(label,p.returncode,flush=True)
