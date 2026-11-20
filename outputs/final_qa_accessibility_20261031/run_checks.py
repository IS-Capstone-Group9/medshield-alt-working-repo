from pathlib import Path
import subprocess,json,datetime
r=Path.cwd();o=r/'outputs/final_qa_accessibility_20261031';rows=[]
for label,args,cwd in [('types',['cmd','/c','npx tsc --noEmit'],r/'frontend'),('lint',['cmd','/c','npm run lint'],r/'frontend'),('installer-lifetimes',['node','frontend/e2e/panel-request-lifetimes.cjs',str(o/'installer-lifetimes.json')],r)]:
 start=datetime.datetime.now(datetime.timezone.utc).isoformat();p=subprocess.run(args,cwd=cwd,text=True,encoding='utf8',errors='replace',stdout=subprocess.PIPE,stderr=subprocess.STDOUT);(o/(label+'.log')).write_text(p.stdout,encoding='utf8');rows.append({'label':label,'argv':args,'cwd':str(cwd),'start_utc':start,'end_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'exit':p.returncode});(o/'commands.json').write_text(json.dumps(rows,indent=2),encoding='utf8');print(label,p.returncode,flush=True)
