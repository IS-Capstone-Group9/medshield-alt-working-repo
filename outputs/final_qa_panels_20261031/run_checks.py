import os,subprocess,json,datetime,shutil
from pathlib import Path
root=Path.cwd();out=root/'outputs/final_qa_panels_20261031'; rows=[]
def run(label,args,cwd=root,extra=None):
 env=os.environ.copy();env.update(extra or {});start=datetime.datetime.now(datetime.timezone.utc).isoformat()
 r=subprocess.run(args,cwd=cwd,env=env,text=True,encoding='utf8',errors='replace',stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 (out/(label+'.log')).write_text(r.stdout,encoding='utf8');rows.append(dict(label=label,argv=args,cwd=str(cwd),environment=extra or {},start_utc=start,end_utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),exit=r.returncode));(out/'commands.json').write_text(json.dumps(rows,indent=2),encoding='utf8');print(label,r.returncode,flush=True)
run('baseline-panels',['node','frontend/e2e/panel-request-lifetimes.cjs'],extra={'QA_SOURCE_ROOT':str(out/'before')})
run('panels',['node','frontend/e2e/panel-request-lifetimes.cjs',str(out/'panels.json')])
run('ledger-weather',['node','frontend/e2e/ledger-weather-lifetimes.cjs',str(out/'ledger-weather.json')])
run('dated',['node','--import','./backend/node_modules/tsx/dist/loader.mjs','frontend/e2e/dated-capacity-contracts.cjs',str(out/'dated')])
run('tournament',['node','frontend/e2e/tournament-research-contracts.cjs','outputs/wp4_tournament_ui_20261030/staging/response.json'])
run('abc',['node','frontend/e2e/abc-research-contracts.cjs','outputs/wp6_abc_ui_20261031/staging/response.json'])
for name,source in [('regional','outputs/so1_regional_connection_20261027'),('original','outputs/original_research_connection_20261027'),('rolling','outputs/rolling_research_connection_20261027')]:
 dest=out/name;dest.mkdir(exist_ok=True);shutil.copyfile(root/source/'actual-response.json',dest/'actual-response.json')
 if name=='regional':run(name,['node','frontend/e2e/regional-sales-contracts.cjs'],extra={'REGIONAL_REVIEW_DIRECTORY':str(dest),'REGIONAL_STL_TEST':'1'})
 else:run(name,['node','frontend/e2e/'+name+'-research-contracts.cjs'],extra={'QA_EVIDENCE_DIRECTORY':str(dest)})
run('common',['node','frontend/e2e/common-request-cancellation.cjs',str(out/'common.json')])
run('planning-client',['node','frontend/e2e/request-cancellation-contracts.cjs',str(out/'planning-client.json')])
run('hook',['node','frontend/e2e/dashboard-runtime-lifecycle.cjs',str(out/'hook.json')])
run('types',['cmd','/c','npx tsc --noEmit'],root/'frontend')
run('lint',['cmd','/c','npm run lint'],root/'frontend')
