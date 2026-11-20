from pathlib import Path
import hashlib,json,re,subprocess
from datetime import datetime
from zoneinfo import ZoneInfo
root=Path.cwd();out=root/'outputs/all_area_acceptance_20261102'
files=['frontend/services/api/delivery-area-model.ts','frontend/services/api/delivery-area-panel.ts','frontend/e2e/all-delivery-areas-live.spec.ts','backend/tests/deliveryAreaOverview.test.ts','docs/CURRENT_STATE.md','docs/DESCRIPTIVE_ANALYTICS_LOGIC.md','docs/DEPLOYMENT.md','docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md','docs/chapters/MedShield_Chapter_4_5_Revised_20261016.md']
for name in files[:4]:
    for i,line in enumerate((root/name).read_text(encoding='utf-8-sig').splitlines(),1):assert line==line.rstrip(),(name,i)
links=[]
for target in re.findall(r'\]\(([^)]+)\)',(out/'README.md').read_text(encoding='utf-8-sig')):
    if '://' not in target:assert (out/target.split('#')[0]).exists(),target;links.append(target)
name=files[-1];old=subprocess.check_output(['git','show','HEAD:'+name]).decode('utf-8-sig');new=(root/name).read_text(encoding='utf-8-sig')
iterator=iter(line for line in new.splitlines() if line.strip())
for line in (line for line in old.splitlines() if line.strip()):assert any(current==line for current in iterator),line
checks=json.loads((out/'independent-checks.json').read_text(encoding='utf-8'))
for area in checks['areas']:
    pattern=f"| {area['area']} | {area['observed_months']} |"
    assert pattern in new,pattern
assert '2 passed' in (out/'all-nine-final-browser.log').read_text(encoding='utf-8-sig')
regression=(out/'final-browser.log').read_text(encoding='utf-8-sig');assert '4 passed' in regression and '2 failed' in regression
backend=(out/'backend-tests.tap').read_text(encoding='utf-8-sig');assert '# pass 13' in backend and '# fail 0' in backend
result=dict(checked_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),review_mode='self-review',base_commit=subprocess.check_output(['git','rev-parse','HEAD']).decode().strip(),dirty_checkout=True,files={name:hashlib.sha256((root/name).read_bytes()).hexdigest() for name in files},gateway_fixture_checks=13,authenticated_all_area_cases=2,existing_browser_regression_passes=4,earlier_combined_run_failed_new_tests=2,independent_csv_coverage_checks=checks['checks'],independent_year_comparison_checks=checks['comparison_grid_checks'],historical_native_downloads=18,coverage_native_downloads=2,report_links=len(links),manuscript_original_meaningful_lines_preserved=True,new_file_whitespace='PASS',frontend_backend_types='PASS',full_frontend_lint='PASS',production_build='NOT_RUN_SHARED_DEV',production_deploy='NOT_RUN_NO_TARGET_ESTABLISHED',source_owner_attestation='PENDING',human_acceptance=False)
(out/'verification.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8');print(json.dumps({k:v for k,v in result.items() if k!='files'}))
