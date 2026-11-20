"""Bind current implementation and retained evidence; --check never rewrites a seal."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from datetime import datetime
from zoneinfo import ZoneInfo

packet = Path(__file__).resolve().parent
root = packet.parent.parent
sha = lambda path: hashlib.sha256(path.read_bytes()).hexdigest()
now = lambda: datetime.now(ZoneInfo('Asia/Manila')).isoformat()
manifest = packet / 'manifest.json'
if '--check' in sys.argv:
    retained = json.loads(manifest.read_text(encoding='utf-8'))
    for name, digest in retained['sha256'].items():
        assert sha(root / name) == digest, name
    print(json.dumps({'status': 'PASS_SEALED_FILES', 'files': len(retained['sha256'])}))
    sys.exit(0)
assert not manifest.exists(), 'Existing seal must not be overwritten'
started = now()
command = [sys.executable, '-X', 'utf8', str(packet / 'verify.py')]
result = subprocess.run(command, cwd=root, capture_output=True, text=True, encoding='utf-8')
assert result.returncode == 0, result.stderr
receipt = {'started_at': started, 'finished_at': now(), 'command': command,
           'exit_code': result.returncode, 'result': json.loads(result.stdout)}
with (packet / 'verification.json').open('x', encoding='utf-8') as stream:
    json.dump(receipt, stream, indent=2)
owned = ['backend/src/abcResearch.ts', 'backend/src/server.ts', 'backend/src/originalResearch.ts', 'backend/src/descriptiveSource.ts', 'backend/src/itemizedPreviewBinding.ts', 'backend/scripts/stage-abc-research.ts', 'backend/tests/abcResearch.test.ts', 'frontend/services/api/abc-research-model.ts', 'frontend/services/api/abc-research-panel.ts', 'frontend/services/api/descriptive-products-runtime.ts', 'frontend/hooks/use-dashboard-runtime.ts', 'frontend/e2e/abc-research-contracts.cjs', 'services/analytics_service/jobs/package_abc_research.py', 'services/tests/test_package_abc_research.py', 'docs/API.md', 'docs/DATABASE.md', 'docs/CURRENT_STATE.md', 'docs/TESTING.md', 'docs/OBJECTIVE_EVIDENCE_REGISTER.md', 'docs/SALES_EXTERNAL_IMPLEMENTATION_STATUS.md']
paths = [root / name for name in owned]
paths.extend(path for path in packet.rglob('*') if path.is_file() and path != manifest)
digests = {path.relative_to(root).as_posix(): sha(path) for path in sorted(set(paths))}
head = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=root, text=True).strip()
with manifest.open('x', encoding='utf-8') as stream:
    json.dump({'sealed_at': now(), 'head': head, 'scope': 'Bounded ABC integration; dirty files bound by bytes',
               'publication_approved': False, 'sha256': digests}, stream, indent=2)
print(json.dumps({'status': 'SEALED', 'files': len(digests), 'verification': receipt['result']}))
