from pathlib import Path
import subprocess,json
p=Path('outputs/connection_recovery_20261105');base=(p/'synthetic.cjs').read_text(encoding='utf-8');results=[]
for mode,numbers in [('baseline',[2,3]),('revised',[1,2,3])]:
 for n in numbers:
  name=f'synthetic-{mode}-{n}'
  s=base.replace('synthetic-baseline.json',name+'.json')
  if mode=='revised':s=s.replace('const server=http.createServer(',"const server=require('./backend/dist/httpServer.js').createGatewayHttpServer(")
  script=p/(name+'.cjs');script.write_text(s,encoding='utf-8')
  run=subprocess.run(['node',str(script)],capture_output=True,text=True)
  (p/(name+'.log')).write_text(run.stdout+run.stderr,encoding='utf-8')
  record=json.loads((p/(name+'.json')).read_text());events=record['events'];last=next(e for e in reversed(events) if e['event'] in ['PASS','FAIL']);results.append({'mode':mode,'trial':n,'result':last,'node':record['node'],'keepAliveTimeout':record['keepAliveTimeout']});print(mode,n,last['event'],flush=True)
(p/'matched-trials.json').write_text(json.dumps(results,indent=2)+'\n',encoding='utf-8')
