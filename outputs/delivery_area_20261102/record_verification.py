from pathlib import Path
import hashlib,json,re,subprocess
root=Path.cwd();directory=root/'outputs/delivery_area_20261102'
files=['backend/src/regionalSalesReview.ts','backend/src/deliveryAreaReview.ts','backend/src/deliveryAreaStl.ts','backend/src/server.ts','backend/scripts/stage-delivery-area-stl.ts','backend/tests/deliveryAreaReview.test.ts','backend/tests/role-matrix.test.ts','frontend/services/api/delivery-area-model.ts','frontend/services/api/delivery-area-panel.ts','frontend/hooks/use-dashboard-runtime.ts','frontend/e2e/delivery-area-live.spec.ts','services/analytics_service/delivery_area_stl.py','services/tests/test_delivery_area_stl.py','docs/API.md','docs/CURRENT_STATE.md','docs/DATABASE.md','docs/DESCRIPTIVE_ANALYTICS_LOGIC.md','docs/TESTING.md','docs/DEPLOYMENT.md','docs/OBJECTIVE_EVIDENCE_REGISTER.md','docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md']
identity=dict(base_commit='7ee2fd66cc68a1543d3b08720c86a624791cb06a',dirty_working_tree=True,preexisting_changes_preserved=True,files={name:hashlib.sha256((root/name).read_bytes()).hexdigest() for name in files})
(directory/'checked-code.json').write_text(json.dumps(identity,indent=2)+'\n',encoding='utf-8')
new=[name for name in files if any(part in name for part in ['deliveryArea','delivery-area','delivery_area'])]
for name in new:
    for i,line in enumerate((root/name).read_text(encoding='utf-8-sig').splitlines(),1):assert line==line.rstrip(),(name,i)
links=[]
for target in re.findall(r'\]\(([^)]+)\)',(directory/'README.md').read_text(encoding='utf-8')):
    if '://' not in target:assert (directory/target.split('#')[0]).exists(),target;links.append(target)
result=dict(date='2026-11-02',timezone='Asia/Manila',review_mode='self-review',gateway_tests=49,python_tests=4,authenticated_browser_cases=2,browser_widths=[1440,390],independent_source_stl_checks=8601,downloaded_csv_checks=480,typescript_frontend='PASS',typescript_backend='PASS',typescript_scripts='PASS',scoped_eslint='PASS',new_file_whitespace='PASS',report_local_links=len(links),warehouse_candidate_readback='PASS',whole_dirty_tree_diff_check='Pre-existing/unrelated whitespace failures preserved',next_build_executed=False,operational_or_human_acceptance=False)
(directory/'verification.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(json.dumps(result))
