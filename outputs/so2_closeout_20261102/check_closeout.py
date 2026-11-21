from pathlib import Path
import hashlib,json,re
from datetime import datetime
from zoneinfo import ZoneInfo
root=Path.cwd();out=root/'outputs/so2_closeout_20261102'
files=['docs/CURRENT_STATE.md','docs/PREDICTIVE_OPERATIONS.md','docs/OBJECTIVE_EVIDENCE_REGISTER.md','docs/chapters/MedShield_Objective_Change_Chapter_1_to_5_Guide_20261102.md','docs/chapters/MedShield_Chapter_4_5_Revised_20261016.md']
v=json.loads((out/'verification.json').read_text());v['checked_at']=datetime.now(ZoneInfo('Asia/Manila')).isoformat()
for name in files:v['files'][name]=hashlib.sha256((root/name).read_bytes()).hexdigest()
for name in ['services/analytics_service/abc_comparator_extension.py','services/tests/test_abc_comparator_extension.py']:
 for i,line in enumerate((root/name).read_text(encoding='utf-8-sig').splitlines(),1):assert line==line.rstrip(),(name,i)
for name in files:
 text=(root/name).read_text(encoding='utf-8-sig');assert 'so2_closeout_20261102/README.md' in text
v['documentation_extension_links']='PASS';v['new_code_whitespace']='PASS';v['proposed_score_snapshot']='SO2 5/5; overall24.5/25=98%; original scores unchanged'
(out/'verification.json').write_text(json.dumps(v,indent=2)+'\n')
old=root/'outputs/proposed_objective_progress_20261102/README.md';text=old.read_text(encoding='utf-8');marker='## Later SO2 closeout'
if marker not in text:old.write_text(text+'\n'+marker+' — 2 November 2026\n\nThis earlier96% snapshot is preserved. The separately declared [SO2 comparison extension](../so2_closeout_20261102/README.md) closes the final proposed-SO2 criterion; the [new score snapshot](../so2_closeout_20261102/updated-proposed-scorecard.json) is SO2 100%,overall98%. Original-objective scores and formal acceptance are unchanged.\n',encoding='utf-8')
print('PASS: current evidence links, final hashes, whitespace and dated score trace.')
