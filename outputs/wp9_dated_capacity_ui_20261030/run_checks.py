"""Retain actual scoped commands, times, logs and exit codes without touching historical receipts."""
import json
import os
import subprocess
from datetime import datetime, timezone, timedelta
from pathlib import Path

packet = Path(__file__).resolve().parent
root = packet.parent.parent
tz = timezone(timedelta(hours=8))
commands = [
    ('compiled-dated', ['node', '--import', 'tsx', '../frontend/e2e/dated-capacity-contracts.cjs', '../outputs/wp9_dated_capacity_ui_20261030/verified'], root / 'backend'),
    ('compiled-legacy', ['node', 'frontend/e2e/operating-input-contracts.cjs', 'outputs/wp9_dated_capacity_ui_20261030/verified-legacy'], root),
    ('compiled-ordinary', ['node', '--import', 'tsx', '../frontend/e2e/planning-capacity-contracts.cjs', '../outputs/wp9_dated_capacity_ui_20261030/ordinary-regression'], root / 'backend'),
    ('backend-focused', ['node', '--import', 'tsx', '--test', 'tests/datedCapacity.test.ts', 'tests/datedPlanReview.test.ts', 'tests/datedPlanSelection.test.ts', 'tests/purchaseCapacity.test.ts', 'tests/planningScenario.test.ts', 'tests/weightedPlanning.test.ts'], root / 'backend'),
    ('frontend-types', ['node', 'frontend/node_modules/typescript/bin/tsc', '-p', 'frontend/tsconfig.json', '--noEmit'], root),
    ('frontend-lint', ['node', 'node_modules/eslint/bin/eslint.js', 'app', 'components', 'hooks', 'lib', 'services', 'proxy.ts', 'next.config.mjs'], root / 'frontend'),
    ('independent', ['python', '-X', 'utf8', 'outputs/wp9_dated_capacity_ui_20261030/verify.py'], root),
]
receipts = []
for name, cmd, cwd in commands:
    start = datetime.now(tz).isoformat()
    result = subprocess.run(cmd, cwd=cwd, capture_output=True, env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
    (packet / f'{name}.txt').write_bytes(result.stdout + result.stderr)
    receipts.append(dict(name=name, command=cmd, cwd=str(cwd.relative_to(root)), started_at=start, finished_at=datetime.now(tz).isoformat(), exit_code=result.returncode, evidence=f'{name}.txt'))
    (packet / 'checks.json').write_text(json.dumps(receipts, indent=2), encoding='utf-8')
    print(f'{name}: exit {result.returncode}', flush=True)
    if result.returncode:
        raise SystemExit(result.returncode)
