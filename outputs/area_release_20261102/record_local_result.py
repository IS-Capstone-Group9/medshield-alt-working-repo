from pathlib import Path
import json
out=Path('outputs/area_release_20261102')
log=(out/'confirmed-local-browser.log').read_text(encoding='utf-8-sig')
assert '1 passed' in log,'Local target verification not yet passed'
p=out/'verification.json';d=json.loads(p.read_text());d['target_choice']='user_confirmed_localhost_3000';d['target_authenticated_analytics']='PASS_EXISTING_COMPOSITE_LOCAL_APP_ALL_NINE';d['isolated_candidate_authenticated_analytics']='NOT_VERIFIED';d['confirmed_local_browser_cases']=1;p.write_text(json.dumps(d,indent=2)+'\n')
p=out/'README.md';s=p.read_text(encoding='utf-8');s+='\nFresh confirmed-local result: one authenticated desktop all-nine flow passed, covering history buttons, API/chart/KPI values, nine historical CSVs, coverage CSV, January–September2026 availability, keyboard scrolling, source503 clearing/recovery. Evidence: confirmed-local-browser.log and confirmed-local-browser/. No shared app source, environment values or running services changed; no remote deployment.\n';p.write_text(s,encoding='utf-8')
print('Updated actual local target verification; isolated build and live app remain distinguished.')
