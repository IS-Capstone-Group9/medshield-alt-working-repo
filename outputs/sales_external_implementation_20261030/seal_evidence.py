"""Bind this task's checked working-tree files and actual test receipts."""
from datetime import datetime
import hashlib
import json
from pathlib import Path
import subprocess
from zoneinfo import ZoneInfo

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
checks=json.loads((HERE/'final-checks.json').read_bytes())
if len(checks)!=8 or any(row['exit_code']!=0 for row in checks):
    raise ValueError('Final local checks are incomplete or failed')
pipeline=(HERE/'pipeline-tests.txt').read_text(encoding='utf-8')
if 'Ran 200 tests' not in pipeline or '\nOK\n' not in pipeline or 'FAILED (' in pipeline:
    raise ValueError('Required full local pipeline result missing')
status=subprocess.check_output(['git','status','--porcelain','-uall'],cwd=ROOT,text=True)
files={line[3:] for line in status.splitlines() if line and not line.startswith('!!')}
concurrent='backend/tests/originalItemizedSource.test.ts'
excluded={concurrent, str((HERE/'manifest.json').relative_to(ROOT)).replace('\\','/'),
          str((HERE/'verification.json').relative_to(ROOT)).replace('\\','/'),
          str((HERE/'results.json').relative_to(ROOT)).replace('\\','/')}
excluded.update({'docs/chapters/MedShield_Chapter_4_5_Revised_20261016.md',
                 'docs/chapters/MedShield_CP2_PDF_Chapter_4_5_Alignment_20261030.md'})
files={name for name in files if name not in excluded and not name.startswith('docs/chapters/') and not name.endswith('/verification.json')}
manifest={name:hashlib.sha256((ROOT/name).read_bytes()).hexdigest() for name in sorted(files) if (ROOT/name).is_file()}
head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
restored_prefixes=('outputs/so1_regional_', 'outputs/original_so2_', 'outputs/original_abc_protocol_',
                   'outputs/original_layers_', 'outputs/databricks_assessment_', 'outputs/truth_correction_',
                   'outputs/original_forecast_evaluation_', 'outputs/original_so1_', 'outputs/so1_financial_scope_',
                   'outputs/so4_baseline_review_', 'outputs/so5_workflow_review_')
restored={name:value for name,value in manifest.items() if name.startswith(restored_prefixes)}
result=dict(status='PARTIAL_IMPLEMENTATION_VERIFIED_SCOPES_ONLY',
    checked_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),repository_head=head,
    checked_dirty_state='Task files bound by manifest; concurrent unrelated test and manuscript edits preserved and excluded.',
    concurrent_preserved_path=concurrent,
    full_plan_complete=False, original_objective_scores_changed=False, warehouse_writes=0,
    operational_model_activated=False, client_acceptance_recorded=False, adviser_amendment_approved=False,
    fresh_gold_anomaly_read=dict(evidence='outputs/wp3_regional_anomaly_ledgers_20261030/source.json',months=5,records=863,
                                analytical_delta_version=0,warehouse_writes=0),
    checks=checks,pipeline_check=dict(command='python -X utf8 -m unittest discover -s databricks_updated_2/medshield_project/tests -p test_*.py -v',
        tests=200,status='pass',evidence='pipeline-tests.txt',first_attempt='pipeline-first-attempt.txt'),
    restored_fixture_hashes=restored,
    work_package_status='See docs/SALES_EXTERNAL_IMPLEMENTATION_STATUS.md; no whole-package completion inferred.',
    remaining_engineering=['Longer territorial-unit tournament and UI integration','DII/RSI real-data common-fold surge evaluation',
        'Reviewed-account real holdout recommendation study','Reviewed multi-product/dated-capacity frontier and native capacity UI verification',
        'Broader reviewed-unit PVM and real clinical/weather CCF cohorts',
        'Eligible 84-month territorial study with accepted forecast/DII policy','Reviewed-domain Decision Board integration','Fresh signed-in responsive QA','Whole-thesis assembly'],
    remaining_external_gates=['D1/D2/D3/D4 reviewed source mappings','Historical publication vintages or explicit modeled-availability acceptance',
        'Eligible prospective history/window/outcomes','Applicable source/model publication decisions','Attributable client/adviser acceptance'])
(HERE/'manifest.json').write_text(json.dumps(dict(repository_head=head,files=manifest),indent=2)+'\n',encoding='utf-8')
(HERE/'results.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(json.dumps(dict(status=result['status'],bound_files=len(manifest),restored_files=len(restored))))
