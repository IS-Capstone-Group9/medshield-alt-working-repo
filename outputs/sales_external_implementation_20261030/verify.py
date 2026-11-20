"""Verify task file identity and independently recomputed scoped evidence."""
from datetime import datetime
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from zoneinfo import ZoneInfo

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
manifest=json.loads((HERE/'manifest.json').read_bytes())
for name,expected in manifest['files'].items():
    if hashlib.sha256((ROOT/name).read_bytes()).hexdigest()!=expected:
        raise AssertionError('Checked file changed: '+name)
results=json.loads((HERE/'results.json').read_bytes())
assert results['full_plan_complete'] is False
assert all(row['exit_code']==0 for row in results['checks'])
assert results['pipeline_check']['status']=='pass'
register=json.loads((ROOT/'config/planning_assumptions.json').read_bytes())
assert register['operational_use_approved'] is False and register['runtime_defaults_enabled'] is False
packets=['wp1_regional_stl_20261030','wp2_product_area_account_priority_20261030',
         'wp3_diagnostic_drivers_20261030','wp4_forecast_tournament_20261030','wp6_abc_classifier_evaluation_20261030',
         'wp4_new_tournament_20261030','wp9_solver_parity_20261030','wp5_external_dii_rsi_ablation_20261030',
         'wp11_unit_planning_pilot_20261030','wp8_unit_policy_sensitivity_20261030','wp4_unit_error_consequences_20261030',
         'wp3_unit_pvm_20261030','wp3_regional_anomaly_ledgers_20261030','wp10_ahp_mcda_sensitivity_20261030',
         'wp9_capacity_budget_frontier_20261030','wp9_capacity_ui_20261030','wp9_dated_capacity_20261030']
records=[]
for packet in packets:
    script=ROOT/'outputs'/packet/'verify.py'
    command=[sys.executable,'-X','utf8',str(script)]
    if packet=='wp9_solver_parity_20261030':command+=['--execution',str(ROOT/'outputs/wp9_dated_capacity_20261030/legacy-proofs-current')]
    result=subprocess.run(command,cwd=ROOT,capture_output=True,text=True,encoding='utf-8')
    if result.returncode:
        raise AssertionError(packet+': '+result.stderr+result.stdout)
    records.append(dict(packet=packet,exit_code=result.returncode,output=result.stdout.strip()))
receipt=dict(status='PASS_SCOPED_INTEGRATION_EVIDENCE',checked_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),
             bound_files=len(manifest['files']),independent_packets=records,full_project_complete=False,
             limitation='Local checks, retained-source studies and five freshly queried Gold anomaly ledgers; no native-browser review or human approval.')
(HERE/'verification.json').write_text(json.dumps(receipt,indent=2)+'\n',encoding='utf-8')
print(json.dumps(dict(status=receipt['status'],bound_files=receipt['bound_files'],independent_packets=len(records),full_project_complete=False)))
