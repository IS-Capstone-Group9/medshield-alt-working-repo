from pathlib import Path
import hashlib,json,datetime,subprocess,re
r=Path(__file__).resolve().parents[2];o=Path(__file__).resolve().parent
checks=[]
def check(name,condition):
 checks.append({'check':name,'pass':bool(condition)})
 if not condition: raise AssertionError(name)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
s=json.loads((o/'startup.json').read_text());native=json.loads((o/'native-records.json').read_text());by={x['name']:x for x in native}
for group in ['source','protected']:
 for name,h in s[group].items():check(group+':'+name,sha(r/name)==h)
for name,wh in [('desktop-expanded-keyboard-preview-focus',(1706,960)),('desktop-collapsed-keyboard-preview-focus',(1706,960)),('tablet-open-keyboard-preview-focus',(824,1024)),('phone-open-keyboard-preview-focus',(392,844))]:
 v=by[name];a=v['preview'];check(name+':viewport',tuple(v['viewport'][k] for k in ['width','height'])==wh);check(name+':focus',v['focus']['tag']=='A' and v['focus']['name']=='Itemized sales preview' and 'solid' in v['focus']['outline']['outline']);check(name+':identity',a['count']==1 and a['name']=='Itemized sales preview' and a['title']==a['name'] and a['href']=='/itemized-preview');check(name+':icon-fits',a['icon']['rect']['left']>=a['rect']['left'] and a['icon']['rect']['right']<=a['rect']['right']);check(name+':no-overflow',not v['documentOverflow'])
 if 'collapsed' in name:check(name+':label-hidden',a['label']['style']['display']=='none')
 else:check(name+':label-fit',a['label']['rect']['height']<21 and a['label']['rect']['right']<=a['rect']['right'] and a['label']['scrollWidth']<=a['label']['clientWidth'])
for name in ['desktop-preview-route','tablet-preview-route','phone-preview-route','planning-departure-preview-unmounted','desktop-expanded-pointer-preview-route']:
 v=by[name];check(name+':route-and-teardown',v['url'].endswith('/itemized-preview') and v['roots']==0 and v['styles']==0)
check('phone-closed-inert',by['phone-ready-before-open']['preview']['inert'])
check('phone-closed-tab-main',by['phone-closed-tab-skips-sidebar']['focus']['id']=='salesScopeSelect')
spa=json.loads((o/'spa-navigation.json').read_text());check('nine-SPA-routes',len(spa)==9 and all(x['pass'] for x in spa))
plans=json.loads((o/'planning-remount.json').read_text());p=next(x for x in plans if x['name']=='final-desktop-planning');row=[i for i in p['inputs'] if i['id']=='' and i['type'] not in ['file','checkbox']];check('five-products-90-blank-row-fields',p['rows']==5 and len(row)==90 and all(i['blank'] for i in row));check('no-acknowledgment',all(not i['checked'] for i in p['inputs'] if i['type']=='checkbox'));check('disabled-export',p['export']==[{'disabled':True}]);check('no-solved-result','Not solved' in p['summary']);check('ready-one-owner',by['final-clean-ready-overview']['source']=='ready' and by['final-clean-ready-overview']['styles']==1 and by['final-clean-ready-overview']['roots']==1 and by['final-clean-ready-overview']['preview']['count']==1)
cleanup=json.loads((o/'cleanup.json').read_text());check('owned-tab-cleanup',cleanup['closed'] and cleanup['remainingTabs']==[])
for filename in ['README.md','PLAN.md','NATIVE_STEPS.md']:
 for target in re.findall(r'\]\(([^)]+)\)',(o/filename).read_text(encoding='utf-8')):
  if not re.match(r'[a-zA-Z]+:',target):check('link:'+filename+':'+target,(o/target.split('#')[0]).exists())
extra={str(p.relative_to(r)).replace('\\','/'):sha(p) for d in ['frontend/lib','frontend/components'] for p in (r/d).rglob('*') if p.is_file() and p.suffix in ['.ts','.tsx','.css']};extra['frontend/app/globals.css']=sha(r/'frontend/app/globals.css')
identity={'time':datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).isoformat(),'head':subprocess.check_output(['git','rev-parse','HEAD'],cwd=r,text=True).strip(),'source_sha256':s['source'],'additional_final_source_sha256':extra,'protected_sha256':s['protected'],'source_unchanged_from_startup':True,'source_changes_this_turn':[],'baseline_scope':'Startup161 production TS/TSX paths plus16 protected artifacts; additional lib/components/globals current hashes retained at final. No application source edits this turn.','data_identity':'Observed existing Gold candidate e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10; fact0; original_source_layers_v1_candidate_only. No new warehouse/model verification or pointer write.'}
(o/'identity.json').write_text(json.dumps(identity,indent=2),encoding='utf-8');result={'time':identity['time'],'checks':checks,'passed':len(checks),'failed':0,'scope':'Evidence consistency and file preservation; native observations occurred through browser tools. No actual spoken or hosted acceptance.'};(o/'verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8');print(json.dumps({'passed':len(checks),'failed':0,'source_unchanged':len(s['source']),'protected_unchanged':len(s['protected'])}))
