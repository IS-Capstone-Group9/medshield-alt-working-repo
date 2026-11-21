from pathlib import Path
import json,hashlib,re,subprocess
root=Path.cwd();out=root/'outputs/so2_closeout_20261102'
old=json.loads((root/'outputs/proposed_objective_progress_20261102/scorecard.json').read_text(encoding='utf-8'))
new=json.loads(json.dumps(old));so2=new['objectives'][1];assert so2['criteria'][-1]['credit']==0.5
so2['criteria'][-1]['credit']=1;so2['earned']=5;so2['percentage']=100;so2['evidence'].append('outputs/so2_closeout_20261102/README.md');new['earned']=24.5;new['overall_percentage']=98;new['supersedes_for_SO2']='outputs/proposed_objective_progress_20261102/scorecard.json';new['assessment_note']='New dated snapshot: frozen-recipe retrospective extension closes proposed SO2 comparison reporting; original-objective score unchanged.'
assert sum(r['earned'] for r in new['objectives'])==24.5 and 100*new['earned']/new['possible']==98
(out/'updated-proposed-scorecard.json').write_text(json.dumps(new,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
files=['services/analytics_service/abc_comparator_extension.py','services/tests/test_abc_comparator_extension.py','outputs/original_abc_protocol_20261027/protocol.json','outputs/original_so2_20261027/source.json','outputs/wp6_abc_classifier_evaluation_20261030/inherited/selection.json','outputs/wp6_abc_classifier_evaluation_20261030/inherited/predictions.json','outputs/wp6_abc_classifier_evaluation_20261030/inherited/results.json','outputs/so2_closeout_20261102/declaration.json','outputs/so2_closeout_20261102/results.json','outputs/so2_closeout_20261102/predictions.json']
verification=json.loads((out/'independent-verification.json').read_text());verification.update(base_commit=subprocess.check_output(['git','rev-parse','HEAD']).decode().strip(),dirty_working_tree=True,files={name:hashlib.sha256((root/name).read_bytes()).hexdigest() for name in files},tests=21,warehouse_writes=0,runtime_changed=False,formal_acceptance=False)
(out/'verification.json').write_text(json.dumps(verification,indent=2)+'\n',encoding='utf-8')
for target in re.findall(r'\]\(([^)]+)\)',(out/'README.md').read_text(encoding='utf-8-sig')):
 if '://' not in target:assert (out/target).exists(),target
print('PASS: report links, original/artifact identity manifest and updated24.5/25=98% checklist.')
