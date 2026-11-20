import sys,os,json,runpy
from pathlib import Path
sys.path.insert(0,str(Path.cwd()))
root=Path.cwd()/'outputs';seen=set();sink=open(os.environ['MEDSHIELD_FIXTURE_TRACE'],'a',encoding='utf-8')
def audit(event,args):
 if event!='open' or not args or not isinstance(args[0],(str,bytes,os.PathLike)):return
 try:
  p=Path(args[0]).resolve()
  mode=args[1]
  if not p.is_relative_to(root) or 'ci_fixture_packaging_20261031' in p.parts or p in seen or not p.is_file():return
  if isinstance(mode,str) and any(v in mode for v in ('w','a','x')):return
  seen.add(p);sink.write(json.dumps(str(p))+'\n');sink.flush()
 except (OSError,ValueError):pass
sys.addaudithook(audit)
sys.argv=['unittest','discover','-s','services/tests','-v']
runpy.run_module('unittest',run_name='__main__')
