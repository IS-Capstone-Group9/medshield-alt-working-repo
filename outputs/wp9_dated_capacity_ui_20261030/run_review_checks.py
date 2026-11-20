import json
import subprocess
from datetime import datetime, timezone, timedelta
from pathlib import Path

p = Path(__file__).resolve().parent
root = p.parent.parent
tz = timezone(timedelta(hours=8))
commands = [
    ('reviewed-types', ['node', 'frontend/node_modules/typescript/bin/tsc', '-p', 'frontend/tsconfig.json', '--noEmit'], root),
    ('reviewed-lint', ['node', 'node_modules/eslint/bin/eslint.js', 'app', 'components', 'hooks', 'lib', 'services', 'proxy.ts', 'next.config.mjs'], root / 'frontend'),
    ('reviewed-legacy', ['node', 'frontend/e2e/operating-input-contracts.cjs', 'outputs/wp9_dated_capacity_ui_20261030/reviewed-legacy'], root),
    ('reviewed-independent', ['python', '-X', 'utf8', 'outputs/wp9_dated_capacity_ui_20261030/verify.py'], root),
    ('native-verification', ['python', '-X', 'utf8', 'outputs/wp9_dated_capacity_ui_20261030/verify_native.py'], root),
]
receipts = []
for name, cmd, cwd in commands:
    start = datetime.now(tz).isoformat()
    r = subprocess.run(cmd, cwd=cwd, capture_output=True)
    (p / f'{name}.txt').write_bytes(r.stdout + r.stderr)
    receipts.append(dict(name=name, command=cmd, cwd=str(cwd.relative_to(root)), started_at=start, finished_at=datetime.now(tz).isoformat(), exit_code=r.returncode, evidence=f'{name}.txt'))
    (p / 'review-checks.json').write_text(json.dumps(receipts, indent=2), encoding='utf-8')
    print(f'{name}: exit {r.returncode}', flush=True)
    if r.returncode:
        raise SystemExit(r.returncode)
