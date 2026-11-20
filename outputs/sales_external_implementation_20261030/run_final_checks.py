"""Retain actual local command outcomes; no live writes or model refits."""
from datetime import datetime
import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
from zoneinfo import ZoneInfo

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
python_tests=[
    'test_account_priority','test_collaborative_recommender','test_diagnostic_drivers',
    'test_planning_assumptions','test_external_indices','test_predictive_sales_external_metrics',
    'test_planning_research','test_inventory_simulation','test_predictive','test_predictive_rolling',
    'test_external_regression','test_prescriptive_planning','test_commercial_mcda',
    'test_regional_stl','test_so1_baseline','test_report_forecast_metrics','test_abc_protocol','test_abc_evaluation',
    'test_surge_evaluation','test_sales_external_tournament','test_unit_planning_pilot','test_unit_forecast_consequences',
    'test_unit_pvm','test_anomaly_ledgers','test_ahp_mcda_job','test_milp_frontier']
backend_tests=[
    'regionalSalesReview','regionalStlReview','regionalStrength','originalStl',
    'inventoryPolicyScenario','weightedPlanning','datedPlanSelection','http-boundaries',
    'role-matrix','external-context','official-bulletin','predictiveRelease',
    'predictiveCandidate','forecastGateway','forecastEvidence','regionalDecisionBoard',
    'sourceMetadataHistory','itemizedPreview','originalItemizedSource','originalSo1','originalResearch',
    'descriptive-source-2026','stl-source-2026','sales-diagnostics','historical-comparison',
    'purchaseCapacity','planningScenario','datedPlanReview','datedCapacity']
specs=[
    ('backend-tests',ROOT/'backend',['node','--import','tsx','--test','--test-concurrency=1',*[f'tests/{name}.test.ts' for name in backend_tests]]),
    ('python-tests',ROOT,[sys.executable,'-X','utf8','-m','unittest',*[f'services.tests.{name}' for name in python_tests],'-v']),
    ('backend-types',ROOT,['node','backend/node_modules/typescript/bin/tsc','-p','backend/tsconfig.json']),
    ('backend-script-types',ROOT,['node','backend/node_modules/typescript/bin/tsc','-p','backend/tsconfig.scripts.json']),
    ('frontend-types',ROOT,['node','frontend/node_modules/typescript/bin/tsc','-p','frontend/tsconfig.json','--noEmit']),
    ('frontend-lint',ROOT/'frontend',['node','node_modules/eslint/bin/eslint.js','app','components','hooks','lib','services','proxy.ts','next.config.mjs']),
    ('compiled-regional',ROOT,['node','frontend/e2e/regional-sales-contracts.cjs']),
    ('compiled-board',ROOT,['node','frontend/e2e/regional-decision-board-contracts.cjs']),
]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--only',nargs='+',choices=[row[0] for row in specs])
args=parser.parse_args()
records=json.loads((HERE/'final-checks.json').read_bytes()) if args.only else []
records=[row for row in records if not args.only or row['name'] not in args.only]
for name,cwd,command in specs:
    if args.only and name not in args.only:continue
    started=datetime.now(ZoneInfo('Asia/Manila')).isoformat()
    environment=os.environ.copy()
    if name=='compiled-regional':
        environment.update(REGIONAL_STL_TEST='1',REGIONAL_OUTPUT_DIRECTORY='outputs/wp1_regional_stl_20261030/compiled')
    with (HERE/(name+'.txt')).open('w',encoding='utf-8') as log:
        result=subprocess.run(command,cwd=cwd,env=environment,stdout=log,stderr=subprocess.STDOUT)
    records.append(dict(name=name,command=command,cwd=str(cwd.relative_to(ROOT)),started_at=started,
                        finished_at=datetime.now(ZoneInfo('Asia/Manila')).isoformat(),exit_code=result.returncode,
                        status='pass' if result.returncode==0 else 'fail',evidence=name+'.txt'))
    (HERE/'final-checks.json').write_text(json.dumps(records,indent=2)+'\n',encoding='utf-8')
    print(name+': '+records[-1]['status'],flush=True)
sys.exit(any(row['exit_code'] for row in records))
