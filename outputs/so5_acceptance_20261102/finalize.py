from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import json,hashlib,re,subprocess
root=Path.cwd();out=root/'outputs/so5_acceptance_20261102'
log=(out/'browser.log').read_text(encoding='utf-8-sig');assert re.search(r'\b17 passed\b',log) and re.search(r'\b1 failed\b',log),'Initial integrated browser outcomes not finalized'
assert 'current nine-page responsive accessibility audit' in log,'Expected initial failure identity missing'
retry=(out/'settled-accessibility.log').read_text(encoding='utf-8-sig');assert '1 passed' in retry,'Corrected settled-audit case not passed'
tap=(out/'backend-tests.tap').read_text(encoding='utf-8-sig');assert '# pass 97' in tap and '# fail 0' in tap
subprocess.run(['python','-X','utf8',str(out/'snapshot.py'),'after'],check=True)
subprocess.run(['python','-X','utf8',str(out/'verify_independent.py')],check=True)
after=json.loads((out/'source-after.json').read_text());assert after['changed_since_before']==['frontend/e2e/step3-accessibility-live.spec.ts']
for path in ['frontend-types.log','backend-types.log']:
 text=(out/path).read_text(encoding='utf-8-sig');assert not re.search(r'error TS\d+',text),path
assert not re.search(r'\b[1-9]\d* problems?\b',(out/'frontend-lint.log').read_text(encoding='utf-8-sig'))
# Distinguish runtime original-run identities from the separate offline comparator extension.
abc=json.loads((out/'source-abc.json').read_text());assert abc['source']['artifact_sha256']=='5620b4d9af3b79258d0f687b00d102e7e3ea3625c78d70906c0ec460ba453dac';assert abc['selection']['model_id']=='prior_abc'
old=json.loads((root/'outputs/so2_closeout_20261102/updated-proposed-scorecard.json').read_text());score=json.loads(json.dumps(old));so5=score['objectives'][4];assert so5['criteria'][-1]['credit']==0.5
so5['criteria'][-1]['credit']=1;so5['earned']=5;so5['percentage']=100;so5['evidence'].append('outputs/so5_acceptance_20261102/README.md');score['earned']=25;score['overall_percentage']=100;score['assessment_note']='Proposed-scope local technical/research checklist closed; not original-objective/formal/operational acceptance.';score['supersedes_for_SO5']='outputs/so2_closeout_20261102/updated-proposed-scorecard.json'
assert sum(r['earned'] for r in score['objectives'])==25 and all(r['percentage']==100 for r in score['objectives'])
(out/'updated-proposed-scorecard.json').write_text(json.dumps(score,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
receipts=[]
for p in (out/'browser').glob('*/*.json'):
 if p.name not in ['validated-api.json']:receipts.append(p.relative_to(out).as_posix())
result=dict(checked_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),scope='user_confirmed_localhost_composite_working_app',review_mode='self-review',base_commit=after['base_commit'],source_files=len(after['files']),application_source_stable=True,test_only_change='settled finite animations/fonts before contrast audit',initial_browser_passes=17,initial_browser_failures=1,corrected_case_passes=1,browser_cases=18,gateway_fixture_checks=97,independent_checks=11283,types_lint='PASS',dataset_id='e87cae21986db32bcade298d69e652236be9db65f2685db51355003f1439ff10',fact_version=0,original_abc_runtime_retained=True,offline_so2_extension_not_runtime=True,receipt_paths=receipts,model_or_source_approval_changed=False,production_deployed=False,human_acceptance=False,proposed_scope_delivery_credits='25/25',files={p.relative_to(out).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in out.glob('*.json') if p.name!='verification.json'})
(out/'verification.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
for target in re.findall(r'\]\(([^)]+)\)',(out/'README.md').read_text(encoding='utf-8-sig')):
 if '://' not in target:assert (out/target).exists(),target
print(json.dumps({k:v for k,v in result.items() if k not in ['files','receipt_paths']}))
